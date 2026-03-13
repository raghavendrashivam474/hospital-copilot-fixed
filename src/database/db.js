import { supabase } from './supabaseClient';
import { isOnline, addToQueue } from '../services/syncService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// --- CACHE KEY GENERATOR ---
const getCacheKey = (prefix, uid, role, hid) => {
  const scope = role === 'admin' ? 'global' : uid;
  return `${prefix}_${hid}_${scope}`;
};

const saveToCache = async (key, data) => {
  try {
    const json = JSON.stringify(data);
    if (Platform.OS === 'web') localStorage.setItem(key, json);
    else await AsyncStorage.setItem(key, json);
  } catch (e) { console.warn('Cache Save Fail'); }
};

const getFromCache = async (key) => {
  try {
    const json = Platform.OS === 'web' ? localStorage.getItem(key) : await AsyncStorage.getItem(key);
    return json ? JSON.parse(json) : [];
  } catch (e) { return []; }
};

// --- DEDUPLICATION ---
const deduplicate = (data) => {
  const realMrns = new Set(data.filter(p => !String(p.id).startsWith('OFFLINE') && !String(p.id).startsWith('DEMO')).map(p => p.mrn));
  return data.filter(p => (!String(p.id).startsWith('OFFLINE') && !String(p.id).startsWith('DEMO')) || !realMrns.has(p.mrn));
};

// --- GENERIC OFFLINE WRITE HANDLER (UPDATED FOR DEMO SAFETY) ---
const performWrite = async (actionType, payload, table, cacheKey) => {
  const isDemoUser = String(payload.user_id).startsWith('demo-');

  // 1. Logic for Demo Users: Save locally only, skip Cloud/Queue
  if (isDemoUser) {
    const currentCache = await getFromCache(cacheKey);
    const demoEntry = { 
        ...payload, 
        id: 'DEMO-' + Date.now(), 
        created_at: new Date().toISOString(),
        recorded_at: new Date().toISOString(),
        assessed_at: new Date().toISOString(),
        prescribed_at: new Date().toISOString()
    };
    await saveToCache(cacheKey, [demoEntry, ...currentCache]);
    console.log(`🍦 Demo Mode: ${actionType} saved locally.`);
    return demoEntry.id;
  }

  // 2. Logic for Real Users
  try {
    if (!(await isOnline())) throw new Error('Offline');
    const { data, error } = await supabase.from(table).insert([payload]).select();
    if (error) throw error;
    return data[0].id;
  } catch (e) {
    await addToQueue(actionType, payload);
    const current = await getFromCache(cacheKey);
    const tempEntry = { 
        ...payload, 
        id: 'OFFLINE-' + Date.now(), 
        created_at: new Date().toISOString(),
        recorded_at: new Date().toISOString(),
        assessed_at: new Date().toISOString(),
        prescribed_at: new Date().toISOString()
    };
    await saveToCache(cacheKey, [tempEntry, ...current]);
    return tempEntry.id;
  }
};

// --- PATIENTS ---
export const addPatient = async (p, uid, role, hid) => {
  const payload = { 
    user_id: uid, hospital_id: hid, mrn: p.mrn, first_name: p.firstName, last_name: p.lastName, 
    date_of_birth: p.dateOfBirth, gender: p.gender, blood_type: p.bloodType, 
    phone: p.phone, status: p.status, ward: p.ward, bed_number: p.bedNumber, 
    allergies: typeof p.allergies === 'string' ? p.allergies : JSON.stringify(p.allergies || []) 
  };
  
  const cacheKey = getCacheKey('c_pts', uid, role, hid);
  return await performWrite('ADD_PATIENT', payload, 'patients', cacheKey);
};

export const getAllPatients = async (uid, role, hid) => {
  const cacheKey = getCacheKey('c_pts', uid, role, hid);
  try {
    if (await isOnline()) {
      let q = supabase.from('patients').select('*').eq('hospital_id', hid); 
      if (role !== 'admin') q = q.eq('user_id', uid); 
      
      const { data, error } = await q.order('created_at', { ascending: false });
      if (data && !error) {
        const local = await getFromCache(cacheKey);
        const combined = deduplicate([...data, ...local.filter(p => String(p.id).startsWith('OFFLINE') || String(p.id).startsWith('DEMO'))]);
        await saveToCache(cacheKey, combined);
        return combined;
      }
    }
  } catch (e) { console.error(e); }
  return await getFromCache(cacheKey);
};

