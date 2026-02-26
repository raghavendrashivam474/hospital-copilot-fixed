// src/screens/PatientDetailScreen.js
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Platform, ScrollView } from 'react-native';
import { Card, Text, Button, Chip } from 'react-native-paper';
import { getPatientById, getPatientVitals } from '../database/db';

export default function PatientDetailScreen({ route, navigation }) {
  const { patientId } = route.params;
  const [patient, setPatient] = useState(null);
  const [vitals, setVitals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatientData();
    const unsubscribe = navigation.addListener('focus', loadPatientData);
    return unsubscribe;
  }, [navigation, patientId]);

  const loadPatientData = async () => {
    try {
      const patientData = await getPatientById(patientId);
      const vitalsData = await getPatientVitals(patientId);
      setPatient(patientData);
      setVitals(vitalsData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load patient data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      admitted: '#8b5cf6',
      outpatient: '#3b82f6',
      emergency: '#f59e0b',
      icu: '#ef4444',
      discharged: '#10b981',
    };
    return colors[status] || '#6b7280';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!patient) return null;

  const allergies = patient.allergies ? JSON.parse(patient.allergies) : [];
  const latestVitals = vitals.length > 0 ? vitals[0] : null;

  return (
    <View style={styles.container}>
      <View style={styles.scrollWrapper}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          {/* Header */}
          <Card style={styles.headerCard}>
            <Card.Content>
              <View style={styles.headerRow}>
                <View>
                  <Text style={styles.patientName}>{patient.first_name} {patient.last_name}</Text>
                  <Text style={styles.mrn}>{patient.mrn}</Text>
                </View>
                <Chip style={[styles.statusChip, { backgroundColor: getStatusColor(patient.status) }]} textStyle={styles.statusText}>
                  {patient.status.toUpperCase()}
                </Chip>
              </View>
            </Card.Content>
          </Card>

          {/* Info Grid */}
          <View style={styles.infoGrid}>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>📅 DOB</Text>
              <Text style={styles.infoValue}>{new Date(patient.date_of_birth).toLocaleDateString()}</Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>⚧ Gender</Text>
              <Text style={styles.infoValue}>{patient.gender}</Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>🩸 Blood</Text>
              <Text style={styles.infoValue}>{patient.blood_type || 'N/A'}</Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>📞 Phone</Text>
              <Text style={styles.infoValue}>{patient.phone || 'N/A'}</Text>
            </View>
          </View>

          {/* Location */}
          {patient.ward && (
            <Card style={styles.wardCard}>
              <Card.Content>
                <Text style={styles.wardLabel}>🏥 Location: <Text style={styles.wardValue}>{patient.ward}</Text></Text>
                {patient.bed_number && <Text style={styles.bedValue}>Bed: {patient.bed_number}</Text>}
              </Card.Content>
            </Card>
          )}

          {/* Vitals Section */}
          <Card style={styles.vitalsCard}>
            <Card.Content>
              {/* Header with History Button */}
              <View style={styles.vitalsHeader}>
                <Text style={styles.vitalsTitle}>📊 Vitals</Text>
                <Button 
                  mode="text" 
                  compact 
                  uppercase={false}
                  onPress={() => navigation.navigate('VitalsHistory', { patientId })}
                >
                  View History
                </Button>
              </View>

              {latestVitals ? (
                <>
                  <Text style={styles.vitalsTime}>Latest: {new Date(latestVitals.recorded_at).toLocaleString()}</Text>
                  <View style={styles.vitalsGrid}>
                    <VitalItem label="HR" value={latestVitals.heart_rate} unit="bpm" />
                    <VitalItem label="BP" value={latestVitals.bp_systolic ? `${latestVitals.bp_systolic}/${latestVitals.bp_diastolic}` : null} />
                    <VitalItem label="SpO2" value={latestVitals.oxygen_saturation} unit="%" />
                    <VitalItem label="Temp" value={latestVitals.temperature} unit="°C" />
                  </View>
                </>
              ) : (
                <View style={styles.emptyVitals}>
                  <Text style={styles.emptyText}>No vitals recorded yet</Text>
                  <Button mode="outlined" compact onPress={() => navigation.navigate('Vitals', { patientId })}>
                    Record Now
                  </Button>
                </View>
              )}
            </Card.Content>
          </Card>

          {/* Actions */}
          <View style={styles.buttonContainer}>
            <Button mode="contained" onPress={() => navigation.navigate('Vitals', { patientId })} style={styles.actionButton}>
              Record Vitals
            </Button>
            <Button mode="outlined" onPress={() => navigation.navigate('AIAssistant', { patientId })} style={styles.outlineButton}>
              AI Assistant
            </Button>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </View>
  );
}

const VitalItem = ({ label, value, unit }) => {
  if (!value) return null;
  return (
    <View style={styles.vitalItem}>
      <Text style={styles.vitalValue}>{value} <Text style={{fontSize: 12, fontWeight: 'normal'}}>{unit}</Text></Text>
      <Text style={styles.vitalLabel}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  scrollWrapper: { flex: 1, ...(Platform.OS === 'web' && { overflow: 'hidden' }) },
  scrollContent: { padding: 12, ...(Platform.OS === 'web' && { overflowY: 'auto', height: '100%' }) },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerCard: { backgroundColor: 'white', marginBottom: 12, borderRadius: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  patientName: { fontSize: 20, fontWeight: 'bold', color: '#1f2937' },
  mrn: { fontSize: 13, color: '#6b7280' },
  statusChip: { height: 26 },
  statusText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  infoBox: { backgroundColor: 'white', padding: 10, borderRadius: 8, flex: 1, minWidth: '45%' },
  infoLabel: { fontSize: 10, color: '#6b7280', textTransform: 'uppercase' },
  infoValue: { fontSize: 14, fontWeight: '600', color: '#1f2937' },
  wardCard: { backgroundColor: '#eff6ff', marginBottom: 12 },
  wardLabel: { fontSize: 12, color: '#1e40af' },
  wardValue: { fontWeight: 'bold' },
  vitalsCard: { backgroundColor: 'white', marginBottom: 20, borderRadius: 12 },
  vitalsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  vitalsTitle: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  vitalsTime: { fontSize: 11, color: '#6b7280', marginBottom: 12, fontStyle: 'italic' },
  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, backgroundColor: '#f9fafb', padding: 12, borderRadius: 8 },
  vitalItem: { minWidth: '20%' },
  vitalValue: { fontSize: 18, fontWeight: 'bold', color: '#2563eb' },
  vitalLabel: { fontSize: 11, color: '#6b7280' },
  emptyVitals: { alignItems: 'center', padding: 10 },
  emptyText: { color: '#9ca3af', marginBottom: 8 },
  buttonContainer: { gap: 10 },
  actionButton: { backgroundColor: '#2563eb' },
  outlineButton: { borderColor: '#2563eb' },
});