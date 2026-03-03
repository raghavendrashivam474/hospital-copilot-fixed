import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Platform } from 'react-native';
import { TextInput, Button, Card } from 'react-native-paper';
import { login } from '../services/authService';
import { useTheme } from '../context/ThemeContext';

export default function LoginScreen({ navigation, onLoginSuccess }) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert('Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      // This calls the Supabase sign-in function
      const user = await login(email.toLowerCase().trim(), password);
      onLoginSuccess(user); // Takes you to Dashboard
    } catch (error) {
      console.error(error);
      alert('Login Failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      admin: { e: 'admin@hospital.com', p: 'admin123' },
      doctor: { e: 'doctor@hospital.com', p: 'doctor123' },
      nurse: { e: 'nurse@hospital.com', p: 'nurse123' },
    };
    setEmail(creds[role].e);
    setPassword(creds[role].p);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.logoSection}>
        <Text style={styles.logo}>🏥</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>SwasthyaSathi</Text>
        <Text style={{ color: theme.colors.textSecondary }}>Your Clinical Companion</Text>
      </View>

      <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <TextInput
            mode="outlined"
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            style={styles.input}
            textColor={theme.colors.text}
          />
          <TextInput
            mode="outlined"
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={styles.input}
            textColor={theme.colors.text}
            right={<TextInput.Icon icon={showPassword ? "eye-off" : "eye"} onPress={() => setShowPassword(!showPassword)} />}
          />

          <Button 
            mode="contained" 
            onPress={handleLogin} 
            loading={loading} 
            style={[styles.loginBtn, { backgroundColor: theme.colors.primary }]}
          >
            Sign In
          </Button>

          <Button mode="text" onPress={() => navigation.navigate('Signup')} textColor={theme.colors.primary} style={{marginTop: 10}}>
            Create New Account
          </Button>
        </Card.Content>
      </Card>

      {/* Demo Section */}
      <View style={styles.demoSection}>
        <Text style={[styles.demoTitle, { color: theme.colors.textSecondary }]}>QUICK DEMO LOGIN</Text>
        <View style={styles.demoRow}>
          <Button mode="outlined" compact onPress={() => fillDemo('admin')} textColor={theme.colors.primary} style={{borderColor: theme.colors.primary}}>Admin</Button>
          <Button mode="outlined" compact onPress={() => fillDemo('doctor')} textColor={theme.colors.primary} style={{borderColor: theme.colors.primary}}>Doctor</Button>
          <Button mode="outlined" compact onPress={() => fillDemo('nurse')} textColor={theme.colors.primary} style={{borderColor: theme.colors.primary}}>Nurse</Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  logoSection: { alignItems: 'center', marginBottom: 30 },
  logo: { fontSize: 60, marginBottom: 10 },
  title: { fontSize: 28, fontWeight: 'bold' },
  card: { borderRadius: 16, elevation: 4 },
  input: { marginBottom: 16 },
  loginBtn: { paddingVertical: 6 },
  demoSection: { marginTop: 30, alignItems: 'center' },
  demoTitle: { fontSize: 12, fontWeight: 'bold', marginBottom: 10, letterSpacing: 1 },
  demoRow: { flexDirection: 'row', gap: 8 }
});