import { supabase } from './supabaseClient';
import { isOnline, addToQueue } from '../services/syncService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// --- CACHE KEY GENERATOR ---
const getCacheKey = (prefix, uid, role) => {
  // If Admin, use a global key to see everything. If staff, use a private UID key.
  return role === 'admin' ? `${prefix}_global` : `${prefix}_${uid}`;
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
  const realMrns = new Set(data.filter(p => !String(p.id).startsWith('OFFLINE')).map(p => p.mrn));
  return data.filter(p => !String(p.id).startsWith('OFFLINE') || !realMrns.has(p.mrn));
};

// --- PATIENTS ---
export const addPatient = async (p, uid) => {
  const payload = { 
    user_id: uid, mrn: p.mrn, first_name: p.firstName, last_name: p.lastName, 
    date_of_birth: p.dateOfBirth, gender: p.gender, blood_type: p.bloodType, 
    phone: p.phone, status: p.status, ward: p.ward, bed_number: p.bedNumber, 
    allergies: typeof p.allergies === 'string' ? p.allergies : JSON.stringify(p.allergies) 
  };
  
  // Cache key is specific to the person adding the patient
  const cacheKey = getCacheKey('c_pts', uid, 'doctor'); 

  try {
    if (!(await isOnline())) throw new Error('Offline');
    const { data, error } = await supabase.from('patients').insert([payload]).select();
    if (error) throw error;
    return data[0].id;
  } catch (e) {
    await addToQueue('ADD_PATIENT', payload);
    const current = await getFromCache(cacheKey);
    const temp = { ...payload, id: 'OFFLINE-' + Date.now(), created_at: new Date().toISOString() };
    await saveToCache(cacheKey, [temp, ...current]);
    return temp.id;
  }
};

export const getAllPatients = async (uid, role = 'doctor') => {
  const cacheKey = getCacheKey('c_pts', uid, role);
  try {
    if (await isOnline()) {
      let q = supabase.from('patients').select('*');
      // Boss logic: Only filter by UID if NOT admin
      if (role !== 'admin') q = q.eq('user_id', uid); 
      
      const { data, error } = await q.order('created_at', { ascending: false });
      
      if (data && !error) {
        const local = await getFromCache(cacheKey);
        const combined = deduplicate([...data, ...local.filter(p => String(p.id).startsWith('OFFLINE'))]);
        await saveToCache(cacheKey, combined);
        return combined;
      }
    }
  } catch (e) { console.error(e); }
  return await getFromCache(cacheKey);
};

// --- TRIAGE ---
export const addTriageAssessment = async (t, uid) => {
  const payload = { user_id: uid, chief_complaint: t.chiefComplaint, triage_level: t.triageLevel, reasoning: t.reasoning, vitals: JSON.stringify(t.vitals), assessed_by: t.assessedBy };
  const cacheKey = getCacheKey('c_trg', uid, 'doctor');
  try {
    if (!(await isOnline())) throw new Error('Offline');
    await supabase.from('triage_assessments').insert([payload]);
    return true;
  } catch (e) {
    await addToQueue('ADD_TRIAGE', payload);
    const current = await getFromCache(cacheKey);
    await saveToCache(cacheKey, [{ ...payload, assessed_at: new Date().toISOString() }, ...current]);
    return true;
  }
};

export const getRecentTriageAssessments = async (uid, role = 'doctor') => {
  const cacheKey = getCacheKey('c_trg', uid, role);
  try {
    if (await isOnline()) {
      let q = supabase.from('triage_assessments').select('*');
      if (role !== 'admin') q = q.eq('user_id', uid);
      const { data, error } = await q.order('assessed_at', { ascending: false }).limit(50);
      if (data && !error) { await saveToCache(cacheKey, data); return data; }
    }
  } catch (e) { console.error(e); }
  return await getFromCache(cacheKey);
};

// --- VITALS ---
export const addVitalSigns = async (v, uid) => {
  const payload = { patient_id: String(v.patientId), user_id: uid, heart_rate: v.heartRate, bp_systolic: v.bpSystolic, bp_diastolic: v.bpDiastolic, temperature: v.temperature, oxygen_saturation: v.oxygenSaturation, recorded_by: v.recordedBy };
  const cacheKey = 'c_vit_' + v.patientId; // Shared per patient
  try {
    if (!(await isOnline())) throw new Error('Offline');
    await supabase.from('vital_signs').insert([payload]);
    return true;
  } catch (e) {
    await addToQueue('ADD_VITALS', payload);
    const current = await getFromCache(cacheKey);
    await saveToCache(cacheKey, [{ ...payload, recorded_at: new Date().toISOString() }, ...current]);
    return true;
  }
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
export const addPrescription = async (p, uid) => {
  const payload = { patient_id: String(p.patientId), user_id: uid, medicine_name: p.medicineName, dosage: p.dosage, frequency: p.frequency, duration: p.duration, instructions: p.instructions };
  const cacheKey = 'c_prc_' + p.patientId;
  try {
    if (!(await isOnline())) throw new Error('Offline');
    await supabase.from('prescriptions').insert([payload]);
    return true;
  } catch (e) {
    await addToQueue('ADD_PRESCRIPTION', payload);
    const current = await getFromCache(cacheKey);
    await saveToCache(cacheKey, [{ ...payload, prescribed_at: new Date().toISOString() }, ...current]);
    return true;
  }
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
export const getPatientById = async (id, uid, role = 'doctor') => {
    try {
        if (await isOnline()) {
            const { data, error } = await supabase.from('patients').select('*').eq('id', id).single();
            if (data && !error) return data;
        }
        const cacheKey = getCacheKey('c_pts', uid, role);
        const pts = await getFromCache(cacheKey);
        return pts.find(p => String(p.id) === String(id)) || null;
    } catch (e) { return null; }
};

export const searchPatients = async (query, uid, role = 'doctor') => {
    const pts = await getAllPatients(uid, role);
    return pts.filter(p => 
        (p.first_name + ' ' + p.last_name).toLowerCase().includes(query.toLowerCase()) ||
        p.mrn.toLowerCase().includes(query.toLowerCase())
    );
};