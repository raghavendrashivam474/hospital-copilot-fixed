import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Platform, Animated } from 'react-native';
import { Card, Button, Portal, Modal } from 'react-native-paper'; // <--- Added Portal, Modal
import { getAllPatients, getRecentTriageAssessments } from '../database/db';
import { initDatabase } from '../database/schema'; 
import { addSampleData } from '../database/sampleData';
import { useTheme } from '../context/ThemeContext'; 
import { DashboardSkeleton } from '../components/Skeleton';

export default function DashboardScreen({ navigation, currentUser }) {
  const { theme } = useTheme(); 
  const [stats, setStats] = useState({
    totalPatients: 0,
    admitted: 0,
    icu: 0,
    emergency: 0,
  });
  const [recentTriage, setRecentTriage] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // --- NEW: State for Modal ---
  const [selectedItem, setSelectedItem] = useState(null);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    const setup = async () => {
      try {
        addSampleData(Platform);
        await initDatabase();
        await loadDashboardData();
      } catch (e) {
        console.error("Setup error:", e);
      }
    };
    setup();
  }, []);

  useEffect(() => {
    if (!loading) {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]).start();
    }
  }, [loading]);

  const loadDashboardData = async () => {
    try {
      const patients = await getAllPatients();
      const triageData = await getRecentTriageAssessments();
      
      setStats({
        totalPatients: patients.length,
        admitted: patients.filter(p => p.status === 'admitted').length,
        icu: patients.filter(p => p.status === 'icu').length,
        emergency: patients.filter(p => p.status === 'emergency').length,
      });
      
      setRecentTriage(triageData.slice(0, 2)); 
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  // --- Helpers for Modal ---
  const getActionForLevel = (level) => {
    const actions = { 
      1: 'Immediate resuscitation — activate code team', 
      2: 'Immediate physician assessment required', 
      3: 'Physician assessment within 30 minutes', 
      4: 'Assessment within 1-2 hours', 
      5: 'Standard queue — may wait or redirect' 
    };
    return actions[level] || 'Unknown';
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <DashboardSkeleton />
      </View>
    );
  }

  // --- SUB-COMPONENTS ---
  const StatCard = ({ title, value, color, icon, delay }) => {
    const scaleAnim = useRef(new Animated.Value(0.8)).current;
    useEffect(() => {
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, delay, useNativeDriver: true }).start();
    }, []);
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }], width: '47%' }}>
        <Card style={[styles.statCard, { backgroundColor: theme.colors.card, borderLeftColor: color }]}>
          <Card.Content>
            <Text style={styles.statIcon}>{icon}</Text>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{value}</Text>
            <Text style={[styles.statTitle, { color: theme.colors.textSecondary }]}>{title}</Text>
          </Card.Content>
        </Card>
      </Animated.View>
    );
  };

  const ActionButton = ({ label, icon, onPress, delay }) => {
    const scaleAnim = useRef(new Animated.Value(0)).current;
    useEffect(() => {
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, delay, useNativeDriver: true }).start();
    }, []);
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }], width: '47%' }}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: theme.mode === 'dark' ? '#1e3a5f' : '#eff6ff' }]} 
          onPress={onPress} activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>{icon}</Text>
          <Text style={[styles.actionLabel, { color: theme.colors.primary }]}>{label}</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const content = (
    <View style={styles.content}>
      {/* Welcome Section */}
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        <Card style={[styles.welcomeCard, { backgroundColor: theme.colors.primary }]}>
          <Card.Content>
            <Text style={styles.welcomeText}>👋 Welcome back,</Text>
            <Text style={styles.welcomeName}>{currentUser?.fullName || 'User'}</Text>
            <Text style={styles.welcomeRole}>
              {currentUser?.role?.toUpperCase()} • {currentUser?.specialization || 'Hospital Copilot'}
            </Text>
          </Card.Content>
        </Card>
      </Animated.View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard title="Total Patients" value={stats.totalPatients} color="#3b82f6" icon="👥" delay={100} />
        <StatCard title="Admitted" value={stats.admitted} color="#8b5cf6" icon="🏥" delay={200} />
        <StatCard title="ICU" value={stats.icu} color="#ef4444" icon="❤️" delay={300} />
        <StatCard title="Emergency" value={stats.emergency} color="#f59e0b" icon="🚨" delay={400} />
      </View>

      {/* Quick Actions */}
      <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <ActionButton label="Patients" icon="📋" onPress={() => navigation.navigate('Patients')} delay={100} />
            <ActionButton label="AI Assistant" icon="🤖" onPress={() => navigation.navigate('AIAssistant')} delay={200} />
            <ActionButton label="Triage" icon="🚑" onPress={() => navigation.navigate('Triage')} delay={300} />
            <ActionButton label="Settings" icon="⚙️" onPress={() => navigation.navigate('Settings')} delay={400} />
          </View>
        </Card.Content>
      </Card>

      {/* Recent Triage */}
      <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>Recent Triage</Text>
            <Button 
              mode="text" 
              compact 
              textColor={theme.colors.primary}
              onPress={() => navigation.navigate('TriageHistory')} 
            >
              View History
            </Button>
          </View>
          
          <View style={{ height: 10 }} />

          {recentTriage.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.colors.textMuted }]}>No recent assessments</Text>
          ) : (
            recentTriage.map((item, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.7}
                onPress={() => setSelectedItem(item)} // <--- CLICK TO OPEN MODAL
              >
                <Animated.View 
                  style={[styles.triageItem, { backgroundColor: theme.mode === 'dark' ? '#374151' : '#f9fafb' }]}
                >
                  <View style={[styles.triageBadge, { backgroundColor: getTriageColor(item.triage_level) }]}>
                    <Text style={styles.triageBadgeText}>L{item.triage_level}</Text>
                  </View>
                  <View style={styles.triageInfo}>
                    <Text style={[styles.triageComplaint, { color: theme.colors.text }]} numberOfLines={1}>
                      {item.chief_complaint}
                    </Text>
                    <Text style={[styles.triageTime, { color: theme.colors.textMuted }]}>
                      {new Date(item.assessed_at).toLocaleString()}
                    </Text>
                  </View>
                </Animated.View>
              </TouchableOpacity>
            ))
          )}
        </Card.Content>
      </Card>

      <View style={{ height: 40 }} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* --- DETAILS MODAL --- */}
      <Portal>
        <Modal 
          visible={!!selectedItem} 
          onDismiss={() => setSelectedItem(null)} 
          contentContainerStyle={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}
        >
          {selectedItem && (
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
                <View style={[styles.badgeLarge, { backgroundColor: getTriageColor(selectedItem.triage_level) }]}>
                  <Text style={styles.badgeTextLarge}>L{selectedItem.triage_level}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalDate, { color: theme.colors.textSecondary }]}>
                    {new Date(selectedItem.assessed_at).toLocaleString()}
                  </Text>
                  <Text style={[styles.modalBy, { color: theme.colors.textMuted }]}>
                    Assessed by: {selectedItem.assessed_by || 'Unknown'}
                  </Text>
                </View>
              </View>

              <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>🚑 CHIEF COMPLAINT</Text>
              <Text style={[styles.bodyText, { color: theme.colors.text }]}>{selectedItem.chief_complaint}</Text>

              <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>🩺 ACTION</Text>
              <Text style={[styles.bodyText, { color: theme.colors.text }]}>
                {getActionForLevel(selectedItem.triage_level)}
              </Text>

              <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>⚠️ REASONING</Text>
              <Text style={[styles.bodyText, { color: theme.colors.text }]}>{selectedItem.reasoning}</Text>

              <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>📊 VITALS</Text>
              {selectedItem.vitals ? (
                <View style={styles.vitalsGrid}>
                  {Object.entries(JSON.parse(selectedItem.vitals)).map(([key, value]) => (
                    value ? (
                      <View key={key} style={[styles.vitalChip, { backgroundColor: theme.colors.background }]}>
                        <Text style={[styles.vitalLabel, { color: theme.colors.textSecondary }]}>{key.toUpperCase()}</Text>
                        <Text style={[styles.vitalValue, { color: theme.colors.text }]}>{value}</Text>
                      </View>
                    ) : null
                  ))}
                </View>
              ) : (
                <Text style={{ color: theme.colors.textMuted }}>No vitals recorded</Text>
              )}

              <Button mode="contained" onPress={() => setSelectedItem(null)} style={{ marginTop: 24, backgroundColor: theme.colors.primary }}>
                Close
              </Button>
            </ScrollView>
          )}
        </Modal>
      </Portal>

      {/* --- MAIN SCROLLVIEW --- */}
      {Platform.OS === 'web' ? (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {content}
        </div>
      ) : (
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
          {content}
        </ScrollView>
      )}
    </View>
  );
}

