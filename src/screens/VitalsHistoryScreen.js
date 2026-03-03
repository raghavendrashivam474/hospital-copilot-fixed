import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Platform, ActivityIndicator, Dimensions } from 'react-native';
import { Card, Text, Divider, Button } from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit'; // <--- NEW
import { getPatientVitals, getPatientById } from '../database/db';
import { useTheme } from '../context/ThemeContext';

const screenWidth = Dimensions.get('window').width;

export default function VitalsHistoryScreen({ route }) {
  const { theme, isDarkMode } = useTheme();
  const { patientId } = route.params;
  const [vitalsList, setVitalsList] = useState([]);
  const [patientName, setPatientName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const patient = await getPatientById(patientId);
        if (patient) setPatientName(`${patient.first_name} ${patient.last_name}`);
        const allVitals = await getPatientVitals(patientId);
        
        // Filter last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentVitals = allVitals.filter(v => new Date(v.recorded_at) >= sevenDaysAgo);
        
        setVitalsList(recentVitals);
      } catch (error) {
        console.error('Error loading history:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [patientId]);

  // --- NEW: Prepare Data for Graph ---
  const prepareChartData = () => {
    // Take last 7 readings and reverse to show oldest to newest
    const dataPoints = [...vitalsList].reverse().slice(-7);
    
    return {
      labels: dataPoints.map(v => new Date(v.recorded_at).toLocaleDateString([], { day: 'numeric', month: 'short' })),
      datasets: [
        {
          data: dataPoints.map(v => v.bp_systolic || 0),
          color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`, // Blue for BP
          strokeWidth: 2
        },
        {
          data: dataPoints.map(v => v.heart_rate || 0),
          color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`, // Red for HR
          strokeWidth: 2
        }
      ],
      legend: ["BP Systolic", "Heart Rate"]
    };
  };

  const chartConfig = {
    backgroundGradientFrom: theme.colors.card,
    backgroundGradientTo: theme.colors.card,
    color: (opacity = 1) => isDarkMode ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => theme.colors.textSecondary,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={theme.colors.primary} /></View>;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>📊 Health Trends</Text>
        <Text style={{ color: theme.colors.textSecondary }}>{patientName} (Last 7 Days)</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12 }}>
        
        {/* --- NEW: THE CHART CARD --- */}
        {vitalsList.length >= 2 ? (
          <Card style={[styles.chartCard, { backgroundColor: theme.colors.card }]}>
            <Card.Content>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Vitals Trajectory</Text>
              <LineChart
                data={prepareChartData()}
                width={screenWidth - 48}
                height={220}
                chartConfig={chartConfig}
                bezier // Makes the line curved and smooth
                style={styles.chart}
              />
            </Card.Content>
          </Card>
        ) : (
          <Card style={[styles.chartCard, { backgroundColor: theme.colors.card, padding: 20 }]}>
            <Text style={{ textAlign: 'center', color: theme.colors.textMuted }}>
              Need at least 2 records to generate a trend graph.
            </Text>
          </Card>
        )}

        {/* --- THE HISTORY LIST (Compact) --- */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 20, marginLeft: 4 }]}>Details</Text>
        {vitalsList.map((record, index) => (
          <Card key={index} style={[styles.listCard, { backgroundColor: theme.colors.card }]}>
            <Card.Content style={styles.compactRow}>
              <View>
                <Text style={[styles.dateText, { color: theme.colors.text }]}>
                    {new Date(record.recorded_at).toLocaleDateString()}
                </Text>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
                    {new Date(record.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                    BP: {record.bp_systolic}/{record.bp_diastolic}
                </Text>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
                    HR: {record.heart_rate} bpm
                </Text>
              </View>
            </Card.Content>
          </Card>
        ))}
        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  chartCard: { borderRadius: 16, overflow: 'hidden', elevation: 3 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  chart: { marginVertical: 8, borderRadius: 16 },
  listCard: { marginBottom: 10, borderRadius: 12 },
  compactRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { fontSize: 15, fontWeight: '600' }
});