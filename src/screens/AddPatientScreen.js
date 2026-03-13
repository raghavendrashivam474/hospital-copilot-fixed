import React, { useState } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { TextInput, Button, Text, RadioButton, Card } from 'react-native-paper';
import { addPatient } from '../database/db';
import { getCurrentUser } from '../services/authService';
import { useTheme } from '../context/ThemeContext';

export default function AddPatientScreen({ navigation }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('male');
  const [bloodType, setBloodType] = useState('');
  const [phone, setPhone] = useState('');
  const [allergies, setAllergies] = useState('');
  const [status, setStatus] = useState('outpatient');
  const [department, setDepartment] = useState('');
  const [ward, setWard] = useState('');
  const [bedNumber, setBedNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdMRN, setCreatedMRN] = useState('');

  const handleNext = () => {
    if (step === 1) {
      if (!firstName.trim() || !lastName.trim() || !dateOfBirth.trim()) {
        Alert.alert('Error', 'Please fill all required fields');
        return;
      }
    }
    setStep(step + 1);
  };

  const handleBack = () => setStep(step - 1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const mrn = `MRN-${Date.now().toString().slice(-8)}`;
      let wardInfo = department;
      if (ward) wardInfo += ` - ${ward}`;

      // --- RECTIFIED: Passing Role as the 3rd argument for cache matching ---
      await addPatient({
        mrn, 
        firstName: firstName.trim(), 
        lastName: lastName.trim(), 
        dateOfBirth, 
        gender,
        bloodType: bloodType.toUpperCase(), 
        phone, 
        allergies, 
        status, 
        ward: wardInfo, 
        bedNumber
      }, currentUser.id, currentUser.role, currentUser.hospitalId);

      setCreatedMRN(mrn);
      setStep(5);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to save patient data to cloud.');
    } finally {
      setLoading(false);
    }
  };

  const StepDots = ({ current, total }) => (
    <View style={styles.stepDots}>
      {[...Array(total)].map((_, i) => (
        <View key={i} style={[styles.dot, i + 1 === current && styles.dotActive, i + 1 < current && styles.dotCompleted]} />
      ))}
    </View>
  );

  const inputStyle = { backgroundColor: theme.colors.inputBg, marginBottom: 14 };

  if (step === 1) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StepDots current={1} total={4} />
        <Text style={[styles.title, { color: theme.colors.text }]}>👤 Basic Info</Text>
        <TextInput mode="outlined" label="First Name *" value={firstName} onChangeText={setFirstName} style={inputStyle} textColor={theme.colors.text} />
        <TextInput mode="outlined" label="Last Name *" value={lastName} onChangeText={setLastName} style={inputStyle} textColor={theme.colors.text} />
        <TextInput mode="outlined" label="Date of Birth (YYYY-MM-DD) *" placeholder="1990-01-15" value={dateOfBirth} onChangeText={setDateOfBirth} style={inputStyle} textColor={theme.colors.text} />
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Gender</Text>
        <View style={styles.radioRow}>
          {['male', 'female', 'other'].map((g) => (
            <View key={g} style={styles.radioItem}>
              <RadioButton value={g} status={gender === g ? 'checked' : 'unchecked'} onPress={() => setGender(g)} color={theme.colors.primary} />
              <Text style={{ color: theme.colors.text }}>{g.charAt(0).toUpperCase() + g.slice(1)}</Text>
            </View>
          ))}
        </View>
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={() => navigation.goBack()} style={styles.btnHalf}>Cancel</Button>
          <Button mode="contained" onPress={handleNext} style={[styles.btnHalfPrimary, { backgroundColor: theme.colors.primary }]}>Next →</Button>
        </View>
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StepDots current={2} total={4} />
        <Text style={[styles.title, { color: theme.colors.text }]}>🏥 Medical Info</Text>
        <TextInput mode="outlined" label="Blood Type" placeholder="A+, O-, AB+..." value={bloodType} onChangeText={setBloodType} style={inputStyle} textColor={theme.colors.text} />
        <TextInput mode="outlined" label="Allergies" placeholder="Penicillin, Peanuts..." value={allergies} onChangeText={setAllergies} style={inputStyle} textColor={theme.colors.text} />
        <TextInput mode="outlined" label="Phone Number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} style={inputStyle} textColor={theme.colors.text} />
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>← Back</Button>
          <Button mode="contained" onPress={handleNext} style={[styles.btnHalfPrimary, { backgroundColor: theme.colors.primary }]}>Next →</Button>
        </View>
      </View>
    );
  }

  if (step === 3) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StepDots current={3} total={4} />
        <Text style={[styles.title, { color: theme.colors.text }]}>📋 Status & Location</Text>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Patient Status</Text>
        <View style={styles.statusGrid}>
          {[{ value: 'outpatient', label: '🚶 Out', color: '#3b82f6' }, { value: 'admitted', label: '🛏️ Adm', color: '#8b5cf6' }, { value: 'emergency', label: '🚨 Emg', color: '#f59e0b' }, { value: 'icu', label: '❤️ ICU', color: '#ef4444' }].map((s) => (
            <Button key={s.value} mode={status === s.value ? 'contained' : 'outlined'} onPress={() => setStatus(s.value)} style={[styles.statusButton, status === s.value && { backgroundColor: s.color }]} labelStyle={{ fontSize: 11, color: status === s.value ? 'white' : theme.colors.text }}>{s.label}</Button>
          ))}
        </View>
        <TextInput mode="outlined" label="Department *" placeholder="Cardiology..." value={department} onChangeText={setDepartment} style={inputStyle} textColor={theme.colors.text} />
        <View style={styles.row}>
          <TextInput mode="outlined" label="Ward" value={ward} onChangeText={setWard} style={[styles.halfInput, inputStyle]} textColor={theme.colors.text} />
          <TextInput mode="outlined" label="Bed" value={bedNumber} onChangeText={setBedNumber} style={[styles.halfInput, inputStyle]} textColor={theme.colors.text} />
        </View>
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>← Back</Button>
          <Button mode="contained" onPress={handleNext} style={[styles.btnHalfPrimary, { backgroundColor: theme.colors.primary }]}>Next →</Button>
        </View>
      </View>
    );
  }

  if (step === 4) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <StepDots current={4} total={4} />
        <Text style={[styles.title, { color: theme.colors.text }]}>✓ Review & Submit</Text>
        <View style={[styles.reviewBox, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.reviewItem, { color: theme.colors.text }]}><Text style={styles.reviewLabel}>Name: </Text>{firstName} {lastName}</Text>
          <Text style={[styles.reviewItem, { color: theme.colors.text }]}><Text style={styles.reviewLabel}>DOB: </Text>{dateOfBirth}</Text>
          <Text style={[styles.reviewItem, { color: theme.colors.text }]}><Text style={styles.reviewLabel}>Status: </Text>{status.toUpperCase()}</Text>
          <Text style={[styles.reviewItem, { color: theme.colors.text }]}><Text style={styles.reviewLabel}>Facility: </Text>{currentUser.hospitalId}</Text>
        </View>
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>← Back</Button>
          <Button mode="contained" onPress={handleSubmit} style={[styles.btnHalfSuccess, { backgroundColor: theme.colors.success }]} loading={loading}>✓ Submit</Button>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.containerCenter, { backgroundColor: theme.colors.background }]}>
      <Text style={{ fontSize: 60 }}>✅</Text>
      <Text style={[styles.successTitle, { color: theme.colors.success }]}>Patient Added!</Text>
      <View style={[styles.mrnBox, { backgroundColor: theme.mode === 'dark' ? '#064e3b' : '#ecfdf5', borderColor: theme.colors.success }]}>
        <Text style={{ color: theme.colors.success, fontSize: 12 }}>MRN</Text>
        <Text style={{ color: theme.colors.success, fontSize: 22, fontWeight: 'bold' }}>{createdMRN}</Text>
      </View>
      <Button mode="contained" onPress={() => navigation.navigate('Patients')} style={[styles.btnFull, { backgroundColor: theme.colors.primary }]}>View All Patients</Button>
      <Button mode="text" onPress={() => navigation.navigate('Dashboard')} textColor={theme.colors.textSecondary}>Back to Dashboard</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  containerCenter: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  stepDots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#d1d5db' },
  dotActive: { backgroundColor: '#2563eb', width: 20 },
  dotCompleted: { backgroundColor: '#10b981' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  label: { fontSize: 14, color: '#374151', marginBottom: 8, fontWeight: '500' },
  row: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1 },
  radioRow: { flexDirection: 'row', marginBottom: 16 },
  radioItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  statusButton: { flex: 1, minWidth: '45%', borderColor: '#d1d5db' },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 'auto' },
  btnHalf: { flex: 1, borderColor: '#6b7280' },
  btnHalfPrimary: { flex: 1 },
  btnHalfSuccess: { flex: 1 },
  btnFull: { width: '100%', marginBottom: 10 },
  reviewBox: { padding: 16, borderRadius: 12, marginBottom: 16 },
  reviewItem: { fontSize: 14, marginBottom: 6 },
  reviewLabel: { fontWeight: 'bold', opacity: 0.7 },
  successTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  mrnBox: { padding: 16, borderRadius: 12, borderWidth: 2, width: '100%', alignItems: 'center', marginBottom: 16 },
});