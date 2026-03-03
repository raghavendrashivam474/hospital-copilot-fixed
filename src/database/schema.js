// src/database/schema.js
import { Platform } from 'react-native';

export const initDatabase = () => {
  return new Promise((resolve) => {
    // We are now using Supabase Cloud exclusively.
    // This dummy function stays here to keep your App.js loading logic working.
    console.log(`☁️ SwasthyaSathi Cloud Mode: ${Platform.OS} session active`);
    resolve();
  });
};