// src/screens/SignupScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Platform } from 'react-native';
import { TextInput, Button, Card, RadioButton } from 'react-native-paper';
import { signup } from '../services/authService';

export default function SignupScreen({ navigation, onLoginSuccess }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'doctor',
    specialization: '',
    licenseNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSignup = async () => {
    if (!formData.fullName.trim()) {
      alert('Please enter your full name');
      return;
    }
    if (!formData.email.trim()) {
      alert('Please enter your email');
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    if (!formData.licenseNumber.trim()) {
      alert('Please enter your license number');
      return;
    }

    setLoading(true);
    try {
      const user = await signup({
        fullName: formData.fullName.trim(),
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        role: formData.role,
        specialization: formData.specialization.trim(),
        licenseNumber: formData.licenseNumber.trim(),
      });

      alert(`Welcome, ${user.fullName}!`);
      onLoginSuccess(user);
    } catch (error) {
      alert('Signup Failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const content = (
    <>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>🏥</Text>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join Hospital Copilot</Text>
      </View>

      {/* Form Card */}
      <Card style={styles.card}>
        <Card.Content>
          <TextInput
            mode="outlined"
            label="Full Name *"
            value={formData.fullName}
            onChangeText={(text) => updateField('fullName', text)}
            left={<TextInput.Icon icon="account" />}
            style={styles.input}
          />

          <TextInput
            mode="outlined"
            label="Email *"
            value={formData.email}
            onChangeText={(text) => updateField('email', text)}
            keyboardType="email-address"
            autoCapitalize="none"
            left={<TextInput.Icon icon="email" />}
            style={styles.input}
          />

          <TextInput
            mode="outlined"
            label="Password *"
            value={formData.password}
            onChangeText={(text) => updateField('password', text)}
            secureTextEntry={!showPassword}
            left={<TextInput.Icon icon="lock" />}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            style={styles.input}
          />

          <TextInput
            mode="outlined"
            label="Confirm Password *"
            value={formData.confirmPassword}
            onChangeText={(text) => updateField('confirmPassword', text)}
            secureTextEntry={!showPassword}
            left={<TextInput.Icon icon="lock-check" />}
            style={styles.input}
          />

          <Text style={styles.label}>Role</Text>
          <View style={styles.roleContainer}>
            {[
              { value: 'doctor', label: '👨‍⚕️ Doctor' },
              { value: 'nurse', label: '👩‍⚕️ Nurse' },
              { value: 'admin', label: '👔 Admin' },
            ].map((role) => (
              <View key={role.value} style={styles.radioItem}>
                <RadioButton
                  value={role.value}
                  status={formData.role === role.value ? 'checked' : 'unchecked'}
                  onPress={() => updateField('role', role.value)}
                  color="#2563eb"
                />
                <Text style={styles.radioLabel}>{role.label}</Text>
              </View>
            ))}
          </View>

          <TextInput
            mode="outlined"
            label="Specialization"
            value={formData.specialization}
            onChangeText={(text) => updateField('specialization', text)}
            placeholder="e.g., Cardiology, Emergency, IT"
            left={<TextInput.Icon icon="hospital-box" />}
            style={styles.input}
          />

          <TextInput
            mode="outlined"
            label="License Number *"
            value={formData.licenseNumber}
            onChangeText={(text) => updateField('licenseNumber', text)}
            placeholder="e.g., MD-12345, RN-67890"
            left={<TextInput.Icon icon="card-account-details" />}
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleSignup}
            loading={loading}
            disabled={loading}
            style={styles.signupButton}
          >
            Create Account
          </Button>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Button mode="text" onPress={() => navigation.goBack()} compact>
              Sign In
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Bottom spacer */}
      <View style={{ height: 40 }} />
    </>
  );

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: 20,
        }}>
          {content}
        </div>
      ) : (
        <View style={styles.nativeContainer}>
          {content}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    ...(Platform.OS === 'web' && {
      height: '100vh',
      maxHeight: '100vh',
      overflow: 'hidden',
    }),
  },
  nativeContainer: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 20,
  },
  logo: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    elevation: 4,
  },
  input: {
    marginBottom: 14,
    backgroundColor: 'white',
  },
  label: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    fontWeight: '500',
  },
  roleContainer: {
    marginBottom: 16,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  radioLabel: {
    fontSize: 14,
    color: '#1f2937',
  },
  signupButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 6,
    marginTop: 8,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  loginText: {
    color: '#6b7280',
    fontSize: 14,
  },
});