import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform, ScrollView, Linking } from 'react-native';
import { TextInput, Button, Text, Card, Divider } from 'react-native-paper';
import { addPrescription } from '../database/db';
import { getCurrentUser } from '../services/authService';
import { useTheme } from '../context/ThemeContext';

export default function AddPrescriptionScreen({ route, navigation }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const { patientId, patientName } = route.params;

  const [medicine, setMedicine] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState(''); 
  const [duration, setDuration] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);

  const shareToWhatsApp = () => {
    const msg = `*🏥 MEDICAL PRESCRIPTION*\n` +
      `--------------------------\n` +
      `*Patient:* ${patientName}\n` +
      `*Date:* ${new Date().toLocaleDateString()}\n\n` +
      `*💊 Medicine:* ${medicine}\n` +
      `*Dose:* ${dosage}\n` +
      `*Frequency:* ${frequency}\n` +
      `*Duration:* ${duration}\n` +
      `*Instructions:* ${instructions}\n\n` +
      `_Prescribed by: ${currentUser.fullName}_`;

    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  const handleSave = async () => {
    if (!medicine.trim()) {
      Alert.alert('Error', 'Medicine name is required');
      return;
    }

    setLoading(true);
    try {
      await addPrescription({
        patientId,
        medicineName: medicine,
        dosage,
        frequency,
        duration,
        instructions
      }, currentUser.id);

      // --- UPDATED NAVIGATION LOGIC ---
      Alert.alert('Success', 'Prescription saved to cloud', [
        { 
            text: 'Share to WhatsApp', 
            onPress: () => {
                shareToWhatsApp();
                navigation.navigate('PatientDetail', { patientId });
            } 
        },
        { text: 'Done', onPress: () => navigation.navigate('PatientDetail', { patientId }) }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>PRESCRIBING FOR:</Text>
        <Text style={[styles.patientName, { color: theme.colors.text }]}>{patientName}</Text>

        <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
          <Card.Content>
            <TextInput
              mode="outlined"
              label="Medicine Name *"
              value={medicine}
              onChangeText={setMedicine}
              style={styles.input}
              textColor={theme.colors.text}
            />
            <View style={styles.row}>
              <TextInput
                mode="outlined"
                label="Dosage (e.g. 500mg)"
                value={dosage}
                onChangeText={setDosage}
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                textColor={theme.colors.text}
              />
              <TextInput
                mode="outlined"
                label="Freq (e.g. 1-0-1)"
                value={frequency}
                onChangeText={setFrequency}
                style={[styles.input, { flex: 1 }]}
                textColor={theme.colors.text}
              />
            </View>
            <TextInput
              mode="outlined"
              label="Duration (e.g. 5 days)"
              value={duration}
              onChangeText={setDuration}
              style={styles.input}
              textColor={theme.colors.text}
            />
            <TextInput
              mode="outlined"
              label="Instructions"
              placeholder="After food, etc."
              value={instructions}
              onChangeText={setInstructions}
              multiline
              numberOfLines={2}
              style={styles.input}
              textColor={theme.colors.text}
            />

            <Button 
              mode="contained" 
              onPress={handleSave} 
              loading={loading}
              style={[styles.btn, { backgroundColor: theme.colors.primary }]}
            >
              Save & Share
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16 },
  label: { fontSize: 10, fontWeight: 'bold' },
  patientName: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  card: { borderRadius: 12 },
  input: { marginBottom: 12 },
  row: { flexDirection: 'row' },
  btn: { marginTop: 10 }
});