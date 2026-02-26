import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { Card, Text, Divider, ActivityIndicator, Portal, Modal, Button } from 'react-native-paper';
import { getRecentTriageAssessments } from '../database/db';
import { useTheme } from '../context/ThemeContext';

export default function TriageHistoryScreen() {
  const { theme } = useTheme();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null); // For modal

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await getRecentTriageAssessments();
      setHistory(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getTriageColor = (level) => {
    const colors = { 1: '#dc2626', 2: '#f97316', 3: '#eab308', 4: '#22c55e', 5: '#3b82f6' };
    return colors[level] || '#6b7280';
  };

  const getActionForLevel = (level) => {
    // Reusing logic from TriageScreen (ideally this should be in a utility file)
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
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const ScrollWrapper = ({ children }) => {
    if (Platform.OS === 'web') {
      return <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>{children}</div>;
    }
    return <ScrollView contentContainerStyle={{ padding: 16 }}>{children}</ScrollView>;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Detail Modal */}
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

              <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>📊 VITALS SNAPSHOT</Text>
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

      {/* Main List */}
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>🚨 Triage History</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{history.length} records found</Text>
      </View>

      <ScrollWrapper>
        {history.length === 0 ? (
          <Text style={{ textAlign: 'center', color: theme.colors.textMuted, marginTop: 20 }}>No history available</Text>
        ) : (
          history.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              activeOpacity={0.7}
              onPress={() => setSelectedItem(item)} // OPEN MODAL
            >
              <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
                <Card.Content>
                  <View style={styles.cardHeader}>
                    <View style={[styles.badge, { backgroundColor: getTriageColor(item.triage_level) }]}>
                      <Text style={styles.badgeText}>L{item.triage_level}</Text>
                    </View>
                    <View style={styles.headerInfo}>
                      <Text style={[styles.date, { color: theme.colors.text }]}>
                        {new Date(item.assessed_at).toLocaleDateString()}
                      </Text>
                      <Text style={[styles.complaintPreview, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                        {item.chief_complaint}
                      </Text>
                    </View>
                    <Text style={{ color: theme.colors.primary, fontSize: 12 }}>View →</Text>
                  </View>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollWrapper>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, borderBottomWidth: 1 },
  title: { fontSize: 20, fontWeight: 'bold' },
  subtitle: { fontSize: 13, marginTop: 4 },
  card: { marginBottom: 12, borderRadius: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  badge: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  badgeText: { color: 'white', fontWeight: 'bold' },
  headerInfo: { flex: 1 },
  date: { fontWeight: 'bold', fontSize: 14 },
  complaintPreview: { fontSize: 12, marginTop: 2 },
  
  // Modal Styles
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