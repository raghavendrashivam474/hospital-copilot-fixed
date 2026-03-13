import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../database/supabaseClient';
import { Platform } from 'react-native';

const QUEUE_KEY = 'offline_queue';
let isSyncing = false;

export const isOnline = async () => {
  const state = await NetInfo.fetch();
  return !!(state.isConnected && state.isInternetReachable);
};

// --- Helper to read/write the queue safely ---
const getQueue = async () => {
  const data = Platform.OS === 'web' ? localStorage.getItem(QUEUE_KEY) : await AsyncStorage.getItem(QUEUE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveQueue = async (queue) => {
  const data = JSON.stringify(queue);
  if (Platform.OS === 'web') localStorage.setItem(QUEUE_KEY, data);
  else await AsyncStorage.setItem(QUEUE_KEY, data);
};

export const addToQueue = async (actionType, payload) => {
  const queue = await getQueue();
  queue.push({ actionType, payload, timestamp: Date.now() });
  await saveQueue(queue);
  console.log(`📦 Action [${actionType}] added to offline queue.`);
};

// --- MAIN SYNC ENGINE ---
export const processQueue = async () => {
  if (isSyncing) return;
  
  const online = await isOnline();
  if (!online) return;

  let queue = await getQueue();
  if (queue.length === 0) return;

  isSyncing = true;
  console.log(`⚡ Cloud Sync Started: ${queue.length} items pending...`);

  const tableMap = {
    'ADD_PATIENT': 'patients',
    'ADD_VITALS': 'vital_signs',
    'ADD_TRIAGE': 'triage_assessments',
    'ADD_PRESCRIPTION': 'prescriptions'
  };

  // Process items one-by-one
  while (queue.length > 0) {
    const item = queue[0];
    try {
      const { actionType, payload } = item;
      
      // --- FIX: DISCARD DEMO DATA ---
      // Demo user IDs (e.g., 'demo-admin-id') do not exist in the Cloud Auth table.
      // We must discard them to avoid Foreign Key constraint errors.
      if (payload.user_id && String(payload.user_id).startsWith('demo-')) {
        console.log(`🗑️ Discarding demo data from sync queue: ${actionType}`);
        queue.shift();
        await saveQueue(queue);
        continue; // Move to the next item
      }

      // Data Cleaning for Cloud
      if (payload.vitals && typeof payload.vitals !== 'string') payload.vitals = JSON.stringify(payload.vitals);
      if (payload.allergies && typeof payload.allergies !== 'string') payload.allergies = JSON.stringify(payload.allergies);

      const { error } = await supabase.from(tableMap[actionType]).insert([payload]);

      if (error) {
        // ERROR 23505 = Unique Violation (Already in Cloud)
        if (error.code === '23505') {
          console.log(`✅ ${actionType} already exists in Cloud. Removing from local queue.`);
        } 
        // ERROR 23503 = Foreign Key Violation (User doesn't exist in cloud)
        else if (error.code === '23503') {
          console.log(`🗑️ Invalid User/Hospital reference. Discarding: ${actionType}`);
        }
        else {
          console.error(`❌ Permanent Error for ${actionType}:`, error.message);
        }
      } else {
        console.log(`✅ Successfully Synced: ${actionType}`);
      }

      // REMOVE ITEM FROM QUEUE IMMEDIATELY after attempt (Success, Duplicate, or Invalid Reference)
      queue.shift();
      await saveQueue(queue);

    } catch (e) {
      console.error(`📡 Network connection lost during sync. Pausing...`);
      break; 
    }
  }

  isSyncing = false;
  console.log(`🏁 Sync session ended. Remaining items: ${queue.length}`);
};

export const initSyncListener = () => {
  NetInfo.addEventListener(state => {
    if (state.isConnected && state.isInternetReachable) {
      processQueue();
    }
  });
};