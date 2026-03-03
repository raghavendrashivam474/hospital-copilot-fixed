// src/context/ThemeContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import { Platform } from 'react-native';

const ThemeContext = createContext();

export const lightTheme = {
  mode: 'light',
  colors: {
    primary: '#2563eb',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    background: '#f3f4f6',
    surface: '#ffffff',
    card: '#ffffff',
    text: '#1f2937',
    textSecondary: '#6b7280',
    textMuted: '#9ca3af',
    border: '#e5e7eb',
    inputBg: '#ffffff',
    headerBg: '#2563eb',
    headerText: '#ffffff',
    statusBar: 'dark',
  },
};

export const darkTheme = {
  mode: 'dark',
  colors: {
    primary: '#3b82f6',
    secondary: '#a78bfa',
    success: '#34d399',
    warning: '#fbbf24',
    danger: '#f87171',
    background: '#111827',
    surface: '#1f2937',
    card: '#1f2937',
    text: '#f9fafb',
    textSecondary: '#d1d5db',
    textMuted: '#9ca3af',
    border: '#374151',
    inputBg: '#374151',
    headerBg: '#1f2937',
    headerText: '#f9fafb',
    statusBar: 'light',
  },
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const theme = isDarkMode ? darkTheme : lightTheme;

  useEffect(() => {
    // REQUIRED CHANGE: Added typeof check to prevent ReferenceError on Mobile
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('hospital_theme');
      if (saved === 'dark') {
        setIsDarkMode(true);
      }
    }
  }, []);

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    // REQUIRED CHANGE: Added typeof check to prevent ReferenceError on Mobile
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem('hospital_theme', newMode ? 'dark' : 'light');
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDarkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};