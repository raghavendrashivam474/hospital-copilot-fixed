import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { TextInput, Button, Text, Card } from 'react-native-paper';
import { addVitalSigns } from '../database/db';
import { getCurrentUser } from '../services/authService'; // <--- Import
import { useTheme } from '../context/ThemeContext'; // <--- Import Theme

export default function VitalsScreen({ route, navigation }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser(); // <--- Get User
  const { patientId } = route.params;
  const [step, setStep] = useState(1);
  const [vitals, setVitals] = useState({ heartRate: '', bpSystolic: '', bpDiastolic: '', temperature: '', oxygenSaturation: '', respiratoryRate: '', painLevel: '', weight: '', notes: '' });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      console.log('Saving vitals for Patient:', patientId);
      console.log('Current User:', currentUser.id);
      
      const newId = await addVitalSigns({
        patientId, 
        ...vitals, 
        recordedBy: currentUser.fullName
      }, currentUser.id);
      
      console.log('✅ Saved Vitals ID:', newId);
      setStep(3);
    } catch (error) {
      console.error('❌ Save Failed:', error);
      Alert.alert('Error', 'Failed to save vitals');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { backgroundColor: theme.colors.inputBg, marginBottom: 14 };
  const textStyle = { color: theme.colors.text };

  if (step === 1) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.stepText, { color: theme.colors.textSecondary }]}>Step 1 of 2</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>❤️ Basic Vitals</Text>
        <View style={styles.row}>
          <TextInput mode="outlined" label="Heart Rate" keyboardType="numeric" value={vitals.heartRate} onChangeText={(t) => setVitals({...vitals, heartRate: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
          <TextInput mode="outlined" label="SpO2 (%)" keyboardType="numeric" value={vitals.oxygenSaturation} onChangeText={(t) => setVitals({...vitals, oxygenSaturation: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
        </View>
        <View style={styles.row}>
          <TextInput mode="outlined" label="BP Sys" keyboardType="numeric" value={vitals.bpSystolic} onChangeText={(t) => setVitals({...vitals, bpSystolic: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
          <TextInput mode="outlined" label="BP Dia" keyboardType="numeric" value={vitals.bpDiastolic} onChangeText={(t) => setVitals({...vitals, bpDiastolic: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
        </View>
        <TextInput mode="outlined" label="Temp (°C)" keyboardType="numeric" value={vitals.temperature} onChangeText={(t) => setVitals({...vitals, temperature: t})} style={inputStyle} dense textColor={theme.colors.text} />
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={() => navigation.goBack()} style={styles.btnHalf}>Cancel</Button>
          <Button mode="contained" onPress={() => setStep(2)} style={[styles.btnHalfPrimary, { backgroundColor: theme.colors.primary }]}>Next →</Button>
        </View>
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.stepText, { color: theme.colors.textSecondary }]}>Step 2 of 2</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>📊 Additional Info</Text>
        <View style={styles.row}>
          <TextInput mode="outlined" label="Resp Rate" keyboardType="numeric" value={vitals.respiratoryRate} onChangeText={(t) => setVitals({...vitals, respiratoryRate: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
          <TextInput mode="outlined" label="Pain (0-10)" keyboardType="numeric" value={vitals.painLevel} onChangeText={(t) => setVitals({...vitals, painLevel: t})} style={[styles.halfInput, inputStyle]} dense textColor={theme.colors.text} />
        </View>
        <TextInput mode="outlined" label="Weight (kg)" keyboardType="numeric" value={vitals.weight} onChangeText={(t) => setVitals({...vitals, weight: t})} style={inputStyle} dense textColor={theme.colors.text} />
        <TextInput mode="outlined" label="Notes" value={vitals.notes} onChangeText={(t) => setVitals({...vitals, notes: t})} style={inputStyle} multiline numberOfLines={2} dense textColor={theme.colors.text} />
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={() => setStep(1)} style={styles.btnHalf}>← Back</Button>
          <Button mode="contained" onPress={handleSave} style={[styles.btnHalfSuccess, { backgroundColor: theme.colors.success }]} loading={loading}>✓ Save</Button>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.containerCenter, { backgroundColor: theme.colors.background }]}>
      <Text style={styles.successEmoji}>✅</Text>
      <Text style={[styles.successTitle, { color: theme.colors.success }]}>Vitals Recorded!</Text>
      <Button mode="contained" onPress={() => navigation.goBack()} style={[styles.btnFull, { backgroundColor: theme.colors.primary }]}>Back to Patient</Button>
      <Button mode="outlined" onPress={() => navigation.navigate('Dashboard')} style={[styles.btnFullOutline, { borderColor: theme.colors.primary }]} textColor={theme.colors.primary}>Dashboard</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  containerCenter: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 13, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  row: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1, marginBottom: 14 },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 'auto' },
  btnHalf: { flex: 1, borderColor: '#6b7280' },
  btnHalfPrimary: { flex: 1 },
  btnHalfSuccess: { flex: 1 },
  btnFull: { width: '100%', marginBottom: 10 },
  btnFullOutline: { width: '100%' },
  successEmoji: { fontSize: 60, marginBottom: 12 },
  successTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
});