const getTriageColor = (level) => {
  const colors = { 1: '#dc2626', 2: '#f97316', 3: '#eab308', 4: '#22c55e', 5: '#3b82f6' };
  return colors[level] || '#6b7280';
};

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    ...(Platform.OS === 'web' && { height: '100vh', maxHeight: '100vh', overflow: 'hidden' }),
  },
  content: { padding: 12 },
  welcomeCard: { marginBottom: 16, borderRadius: 16 },
  welcomeText: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  welcomeName: { color: 'white', fontSize: 24, fontWeight: 'bold', marginTop: 4 },
  welcomeRole: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  statCard: { borderLeftWidth: 4, borderRadius: 12 },
  statIcon: { fontSize: 28, marginBottom: 8 },
  statValue: { fontSize: 28, fontWeight: 'bold' },
  statTitle: { fontSize: 12, marginTop: 4 },
  card: { marginBottom: 12, borderRadius: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionButton: { padding: 16, borderRadius: 12, alignItems: 'center' },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: 14, fontWeight: '600' },
  triageItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 8 },
  triageBadge: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  triageBadgeText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  triageInfo: { flex: 1 },
  triageComplaint: { fontSize: 14, fontWeight: '600' },
  triageTime: { fontSize: 12, marginTop: 2 },
  emptyText: { textAlign: 'center', fontSize: 14, padding: 20 },
  
  // MODAL STYLES (Copied from History Screen)
  modalContainer: { margin: 20, borderRadius: 16, padding: 20, maxHeight: '80%' },
  modalScroll: { paddingBottom: 20 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1 },
  badgeLarge: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  badgeTextLarge: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  modalDate: { fontSize: 16, fontWeight: 'bold' },
  modalBy: { fontSize: 12, marginTop: 4 },
  sectionHeader: { fontSize: 12, fontWeight: 'bold', marginTop: 16, marginBottom: 4, letterSpacing: 1 },
  bodyText: { fontSize: 15, lineHeight: 22 },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vitalChip: { padding: 8, borderRadius: 8, minWidth: '30%', alignItems: 'center' },
  vitalLabel: { fontSize: 10, fontWeight: 'bold' },
  vitalValue: { fontSize: 16, fontWeight: 'bold', marginTop: 2 },
});