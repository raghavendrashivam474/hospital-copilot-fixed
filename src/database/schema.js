import { Platform } from 'react-native';

let db = null;
let SQLite = null;

if (Platform.OS !== 'web') {
  try {
    SQLite = require('expo-sqlite');
    db = SQLite.openDatabase('hospital_copilot.db');
  } catch (e) {
    console.warn('SQLite not available');
  }
}

export const initDatabase = () => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      console.log('✅ Web platform: Using localStorage');
      resolve();
      return;
    }
    
    if (!db) {
      console.warn('⚠️ SQLite not available, skipping database initialization');
      resolve();
      return;
    }
    
    db.transaction(tx => {
      tx.executeSql(`CREATE TABLE IF NOT EXISTS patients (id INTEGER PRIMARY KEY AUTOINCREMENT, mrn TEXT UNIQUE NOT NULL, first_name TEXT NOT NULL, last_name TEXT NOT NULL, date_of_birth TEXT NOT NULL, gender TEXT, blood_type TEXT, phone TEXT, email TEXT, emergency_contact TEXT, allergies TEXT, status TEXT DEFAULT 'outpatient', bed_number TEXT, ward TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP, synced INTEGER DEFAULT 0);`);
      tx.executeSql(`CREATE TABLE IF NOT EXISTS vital_signs (id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INTEGER NOT NULL, heart_rate INTEGER, bp_systolic INTEGER, bp_diastolic INTEGER, temperature REAL, respiratory_rate INTEGER, oxygen_saturation REAL, blood_glucose REAL, pain_level INTEGER, weight REAL, notes TEXT, recorded_at TEXT DEFAULT CURRENT_TIMESTAMP, recorded_by TEXT, synced INTEGER DEFAULT 0, FOREIGN KEY (patient_id) REFERENCES patients(id));`);
      tx.executeSql(`CREATE TABLE IF NOT EXISTS triage_assessments (id INTEGER PRIMARY KEY AUTOINCREMENT, patient_id INTEGER, chief_complaint TEXT NOT NULL, triage_level INTEGER NOT NULL, reasoning TEXT, vitals TEXT, assessed_at TEXT DEFAULT CURRENT_TIMESTAMP, assessed_by TEXT, synced INTEGER DEFAULT 0);`);
    }, reject, resolve);
  });
};

export default db;