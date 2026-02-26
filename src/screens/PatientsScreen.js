import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert } from 'react-native';
import { Searchbar, Card, Chip, Button } from 'react-native-paper';
import { getAllPatients, searchPatients } from '../database/db';
import { useTheme } from '../context/ThemeContext';

export default function PatientsScreen({ navigation }) {
  const { theme } = useTheme();
  const [patients, setPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPatients();
    const unsubscribe = navigation.addListener('focus', loadPatients);
    return unsubscribe;
  }, [navigation]);

  const loadPatients = async () => {
    try {
      const data = await getAllPatients();
      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setPatients([]);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = await searchPatients(query);
      setPatients(results);
    } else {
      loadPatients();
    }
  };

  const handlePatientClick = (patient) => {
    if (!patient.id) {
      Alert.alert("Error", "Patient ID is missing. Please create a new patient.");
      return;
    }
    navigation.navigate('PatientDetail', { patientId: patient.id });
  };

  const getStatusColor = (status) => {
    const colors = {
      admitted: '#8b5cf6',
      outpatient: '#3b82f6',
      emergency: '#f59e0b',
      icu: '#ef4444',
      discharged: '#10b981',
    };
    return colors[status] || '#6b7280';
  };

  // Web-compatible scroll container
  const ScrollableContent = ({ children }) => {
    if (Platform.OS === 'web') {
      return (
        <div style={{ flex: 1, overflowY: 'auto', padding: 12, paddingBottom: 40 }}>
          {children}
        </div>
      );
    }
    return (
      <View style={{ flex: 1 }}>
        <React.Fragment>
          {children}
        </React.Fragment>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Fixed Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        {/* Search */}
        <Searchbar
          placeholder="Search name or MRN..."
          onChangeText={handleSearch}
          value={searchQuery}
          style={[styles.searchbar, { backgroundColor: theme.colors.inputBg }]}
          inputStyle={{ color: theme.colors.text }}
          placeholderTextColor={theme.colors.textSecondary}
          iconColor={theme.colors.textSecondary}
        />

        {/* Add Button - RESTORED TO TOP */}
        <Button
          mode="contained"
          icon="plus"
          onPress={() => navigation.navigate('AddPatient')}
          style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
        >
          Add New Patient
        </Button>

        {/* Count */}
        <Text style={[styles.countText, { color: theme.colors.textSecondary }]}>
          📋 {patients.length} patient{patients.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Scrollable Patient List */}
      <ScrollableContent>
        {patients.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>👥</Text>
            <Text style={[styles.emptyText, { color: theme.colors.text }]}>No patients found</Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
              {searchQuery ? 'Try a different search' : 'Click "Add New Patient" above'}
            </Text>
          </View>
        ) : (
          patients.map((patient, index) => (
            <TouchableOpacity 
              key={patient.id || index}
              onPress={() => handlePatientClick(patient)}
              activeOpacity={0.7}
            >
              <Card style={[styles.patientCard, { backgroundColor: theme.colors.card }]}>
                <Card.Content>
                  {/* Header Row */}
                  <View style={styles.cardHeader}>
                    <View style={styles.nameSection}>
                      <Text style={[styles.patientName, { color: theme.colors.text }]}>
                        {patient.first_name} {patient.last_name}
                      </Text>
                      <Text style={[styles.mrn, { color: theme.colors.textSecondary }]}>{patient.mrn}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(patient.status) }]}>
                      <Text style={styles.statusText}>{patient.status ? patient.status.toUpperCase() : 'UNKNOWN'}</Text>
                    </View>
                  </View>

                  {/* Info Row */}
                  <View style={styles.infoRow}>
                    <View style={[styles.infoChip, { backgroundColor: theme.colors.background }]}>
                      <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                        📅 {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}
                      </Text>
                    </View>
                    <View style={[styles.infoChip, { backgroundColor: theme.colors.background }]}>
                      <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                        🩸 {patient.blood_type || 'N/A'}
                      </Text>
                    </View>
                    {patient.gender && (
                      <View style={[styles.infoChip, { backgroundColor: theme.colors.background }]}>
                        <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                          {patient.gender === 'male' ? '♂️' : '♀️'} {patient.gender}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Location */}
                  {patient.ward && (
                    <View style={styles.locationRow}>
                      <Text style={[styles.locationText, { color: theme.colors.textSecondary }]}>🏥 {patient.ward}</Text>
                    </View>
                  )}

                  {/* Phone */}
                  {patient.phone && (
                    <View style={styles.locationRow}>
                      <Text style={[styles.locationText, { color: theme.colors.textSecondary }]}>📞 {patient.phone}</Text>
                    </View>
                  )}

                  {/* Tap hint */}
                  <Text style={[styles.tapHint, { color: theme.colors.textMuted }]}>Tap to view details →</Text>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 20 }} />
      </ScrollableContent>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...(Platform.OS === 'web' && {
      height: '100vh',
      maxHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }),
  },
  header: {
    padding: 12,
    borderBottomWidth: 1,
    ...(Platform.OS === 'web' && {
      flexShrink: 0,
    }),
  },
  searchbar: {
    borderRadius: 10,
    marginBottom: 12,
    elevation: 0,
  },
  addButton: {
    borderRadius: 10,
    marginBottom: 8,
  },
  countText: {
    fontSize: 13,
    textAlign: 'center',
  },
  patientCard: {
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  nameSection: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  mrn: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  infoChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 12,
  },
  locationRow: {
    marginTop: 4,
  },
  locationText: {
    fontSize: 13,
  },
  tapHint: {
    fontSize: 11,
    textAlign: 'right',
    marginTop: 10,
    fontStyle: 'italic',
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});