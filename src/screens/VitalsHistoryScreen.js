import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform } from 'react-native';
import { Card, Text, Divider, ActivityIndicator } from 'react-native-paper';
import { getPatientVitals, getPatientById } from '../database/db';

export default function VitalsHistoryScreen({ route, navigation }) {
  const { patientId } = route.params;
  const [vitalsList, setVitalsList] = useState([]);
  const [patientName, setPatientName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const patient = await getPatientById(patientId);
        const vitals = await getPatientVitals(patientId);
        if (patient) setPatientName(`${patient.first_name} ${patient.last_name}`);
        setVitalsList(vitals);
      } catch (error) {
        console.error('Error loading history:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [patientId]);

  // Web scroll wrapper
  const ScrollContainer = ({ children }) => {
    if (Platform.OS === 'web') {
      return (
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, height: '100%' }}>
          {children}
        </div>
      );
    }
    return (
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {children}
      </ScrollView>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10 }}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Vitals History</Text>
        <Text style={styles.subTitle}>{patientName}</Text>
        <Text style={styles.count}>{vitalsList.length} records found</Text>
      </View>

      <ScrollContainer>
        {vitalsList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No vitals recorded yet.</Text>
          </View>
        ) : (
          vitalsList.map((record, index) => (
            <Card key={index} style={styles.card}>
              <Card.Content>
                <View style={styles.cardHeader}>
                  <Text style={styles.date}>
                    {new Date(record.recorded_at).toLocaleDateString()}
                  </Text>
                  <Text style={styles.time}>
                    {new Date(record.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                
                <Divider style={styles.divider} />

                <View style={styles.grid}>
                  <VitalItem label="HR" value={record.heart_rate} unit="bpm" />
                  <VitalItem label="BP" value={record.bp_systolic ? `${record.bp_systolic}/${record.bp_diastolic}` : null} unit="mmHg" />
                  <VitalItem label="Temp" value={record.temperature} unit="°C" />
                  <VitalItem label="SpO2" value={record.oxygen_saturation} unit="%" />
                  <VitalItem label="Resp" value={record.respiratory_rate} unit="/min" />
                  <VitalItem label="Pain" value={record.pain_level} unit="/10" />
                  <VitalItem label="Weight" value={record.weight} unit="kg" />
                </View>

                {record.notes ? (
                  <View style={styles.notesBox}>
                    <Text style={styles.notesLabel}>Notes:</Text>
                    <Text style={styles.notesText}>{record.notes}</Text>
                  </View>
                ) : null}
              </Card.Content>
            </Card>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollContainer>
    </View>
  );
}

const VitalItem = ({ label, value, unit }) => {
  if (!value) return null;
  return (
    <View style={styles.gridItem}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>
        {value} <Text style={styles.unit}>{unit}</Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    ...(Platform.OS === 'web' && { height: '100vh', overflow: 'hidden' }),
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1f2937' },
  subTitle: { fontSize: 14, color: '#4b5563', marginTop: 4 },
  count: { fontSize: 12, color: '#2563eb', marginTop: 4 },
  card: { marginBottom: 12, backgroundColor: 'white', borderRadius: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontWeight: 'bold', fontSize: 16, color: '#1f2937' },
  time: { fontSize: 12, color: '#6b7280' },
  divider: { marginVertical: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridItem: { minWidth: '30%', marginBottom: 8 },
  label: { fontSize: 10, color: '#6b7280', textTransform: 'uppercase', fontWeight: 'bold' },
  value: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  unit: { fontSize: 11, color: '#9ca3af', fontWeight: 'normal' },
  notesBox: { marginTop: 8, padding: 8, backgroundColor: '#f9fafb', borderRadius: 6 },
  notesLabel: { fontSize: 11, fontWeight: 'bold', color: '#6b7280' },
  notesText: { fontSize: 13, color: '#374151' },
  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyText: { color: '#6b7280', fontSize: 16 },
});