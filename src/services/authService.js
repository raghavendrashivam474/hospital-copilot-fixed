import { supabase } from '../database/supabaseClient';
import { Platform } from 'react-native';
import { isOnline } from './syncService';

const AUTH_STORAGE_KEY = 'hospital_auth_user';

// --- DEMO ACCOUNTS (Kept for offline testing, updated with default Hospital ID) ---
const DEMO_USERS = {
  'admin@hospital.com': { id: 'demo-admin', fullName: 'System Admin', role: 'admin', hospitalId: 'HOSP-001', password: 'admin123' },
  'doctor@hospital.com': { id: 'demo-doc', fullName: 'Dr. Sarah Johnson', role: 'doctor', hospitalId: 'HOSP-001', password: 'doctor123' },
  'nurse@hospital.com': { id: 'demo-nurse', fullName: 'Nurse Alice Brown', role: 'nurse', hospitalId: 'HOSP-001', password: 'nurse123' }
};

const memoryStorage = {};
const safeStorage = {
  getItem: (key) => {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') return localStorage.getItem(key);
    return memoryStorage[key] || null;
  },
  setItem: (key, value) => {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    else memoryStorage[key] = value;
  },
  removeItem: (key) => {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') localStorage.removeItem(key);
    else delete memoryStorage[key];
  }
};

export const login = async (email, password) => {
  const normalizedEmail = email.toLowerCase().trim();
  const online = await isOnline();

  // 1. Offline Demo Bypass (Preserved)
  if (!online && DEMO_USERS[normalizedEmail]) {
    if (password === DEMO_USERS[normalizedEmail].password) {
      const demo = DEMO_USERS[normalizedEmail];
      safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
  }

  // 2. Real Cloud Login (Added hospitalId retrieval)
  const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
  if (error) throw error;

  const authUser = {
    id: data.user.id,
    email: data.user.email,
    fullName: data.user.user_metadata.fullName || 'Staff',
    role: data.user.user_metadata.role || 'doctor',
    hospitalId: data.user.user_metadata.hospitalId, // <--- Privacy Key
  };

  safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
  return authUser;
};

export const signup = async (userData) => {
  const online = await isOnline();
  if (!online) throw new Error("Connection required for signup.");

  const { data, error } = await supabase.auth.signUp({
    email: userData.email,
    password: userData.password,
    options: {
      data: {
        fullName: userData.fullName,
        role: userData.role,
        hospitalId: userData.hospitalId.toUpperCase(), // <--- Tagging Hospital
        specialization: userData.specialization,
      }
    }
  });

  if (error) throw error;

  const authUser = {
    id: data.user.id,
    email: data.user.email,
    fullName: userData.fullName,
    role: userData.role,
    hospitalId: userData.hospitalId.toUpperCase(),
  };

  safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
  return authUser;
};

export const getCurrentUser = () => {
  const userJson = safeStorage.getItem(AUTH_STORAGE_KEY);
  return userJson ? JSON.parse(userJson) : null;
};

export const logout = async () => {
  try { await supabase.auth.signOut(); } catch (e) {}
  safeStorage.removeItem(AUTH_STORAGE_KEY);
};