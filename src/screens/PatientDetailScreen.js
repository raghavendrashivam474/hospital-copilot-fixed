import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Platform, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Card, Text, Button, Chip, Divider, Portal, Modal, IconButton } from 'react-native-paper';
import { getPatientById, getPatientVitals, getPatientPrescriptions } from '../database/db';
import { useTheme } from '../context/ThemeContext';
import { getCurrentUser } from '../services/authService';

// Helper component for Vitals Card (Small items)
const VitalItem = ({ label, value, unit, theme }) => {
  if (!value) return null;
  return (
    <View style={styles.vitalItem}>
      <Text style={[styles.vitalValue, { color: theme.colors.primary }]}>
        {value} <Text style={{ fontSize: 12, fontWeight: 'normal', color: theme.colors.textSecondary }}>{unit}</Text>
      </Text>
      <Text style={[styles.vitalLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
    </View>
  );
};

// Helper component for Modal (Detailed boxes)
const VitalBox = ({ label, value, unit, theme }) => {
  if (!value) return null;
  return (
    <View style={[styles.vitalBox, { backgroundColor: theme.mode === 'dark' ? '#1e293b' : '#f3f4f6' }]}>
      <Text style={[styles.vitalBoxLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.vitalBoxValue, { color: theme.colors.primary }]}>{value} <Text style={{fontSize: 12, fontWeight: 'normal'}}>{unit}</Text></Text>
    </View>
  );
};

export default function PatientDetailScreen({ route, navigation }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const patientId = route.params?.patientId;

  const [patient, setPatient] = useState(null);
  const [vitals, setVitals] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVital, setSelectedVital] = useState(null); 

  useEffect(() => {
    if (patientId) {
      loadPatientData();
      const unsubscribe = navigation.addListener('focus', loadPatientData);
      return unsubscribe;
    } else {
      setLoading(false);
    }
  }, [navigation, patientId]);

  const loadPatientData = async () => {
    try {
      const patientData = await getPatientById(patientId);
      const vitalsData = await getPatientVitals(patientId);
      const prescData = await getPatientPrescriptions(patientId);
      setPatient(patientData);
      setVitals(vitalsData);
      setPrescriptions(prescData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const sharePrescription = (p) => {
    const msg = `*🏥 MEDICAL PRESCRIPTION*\n--------------------------\n*Patient:* ${patient.first_name} ${patient.last_name}\n*Medicine:* ${p.medicine_name}\n*Dose:* ${p.dosage}\n*Freq:* ${p.frequency}\n*Dur:* ${p.duration}\n--------------------------\n_Shared via SwasthyaSathi_`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  const getStatusColor = (status) => {
    const colors = { admitted: '#8b5cf6', outpatient: '#3b82f6', emergency: '#f59e0b', icu: '#ef4444', discharged: '#10b981' };
    return colors[status] || '#6b7280';
  };

  if (loading) return <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}><Text style={{ color: theme.colors.text }}>Loading...</Text></View>;
  if (!patientId || !patient) return <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}><Text style={{ color: theme.colors.text }}>Patient not found.</Text><Button mode="contained" onPress={() => navigation.goBack()}>Go Back</Button></View>;

  // --- ROBUST ALLERGY PARSING FIX ---
  let allergies = [];
  if (patient.allergies) {
    if (Array.isArray(patient.allergies)) {
      allergies = patient.allergies;
    } else if (typeof patient.allergies === 'string') {
      try {
        const parsed = JSON.parse(patient.allergies);
        allergies = Array.isArray(parsed) ? parsed : [parsed.toString()];
      } catch (e) {
        allergies = patient.allergies.split(',').map(a => a.trim()).filter(a => a !== "");
      }
    }
  }

  const recentVitals = vitals.slice(0, 2);

  const content = (
    <View style={styles.contentContainer}>
      <Card style={[styles.headerCard, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.patientName, { color: theme.colors.text }]}>{patient.first_name} {patient.last_name}</Text>
              <Text style={[styles.mrn, { color: theme.colors.textSecondary }]}>{patient.mrn}</Text>
            </View>
            <Chip style={[styles.statusChip, { backgroundColor: getStatusColor(patient.status) }]} textStyle={styles.statusText}>{patient.status ? patient.status.toUpperCase() : 'UNKNOWN'}</Chip>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.infoGrid}>
        <View style={[styles.infoBox, { backgroundColor: theme.colors.card }]}><Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>📅 DOB</Text><Text style={[styles.infoValue, { color: theme.colors.text }]}>{patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}</Text></View>
        <View style={[styles.infoBox, { backgroundColor: theme.colors.card }]}><Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>⚧ Gender</Text><Text style={[styles.infoValue, { color: theme.colors.text }]}>{patient.gender}</Text></View>
        <View style={[styles.infoBox, { backgroundColor: theme.colors.card }]}><Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>🩸 Blood</Text><Text style={[styles.infoValue, { color: theme.colors.text }]}>{patient.blood_type || 'N/A'}</Text></View>
        <View style={[styles.infoBox, { backgroundColor: theme.colors.card }]}><Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>📞 Phone</Text><Text style={[styles.infoValue, { color: theme.colors.text }]}>{patient.phone || 'N/A'}</Text></View>
      </View>

      {patient.ward && (
        <Card style={[styles.wardCard, { backgroundColor: theme.mode === 'dark' ? '#1e3a8a' : '#eff6ff' }]}>
          <Card.Content>
            <Text style={[styles.wardLabel, { color: theme.mode === 'dark' ? '#93c5fd' : '#1e40af' }]}>🏥 Location: <Text style={[styles.wardValue, { color: theme.mode === 'dark' ? 'white' : '#1e40af' }]}>{patient.ward}</Text></Text>
            {patient.bed_number && <Text style={[styles.bedValue, { color: theme.mode === 'dark' ? '#93c5fd' : '#1e40af' }]}>Bed: {patient.bed_number}</Text>}
          </Card.Content>
        </Card>
      )}

      {allergies.length > 0 && (
        <Card style={[styles.allergyCard, { backgroundColor: theme.mode === 'dark' ? '#422006' : '#fef3c7', borderColor: '#f59e0b' }]}>
          <Card.Content>
            <Text style={[styles.allergyTitle, { color: theme.mode === 'dark' ? '#fbbf24' : '#92400e' }]}>⚠️ Allergies</Text>
            <View style={styles.allergyChips}>{allergies.map((a, i) => <Chip key={i} style={[styles.allergyChip, { backgroundColor: theme.mode === 'dark' ? '#78350f' : '#fde68a' }]} textStyle={{ color: theme.mode === 'dark' ? '#fcd34d' : '#92400e', fontSize: 12 }}>{a}</Chip>)}</View>
          </Card.Content>
        </Card>
      )}

      <Card style={[styles.vitalsCard, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <View style={styles.vitalsHeader}>
            <Text style={[styles.vitalsTitle, { color: theme.colors.text }]}>📊 Recent Vitals</Text>
            <Button mode="text" compact onPress={() => navigation.navigate('VitalsHistory', { patientId })} textColor={theme.colors.primary}>View History</Button>
          </View>
          {recentVitals.length > 0 ? recentVitals.map((record, index) => (
            <TouchableOpacity key={index} activeOpacity={0.7} onPress={() => setSelectedVital(record)}>
              <View>
                <Text style={[styles.vitalsTime, { color: theme.colors.textSecondary }]}>{new Date(record.recorded_at).toLocaleString()}</Text>
                <View style={[styles.vitalsGrid, { backgroundColor: theme.mode === 'dark' ? '#374151' : '#f9fafb' }]}>
                  <VitalItem label="HR" value={record.heart_rate} unit="bpm" theme={theme} />
                  <VitalItem label="BP" value={record.bp_systolic ? `${record.bp_systolic}/${record.bp_diastolic}` : null} theme={theme} />
                  <VitalItem label="SpO2" value={record.oxygen_saturation} unit="%" theme={theme} />
                  <VitalItem label="Temp" value={record.temperature} unit="°C" theme={theme} />
                </View>
                {index < recentVitals.length - 1 && <Divider style={{ marginVertical: 12, backgroundColor: theme.colors.border }} />}
              </View>
            </TouchableOpacity>
          )) : <Text style={{ color: theme.colors.textMuted, fontStyle: 'italic' }}>No vitals recorded.</Text>}
        </Card.Content>
      </Card>

      <Card style={[styles.vitalsCard, { backgroundColor: theme.colors.card, marginTop: 12 }]}>
        <Card.Content>
          <View style={styles.vitalsHeader}>
            <Text style={[styles.vitalsTitle, { color: theme.colors.text }]}>💊 Medications</Text>
            <Button mode="text" compact onPress={() => navigation.navigate('AddPrescription', { patientId, patientName: `${patient.first_name} ${patient.last_name}` })} textColor={theme.colors.primary}>Prescribe</Button>
          </View>
          {prescriptions.length > 0 ? prescriptions.map((p, i) => (
            <View key={i} style={styles.prescRow}>
              <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 'bold', color: theme.colors.text }}>{p.medicine_name} {p.dosage ? `(${p.dosage})` : ''}</Text>
                  <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>{p.frequency} | {p.duration}</Text>
              </View>
              <IconButton icon="whatsapp" iconColor="#25D366" size={20} onPress={() => sharePrescription(p)} />
            </View>
          )) : <Text style={{ color: theme.colors.textMuted, fontStyle: 'italic' }}>No medications prescribed.</Text>}
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button mode="contained" icon="heart-pulse" onPress={() => navigation.navigate('Vitals', { patientId })} style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}>Record Vitals</Button>
        <Button mode="outlined" icon="robot" onPress={() => navigation.navigate('AIAssistant', { patientId })} style={[styles.outlineButton, { borderColor: theme.colors.primary, marginTop: 10 }]} textColor={theme.colors.primary}>AI Assistant</Button>
      </View>
      <View style={{ height: 120 }} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Portal>
        <Modal visible={!!selectedVital} onDismiss={() => setSelectedVital(null)} contentContainerStyle={[styles.modalContainer, { backgroundColor: theme.colors.surface }]}>
          {selectedVital && (
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}><Text style={[styles.modalTitle, { color: theme.colors.text }]}>📋 Vitals Details</Text><View><Text style={[styles.modalDate, { color: theme.colors.textSecondary }]}>{new Date(selectedVital.recorded_at).toLocaleDateString()}</Text></View></View>
              <View style={styles.fullVitalsGrid}>
                <VitalBox label="Heart Rate" value={selectedVital.heart_rate} unit="bpm" theme={theme} />
                <VitalBox label="Blood Pressure" value={selectedVital.bp_systolic ? `${selectedVital.bp_systolic}/${selectedVital.bp_diastolic}` : null} unit="mmHg" theme={theme} />
                <VitalBox label="Temperature" value={selectedVital.temperature} unit="°C" theme={theme} />
                <VitalBox label="SpO2" value={selectedVital.oxygen_saturation} unit="%" theme={theme} />
              </View>
              <Button mode="contained" onPress={() => setSelectedVital(null)} style={{ marginTop: 24, backgroundColor: theme.colors.primary }}>Close</Button>
            </ScrollView>
          )}
        </Modal>
      </Portal>
      {Platform.OS === 'web' ? (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflowY: 'auto', paddingBottom: 40 }}>{content}</div>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 0, flexGrow: 1 }}>{content}</ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentContainer: { padding: 12 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerCard: { marginBottom: 12, borderRadius: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  patientName: { fontSize: 20, fontWeight: 'bold' },
  statusChip: { height: 26 },
  statusText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  infoBox: { padding: 10, borderRadius: 8, flex: 1, minWidth: '45%' },
  infoLabel: { fontSize: 10, textTransform: 'uppercase' },
  infoValue: { fontSize: 14, fontWeight: '600' },
  wardCard: { marginBottom: 12, borderRadius: 12 },
  wardLabel: { fontSize: 12, fontWeight: 'bold' },
  wardValue: { fontWeight: 'bold' },
  bedValue: { fontSize: 12, marginTop: 2 },
  allergyCard: { marginBottom: 12, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#f59e0b', backgroundColor: '#fef3c7' },
  allergyTitle: { fontSize: 14, fontWeight: 'bold', color: '#92400e', marginBottom: 8 },
  allergyChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  allergyChip: { backgroundColor: '#fde68a', height: 26 },
  vitalsCard: { marginBottom: 12, borderRadius: 12 },
  vitalsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  vitalsTitle: { fontSize: 16, fontWeight: 'bold' },
  vitalsTime: { fontSize: 11, fontStyle: 'italic' },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, padding: 12, borderRadius: 8 },
  vitalItem: { minWidth: '20%' },
  vitalValue: { fontSize: 18, fontWeight: 'bold' },
  vitalLabel: { fontSize: 11 },
  prescRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  buttonContainer: { gap: 0, marginTop: 10 },
  actionButton: { backgroundColor: '#2563eb' },
  outlineButton: { },
  modalContainer: { margin: 20, borderRadius: 16, padding: 20, maxHeight: '85%' },
  modalScroll: { paddingBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, paddingBottom: 16, borderBottomWidth: 1 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  modalDate: { fontSize: 14, fontWeight: 'bold' },
  fullVitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  vitalBox: { width: '47%', padding: 12, borderRadius: 12, alignItems: 'center' },
  vitalBoxLabel: { fontSize: 10 },
  vitalBoxValue: { fontSize: 18, fontWeight: 'bold' }
});