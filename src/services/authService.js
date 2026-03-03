// src/services/authService.js
import { supabase } from '../database/supabaseClient';
import { Platform } from 'react-native';
import { isOnline } from './syncService'; // Ensure this is imported

const AUTH_STORAGE_KEY = 'hospital_auth_user';

// --- DEMO ACCOUNTS DATA (For Offline Testing) ---
const DEMO_USERS = {
  'admin@hospital.com': { id: 'demo-admin-id', fullName: 'System Admin', role: 'admin', password: 'admin123' },
  'doctor@hospital.com': { id: 'demo-doctor-id', fullName: 'Dr. Sarah Johnson', role: 'doctor', password: 'doctor123' },
  'nurse@hospital.com': { id: 'demo-nurse-id', fullName: 'Nurse Alice Brown', role: 'nurse', password: 'nurse123' }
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

  // --- 🛠️ OFFLINE DEMO BYPASS ---
  if (!online && DEMO_USERS[normalizedEmail]) {
    const demo = DEMO_USERS[normalizedEmail];
    if (password === demo.password) {
      const authUser = { id: demo.id, email: normalizedEmail, fullName: demo.fullName, role: demo.role };
      safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      console.log("🔌 Offline Login successful via Demo Mode");
      return authUser;
    } else {
      throw new Error("Invalid password for demo account (Offline)");
    }
  }

  // --- 🌐 STANDARD CLOUD LOGIN ---
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
    
    if (error) {
        // Fallback for demo users if Supabase fails while online
        if (DEMO_USERS[normalizedEmail] && password === DEMO_USERS[normalizedEmail].password) {
            const demo = DEMO_USERS[normalizedEmail];
            const authUser = { id: demo.id, email: normalizedEmail, fullName: demo.fullName, role: demo.role };
            safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
            return authUser;
        }
        throw error;
    }

    const authUser = {
      id: data.user.id,
      email: data.user.email,
      fullName: data.user.user_metadata.fullName || 'Staff Member',
      role: data.user.user_metadata.role || 'doctor',
    };

    safeStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
    return authUser;
  } catch (e) {
    if (!online) throw new Error("Network required for non-demo accounts.");
    throw e;
  }
};

export const signup = async (userData) => {
  const online = await isOnline();
  if (!online) throw new Error("Network connection required to create a new account.");

  const { data, error } = await supabase.auth.signUp({
    email: userData.email,
    password: userData.password,
    options: {
      data: {
        fullName: userData.fullName,
        role: userData.role,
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