import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Card, RadioButton, Divider } from 'react-native-paper';
import { signup } from '../services/authService';
import { useTheme } from '../context/ThemeContext';

export default function SignupScreen({ navigation, onLoginSuccess }) {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    role: 'doctor', hospitalId: '', specialization: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (field, value) => setFormData({ ...formData, [field]: value });

  const handleSignup = async () => {
    if (!formData.fullName || !formData.email || !formData.hospitalId) {
      alert('Please fill Name, Email, and Hospital Access Code');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const user = await signup(formData);
      alert(`Welcome to SwasthyaSathi! Facility: ${formData.hospitalId}`);
      onLoginSuccess(user);
    } catch (error) {
      alert('Signup Failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <View style={{ padding: 20 }}>
      <View style={styles.header}>
        <Text style={styles.logo}>🏥</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>Join SwasthyaSathi Network</Text>
      </View>

      <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <TextInput mode="outlined" label="Full Name *" value={formData.fullName} onChangeText={t => updateField('fullName', t)} style={styles.input} textColor={theme.colors.text} />
          <TextInput mode="outlined" label="Email *" value={formData.email} onChangeText={t => updateField('email', t)} autoCapitalize="none" style={styles.input} textColor={theme.colors.text} />
          
          <Divider style={{ marginVertical: 10, backgroundColor: theme.colors.border }} />
          <Text style={[styles.label, { color: theme.colors.primary }]}>HOSPITAL ACCESS CODE *</Text>
          <TextInput mode="outlined" label="e.g. CITY-CLINIC-01" value={formData.hospitalId} onChangeText={t => updateField('hospitalId', t)} placeholder="Unique ID for your hospital" style={styles.input} autoCapitalize="characters" textColor={theme.colors.text} />
          <Divider style={{ marginVertical: 10, backgroundColor: theme.colors.border }} />

          <TextInput mode="outlined" label="Password *" value={formData.password} onChangeText={t => updateField('password', t)} secureTextEntry={!showPassword} style={styles.input} textColor={theme.colors.text} right={<TextInput.Icon icon={showPassword ? "eye-off" : "eye"} onPress={() => setShowPassword(!showPassword)} />} />
          <TextInput mode="outlined" label="Confirm Password *" value={formData.confirmPassword} onChangeText={t => updateField('confirmPassword', t)} secureTextEntry={!showPassword} style={styles.input} textColor={theme.colors.text} />

          <Text style={[styles.label, { color: theme.colors.text }]}>Role</Text>
          <View style={styles.radioRow}>
            {['admin', 'doctor', 'nurse'].map(r => (
              <View key={r} style={styles.radioItem}><RadioButton value={r} status={formData.role === r ? 'checked' : 'unchecked'} onPress={() => updateField('role', r)} color={theme.colors.primary} /><Text style={{ color: theme.colors.text }}>{r.toUpperCase()}</Text></View>
            ))}
          </View>

          <Button mode="contained" onPress={handleSignup} loading={loading} style={[styles.btn, { backgroundColor: theme.colors.primary }]}>Register</Button>
          <View style={styles.loginRow}><Text style={{ color: theme.colors.textSecondary }}>Already have an account? </Text><Button mode="text" onPress={() => navigation.goBack()} compact textColor={theme.colors.primary}>Sign In</Button></View>
        </Card.Content>
      </Card>
      <View style={{ height: 60 }} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {Platform.OS === 'web' ? <div style={{ flex: 1, overflowY: 'auto', height: '100vh' }}>{content}</div> : <ScrollView contentContainerStyle={{ padding: 0 }}>{content}</ScrollView>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, ...(Platform.OS === 'web' && { height: '100vh', overflow: 'hidden' }) },
  header: { alignItems: 'center', marginBottom: 20, marginTop: 20 },
  logo: { fontSize: 50, marginBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold' },
  subtitle: { fontSize: 14 },
  card: { borderRadius: 16, elevation: 4 },
  input: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: 'bold', marginBottom: 8 },
  radioRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10 },
  radioItem: { flexDirection: 'row', alignItems: 'center' },
  btn: { paddingVertical: 4, marginTop: 10 },
  loginRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
});