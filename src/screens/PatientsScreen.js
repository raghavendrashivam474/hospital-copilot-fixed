import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Platform, Alert } from 'react-native';
import { Searchbar, Card, Chip, Button } from 'react-native-paper';
import { getAllPatients, searchPatients } from '../database/db';
import { useTheme } from '../context/ThemeContext';
import { getCurrentUser } from '../services/authService';

export default function PatientsScreen({ navigation }) {
  const { theme } = useTheme();
  const currentUser = getCurrentUser();
  const [patients, setPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // --- SAFETY GUARD ---
    if (currentUser) {
      loadPatients();
    }
    const unsubscribe = navigation.addListener('focus', () => {
      if (currentUser) loadPatients();
    });
    return unsubscribe;
  }, [navigation]);

  const loadPatients = async () => {
    // Prevent crash if user is null
    if (!currentUser || !currentUser.hospitalId) return;

    try {
      const data = await getAllPatients(currentUser.id, currentUser.role, currentUser.hospitalId);
      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setPatients([]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!currentUser) return;

    if (query.trim()) {
      const results = await searchPatients(query, currentUser.id, currentUser.role, currentUser.hospitalId);
      setPatients(results);
    } else {
      loadPatients();
    }
  };

  // --- LOADING RENDER ---
  if (!currentUser) {
    return (
      <View style={[styles.mainContainer, { backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.colors.textSecondary }}>Authenticating...</Text>
      </View>
    );
  }

  const getStatusColor = (status) => {
    const colors = { admitted: '#8b5cf6', outpatient: '#3b82f6', emergency: '#f59e0b', icu: '#ef4444', discharged: '#10b981' };
    return colors[status] || '#6b7280';
  };

  const renderPatientItem = ({ item, index }) => (
    <TouchableOpacity 
      key={item.id || index}
      onPress={() => navigation.navigate('PatientDetail', { patientId: item.id })} 
      activeOpacity={0.7}
      style={styles.cardWrapper}
    >
      <Card style={[styles.patientCard, { backgroundColor: theme.colors.card }]}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.patientName, { color: theme.colors.text }]}>{item.first_name} {item.last_name}</Text>
              <Text style={[styles.mrn, { color: theme.colors.textSecondary }]}>{item.mrn}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}><Text style={styles.statusText}>{item.status ? item.status.toUpperCase() : 'UNKNOWN'}</Text></View>
          </View>
          <Text style={{ color: theme.colors.primary, fontSize: 13, marginTop: 8, fontWeight: '500' }}>Open Case File →</Text>
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.mainContainer, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <Searchbar
          placeholder="Search..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={[styles.searchbar, { backgroundColor: theme.colors.inputBg }]}
          inputStyle={{ color: theme.colors.text }}
          placeholderTextColor={theme.colors.textSecondary}
          iconColor={theme.colors.textSecondary}
          elevation={0}
        />
        <Button
          mode="contained"
          icon="plus"
          onPress={() => navigation.navigate('AddPatient')}
          style={{ backgroundColor: theme.colors.primary, borderRadius: 10 }}
        >
          Add New Patient
        </Button>
        <Text style={[styles.countText, { color: theme.colors.textSecondary }]}>📋 {patients.length} Total patients in {currentUser.hospitalId}</Text>
      </View>

      {Platform.OS === 'web' ? (
        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          {patients.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No patients found</Text>
          ) : (
            patients.map((item, index) => renderPatientItem({ item, index }))
          )}
          <View style={{ height: 100 }} />
        </div>
      ) : (
        <FlatList
          data={patients}
          renderItem={renderPatientItem}
          keyExtractor={(item, index) => (item.id || index).toString()}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={loadPatients}
          ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No patients found.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1, gap: 12, flexShrink: 0 },
  searchbar: { borderRadius: 10 },
  countText: { fontSize: 12, textAlign: 'center', fontWeight: 'bold' },
  listContent: { padding: 12, paddingBottom: 100 },
  cardWrapper: { marginBottom: 12 },
  patientCard: { borderRadius: 16, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  patientName: { fontSize: 18, fontWeight: 'bold' },
  mrn: { fontSize: 12, marginTop: 2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, minWidth: 90, alignItems: 'center' },
  statusText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 40, fontSize: 16, opacity: 0.5 }
});