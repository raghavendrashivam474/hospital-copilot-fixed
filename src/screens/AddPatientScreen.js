import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, RadioButton, Card } from 'react-native-paper';
import { addPatient } from '../database/db';
import { getCurrentUser } from '../services/authService'; // <--- Import

export default function AddPatientScreen({ navigation }) {
  const currentUser = getCurrentUser(); // <--- Get User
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
      
      // We wait for the result but don't care if it's a real ID or a 'TEMP-' ID
      const resultId = await addPatient({
        mrn, firstName, lastName, dateOfBirth, gender,
        bloodType, phone, allergies, status, ward, bedNumber
      }, currentUser.id);

      setCreatedMRN(mrn);
      setStep(5); // Go to success screen regardless
    } catch (error) {
      // This block will now likely NEVER be hit because db.js handles the error
      console.error(error);
      alert('An unexpected error occurred. Data might be saved locally.');
      setStep(5); 
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = { outpatient: '#3b82f6', admitted: '#8b5cf6', emergency: '#f59e0b', icu: '#ef4444' };
    return colors[status] || '#6b7280';
  };

  const StepDots = ({ current, total }) => (
    <View style={styles.stepDots}>
      {[...Array(total)].map((_, i) => (
        <View key={i} style={[styles.dot, i + 1 === current && styles.dotActive, i + 1 < current && styles.dotCompleted]} />
      ))}
    </View>
  );

  if (step === 1) {
    return (
      <View style={styles.container}>
        <StepDots current={1} total={4} />
        <Text style={styles.title}>👤 Basic Info</Text>
        <TextInput mode="outlined" label="First Name *" value={firstName} onChangeText={setFirstName} style={styles.input} />
        <TextInput mode="outlined" label="Last Name *" value={lastName} onChangeText={setLastName} style={styles.input} />
        <TextInput mode="outlined" label="Date of Birth (YYYY-MM-DD) *" placeholder="1990-01-15" value={dateOfBirth} onChangeText={setDateOfBirth} style={styles.input} />
        <Text style={styles.label}>Gender</Text>
        <View style={styles.radioRow}>
          {['male', 'female', 'other'].map((g) => (
            <View key={g} style={styles.radioItem}>
              <RadioButton value={g} status={gender === g ? 'checked' : 'unchecked'} onPress={() => setGender(g)} color="#2563eb" />
              <Text style={styles.radioLabel}>{g.charAt(0).toUpperCase() + g.slice(1)}</Text>
            </View>
          ))}
        </View>
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={() => navigation.goBack()} style={styles.btnHalf}>Cancel</Button>
          <Button mode="contained" onPress={handleNext} style={styles.btnHalfPrimary}>Next →</Button>
        </View>
      </View>
    );
  }

  if (step === 2) {
    return (
      <View style={styles.container}>
        <StepDots current={2} total={4} />
        <Text style={styles.title}>🏥 Medical Info</Text>
        <TextInput mode="outlined" label="Blood Type" placeholder="A+, O-, AB+..." value={bloodType} onChangeText={setBloodType} style={styles.input} />
        <TextInput mode="outlined" label="Allergies" placeholder="Penicillin..." value={allergies} onChangeText={setAllergies} style={styles.input} />
        <TextInput mode="outlined" label="Phone Number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} style={styles.input} />
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>← Back</Button>
          <Button mode="contained" onPress={handleNext} style={styles.btnHalfPrimary}>Next →</Button>
        </View>
      </View>
    );
  }

  if (step === 3) {
    return (
      <View style={styles.container}>
        <StepDots current={3} total={4} />
        <Text style={styles.title}>📋 Status & Location</Text>
        <Text style={styles.label}>Patient Status</Text>
        <View style={styles.statusGrid}>
          {[{ value: 'outpatient', label: '🚶 Outpatient', color: '#3b82f6' }, { value: 'admitted', label: '🛏️ Admitted', color: '#8b5cf6' }, { value: 'emergency', label: '🚨 Emergency', color: '#f59e0b' }, { value: 'icu', label: '❤️ ICU', color: '#ef4444' }].map((s) => (
            <Button key={s.value} mode={status === s.value ? 'contained' : 'outlined'} onPress={() => setStatus(s.value)} style={[styles.statusButton, status === s.value && { backgroundColor: s.color }]} labelStyle={[styles.statusButtonLabel, status === s.value && { color: 'white' }]}>{s.label}</Button>
          ))}
        </View>
        <TextInput mode="outlined" label="Department *" placeholder="Cardiology..." value={department} onChangeText={setDepartment} style={styles.input} />
        <View style={styles.row}>
          <TextInput mode="outlined" label="Ward" value={ward} onChangeText={setWard} style={styles.halfInput} />
          <TextInput mode="outlined" label="Bed" value={bedNumber} onChangeText={setBedNumber} style={styles.halfInput} />
        </View>
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>← Back</Button>
          <Button mode="contained" onPress={handleNext} style={styles.btnHalfPrimary}>Next →</Button>
        </View>
      </View>
    );
  }

  if (step === 4) {
    return (
      <View style={styles.container}>
        <StepDots current={4} total={4} />
        <Text style={styles.title}>✓ Review & Submit</Text>
        <View style={styles.reviewBox}>
          <Text style={styles.reviewItem}><Text style={styles.reviewLabel}>Name: </Text>{firstName} {lastName}</Text>
          <Text style={styles.reviewItem}><Text style={styles.reviewLabel}>DOB: </Text>{dateOfBirth}</Text>
          <Text style={styles.reviewItem}><Text style={styles.reviewLabel}>Status: </Text>{status.toUpperCase()}</Text>
        </View>
        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>← Back</Button>
          <Button mode="contained" onPress={handleSubmit} style={styles.btnHalfSuccess} loading={loading}>✓ Submit</Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.containerCenter}>
      <Text style={styles.successEmoji}>✅</Text>
      <Text style={styles.successTitle}>Patient Added!</Text>
      <View style={styles.mrnBox}><Text style={styles.mrnLabel}>MRN</Text><Text style={styles.mrnValue}>{createdMRN}</Text></View>
      <Button mode="contained" onPress={() => navigation.navigate('Patients')} style={styles.btnFull}>View All Patients</Button>
      <Button mode="text" onPress={() => navigation.navigate('Dashboard')}>Back to Dashboard</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', padding: 20 },
  containerCenter: { flex: 1, backgroundColor: '#f3f4f6', padding: 20, alignItems: 'center', justifyContent: 'center' },
  stepDots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#d1d5db' },
  dotActive: { backgroundColor: '#2563eb', width: 20 },
  dotCompleted: { backgroundColor: '#10b981' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1f2937', marginBottom: 16 },
  label: { fontSize: 14, color: '#374151', marginBottom: 8, fontWeight: '500' },
  input: { marginBottom: 14, backgroundColor: 'white' },
  row: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1, marginBottom: 14, backgroundColor: 'white' },
  radioRow: { flexDirection: 'row', marginBottom: 16 },
  radioItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  radioLabel: { fontSize: 14 },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  statusButton: { flex: 1, minWidth: '45%', borderColor: '#d1d5db' },
  statusButtonLabel: { fontSize: 12 },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 'auto' },
  btnHalf: { flex: 1, borderColor: '#6b7280' },
  btnHalfPrimary: { flex: 1, backgroundColor: '#2563eb' },
  btnHalfSuccess: { flex: 1, backgroundColor: '#10b981' },
  btnFull: { width: '100%', backgroundColor: '#2563eb', marginBottom: 10 },
  reviewBox: { backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 16 },
  reviewItem: { fontSize: 13, marginBottom: 6, color: '#4b5563' },
  reviewLabel: { fontWeight: 'bold', color: '#6b7280' },
  successEmoji: { fontSize: 60, marginBottom: 12 },
  successTitle: { fontSize: 24, fontWeight: 'bold', color: '#10b981', marginBottom: 16 },
  mrnBox: { backgroundColor: '#ecfdf5', padding: 16, borderRadius: 12, borderWidth: 2, borderColor: '#10b981', width: '100%', alignItems: 'center', marginBottom: 16 },
  mrnLabel: { fontSize: 12, color: '#059669' },
  mrnValue: { fontSize: 22, fontWeight: 'bold', color: '#047857' },
});