// src/services/authService.js
import { Platform } from 'react-native';

const AUTH_STORAGE_KEY = 'hospital_auth_user';
const USERS_STORAGE_KEY = 'hospital_users';

let db = null;
if (Platform.OS !== 'web') {
  try {
    const SQLite = require('expo-sqlite');
    db = SQLite.openDatabase('hospital_copilot.db');
  } catch (e) {
    console.warn('SQLite not available');
  }
}

// Web implementations
const webLogin = async (email, password) => {
  const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
  if (!usersJson) throw new Error('No users found');

  const users = JSON.parse(usersJson);
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Store current user
  const authUser = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    specialization: user.specialization,
    licenseNumber: user.licenseNumber,
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
  return authUser;
};

const webSignup = async (userData) => {
  const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
  const users = usersJson ? JSON.parse(usersJson) : [];

  // Check if email exists
  if (users.find(u => u.email === userData.email)) {
    throw new Error('Email already exists');
  }

  const newUser = {
    id: Date.now(),
    email: userData.email,
    password: userData.password,
    fullName: userData.fullName,
    role: userData.role,
    specialization: userData.specialization,
    licenseNumber: userData.licenseNumber,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

  const authUser = {
    id: newUser.id,
    email: newUser.email,
    fullName: newUser.fullName,
    role: newUser.role,
    specialization: newUser.specialization,
    licenseNumber: newUser.licenseNumber,
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
  return authUser;
};

const webGetCurrentUser = () => {
  const userJson = localStorage.getItem(AUTH_STORAGE_KEY);
  return userJson ? JSON.parse(userJson) : null;
};

const webLogout = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

// SQLite implementations
const sqliteLogin = (email, password) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM users WHERE email = ? AND password = ?',
        [email, password],
        (_, { rows }) => {
          if (rows.length === 0) {
            reject(new Error('Invalid email or password'));
          } else {
            const user = rows._array[0];
            const authUser = {
              id: user.id,
              email: user.email,
              fullName: user.full_name,
              role: user.role,
              specialization: user.specialization,
              licenseNumber: user.license_number,
            };
            // Store in localStorage for session
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
            resolve(authUser);
          }
        },
        (_, error) => reject(error)
      );
    });
  });
};

const sqliteSignup = (userData) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'INSERT INTO users (email, password, full_name, role, specialization, license_number) VALUES (?, ?, ?, ?, ?, ?)',
        [
          userData.email,
          userData.password,
          userData.fullName,
          userData.role,
          userData.specialization,
          userData.licenseNumber,
        ],
        (_, result) => {
          const authUser = {
            id: result.insertId,
            email: userData.email,
            fullName: userData.fullName,
            role: userData.role,
            specialization: userData.specialization,
            licenseNumber: userData.licenseNumber,
          };
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
          resolve(authUser);
        },
        (_, error) => reject(error)
      );
    });
  });
};

// Exported functions
export const login = async (email, password) => {
  if (Platform.OS === 'web') {
    return await webLogin(email, password);
  } else if (db) {
    return await sqliteLogin(email, password);
  } else {
    throw new Error('Database not available');
  }
};

export const signup = async (userData) => {
  if (Platform.OS === 'web') {
    return await webSignup(userData);
  } else if (db) {
    return await sqliteSignup(userData);
  } else {
    throw new Error('Database not available');
  }
};

export const getCurrentUser = () => {
  return webGetCurrentUser(); // Works for both web and native
};

export const logout = () => {
  webLogout();
};

export const isAuthenticated = () => {
  return getCurrentUser() !== null;
};