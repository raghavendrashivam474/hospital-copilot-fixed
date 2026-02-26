import React, { useState, useRef } from 'react';
import { View, StyleSheet, Alert, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Card, Text } from 'react-native-paper';
import { addTriageAssessment } from '../database/db';
import { useTheme } from '../context/ThemeContext'; // <--- Import Theme

export default function TriageScreen({ navigation }) {
  const { theme } = useTheme(); // <--- Get Theme
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [vitals, setVitals] = useState({
    heartRate: '',
    bpSystolic: '',
    bpDiastolic: '',
    temperature: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    painLevel: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(true);

  // Scroll ref not strictly needed in this split-view approach but good to keep if reverting
  const scrollViewRef = useRef(null);

  const assessTriage = () => {
    if (!chiefComplaint.trim()) {
      Alert.alert('Error', 'Please enter chief complaint');
      return;
    }

    setLoading(true);
    
    const vitalValues = {
      hr: parseInt(vitals.heartRate) || 0,
      bp_sys: parseInt(vitals.bpSystolic) || 0,
      bp_dia: parseInt(vitals.bpDiastolic) || 0,
      temp: parseFloat(vitals.temperature) || 0,
      rr: parseInt(vitals.respiratoryRate) || 0,
      spo2: parseFloat(vitals.oxygenSaturation) || 0,
      pain: parseInt(vitals.painLevel) || 0,
    };

    let level = 5;
    const alerts = [];

    if (vitalValues.spo2 > 0 && vitalValues.spo2 < 90) {
      level = 1;
      alerts.push('CRITICAL: Low oxygen saturation');
    }
    if (vitalValues.hr > 150 || (vitalValues.hr > 0 && vitalValues.hr < 40)) {
      level = Math.min(level, 2);
      alerts.push('Abnormal heart rate');
    }
    if (vitalValues.bp_sys > 200 || (vitalValues.bp_sys > 0 && vitalValues.bp_sys < 80)) {
      level = Math.min(level, 2);
      alerts.push('Critical blood pressure');
    }
    if (vitalValues.temp > 40 || (vitalValues.temp > 0 && vitalValues.temp < 35)) {
      level = Math.min(level, 2);
      alerts.push('Critical temperature');
    }
    if (vitalValues.rr > 30 || (vitalValues.rr > 0 && vitalValues.rr < 8)) {
      level = Math.min(level, 2);
      alerts.push('Abnormal respiratory rate');
    }

    if (vitalValues.pain >= 9) level = Math.min(level, 2);
    else if (vitalValues.pain >= 7) level = Math.min(level, 3);

    const emergencyKeywords = [
      'chest pain', 'difficulty breathing', 'stroke', 'severe bleeding', 
      'unconscious', 'anaphylaxis', 'seizure', 'cardiac arrest', 'trauma'
    ];
    
    if (emergencyKeywords.some(kw => chiefComplaint.toLowerCase().includes(kw))) {
      level = Math.min(level, 2);
      alerts.push('Emergency keywords detected');
    }

    const triageResult = {
      level,
      levelName: ['', 'Resuscitation', 'Emergent', 'Urgent', 'Less Urgent', 'Non-Urgent'][level],
      alerts,
      action: getActionForLevel(level),
      estimatedWait: getWaitTime(level),
      chiefComplaint,
      vitals: vitalValues,
    };

    addTriageAssessment({
      chiefComplaint,
      triageLevel: level,
      reasoning: alerts.join('; ') || 'Standard assessment',
      vitals: vitalValues,
    }).then(() => {
      setLoading(false);
      setResult(triageResult);
      setShowForm(false);
    }).catch(err => {
      console.error('Triage save error:', err);
      setLoading(false);
    });
  };

  const getActionForLevel = (level) => {
    const actions = {
      1: 'Immediate resuscitation — activate code team',
      2: 'Immediate physician assessment required',
      3: 'Physician assessment within 30 minutes',
      4: 'Assessment within 1-2 hours',
      5: 'Standard queue',
    };
    return actions[level];
  };

  const getWaitTime = (level) => {
    const times = {
      1: 'Immediate',
      2: '< 15 minutes',
      3: '< 30 minutes',
      4: '1-2 hours',
      5: '2-4 hours',
    };
    return times[level];
  };

  const resetForm = () => {
    setChiefComplaint('');
    setVitals({
      heartRate: '',
      bpSystolic: '',
      bpDiastolic: '',
      temperature: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      painLevel: '',
    });
    setResult(null);
    setShowForm(true);
  };

  const getTriageColor = (level) => {
    const colors = {
      1: '#dc2626',
      2: '#f97316',
      3: '#eab308',
      4: '#22c55e',
      5: '#3b82f6',
    };
    return colors[level] || '#6b7280';
  };

  // Helper for input styles
  const inputThemeStyle = {
    backgroundColor: theme.colors.inputBg,
    marginBottom: 12,
  };

  // --- VIEW 1: INPUT FORM ---
  if (showForm) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.webScrollContainer}>
          <Card style={[styles.card, { backgroundColor: theme.colors.card }]}>
            <Card.Content>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>🚑 Chief Complaint</Text>
              <TextInput
                mode="outlined"
                placeholder="Describe presenting symptoms..."
                placeholderTextColor={theme.colors.textSecondary}
                value={chiefComplaint}
                onChangeText={setChiefComplaint}
                multiline
                numberOfLines={2}
                style={inputThemeStyle}
                textColor={theme.colors.text}
              />

              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>📊 Vital Signs</Text>
              
              <View style={styles.vitalRow}>
                <TextInput
                  mode="outlined"
                  label="HR (bpm)"
                  keyboardType="numeric"
                  value={vitals.heartRate}
                  onChangeText={(text) => setVitals({...vitals, heartRate: text})}
                  style={[styles.vitalInput, inputThemeStyle]}
                  dense
                  textColor={theme.colors.text}
                />
                <TextInput
                  mode="outlined"
                  label="Temp (°C)"
                  keyboardType="numeric"
                  value={vitals.temperature}
                  onChangeText={(text) => setVitals({...vitals, temperature: text})}
                  style={[styles.vitalInput, inputThemeStyle]}
                  dense
                  textColor={theme.colors.text}
                />
                <TextInput
                  mode="outlined"
                  label="SpO2 (%)"
                  keyboardType="numeric"
                  value={vitals.oxygenSaturation}
                  onChangeText={(text) => setVitals({...vitals, oxygenSaturation: text})}
                  style={[styles.vitalInput, inputThemeStyle]}
                  dense
                  textColor={theme.colors.text}
                />
              </View>

              <View style={styles.vitalRow}>
                <TextInput
                  mode="outlined"
                  label="BP Sys"
                  keyboardType="numeric"
                  value={vitals.bpSystolic}
                  onChangeText={(text) => setVitals({...vitals, bpSystolic: text})}
                  style={[styles.vitalInput, inputThemeStyle]}
                  dense
                  textColor={theme.colors.text}
                />
                <TextInput
                  mode="outlined"
                  label="BP Dia"
                  keyboardType="numeric"
                  value={vitals.bpDiastolic}
                  onChangeText={(text) => setVitals({...vitals, bpDiastolic: text})}
                  style={[styles.vitalInput, inputThemeStyle]}
                  dense
                  textColor={theme.colors.text}
                />
                <TextInput
                  mode="outlined"
                  label="Pain (0-10)"
                  keyboardType="numeric"
                  value={vitals.painLevel}
                  onChangeText={(text) => setVitals({...vitals, painLevel: text})}
                  style={[styles.vitalInput, inputThemeStyle]}
                  dense
                  textColor={theme.colors.text}
                />
              </View>

              <Button 
                mode="contained" 
                onPress={assessTriage}
                loading={loading}
                style={[styles.button, { backgroundColor: theme.colors.primary }]}
              >
                Assess Triage Level
              </Button>
            </Card.Content>
          </Card>
        </View>
      </View>
    );
  }

  // --- VIEW 2: RESULT ---
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.webScrollContainer}>
        {/* Level Badge */}
        <View style={[styles.levelBadge, { backgroundColor: getTriageColor(result.level) }]}>
          <Text style={styles.levelNumber}>LEVEL {result.level}</Text>
          <Text style={styles.levelName}>{result.levelName}</Text>
        </View>

        {/* Alerts */}
        {result.alerts.length > 0 && (
          <View style={[styles.alertBox, { backgroundColor: theme.mode === 'dark' ? '#422006' : '#fef3c7', borderColor: theme.mode === 'dark' ? '#f59e0b' : '#f59e0b' }]}>
            <Text style={[styles.alertTitle, { color: theme.mode === 'dark' ? '#fbbf24' : '#92400e' }]}>⚠️ ALERTS</Text>
            {result.alerts.map((alert, idx) => (
              <Text key={idx} style={[styles.alertText, { color: theme.mode === 'dark' ? '#fcd34d' : '#92400e' }]}>• {alert}</Text>
            ))}
          </View>
        )}

        {/* Action */}
        <View style={[styles.infoBox, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>🩺 ACTION</Text>
          <Text style={[styles.infoValue, { color: theme.colors.text }]}>{result.action}</Text>
        </View>

        {/* Wait Time */}
        <View style={[styles.infoBox, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>⏱️ WAIT TIME</Text>
          <Text style={[styles.waitValue, { color: getTriageColor(result.level) }]}>
            {result.estimatedWait}
          </Text>
        </View>

        {/* Vitals Summary */}
        <View style={[styles.vitalsBox, { backgroundColor: theme.mode === 'dark' ? '#1e3a8a' : '#eff6ff' }]}>
          <Text style={[styles.vitalsLabel, { color: theme.mode === 'dark' ? '#93c5fd' : '#1e40af' }]}>📊 VITALS</Text>
          <View style={styles.vitalsChipRow}>
            {Object.entries(result.vitals).map(([key, value]) => (
              value ? (
                <Text key={key} style={[styles.chip, { 
                  backgroundColor: theme.colors.card, 
                  color: theme.colors.primary 
                }]}>
                  {key === 'hr' ? 'HR' : key === 'temp' ? 'T' : key}: {value}
                </Text>
              ) : null
            ))}
          </View>
        </View>

        {/* Complaint */}
        <View style={[styles.complaintBox, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.complaintLabel, { color: theme.colors.textSecondary }]}>📝 COMPLAINT</Text>
          <Text style={[styles.complaintText, { color: theme.colors.text }]}>{result.chiefComplaint}</Text>
        </View>

        {/* Timestamp */}
        <Text style={[styles.timestamp, { color: theme.colors.textMuted }]}>
          Assessed: {new Date().toLocaleString()}
        </Text>

        {/* Buttons */}
        <Button 
          mode="contained" 
          onPress={resetForm} 
          style={[styles.newButton, { backgroundColor: theme.colors.primary }]}
        >
          New Assessment
        </Button>
        <Button 
          mode="outlined" 
          onPress={() => navigation.goBack()} 
          style={[styles.backButton, { borderColor: theme.colors.primary }]}
          textColor={theme.colors.primary}
        >
          Dashboard
        </Button>
        
        {/* Spacer for bottom */}
        <View style={{ height: 20 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webScrollContainer: {
    flex: 1,
    padding: 12,
    ...(Platform.OS === 'web' && {
      overflowY: 'auto',
      overflowX: 'hidden',
    }),
  },
  card: {
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  vitalRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 0,
  },
  vitalInput: {
    flex: 1,
  },
  button: {
    marginTop: 8,
  },

  // Result Styles
  levelBadge: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  levelNumber: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  levelName: {
    color: 'white',
    fontSize: 18,
    marginTop: 4,
  },

  alertBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  alertText: {
    fontSize: 13,
  },

  infoBox: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  waitValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },

  vitalsBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  vitalsLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  vitalsChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    overflow: 'hidden',
  },

  complaintBox: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  complaintLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  complaintText: {
    fontSize: 13,
  },

  timestamp: {
    fontSize: 11,
    textAlign: 'center',
    marginVertical: 10,
  },

  newButton: {
    marginBottom: 10,
  },
  backButton: {
    marginBottom: 20,
  },
});