// --- TRIAGE ---
export const addTriageAssessment = async (t, uid, role, hid) => {
  const payload = { 
    user_id: uid, hospital_id: hid, chief_complaint: t.chiefComplaint, 
    triage_level: t.triageLevel, reasoning: t.reasoning, 
    vitals: typeof t.vitals === 'string' ? t.vitals : JSON.stringify(t.vitals), 
    assessed_by: t.assessedBy 
  };
  const cacheKey = getCacheKey('c_trg', uid, role, hid);
  return await performWrite('ADD_TRIAGE', payload, 'triage_assessments', cacheKey);
};

export const getRecentTriageAssessments = async (uid, role, hid) => {
  const cacheKey = getCacheKey('c_trg', uid, role, hid);
  try {
    if (await isOnline()) {
      let q = supabase.from('triage_assessments').select('*').eq('hospital_id', hid);
      if (role !== 'admin') q = q.eq('user_id', uid);
      const { data, error } = await q.order('assessed_at', { ascending: false }).limit(50);
      if (data && !error) { await saveToCache(cacheKey, data); return data; }
    }
  } catch (e) { console.error(e); }
  return await getFromCache(cacheKey);
};

// --- VITALS ---
export const addVitalSigns = async (v, uid, role, hid) => {
  const payload = { 
    patient_id: String(v.patientId), user_id: uid, hospital_id: hid, 
    heart_rate: v.heartRate, bp_systolic: v.bpSystolic, bp_diastolic: v.bpDiastolic, 
    temperature: v.temperature, oxygen_saturation: v.oxygenSaturation, recorded_by: v.recordedBy 
  };
  const cacheKey = 'c_vit_' + v.patientId;
  return await performWrite('ADD_VITALS', payload, 'vital_signs', cacheKey);
};

export const getPatientVitals = async (pid) => {
  const cacheKey = 'c_vit_' + pid;
  try {
    if (await isOnline()) {
      const { data, error } = await supabase.from('vital_signs').select('*').eq('patient_id', String(pid)).order('recorded_at', { ascending: false });
      if (data && !error) { await saveToCache(cacheKey, data); return data; }
    }
  } catch (e) { console.error(e); }
  return await getFromCache(cacheKey);
};

// --- PRESCRIPTIONS ---
export const addPrescription = async (p, uid, role, hid) => {
  const payload = { 
    patient_id: String(p.patientId), user_id: uid, hospital_id: hid, 
    medicine_name: p.medicineName, dosage: p.dosage, frequency: p.frequency, 
    duration: p.duration, instructions: p.instructions 
  };
  const cacheKey = 'c_prc_' + p.patientId;
  return await performWrite('ADD_PRESCRIPTION', payload, 'prescriptions', cacheKey);
};

export const getPatientPrescriptions = async (pid) => {
  const cacheKey = 'c_prc_' + pid;
  try {
    if (await isOnline()) {
      const { data, error } = await supabase.from('prescriptions').select('*').eq('patient_id', String(pid)).order('prescribed_at', { ascending: false });
      if (data && !error) { await saveToCache(cacheKey, data); return data; }
    }
  } catch (e) { console.error(e); }
  return await getFromCache(cacheKey);
};

// --- LOOKUPS ---
export const getPatientById = async (id, uid, role, hid) => {
    try {
        if (await isOnline() && !String(id).startsWith('DEMO') && !String(id).startsWith('OFFLINE')) {
            const { data, error } = await supabase.from('patients').select('*').eq('id', id).single();
            if (data && !error) return data;
        }
        const cacheKey = getCacheKey('c_pts', uid, role, hid);
        const pts = await getFromCache(cacheKey);
        return pts.find(p => String(p.id) === String(id)) || null;
    } catch (e) { return null; }
};

export const searchPatients = async (query, uid, role, hid) => {
    const pts = await getAllPatients(uid, role, hid);
    return pts.filter(p => 
        (p.first_name + ' ' + p.last_name).toLowerCase().includes(query.toLowerCase()) ||
        (p.mrn || '').toLowerCase().includes(query.toLowerCase())
    );
};