import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, ScrollView, RefreshControl } from 'react-native';
import { Card, Title, List, Divider, ProgressBar, ActivityIndicator, IconButton } from 'react-native-paper';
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

  // --- RECTIFIED: Focus Listener for Real-time Refresh ---
  useEffect(() => {
    loadAdminStats(); // Initial load

    const unsubscribe = navigation.addListener('focus', () => {
      loadAdminStats(); // Reload when screen comes into focus
    });

    return unsubscribe;
  }, [navigation]);

  const loadAdminStats = async () => {
    if (!currentUser || !currentUser.hospitalId) return;

    try {
      // --- RECTIFIED: Pass id, role, AND hospitalId ---
      const patients = await getAllPatients(currentUser.id, currentUser.role, currentUser.hospitalId);
      const triage = await getRecentTriageAssessments(currentUser.id, currentUser.role, currentUser.hospitalId);
      
      const admittedCount = patients.filter(p => p.status === 'admitted' || p.status === 'icu').length;
      const emergencyCount = triage.filter(t => t.triage_level <= 2).length;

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
        emergencyRate: triage.length > 0 ? (emergencyCount / triage.length) : 0,
        occupancy: admittedCount / 50, // Assuming 50 bed capacity
        staffActivity: staffActivity.sort((a, b) => b.count - a.count)
      });
    } catch (e) {
      console.error("Admin Dashboard Load Error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAdminStats();
  };

  if (loading || !currentUser) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const renderContent = (
    <View style={styles.content}>
      {/* 1. Header */}
      <View style={styles.headerSection}>
        <Text style={[styles.mainTitle, { color: theme.colors.text }]}>Hospital Analytics</Text>
        <Text style={{ color: theme.colors.textSecondary }}>Facility: {currentUser.hospitalId}</Text>
      </View>

      {/* 2. Key Metrics Row */}
      <View style={styles.statsRow}>
        <Card style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
          <Card.Content>
            <IconButton icon="account-group" iconColor={theme.colors.primary} size={24} style={{margin:0}} />
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>TOTAL CENSUS</Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.totalPatients}</Text>
          </Card.Content>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
          <Card.Content>
            <IconButton icon="alert-decagram" iconColor="#ef4444" size={24} style={{margin:0}} />
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>EMERGENCY %</Text>
            <Text style={[styles.statValue, { color: '#ef4444' }]}>{(stats.emergencyRate * 100).toFixed(0)}%</Text>
          </Card.Content>
        </Card>
      </View>

      {/* 3. Bed Occupancy */}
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
            <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>Empty</Text>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>50 Capacity</Text>
          </View>
        </Card.Content>
      </Card>

      {/* 4. Staff Activity */}
      <Card style={[styles.mainCard, { backgroundColor: theme.colors.card }]}>
        <List.Section>
          <List.Subheader style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Staff Activity (Global)</List.Subheader>
          {stats.staffActivity.length === 0 ? (
            <Text style={[styles.emptyText, {color: theme.colors.textSecondary}]}>No data found for this facility.</Text>
          ) : (
            stats.staffActivity.map((staff, i) => (
              <View key={i}>
                <List.Item
                  title={staff.name}
                  titleStyle={{ color: theme.colors.text, fontWeight: 'bold' }}
                  description={`${staff.count} Triage Assessments recorded`}
                  descriptionStyle={{ color: theme.colors.textSecondary }}
                  left={props => <List.Icon {...props} icon="account-circle" color={theme.colors.primary} />}
                />
                {i < stats.staffActivity.length - 1 && <Divider style={{backgroundColor: theme.colors.border}} />}
              </View>
            ))
          )}
        </List.Section>
      </Card>

      {/* 5. Insight Card */}
      <Card style={[styles.insightCard, { backgroundColor: theme.mode === 'dark' ? '#1e3a5f' : '#eff6ff' }]}>
        <Card.Content>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 4}}>
            <IconButton icon="lightbulb-on" iconColor={theme.colors.primary} size={18} style={{margin:0, marginRight: 4}} />
            <Text style={{ fontWeight: 'bold', color: theme.colors.primary }}>Operational Insight</Text>
          </View>
          <Text style={{ color: theme.colors.text, fontSize: 13 }}>
            Current census is {stats.totalPatients}. 
            {stats.emergencyRate > 0.4 ? " Critical emergency load detected. Shift staff to ER." : " Facility is running at stable levels."}
          </Text>
        </Card.Content>
      </Card>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {Platform.OS === 'web' ? (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {renderContent}
          <View style={{ height: 100 }} />
        </div>
      ) : (
        <ScrollView 
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {renderContent}
          <View style={{ height: 100 }} />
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
  statCard: { flex: 1, borderRadius: 12, elevation: 2 },
  statLabel: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1 },
  statValue: { fontSize: 28, fontWeight: 'bold', marginTop: 4 },
  chartCard: { marginBottom: 12, borderRadius: 12, elevation: 2 },
  progressBar: { height: 12, borderRadius: 6 },
  legend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  mainCard: { borderRadius: 12, marginBottom: 12, elevation: 2 },
  insightCard: { borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#2563eb' },
  emptyText: { padding: 20, textAlign: 'center' },
});