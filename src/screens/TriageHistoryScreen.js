import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, TouchableOpacity, Linking } from 'react-native';
import { Card, Text, Divider, ActivityIndicator, Portal, Modal, Button, IconButton, Checkbox, FAB } from 'react-native-paper';
import { getRecentTriageAssessments } from '../database/db';
import { useTheme } from '../context/ThemeContext';
import { getCurrentUser } from '../services/authService';

export default function TriageHistoryScreen() {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      // Admin sees hospital-wide data, others see only their own
      const data = await getRecentTriageAssessments(currentUser.id, currentUser.role);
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
    const lvl = parseInt(level, 10);
    const actions = { 1: 'Immediate resuscitation', 2: 'Immediate assessment', 3: 'Assessment < 30 min', 4: 'Assessment < 1-2 hrs', 5: 'Standard queue' };
    return actions[lvl] || 'Standard assessment';
  };

  const parseVitals = (vitalsData) => {
    if (!vitalsData) return {};
    if (typeof vitalsData === 'object') return vitalsData;
    try { return JSON.parse(vitalsData); } catch (e) { return {}; }
  };

  const shareToWhatsApp = (items) => {
    if (!items || items.length === 0) return;
    let message = `*🏥 SwasthyaSathi TRIAGE REPORT*\n_Records: ${items.length}_\n\n`;
    items.forEach((item, idx) => {
      const v = parseVitals(item.vitals);
      message += `*#${idx + 1} L${item.triage_level}* | ${new Date(item.assessed_at).toLocaleDateString()}\n*By:* ${item.assessed_by}\n*Complaint:* ${item.chief_complaint}\n--------------------------\n`;
    });
    message += `_Shared by: ${currentUser.fullName}_`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`).catch(() => alert("WhatsApp not found"));
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  if (loading) return <View style={[styles.loadingContainer, {backgroundColor: theme.colors.background}]}><ActivityIndicator size="large" color={theme.colors.primary} /></View>;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      
      {/* --- MODAL POPUP (Cross-Platform Fix) --- */}
      <Portal>
        <Modal 
          visible={!!selectedItem} 
          onDismiss={() => setSelectedItem(null)} 
          contentContainerStyle={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}
        >
          {selectedItem && (
            <ScrollView contentContainerStyle={styles.modalScroll}>
               <ModalContent 
                  selectedItem={selectedItem} 
                  theme={theme} 
                  getTriageColor={getTriageColor} 
                  getActionForLevel={getActionForLevel} 
                  parseVitals={parseVitals} 
                  setSelectedItem={setSelectedItem} 
                />
            </ScrollView>
          )}
        </Modal>
      </Portal>

      {/* --- HEADER --- */}
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <View style={styles.headerTop}>
            <Text style={[styles.title, { color: theme.colors.text }]}>🚨 Triage History</Text>
            {selectedIds.length > 0 && <Button mode="text" onPress={() => setSelectedIds([])} textColor={theme.colors.danger}>Deselect</Button>}
        </View>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {currentUser.role === 'admin' ? '(Hospital Wide)' : '(Personal Records)'}
        </Text>
      </View>

      {/* --- SCROLLABLE LIST --- */}
      <ScrollView contentContainerStyle={{ padding: 12 }}>
          {history.length === 0 ? (
            <Text style={{ textAlign: 'center', color: theme.colors.textMuted, marginTop: 20 }}>No history available</Text>
          ) : (
            history.map((item, index) => {
              const itemKey = item.id || index;
              const isSelected = selectedIds.includes(itemKey);
              return (
                <Card key={itemKey} style={[styles.card, { backgroundColor: theme.colors.card }, isSelected && { borderColor: theme.colors.primary, borderWidth: 2 }]}>
                  <Card.Content style={styles.cardContent}>
                    <Checkbox.Android status={isSelected ? 'checked' : 'unchecked'} onPress={() => toggleSelect(itemKey)} color={theme.colors.primary} />
                    <TouchableOpacity style={styles.cardInfoArea} onPress={() => setSelectedItem(item)}>
                        <View style={[styles.badge, { backgroundColor: getTriageColor(item.triage_level) }]}><Text style={styles.badgeText}>L{item.triage_level}</Text></View>
                        <View style={styles.headerInfo}>
                            <Text style={[styles.date, { color: theme.colors.text }]}>{new Date(item.assessed_at).toLocaleDateString()}</Text>
                            <Text style={{ color: theme.colors.primary, fontSize: 11, fontWeight: 'bold' }}>By: {item.assessed_by}</Text>
                            <Text style={[styles.complaintPreview, { color: theme.colors.textSecondary }]} numberOfLines={1}>{item.chief_complaint}</Text>
                        </View>
                    </TouchableOpacity>
                    <IconButton icon="whatsapp" iconColor="#25D366" size={24} onPress={() => shareToWhatsApp([item])} />
                  </Card.Content>
                </Card>
              );
            })
          )}
          <View style={{ height: 100 }} />
      </ScrollView>

      {selectedIds.length > 0 && (
        <FAB style={[styles.fab, { backgroundColor: '#25D366' }]} icon="whatsapp" label={`Share Selected (${selectedIds.length})`} color="white" onPress={() => {
            const itemsToShare = history.filter((h, idx) => selectedIds.includes(h.id || idx));
            shareToWhatsApp(itemsToShare);
        }} />
      )}
    </View>
  );
}

const ModalContent = ({ selectedItem, theme, getTriageColor, getActionForLevel, parseVitals, setSelectedItem }) => {
  const vitalsObj = parseVitals(selectedItem.vitals);
  const hasVitals = vitalsObj && Object.keys(vitalsObj).length > 0;
  return (
    <View style={{ padding: 4 }}>
      <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
        <View style={[styles.badgeLarge, { backgroundColor: getTriageColor(selectedItem.triage_level) }]}><Text style={styles.badgeTextLarge}>L{selectedItem.triage_level}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.modalDate, { color: theme.colors.textSecondary }]}>{new Date(selectedItem.assessed_at).toLocaleString()}</Text>
          <Text style={[styles.modalBy, { color: theme.colors.textMuted }]}>By: {selectedItem.assessed_by || 'Unknown'}</Text>
        </View>
      </View>
      <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>🚑 CHIEF COMPLAINT</Text>
      <Text style={[styles.bodyText, { color: theme.colors.text }]}>{selectedItem.chief_complaint}</Text>
      <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>🩺 RECOMMENDED ACTION</Text>
      <Text style={[styles.bodyText, { color: theme.colors.text, fontWeight: 'bold' }]}>{getActionForLevel(selectedItem.triage_level)}</Text>
      <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>⚠️ REASONING</Text>
      <Text style={[styles.bodyText, { color: theme.colors.text }]}>{selectedItem.reasoning || "Standard protocol"}</Text>
      <Text style={[styles.sectionHeader, { color: theme.colors.primary }]}>📊 VITALS</Text>
      <View style={styles.vitalsGrid}>
        {hasVitals ? Object.entries(vitalsObj).map(([key, value]) => (
          value ? (
            <View key={key} style={[styles.vitalChip, { backgroundColor: theme.colors.background }]}>
              <Text style={[styles.vitalLabel, { color: theme.colors.textSecondary }]}>{key.toUpperCase()}</Text>
              <Text style={[styles.vitalValue, { color: theme.colors.text }]}>{value}</Text>
            </View>
          ) : null
        )) : <Text style={{color: theme.colors.textMuted}}>No vitals recorded</Text>}
      </View>
      <Button mode="contained" onPress={() => setSelectedItem(null)} style={{ marginTop: 24, backgroundColor: theme.colors.primary }}>Close</Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, borderBottomWidth: 1 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold' },
  subtitle: { fontSize: 13, marginTop: 4 },
  card: { marginBottom: 12, borderRadius: 12 },
  cardContent: { flexDirection: 'row', alignItems: 'center', paddingLeft: 0 },
  cardInfoArea: { flexDirection: 'row', alignItems: 'center', flex: 1, marginLeft: -8 },
  badge: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  badgeText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  headerInfo: { flex: 1 },
  date: { fontWeight: 'bold', fontSize: 14 },
  complaintPreview: { fontSize: 12, marginTop: 2 },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 20 },
  modalContainer: { margin: 20, borderRadius: 16, padding: 20, maxHeight: '80%' },
  modalScroll: { paddingBottom: 20 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1 },
  badgeLarge: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  badgeTextLarge: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  modalDate: { fontSize: 16, fontWeight: 'bold' },
  modalBy: { fontSize: 12, marginTop: 4 },
  sectionHeader: { fontSize: 12, fontWeight: 'bold', marginTop: 16, marginBottom: 4, letterSpacing: 1 },
  bodyText: { fontSize: 15, lineHeight: 22, marginBottom: 12 },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vitalChip: { padding: 8, borderRadius: 8, minWidth: '30%', alignItems: 'center' },
  vitalLabel: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  vitalValue: { fontSize: 16, fontWeight: 'bold', marginTop: 2 },
});