// App.js
import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Alert, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider, MD3DarkTheme, MD3LightTheme, IconButton } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

// Context
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { ToastProvider } from './src/context/ToastContext';

// Components
import ErrorBoundary from './src/components/ErrorBoundary';

// Auth
import { initAuthDatabase } from './src/database/authSchema';
import { getCurrentUser } from './src/services/authService';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';

// Main App Screens
import DashboardScreen from './src/screens/DashboardScreen';
import PatientsScreen from './src/screens/PatientsScreen';
import PatientDetailScreen from './src/screens/PatientDetailScreen';
import AddPatientScreen from './src/screens/AddPatientScreen';
import VitalsScreen from './src/screens/VitalsScreen';
import VitalsHistoryScreen from './src/screens/VitalsHistoryScreen'; 
import AIAssistantScreen from './src/screens/AIAssistantScreen';
import TriageScreen from './src/screens/TriageScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TriageHistoryScreen from './src/screens/TriageHistoryScreen';

// Database
import { initDatabase } from './src/database/schema';

const Stack = createStackNavigator();

function AppContent() {
  const { theme, isDarkMode, toggleTheme } = useTheme(); // <--- Added toggleTheme here
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await initAuthDatabase();
      await initDatabase();
      setCurrentUser(null); 
    } catch (error) {
      console.error('Initialization error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
  };

  const performLogout = () => {
    const { logout } = require('./src/services/authService');
    logout();
    setCurrentUser(null);
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to logout?')) {
        performLogout();
      }
    } else {
      Alert.alert(
        'Logout',
        'Are you sure you want to logout?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Logout', style: 'destructive', onPress: performLogout },
        ]
      );
    }
  };

  const paperTheme = isDarkMode
    ? { ...MD3DarkTheme, colors: { ...MD3DarkTheme.colors, primary: theme.colors.primary } }
    : { ...MD3LightTheme, colors: { ...MD3LightTheme.colors, primary: theme.colors.primary } };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading Hospital Copilot...
        </Text>
      </View>
    );
  }

  return (
    <PaperProvider theme={paperTheme}>
      <NavigationContainer>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: theme.colors.headerBg,
            },
            headerTintColor: theme.colors.headerText,
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            cardStyle: {
              backgroundColor: theme.colors.background,
            },
          }}
        >
          {!currentUser ? (
            <>
              <Stack.Screen 
                name="Login" 
                options={{ headerShown: false }}
              >
                {(props) => <LoginScreen {...props} onLoginSuccess={handleLoginSuccess} />}
              </Stack.Screen>
              <Stack.Screen 
                name="Signup"
                options={{ headerShown: false }}
              >
                {(props) => <SignupScreen {...props} onLoginSuccess={handleLoginSuccess} />}
              </Stack.Screen>
            </>
          ) : (
            <>
              <Stack.Screen 
                name="Dashboard"
                options={{ 
                  title: '🏥 Hospital Copilot',
                  headerRight: () => (
                    <View style={styles.headerRightContainer}>
                      {/* --- NEW: Theme Toggle Button --- */}
                      <IconButton
                        icon={isDarkMode ? 'weather-sunny' : 'weather-night'} // Sun icon for dark mode, Moon for light
                        iconColor={theme.colors.headerText}
                        size={20}
                        onPress={toggleTheme}
                      />

                      {/* User Name & Role */}
                      <View style={styles.userInfo}>
                        <Text style={[styles.userNameText, { color: theme.colors.headerText }]}>
                          {currentUser.fullName}
                        </Text>
                        <Text style={[styles.userRoleText, { color: 'rgba(255,255,255,0.7)' }]}>
                          {currentUser.role.toUpperCase()}
                        </Text>
                      </View>
                      
                      {/* Logout Icon Button */}
                      <IconButton
                        icon="logout"
                        iconColor={theme.colors.headerText}
                        size={20}
                        onPress={handleLogout}
                      />
                    </View>
                  ),
                }}
              >
                {(props) => <DashboardScreen {...props} currentUser={currentUser} />}
              </Stack.Screen>
              <Stack.Screen 
                name="Patients" 
                component={PatientsScreen}
                options={{ title: 'Patients' }}
              />
              <Stack.Screen 
                name="PatientDetail" 
                component={PatientDetailScreen}
                options={{ title: 'Patient Details' }}
              />
              <Stack.Screen 
                name="AddPatient" 
                component={AddPatientScreen}
                options={{ title: 'New Patient' }}
              />
              <Stack.Screen 
                name="Vitals" 
                component={VitalsScreen}
                options={{ title: 'Record Vitals' }}
              />
              <Stack.Screen 
                name="VitalsHistory" 
                component={VitalsHistoryScreen}
                options={{ title: 'Vitals History' }}
              />
              <Stack.Screen 
                name="AIAssistant" 
                component={AIAssistantScreen}
                options={{ title: '🤖 AI Assistant' }}
              />
              <Stack.Screen 
                name="Triage" 
                component={TriageScreen}
                options={{ title: '🚨 Triage Assessment' }}
              />
              <Stack.Screen 
                name="Settings"
                options={{ title: '⚙️ Settings' }}
              >
                {(props) => <SettingsScreen {...props} onLogout={handleLogout} currentUser={currentUser} />}
              </Stack.Screen>
              <Stack.Screen 
                name="TriageHistory" 
                component={TriageHistoryScreen}
                options={{ title: 'Triage History' }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 4,
  },
  userInfo: {
    alignItems: 'flex-end',
    marginRight: 0,
    marginLeft: 0,
  },
  userNameText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  userRoleText: {
    fontSize: 10,
  },
});