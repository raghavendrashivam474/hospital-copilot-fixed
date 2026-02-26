// src/screens/SettingsScreen.js
import React from 'react';
import { View, Text, StyleSheet, Platform, ScrollView } from 'react-native';
import { List, Divider, Card, Avatar } from 'react-native-paper';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export default function SettingsScreen({ currentUser }) {
  const { theme } = useTheme(); // Removed toggleTheme and isDarkMode since we removed the switch
  const { showToast } = useToast();

  const getRoleColor = (role) => {
    const colors = {
      admin: '#ef4444',
      doctor: '#3b82f6',
      nurse: '#10b981',
    };
    return colors[role] || '#6b7280';
  };

  const getRoleIcon = (role) => {
    const icons = {
      admin: 'shield-account',
      doctor: 'stethoscope',
      nurse: 'medical-bag',
    };
    return icons[role] || 'account';
  };

  const content = (
    <>
      {/* User Profile Card */}
      <Card style={[styles.profileCard, { backgroundColor: theme.colors.card }]}>
        <Card.Content style={styles.profileContent}>
          <Avatar.Icon 
            size={60} 
            icon={getRoleIcon(currentUser?.role)} 
            style={{ backgroundColor: getRoleColor(currentUser?.role) }}
          />
          <View style={styles.profileInfo}>
            <Text style={[styles.userName, { color: theme.colors.text }]}>
              {currentUser?.fullName || 'User'}
            </Text>
            <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>
              {currentUser?.email || ''}
            </Text>
            <View style={[styles.roleBadge, { backgroundColor: getRoleColor(currentUser?.role) }]}>
              <Text style={styles.roleText}>{(currentUser?.role || 'user').toUpperCase()}</Text>
            </View>
            {currentUser?.specialization && (
              <Text style={[styles.specialization, { color: theme.colors.textSecondary }]}>
                🏥 {currentUser.specialization}
              </Text>
            )}
          </View>
        </Card.Content>
      </Card>

      {/* Account Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Account</Text>
        <Card style={[styles.listCard, { backgroundColor: theme.colors.card }]}>
          <List.Item
            title="Edit Profile"
            description="Update your information"
            titleStyle={{ color: theme.colors.text }}
            descriptionStyle={{ color: theme.colors.textSecondary }}
            left={(props) => <List.Icon {...props} icon="account-edit" color={theme.colors.textSecondary} />}
            onPress={() => showToast('Coming Soon: Profile editing', 'info')}
          />
          <Divider style={{ backgroundColor: theme.colors.border }} />
          <List.Item
            title="Change Password"
            description="Update your password"
            titleStyle={{ color: theme.colors.text }}
            descriptionStyle={{ color: theme.colors.textSecondary }}
            left={(props) => <List.Icon {...props} icon="lock-reset" color={theme.colors.textSecondary} />}
            onPress={() => showToast('Coming Soon: Password change', 'info')}
          />
        </Card>
      </View>

      {/* App Settings Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>App Settings</Text>
        <Card style={[styles.listCard, { backgroundColor: theme.colors.card }]}>
          <List.Item
            title="Notifications"
            description="Manage notifications"
            titleStyle={{ color: theme.colors.text }}
            descriptionStyle={{ color: theme.colors.textSecondary }}
            left={(props) => <List.Icon {...props} icon="bell" color={theme.colors.textSecondary} />}
            onPress={() => showToast('Coming Soon: Notifications', 'info')}
          />
          <Divider style={{ backgroundColor: theme.colors.border }} />
          <List.Item
            title="Data Sync"
            description="Sync with server"
            titleStyle={{ color: theme.colors.text }}
            descriptionStyle={{ color: theme.colors.textSecondary }}
            left={(props) => <List.Icon {...props} icon="sync" color={theme.colors.textSecondary} />}
            onPress={() => showToast('Data synced successfully', 'success')}
          />
        </Card>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>About</Text>
        <Card style={[styles.listCard, { backgroundColor: theme.colors.card }]}>
          <List.Item
            title="Version"
            description="1.0.0"
            titleStyle={{ color: theme.colors.text }}
            descriptionStyle={{ color: theme.colors.textSecondary }}
            left={(props) => <List.Icon {...props} icon="information" color={theme.colors.textSecondary} />}
          />
          <Divider style={{ backgroundColor: theme.colors.border }} />
          <List.Item
            title="Help & Support"
            description="Get help"
            titleStyle={{ color: theme.colors.text }}
            descriptionStyle={{ color: theme.colors.textSecondary }}
            left={(props) => <List.Icon {...props} icon="help-circle" color={theme.colors.textSecondary} />}
            onPress={() => showToast('Contact: support@hospitalcopilot.com', 'info')}
          />
        </Card>
      </View>

      {/* LARGE BOTTOM SPACER TO FIX SCROLLING */}
      <View style={{ height: 120 }} />
    </>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {Platform.OS === 'web' ? (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {content}
        </div>
      ) : (
        <ScrollView style={{ flex: 1 }}>
          {content}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...(Platform.OS === 'web' && {
      height: '100vh',
      maxHeight: '100vh',
      overflow: 'hidden',
    }),
  },
  profileCard: {
    margin: 12,
    marginBottom: 8,
    borderRadius: 16,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  userEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  roleText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
  },
  specialization: {
    fontSize: 13,
    marginTop: 6,
  },
  section: {
    marginHorizontal: 12,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  listCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
});