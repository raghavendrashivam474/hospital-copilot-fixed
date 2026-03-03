import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, ScrollView, RefreshControl } from 'react-native';
import { Card, Title, List, Divider, ProgressBar, ActivityIndicator } from 'react-native-paper';
import { getAllPatients, getRecentTriageAssessments } from '../database/db';
import { getCurrentUser } from '../services/authService';
import { useTheme } from '../context/ThemeContext';

export default function AdminDashboardScreen({ navigation }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const [stats, setStats] = useState({
    totalPatients: 0,
    emergencyRate: 0,
    occupancy: 0,
    staffActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // --- FIX: Add Focus Listener for Real-time Refresh ---
  useEffect(() => {
    loadAdminStats(); // Initial load

    const unsubscribe = navigation.addListener('focus', () => {
      loadAdminStats(); // Refresh when user views screen
    });

    return unsubscribe;
  }, [navigation]);

  const loadAdminStats = async () => {
    try {
      // Pass both ID and Role ('admin') to see full hospital data
      const patients = await getAllPatients(currentUser.id, currentUser.role);
      const triage = await getRecentTriageAssessments(currentUser.id, currentUser.role);
      
      const admitted = patients.filter(p => p.status === 'admitted' || p.status === 'icu').length;
      const emergency = triage.filter(t => t.triage_level <= 2).length;

      // Group triage by staff member for activity list
      const activityMap = triage.reduce((acc, curr) => {
        const name = curr.assessed_by || 'Unknown Staff';
        acc[name] = (acc[name] || 0) + 1;
        return acc;
      }, {});

      const staffActivity = Object.entries(activityMap).map(([name, count]) => ({
        name,
        count
      }));

      setStats({
        totalPatients: patients.length,
        emergencyRate: triage.length > 0 ? (emergency / triage.length) : 0,
        occupancy: admitted / 50, // Assuming 50 bed capacity
        staffActivity: staffActivity.sort((a, b) => b.count - a.count)
      });
    } catch (e) {
      console.error("Admin Load Error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAdminStats();
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const content = (
    <View style={styles.content}>
      {/* 1. Header */}
      <View style={styles.headerSection}>
        <Text style={[styles.mainTitle, { color: theme.colors.text }]}>Hospital Analytics</Text>
        <Text style={{ color: theme.colors.textSecondary }}>Live Cloud Sync: {new Date().toLocaleDateString()}</Text>
      </View>

      {/* 2. Key Metrics Row */}
      <View style={styles.statsRow}>
        <Card style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
          <Card.Content>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>TOTAL CENSUS</Text>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.totalPatients}</Text>
          </Card.Content>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
          <Card.Content>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>EMERGENCY %</Text>
            <Text style={[styles.statValue, { color: '#ef4444' }]}>{(stats.emergencyRate * 100).toFixed(0)}%</Text>
          </Card.Content>
        </Card>
      </View>

      {/* 3. Bed Occupancy Chart */}
      <Card style={[styles.chartCard, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <Title style={{ color: theme.colors.text, fontSize: 16 }}>Bed Occupancy</Title>
          <Text style={{ color: theme.colors.textSecondary, marginBottom: 10 }}>
            {(stats.occupancy * 100).toFixed(0)}% of 50 Beds occupied
          </Text>
          <ProgressBar 
            progress={stats.occupancy} 
            color={theme.colors.primary} 
            style={styles.progressBar} 
          />
          <View style={styles.legend}>
            <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Empty</Text>
            <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>50 Capacity</Text>
          </View>
        </Card.Content>
      </Card>

      {/* 4. Staff Performance */}
      <Card style={[styles.mainCard, { backgroundColor: theme.colors.card }]}>
        <List.Section>
          <List.Subheader style={{ color: theme.colors.primary }}>Staff Activity (Global)</List.Subheader>
          {stats.staffActivity.length === 0 ? (
            <Text style={styles.emptyText}>No staff activity recorded yet.</Text>
          ) : (
            stats.staffActivity.map((staff, i) => (
              <View key={i}>
                <List.Item
                  title={staff.name}
                  titleStyle={{ color: theme.colors.text }}
                  description={`${staff.count} Triage Assessments Total`}
                  descriptionStyle={{ color: theme.colors.textSecondary }}
                  left={props => <List.Icon {...props} icon="account-badge" color={theme.colors.primary} />}
                />
                {i < stats.staffActivity.length - 1 && <Divider />}
              </View>
            ))
          )}
        </List.Section>
      </Card>

      {/* 5. Strategy Insight */}
      <Card style={[styles.insightCard, { backgroundColor: theme.mode === 'dark' ? '#1e3a5f' : '#eff6ff' }]}>
        <Card.Content>
          <Text style={{ fontWeight: 'bold', color: theme.colors.primary, marginBottom: 4 }}>💡 Admin Insight</Text>
          <Text style={{ color: theme.colors.text, fontSize: 13 }}>
            Based on the current census of {stats.totalPatients} patients, the facility is operating at {(stats.occupancy * 100).toFixed(0)}% capacity. 
            {stats.emergencyRate > 0.3 ? " High emergency volume detected—prioritize ER triage." : " Volume is stable."}
          </Text>
        </Card.Content>
      </Card>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {Platform.OS === 'web' ? (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {content}
          <View style={{ height: 100 }} />
        </div>
      ) : (
        <ScrollView 
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {content}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 12 },
  headerSection: { padding: 12, marginBottom: 8 },
  mainTitle: { fontSize: 24, fontWeight: 'bold' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: { flex: 1, borderRadius: 12 },
  statLabel: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  statValue: { fontSize: 28, fontWeight: 'bold', marginTop: 4 },
  chartCard: { marginBottom: 12, borderRadius: 12 },
  progressBar: { height: 12, borderRadius: 6 },
  legend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  mainCard: { borderRadius: 12, marginBottom: 12 },
  insightCard: { borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#2563eb' },
  emptyText: { padding: 20, textAlign: 'center', opacity: 0.5 },
});