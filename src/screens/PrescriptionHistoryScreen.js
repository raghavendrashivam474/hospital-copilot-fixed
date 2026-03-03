import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, Linking, TouchableOpacity } from 'react-native';
import { Card, Text, Divider, ActivityIndicator, IconButton } from 'react-native-paper';
import { getPatientPrescriptions, getPatientById } from '../database/db';
import { useTheme } from '../context/ThemeContext';
import { getCurrentUser } from '../services/authService';

export default function PrescriptionHistoryScreen({ route }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const { patientId } = route.params;
  const [prescriptions, setPrescriptions] = useState([]);
  const [patientName, setPatientName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const patient = await getPatientById(patientId);
        if (patient) setPatientName(`${patient.first_name} ${patient.last_name}`);

        const allPresc = await getPatientPrescriptions(patientId);
        
        // Filter last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recent = allPresc.filter(p => new Date(p.prescribed_at) >= sevenDaysAgo);
        setPrescriptions(recent);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [patientId]);

  const shareToWhatsApp = (p) => {
    const msg = `*🏥 SwasthyaSathi - MEDICATION LOG*\n--------------------------\n*Patient:* ${patientName}\n*Medicine:* ${p.medicine_name}\n*Dose:* ${p.dosage}\n*Freq:* ${p.frequency}\n*Date:* ${new Date(p.prescribed_at).toLocaleDateString()}\n--------------------------\n_Shared by: ${currentUser.fullName}_`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={theme.colors.primary} /></View>;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>💊 Prescription History</Text>
        <Text style={{ color: theme.colors.textSecondary }}>{patientName} (Last 7 Days)</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {prescriptions.length === 0 ? (
          <Text style={{ textAlign: 'center', color: theme.colors.textMuted, marginTop: 20 }}>No prescriptions in the last 7 days.</Text>
        ) : (
          prescriptions.map((p, i) => (
            <Card key={i} style={[styles.card, { backgroundColor: theme.colors.card }]}>
              <Card.Content>
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.date, { color: theme.colors.textSecondary }]}>{new Date(p.prescribed_at).toLocaleString()}</Text>
                    <Text style={[styles.medName, { color: theme.colors.text }]}>{p.medicine_name} ({p.dosage})</Text>
                    <Text style={[styles.medDetail, { color: theme.colors.primary }]}>{p.frequency} | {p.duration}</Text>
                    {p.instructions && <Text style={[styles.instr, { color: theme.colors.textSecondary }]}>Note: {p.instructions}</Text>}
                  </View>
                  <IconButton icon="whatsapp" iconColor="#25D366" size={24} onPress={() => shareToWhatsApp(p)} />
                </View>
              </Card.Content>
            </Card>
          ))
        )}
        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  card: { marginBottom: 12, borderRadius: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  date: { fontSize: 10, marginBottom: 4 },
  medName: { fontSize: 16, fontWeight: 'bold' },
  medDetail: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  instr: { fontSize: 12, marginTop: 4, fontStyle: 'italic' }
});