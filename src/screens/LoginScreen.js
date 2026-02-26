// src/screens/LoginScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Alert } from 'react-native';
import { TextInput, Button, Card } from 'react-native-paper';
import { login } from '../services/authService';

export default function LoginScreen({ navigation, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email.toLowerCase().trim(), password);
      Alert.alert('Success', `Welcome back, ${user.fullName}!`);
      onLoginSuccess(user);
    } catch (error) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (role) => {
    const credentials = {
      admin: { email: 'admin@hospital.com', password: 'admin123' },
      doctor: { email: 'doctor@hospital.com', password: 'doctor123' },
      nurse: { email: 'nurse@hospital.com', password: 'nurse123' },
    };
    setEmail(credentials[role].email);
    setPassword(credentials[role].password);
  };

  return (
    <View style={styles.container}>
      {/* Logo Section */}
      <View style={styles.logoSection}>
        <Text style={styles.logo}>🏥</Text>
        <Text style={styles.title}>Hospital Copilot</Text>
        <Text style={styles.subtitle}>AI-Powered Healthcare Management</Text>
      </View>

      {/* Login Card */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Sign In</Text>

          <TextInput
            mode="outlined"
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            left={<TextInput.Icon icon="email" />}
            style={styles.input}
          />

          <TextInput
            mode="outlined"
            label="Password"
            value={password}
            onChangeText={setPassword}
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

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.loginButton}
          >
            Sign In
          </Button>

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <Button mode="text" onPress={() => navigation.navigate('Signup')} compact>
              Sign Up
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Demo Credentials */}
      <Card style={styles.demoCard}>
        <Card.Content>
          <Text style={styles.demoTitle}>🧪 Demo Credentials</Text>
          <View style={styles.demoButtons}>
            <Button
              mode="outlined"
              onPress={() => fillDemoCredentials('admin')}
              style={styles.demoButton}
              compact
            >
              Admin
            </Button>
            <Button
              mode="outlined"
              onPress={() => fillDemoCredentials('doctor')}
              style={styles.demoButton}
              compact
            >
              Doctor
            </Button>
            <Button
              mode="outlined"
              onPress={() => fillDemoCredentials('nurse')}
              style={styles.demoButton}
              compact
            >
              Nurse
            </Button>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 20,
    justifyContent: 'center',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    fontSize: 64,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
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
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'white',
  },
  loginButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 6,
    marginTop: 8,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  signupText: {
    color: '#6b7280',
    fontSize: 14,
  },
  demoCard: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 12,
    textAlign: 'center',
  },
  demoButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  demoButton: {
    borderColor: '#3b82f6',
  },
});