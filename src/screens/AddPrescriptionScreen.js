import React, { useState } from 'react';
import { View, StyleSheet, Alert, Platform, ScrollView, Linking } from 'react-native';
import { TextInput, Button, Text, Card } from 'react-native-paper';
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
    const msg = `*🏥 SwasthyaSathi - MEDICAL PRESCRIPTION*\n` +
      `--------------------------\n` +
      `*Patient:* ${patientName}\n` +
      `*💊 Medicine:* ${medicine} (${dosage})\n` +
      `*Frequency:* ${frequency}\n*Duration:* ${duration}\n\n` +
      `_Prescribed by ${currentUser.fullName}_`;
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  const handleSave = async () => {
    if (!medicine.trim()) { Alert.alert('Error', 'Medicine name required'); return; }
    setLoading(true);
    try {
      // --- UPDATED: Pass Hospital ID ---
      await addPrescription({
        patientId, medicineName: medicine, dosage, frequency, duration, instructions
      }, currentUser.id, currentUser.hospitalId);

      Alert.alert('Success', 'Prescription saved', [
        { text: 'Share to WhatsApp', onPress: () => { shareToWhatsApp(); navigation.goBack(); } },
        { text: 'Done', onPress: () => navigation.goBack() }
      ]);
    } catch (error) { Alert.alert('Error', 'Failed to save'); } finally { setLoading(false); }
  };

  const inputStyle = { backgroundColor: theme.colors.inputBg, marginBottom: 12 };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.colors.textSecondary }}>PRESCRIBING FOR:</Text>
        <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: theme.colors.text }}>{patientName}</Text>
        <Card style={{ borderRadius: 12, backgroundColor: theme.colors.card }}>
          <Card.Content>
            <TextInput mode="outlined" label="Medicine Name *" value={medicine} onChangeText={setMedicine} style={inputStyle} textColor={theme.colors.text} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput mode="outlined" label="Dose" value={dosage} onChangeText={setDosage} style={[inputStyle, { flex: 1 }]} textColor={theme.colors.text} />
              <TextInput mode="outlined" label="Freq (1-0-1)" value={frequency} onChangeText={setFrequency} style={[inputStyle, { flex: 1 }]} textColor={theme.colors.text} />
            </View>
            <TextInput mode="outlined" label="Duration" value={duration} onChangeText={setDuration} style={inputStyle} textColor={theme.colors.text} />
            <TextInput mode="outlined" label="Instructions" value={instructions} onChangeText={setInstructions} multiline numberOfLines={2} style={inputStyle} textColor={theme.colors.text} />
            <Button mode="contained" onPress={handleSave} loading={loading} style={{ marginTop: 10, backgroundColor: theme.colors.primary }}>Save & Share</Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});