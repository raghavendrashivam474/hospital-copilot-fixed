import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { TextInput, Button, Text, Card } from 'react-native-paper';
import { addVitalSigns } from '../database/db';
import { getCurrentUser } from '../services/authService';
import { useTheme } from '../context/ThemeContext';

export default function VitalsScreen({ route, navigation }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const { patientId } = route.params;
  const [step, setStep] = useState(1);
  const [vitals, setVitals] = useState({ heartRate: '', bpSystolic: '', bpDiastolic: '', temperature: '', oxygenSaturation: '', respiratoryRate: '', painLevel: '', weight: '', notes: '' });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      // --- UPDATED: Pass Hospital ID ---
      await addVitalSigns({
        patientId, ...vitals, recordedBy: currentUser.fullName
      }, currentUser.id, currentUser.hospitalId);
      setStep(3);
    } catch (error) { Alert.alert('Error', 'Failed to save'); } finally { setLoading(false); }
  };

  const inputStyle = { backgroundColor: theme.colors.inputBg, marginBottom: 14 };

  if (step === 1) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.textSecondary, textAlign: 'center', marginBottom: 8 }}>Step 1 of 2</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>❤️ Basic Vitals</Text>
        <View style={styles.row}>
          <TextInput mode="outlined" label="HR" keyboardType="numeric" value={vitals.heartRate} onChangeText={(t) => setVitals({...vitals, heartRate: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
          <TextInput mode="outlined" label="SpO2" keyboardType="numeric" value={vitals.oxygenSaturation} onChangeText={(t) => setVitals({...vitals, oxygenSaturation: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
        </View>
        <View style={styles.row}>
          <TextInput mode="outlined" label="BP Sys" keyboardType="numeric" value={vitals.bpSystolic} onChangeText={(t) => setVitals({...vitals, bpSystolic: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
          <TextInput mode="outlined" label="BP Dia" keyboardType="numeric" value={vitals.bpDiastolic} onChangeText={(t) => setVitals({...vitals, bpDiastolic: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
        </View>
        <TextInput mode="outlined" label="Temp (°C)" keyboardType="numeric" value={vitals.temperature} onChangeText={(t) => setVitals({...vitals, temperature: t})} style={inputStyle} dense textColor={theme.colors.text} />
        <View style={styles.buttonRow}><Button mode="outlined" onPress={() => navigation.goBack()} style={{ flex: 1 }}>Cancel</Button><Button mode="contained" onPress={() => setStep(2)} style={{ flex: 1, backgroundColor: theme.colors.primary }}>Next</Button></View>
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.textSecondary, textAlign: 'center', marginBottom: 8 }}>Step 2 of 2</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>📊 Additional Info</Text>
        <TextInput mode="outlined" label="Resp Rate" keyboardType="numeric" value={vitals.respiratoryRate} onChangeText={(t) => setVitals({...vitals, respiratoryRate: t})} style={inputStyle} dense textColor={theme.colors.text} />
        <TextInput mode="outlined" label="Weight (kg)" keyboardType="numeric" value={vitals.weight} onChangeText={(t) => setVitals({...vitals, weight: t})} style={inputStyle} dense textColor={theme.colors.text} />
        <TextInput mode="outlined" label="Notes" value={vitals.notes} onChangeText={(t) => setVitals({...vitals, notes: t})} style={inputStyle} multiline numberOfLines={2} textColor={theme.colors.text} />
        <View style={styles.buttonRow}><Button mode="outlined" onPress={() => setStep(1)} style={{ flex: 1 }}>Back</Button><Button mode="contained" onPress={handleSave} loading={loading} style={{ flex: 1, backgroundColor: theme.colors.success }}>Save</Button></View>
      </View>
    );
  }

  return (
    <View style={[styles.containerCenter, { backgroundColor: theme.colors.background }]}>
      <Text style={{ fontSize: 60 }}>✅</Text>
      <Text style={[styles.title, { color: theme.colors.success, marginTop: 10 }]}>Recorded!</Text>
      <Button mode="contained" onPress={() => navigation.navigate('PatientDetail', { patientId })} style={{ width: '100%', backgroundColor: theme.colors.primary, marginBottom: 10 }}>Back to Patient</Button>
      <Button mode="outlined" onPress={() => navigation.navigate('Dashboard')} style={{ width: '100%', borderColor: theme.colors.primary }} textColor={theme.colors.primary}>Dashboard</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  containerCenter: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1 },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 'auto' },
});