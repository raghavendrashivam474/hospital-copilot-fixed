import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, RadioButton, Card } from 'react-native-paper';
import { addPatient } from '../database/db';

export default function AddPatientScreen({ navigation }) {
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
      const allergiesArray = allergies ? allergies.split(',').map(a => a.trim()).filter(a => a) : [];

      // Combine ward info
      let wardInfo = '';
      if (department) wardInfo = department;
      if (ward) wardInfo = wardInfo ? `${wardInfo} - ${ward}` : ward;

      await addPatient({
        mrn,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        dateOfBirth,
        gender,
        bloodType: bloodType.toUpperCase(),
        phone,
        email: '',
        allergies: allergiesArray,
        status,
        ward: wardInfo,
        bedNumber: bedNumber,
      });

      setCreatedMRN(mrn);
      setStep(5);
    } catch (error) {
      Alert.alert('Error', 'Failed to add patient');
    } finally {
      setLoading(false);
    }
  };

  const StepDots = ({ current, total }) => (
    <View style={styles.stepDots}>
      {[...Array(total)].map((_, i) => (
        <View 
          key={i} 
          style={[
            styles.dot, 
            i + 1 === current && styles.dotActive,
            i + 1 < current && styles.dotCompleted
          ]} 
        />
      ))}
    </View>
  );

  // STEP 1: Name & DOB
  if (step === 1) {
    return (
      <View style={styles.container}>
        <StepDots current={1} total={4} />
        <Text style={styles.title}>👤 Basic Info</Text>

        <TextInput
          mode="outlined"
          label="First Name *"
          value={firstName}
          onChangeText={setFirstName}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Last Name *"
          value={lastName}
          onChangeText={setLastName}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Date of Birth (YYYY-MM-DD) *"
          placeholder="1990-01-15"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          style={styles.input}
        />

        <Text style={styles.label}>Gender</Text>
        <View style={styles.radioRow}>
          {['male', 'female', 'other'].map((g) => (
            <View key={g} style={styles.radioItem}>
              <RadioButton
                value={g}
                status={gender === g ? 'checked' : 'unchecked'}
                onPress={() => setGender(g)}
                color="#2563eb"
              />
              <Text style={styles.radioLabel}>{g.charAt(0).toUpperCase() + g.slice(1)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={() => navigation.goBack()} style={styles.btnHalf}>
            Cancel
          </Button>
          <Button mode="contained" onPress={handleNext} style={styles.btnHalfPrimary}>
            Next →
          </Button>
        </View>
      </View>
    );
  }

  // STEP 2: Medical Info
  if (step === 2) {
    return (
      <View style={styles.container}>
        <StepDots current={2} total={4} />
        <Text style={styles.title}>🏥 Medical Info</Text>

        <TextInput
          mode="outlined"
          label="Blood Type"
          placeholder="A+, O-, AB+..."
          value={bloodType}
          onChangeText={setBloodType}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Allergies (comma-separated)"
          placeholder="Penicillin, Peanuts..."
          value={allergies}
          onChangeText={setAllergies}
          style={styles.input}
        />
        <TextInput
          mode="outlined"
          label="Phone Number"
          keyboardType="phone-pad"
          placeholder="555-123-4567"
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
        />

        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>
            ← Back
          </Button>
          <Button mode="contained" onPress={handleNext} style={styles.btnHalfPrimary}>
            Next →
          </Button>
        </View>
      </View>
    );
  }

  // STEP 3: Status, Department & Ward
  if (step === 3) {
    return (
      <View style={styles.container}>
        <StepDots current={3} total={4} />
        <Text style={styles.title}>📋 Status & Location</Text>

        <Text style={styles.label}>Patient Status</Text>
        <View style={styles.statusGrid}>
          {[
            { value: 'outpatient', label: '🚶 Outpatient', color: '#3b82f6' },
            { value: 'admitted', label: '🛏️ Admitted', color: '#8b5cf6' },
            { value: 'emergency', label: '🚨 Emergency', color: '#f59e0b' },
            { value: 'icu', label: '❤️ ICU', color: '#ef4444' },
          ].map((s) => (
            <Button
              key={s.value}
              mode={status === s.value ? 'contained' : 'outlined'}
              onPress={() => setStatus(s.value)}
              style={[
                styles.statusButton,
                status === s.value && { backgroundColor: s.color }
              ]}
              labelStyle={[
                styles.statusButtonLabel,
                status === s.value && { color: 'white' }
              ]}
            >
              {s.label}
            </Button>
          ))}
        </View>

        <TextInput
          mode="outlined"
          label="Department *"
          placeholder="Cardiology, Orthopedics, General Medicine..."
          value={department}
          onChangeText={setDepartment}
          style={styles.input}
          left={<TextInput.Icon icon="domain" />}
        />

        <View style={styles.row}>
          <TextInput
            mode="outlined"
            label="Ward / Unit"
            placeholder="Ward A, ICU-1..."
            value={ward}
            onChangeText={setWard}
            style={styles.halfInput}
            left={<TextInput.Icon icon="hospital-building" />}
          />
          <TextInput
            mode="outlined"
            label="Bed Number"
            placeholder="101, 202..."
            value={bedNumber}
            onChangeText={setBedNumber}
            style={styles.halfInput}
            left={<TextInput.Icon icon="bed" />}
          />
        </View>

        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>
            ← Back
          </Button>
          <Button mode="contained" onPress={handleNext} style={styles.btnHalfPrimary}>
            Next →
          </Button>
        </View>
      </View>
    );
  }

  // STEP 4: Review & Submit
  if (step === 4) {
    return (
      <View style={styles.container}>
        <StepDots current={4} total={4} />
        <Text style={styles.title}>✓ Review & Submit</Text>

        <View style={styles.reviewBox}>
          <View style={styles.reviewSection}>
            <Text style={styles.reviewSectionTitle}>👤 Patient</Text>
            <Text style={styles.reviewItem}>
              <Text style={styles.reviewLabel}>Name: </Text>
              {firstName} {lastName}
            </Text>
            <Text style={styles.reviewItem}>
              <Text style={styles.reviewLabel}>DOB: </Text>
              {dateOfBirth} | {gender}
            </Text>
            <Text style={styles.reviewItem}>
              <Text style={styles.reviewLabel}>Blood: </Text>
              {bloodType || 'N/A'}
            </Text>
            <Text style={styles.reviewItem}>
              <Text style={styles.reviewLabel}>Phone: </Text>
              {phone || 'N/A'}
            </Text>
            {allergies && (
              <Text style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Allergies: </Text>
                {allergies}
              </Text>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.reviewSection}>
            <Text style={styles.reviewSectionTitle}>🏥 Location</Text>
            <Text style={styles.reviewItem}>
              <Text style={styles.reviewLabel}>Status: </Text>
              <Text style={[styles.statusBadge, { color: getStatusColor(status) }]}>
                {status.toUpperCase()}
              </Text>
            </Text>
            <Text style={styles.reviewItem}>
              <Text style={styles.reviewLabel}>Department: </Text>
              {department || 'N/A'}
            </Text>
            {ward && (
              <Text style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Ward: </Text>
                {ward}
              </Text>
            )}
            {bedNumber && (
              <Text style={styles.reviewItem}>
                <Text style={styles.reviewLabel}>Bed: </Text>
                {bedNumber}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={handleBack} style={styles.btnHalf}>
            ← Back
          </Button>
          <Button 
            mode="contained" 
            onPress={handleSubmit} 
            style={styles.btnHalfSuccess}
            loading={loading}
          >
            ✓ Submit
          </Button>
        </View>
      </View>
    );
  }

  // STEP 5: Success
  return (
    <View style={styles.containerCenter}>
      <Text style={styles.successEmoji}>✅</Text>
      <Text style={styles.successTitle}>Patient Added!</Text>
      
      <View style={styles.mrnBox}>
        <Text style={styles.mrnLabel}>Medical Record Number</Text>
        <Text style={styles.mrnValue}>{createdMRN}</Text>
      </View>

      <View style={styles.successCard}>
        <Text style={styles.successName}>{firstName} {lastName}</Text>
        <Text style={styles.successDetail}>📅 {dateOfBirth} | {gender}</Text>
        <View style={[styles.successStatusBadge, { backgroundColor: getStatusColor(status) }]}>
          <Text style={styles.successStatusText}>{status.toUpperCase()}</Text>
        </View>
        {department && <Text style={styles.successDetail}>🏥 {department}</Text>}
        {ward && <Text style={styles.successDetail}>🚪 Ward: {ward}</Text>}
        {bedNumber && <Text style={styles.successDetail}>🛏️ Bed: {bedNumber}</Text>}
      </View>

      <Button 
        mode="contained" 
        onPress={() => navigation.navigate('Patients')} 
        style={styles.btnFull}
        icon="account-multiple"
      >
        View All Patients
      </Button>
      <Button 
        mode="outlined" 
        onPress={() => {
          setStep(1);
          setFirstName(''); setLastName(''); setDateOfBirth('');
          setGender('male'); setBloodType(''); setPhone('');
          setAllergies(''); setStatus('outpatient'); 
          setDepartment(''); setWard(''); setBedNumber('');
        }} 
        style={styles.btnFullOutline}
        icon="plus"
      >
        Add Another Patient
      </Button>
      <Button 
        mode="text" 
        onPress={() => navigation.navigate('Dashboard')}
        icon="home"
      >
        Back to Dashboard
      </Button>
    </View>
  );
}

const getStatusColor = (status) => {
  const colors = {
    outpatient: '#3b82f6',
    admitted: '#8b5cf6',
    emergency: '#f59e0b',
    icu: '#ef4444',
  };
  return colors[status] || '#6b7280';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 20,
  },
  containerCenter: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#d1d5db',
  },
  dotActive: {
    backgroundColor: '#2563eb',
    width: 20,
  },
  dotCompleted: {
    backgroundColor: '#10b981',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    marginBottom: 14,
    backgroundColor: 'white',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
    marginBottom: 14,
    backgroundColor: 'white',
  },
  radioRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  radioLabel: {
    fontSize: 14,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  statusButton: {
    flex: 1,
    minWidth: '45%',
    borderColor: '#d1d5db',
  },
  statusButtonLabel: {
    fontSize: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
  },
  btnHalf: {
    flex: 1,
    borderColor: '#6b7280',
  },
  btnHalfPrimary: {
    flex: 1,
    backgroundColor: '#2563eb',
  },
  btnHalfSuccess: {
    flex: 1,
    backgroundColor: '#10b981',
  },
  btnFull: {
    width: '100%',
    backgroundColor: '#2563eb',
    marginBottom: 10,
  },
  btnFullOutline: {
    width: '100%',
    borderColor: '#2563eb',
    marginBottom: 10,
  },

  // Review
  reviewBox: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  reviewSection: {
    marginBottom: 8,
  },
  reviewSectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  reviewItem: {
    fontSize: 13,
    marginBottom: 6,
    color: '#4b5563',
  },
  reviewLabel: {
    fontWeight: 'bold',
    color: '#6b7280',
  },
  statusBadge: {
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 12,
  },

  // Success
  successEmoji: {
    fontSize: 60,
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 16,
  },
  mrnBox: {
    backgroundColor: '#ecfdf5',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#10b981',
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  mrnLabel: {
    fontSize: 12,
    color: '#059669',
  },
  mrnValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#047857',
  },
  successCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 20,
    alignItems: 'center',
  },
  successName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  successDetail: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  successStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  successStatusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});