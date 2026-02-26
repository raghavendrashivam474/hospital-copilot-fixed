// src/database/authSchema.js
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

export const initAuthDatabase = () => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      console.log('✅ Web: Auth using localStorage');
      // Initialize web storage if not exists
      if (!localStorage.getItem('hospital_users')) {
        const defaultUsers = [
          {
            id: 1,
            email: 'admin@hospital.com',
            password: 'admin123', // In production, use bcrypt
            fullName: 'Admin User',
            role: 'admin',
            specialization: 'Administration',
            licenseNumber: 'ADM-001',
            createdAt: new Date().toISOString(),
          },
          {
            id: 2,
            email: 'doctor@hospital.com',
            password: 'doctor123',
            fullName: 'Dr. Sarah Johnson',
            role: 'doctor',
            specialization: 'Cardiology',
            licenseNumber: 'MD-12345',
            createdAt: new Date().toISOString(),
          },
          {
            id: 3,
            email: 'nurse@hospital.com',
            password: 'nurse123',
            fullName: 'Alice Brown',
            role: 'nurse',
            specialization: 'Emergency',
            licenseNumber: 'RN-67890',
            createdAt: new Date().toISOString(),
          },
        ];
        localStorage.setItem('hospital_users', JSON.stringify(defaultUsers));
      }
      resolve();
      return;
    }

    if (!db) {
      console.warn('⚠️ SQLite not available');
      resolve();
      return;
    }

    db.transaction(tx => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          full_name TEXT NOT NULL,
          role TEXT NOT NULL,
          specialization TEXT,
          license_number TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );`
      );

      // Insert default users if table is empty
      tx.executeSql(
        'SELECT COUNT(*) as count FROM users',
        [],
        (_, { rows }) => {
          if (rows._array[0].count === 0) {
            const defaultUsers = [
              ['admin@hospital.com', 'admin123', 'Admin User', 'admin', 'Administration', 'ADM-001'],
              ['doctor@hospital.com', 'doctor123', 'Dr. Sarah Johnson', 'doctor', 'Cardiology', 'MD-12345'],
              ['nurse@hospital.com', 'nurse123', 'Alice Brown', 'nurse', 'Emergency', 'RN-67890'],
            ];

            defaultUsers.forEach(user => {
              tx.executeSql(
                'INSERT INTO users (email, password, full_name, role, specialization, license_number) VALUES (?, ?, ?, ?, ?, ?)',
                user
              );
            });
          }
        }
      );
    }, reject, resolve);
  });
};

export default db;