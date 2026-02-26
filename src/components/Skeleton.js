
// src/components/Skeleton.js
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export const Skeleton = ({ width, height, borderRadius = 8, style }) => {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          backgroundColor: theme.mode === 'dark' ? '#374151' : '#e5e7eb',
          opacity,
        },
        style,
      ]}
    />
  );
};

export const PatientCardSkeleton = () => {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
      <View style={styles.cardHeader}>
        <View>
          <Skeleton width={150} height={20} />
          <Skeleton width={100} height={14} style={{ marginTop: 8 }} />
        </View>
        <Skeleton width={80} height={26} borderRadius={13} />
      </View>
      <View style={styles.cardDetails}>
        <Skeleton width={80} height={24} borderRadius={12} />
        <Skeleton width={60} height={24} borderRadius={12} />
        <Skeleton width={100} height={24} borderRadius={12} />
      </View>
    </View>
  );
};

export const DashboardSkeleton = () => {
  const { theme } = useTheme();
  
  return (
    <View style={styles.dashboardContainer}>
      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.statCard, { backgroundColor: theme.colors.card }]}>
            <Skeleton width={40} height={40} borderRadius={8} />
            <Skeleton width={50} height={28} style={{ marginTop: 12 }} />
            <Skeleton width={80} height={14} style={{ marginTop: 8 }} />
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
        <Skeleton width={120} height={20} style={{ marginBottom: 16 }} />
        <View style={styles.actionsGrid}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} width="47%" height={80} borderRadius={12} />
          ))}
        </View>
      </View>
    </View>
  );
};

export const ListSkeleton = ({ count = 3 }) => {
  return (
    <View>
      {[...Array(count)].map((_, i) => (
        <PatientCardSkeleton key={i} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cardDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  dashboardContainer: {
    padding: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
});