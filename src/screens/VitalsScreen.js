import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, Card } from 'react-native-paper';
import { addVitalSigns } from '../database/db';

export default function VitalsScreen({ route, navigation }) {
  const { patientId } = route.params;
  const [step, setStep] = useState(1);
  const [vitals, setVitals] = useState({
    heartRate: '',
    bpSystolic: '',
    bpDiastolic: '',
    temperature: '',
    oxygenSaturation: '',
    respiratoryRate: '',
    painLevel: '',
    weight: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await addVitalSigns({
        patientId,
        heartRate: parseInt(vitals.heartRate) || null,
        bpSystolic: parseInt(vitals.bpSystolic) || null,
        bpDiastolic: parseInt(vitals.bpDiastolic) || null,
        temperature: parseFloat(vitals.temperature) || null,
        oxygenSaturation: parseFloat(vitals.oxygenSaturation) || null,
        respiratoryRate: parseInt(vitals.respiratoryRate) || null,
        painLevel: parseInt(vitals.painLevel) || null,
        weight: parseFloat(vitals.weight) || null,
        notes: vitals.notes,
        recordedBy: 'Current User',
      });
      setStep(3); // Success
    } catch (error) {
      Alert.alert('Error', 'Failed to save vitals');
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Basic Vitals
  if (step === 1) {
    return (
      <View style={styles.container}>
        <Text style={styles.stepText}>Step 1 of 2</Text>
        <Text style={styles.title}>❤️ Basic Vitals</Text>

        <View style={styles.row}>
          <TextInput
            mode="outlined"
            label="Heart Rate (bpm)"
            keyboardType="numeric"
            value={vitals.heartRate}
            onChangeText={(text) => setVitals({...vitals, heartRate: text})}
            style={styles.halfInput}
            dense
          />
          <TextInput
            mode="outlined"
            label="SpO2 (%)"
            keyboardType="numeric"
            value={vitals.oxygenSaturation}
            onChangeText={(text) => setVitals({...vitals, oxygenSaturation: text})}
            style={styles.halfInput}
            dense
          />
        </View>

        <View style={styles.row}>
          <TextInput
            mode="outlined"
            label="BP Systolic"
            keyboardType="numeric"
            value={vitals.bpSystolic}
            onChangeText={(text) => setVitals({...vitals, bpSystolic: text})}
            style={styles.halfInput}
            dense
          />
          <TextInput
            mode="outlined"
            label="BP Diastolic"
            keyboardType="numeric"
            value={vitals.bpDiastolic}
            onChangeText={(text) => setVitals({...vitals, bpDiastolic: text})}
            style={styles.halfInput}
            dense
          />
        </View>

        <TextInput
          mode="outlined"
          label="Temperature (°C)"
          keyboardType="numeric"
          value={vitals.temperature}
          onChangeText={(text) => setVitals({...vitals, temperature: text})}
          style={styles.input}
          dense
        />

        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={() => navigation.goBack()} style={styles.btnHalf}>
            Cancel
          </Button>
          <Button mode="contained" onPress={() => setStep(2)} style={styles.btnHalfPrimary}>
            Next →
          </Button>
        </View>
      </View>
    );
  }

  // Step 2: Additional Vitals
  if (step === 2) {
    return (
      <View style={styles.container}>
        <Text style={styles.stepText}>Step 2 of 2</Text>
        <Text style={styles.title}>📊 Additional Info</Text>

        <View style={styles.row}>
          <TextInput
            mode="outlined"
            label="Resp Rate (/min)"
            keyboardType="numeric"
            value={vitals.respiratoryRate}
            onChangeText={(text) => setVitals({...vitals, respiratoryRate: text})}
            style={styles.halfInput}
            dense
          />
          <TextInput
            mode="outlined"
            label="Pain (0-10)"
            keyboardType="numeric"
            value={vitals.painLevel}
            onChangeText={(text) => setVitals({...vitals, painLevel: text})}
            style={styles.halfInput}
            dense
          />
        </View>

        <TextInput
          mode="outlined"
          label="Weight (kg)"
          keyboardType="numeric"
          value={vitals.weight}
          onChangeText={(text) => setVitals({...vitals, weight: text})}
          style={styles.input}
          dense
        />

        <TextInput
          mode="outlined"
          label="Notes"
          value={vitals.notes}
          onChangeText={(text) => setVitals({...vitals, notes: text})}
          style={styles.input}
          multiline
          numberOfLines={2}
          dense
        />

        <View style={styles.buttonRow}>
          <Button mode="outlined" onPress={() => setStep(1)} style={styles.btnHalf}>
            ← Back
          </Button>
          <Button 
            mode="contained" 
            onPress={handleSave} 
            style={styles.btnHalfSuccess}
            loading={loading}
          >
            ✓ Save
          </Button>
        </View>
      </View>
    );
  }

  // Step 3: Success
  return (
    <View style={styles.containerCenter}>
      <Text style={styles.successEmoji}>✅</Text>
      <Text style={styles.successTitle}>Vitals Recorded!</Text>

      <Card style={styles.summaryCard}>
        <Card.Content>
          {vitals.heartRate && <Text style={styles.summaryItem}>HR: {vitals.heartRate} bpm</Text>}
          {vitals.bpSystolic && <Text style={styles.summaryItem}>BP: {vitals.bpSystolic}/{vitals.bpDiastolic} mmHg</Text>}
          {vitals.temperature && <Text style={styles.summaryItem}>Temp: {vitals.temperature}°C</Text>}
          {vitals.oxygenSaturation && <Text style={styles.summaryItem}>SpO2: {vitals.oxygenSaturation}%</Text>}
          {vitals.painLevel && <Text style={styles.summaryItem}>Pain: {vitals.painLevel}/10</Text>}
        </Card.Content>
      </Card>

      <Button 
        mode="contained" 
        onPress={() => navigation.goBack()} 
        style={styles.btnFull}
      >
        Back to Patient
      </Button>
      <Button 
        mode="outlined" 
        onPress={() => navigation.navigate('Dashboard')} 
        style={styles.btnFullOutline}
      >
        Dashboard
      </Button>
    </View>
  );
}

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
  stepText: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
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
  input: {
    marginBottom: 14,
    backgroundColor: 'white',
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
  },
  successEmoji: {
    fontSize: 60,
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: 'white',
    width: '100%',
    marginBottom: 20,
  },
  summaryItem: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 6,
  },
});