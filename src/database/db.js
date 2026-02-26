import { Platform } from 'react-native';

let db = null;
let SQLite = null;

// Only require SQLite on native platforms
if (Platform.OS !== 'web') {
  try {
    SQLite = require('expo-sqlite');
    db = SQLite.openDatabase('hospital_copilot.db');
  } catch (e) {
    console.warn('SQLite not available, using web storage');
  }
}

const webStorage = {
  patients: [],
  vitalSigns: [],
  triageAssessments: [],
  medicalRecords: [],
};

if (Platform.OS === 'web') {
  const stored = localStorage.getItem('hospital_copilot_data');
  if (stored) {
    try {
      Object.assign(webStorage, JSON.parse(stored));
    } catch (e) {
      console.error('Failed to parse stored data:', e);
    }
  }
}

const saveWebStorage = () => {
  if (Platform.OS === 'web') {
    localStorage.setItem('hospital_copilot_data', JSON.stringify(webStorage));
  }
};

export const addPatient = (patient) => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      const newPatient = {
        id: Date.now(),
        mrn: patient.mrn,
        first_name: patient.firstName,
        last_name: patient.lastName,
        date_of_birth: patient.dateOfBirth,
        gender: patient.gender,
        blood_type: patient.bloodType,
        phone: patient.phone,
        email: patient.email,
        allergies: JSON.stringify(patient.allergies || []),
        status: patient.status || 'outpatient',
        ward: patient.ward || '',
        created_at: new Date().toISOString(),
        synced: 0,
      };
      webStorage.patients.push(newPatient);
      saveWebStorage();
      resolve(newPatient.id);
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO patients (mrn, first_name, last_name, date_of_birth, gender, blood_type, phone, email, allergies, status, ward) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [patient.mrn, patient.firstName, patient.lastName, patient.dateOfBirth, patient.gender, patient.bloodType, patient.phone, patient.email, JSON.stringify(patient.allergies || []), patient.status || 'outpatient', patient.ward || ''],
          (_, result) => resolve(result.insertId),
          (_, error) => reject(error)
        );
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};

export const getAllPatients = () => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      resolve([...webStorage.patients].reverse());
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql('SELECT * FROM patients ORDER BY created_at DESC', [], (_, { rows }) => resolve(rows._array), (_, error) => reject(error));
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};

export const getPatientById = (id) => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      const patient = webStorage.patients.find(p => p.id === id);
      resolve(patient);
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql('SELECT * FROM patients WHERE id = ?', [id], (_, { rows }) => resolve(rows._array[0]), (_, error) => reject(error));
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};

export const searchPatients = (query) => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      const results = webStorage.patients.filter(p =>
        p.first_name.toLowerCase().includes(query.toLowerCase()) ||
        p.last_name.toLowerCase().includes(query.toLowerCase()) ||
        p.mrn.toLowerCase().includes(query.toLowerCase())
      );
      resolve(results);
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql(`SELECT * FROM patients WHERE first_name LIKE ? OR last_name LIKE ? OR mrn LIKE ? ORDER BY created_at DESC`, [`%${query}%`, `%${query}%`, `%${query}%`], (_, { rows }) => resolve(rows._array), (_, error) => reject(error));
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};

export const addVitalSigns = (vitals) => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      const newVitals = {
        id: Date.now(),
        patient_id: vitals.patientId,
        heart_rate: vitals.heartRate,
        bp_systolic: vitals.bpSystolic,
        bp_diastolic: vitals.bpDiastolic,
        temperature: vitals.temperature,
        respiratory_rate: vitals.respiratoryRate,
        oxygen_saturation: vitals.oxygenSaturation,
        blood_glucose: vitals.bloodGlucose,
        pain_level: vitals.painLevel,
        weight: vitals.weight,
        notes: vitals.notes || '',
        recorded_by: vitals.recordedBy || 'User',
        recorded_at: new Date().toISOString(),
        synced: 0,
      };
      webStorage.vitalSigns.push(newVitals);
      saveWebStorage();
      resolve(newVitals.id);
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql(`INSERT INTO vital_signs (patient_id, heart_rate, bp_systolic, bp_diastolic, temperature, respiratory_rate, oxygen_saturation, blood_glucose, pain_level, weight, notes, recorded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [vitals.patientId, vitals.heartRate, vitals.bpSystolic, vitals.bpDiastolic, vitals.temperature, vitals.respiratoryRate, vitals.oxygenSaturation, vitals.bloodGlucose, vitals.painLevel, vitals.weight, vitals.notes || '', vitals.recordedBy || 'User'],
          (_, result) => resolve(result.insertId),
          (_, error) => reject(error)
        );
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};

export const getPatientVitals = (patientId) => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      const vitals = webStorage.vitalSigns.filter(v => v.patient_id === patientId).sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));
      resolve(vitals);
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql('SELECT * FROM vital_signs WHERE patient_id = ? ORDER BY recorded_at DESC', [patientId], (_, { rows }) => resolve(rows._array), (_, error) => reject(error));
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};

export const addTriageAssessment = (triage) => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      const newTriage = {
        id: Date.now(),
        patient_id: triage.patientId || null,
        chief_complaint: triage.chiefComplaint,
        triage_level: triage.triageLevel,
        reasoning: triage.reasoning,
        vitals: JSON.stringify(triage.vitals),
        assessed_by: triage.assessedBy || 'Nurse',
        assessed_at: new Date().toISOString(),
        synced: 0,
      };
      webStorage.triageAssessments.push(newTriage);
      saveWebStorage();
      resolve(newTriage.id);
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql(`INSERT INTO triage_assessments (patient_id, chief_complaint, triage_level, reasoning, vitals, assessed_by) VALUES (?, ?, ?, ?, ?, ?)`,
          [triage.patientId || null, triage.chiefComplaint, triage.triageLevel, triage.reasoning, JSON.stringify(triage.vitals), triage.assessedBy || 'Nurse'],
          (_, result) => resolve(result.insertId),
          (_, error) => reject(error)
        );
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};

export const getRecentTriageAssessments = () => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === 'web') {
      const recent = [...webStorage.triageAssessments].sort((a, b) => new Date(b.assessed_at) - new Date(a.assessed_at)).slice(0, 50);
      resolve(recent);
    } else if (db) {
      db.transaction(tx => {
        tx.executeSql('SELECT * FROM triage_assessments ORDER BY assessed_at DESC LIMIT 50', [], (_, { rows }) => resolve(rows._array), (_, error) => reject(error));
      });
    } else {
      reject(new Error('No database available'));
    }
  });
};