// src/database/sampleData.js

export const addSampleData = (Platform) => {
  // REQUIRED CHANGE: Added typeof check to prevent ReferenceError on Mobile
  if (Platform.OS !== 'web' || typeof localStorage === 'undefined') return;
  
  const existing = localStorage.getItem('hospital_copilot_data');
  if (existing) return;

  const sampleData = {
    patients: [
      {
        id: 1,
        mrn: 'MRN-00001',
        first_name: 'John',
        last_name: 'Doe',
        date_of_birth: '1980-05-15',
        gender: 'male',
        blood_type: 'O+',
        phone: '555-1234',
        email: 'john.doe@example.com',
        allergies: JSON.stringify(['Penicillin']),
        status: 'admitted',
        ward: 'Cardiology',
        bed_number: 'C-101',
        created_at: new Date().toISOString(),
        synced: 0,
      },
      {
        id: 2,
        mrn: 'MRN-00002',
        first_name: 'Jane',
        last_name: 'Smith',
        date_of_birth: '1992-08-22',
        gender: 'female',
        blood_type: 'A+',
        phone: '555-5678',
        email: 'jane.smith@example.com',
        allergies: JSON.stringify(['Latex', 'Sulfa drugs']),
        status: 'outpatient',
        ward: null,
        bed_number: null,
        created_at: new Date().toISOString(),
        synced: 0,
      },
      {
        id: 3,
        mrn: 'MRN-00003',
        first_name: 'Robert',
        last_name: 'Johnson',
        date_of_birth: '1975-12-10',
        gender: 'male',
        blood_type: 'B-',
        phone: '555-9012',
        email: 'robert.j@example.com',
        allergies: JSON.stringify([]),
        status: 'icu',
        ward: 'ICU',
        bed_number: 'ICU-5',
        created_at: new Date().toISOString(),
        synced: 0,
      },
    ],
    vitalSigns: [
      {
        id: 1,
        patient_id: 1,
        heart_rate: 78,
        bp_systolic: 120,
        bp_diastolic: 80,
        temperature: 37.2,
        respiratory_rate: 16,
        oxygen_saturation: 98,
        blood_glucose: 95,
        pain_level: 2,
        weight: 75.5,
        notes: 'Stable',
        recorded_at: new Date().toISOString(),
        recorded_by: 'Dr. Smith',
        synced: 0,
      },
      {
        id: 2,
        patient_id: 3,
        heart_rate: 105,
        bp_systolic: 145,
        bp_diastolic: 95,
        temperature: 38.1,
        respiratory_rate: 22,
        oxygen_saturation: 94,
        blood_glucose: 180,
        pain_level: 7,
        weight: 82.3,
        notes: 'Elevated BP, monitoring',
        recorded_at: new Date().toISOString(),
        recorded_by: 'Nurse Johnson',
        synced: 0,
      },
    ],
    triageAssessments: [
      {
        id: 1,
        patient_id: null,
        chief_complaint: 'Chest pain and shortness of breath',
        triage_level: 2,
        reasoning: 'Emergency keywords detected; Abnormal vitals',
        vitals: JSON.stringify({ hr: 110, bp_sys: 150, spo2: 92, pain: 8 }),
        assessed_at: new Date().toISOString(),
        assessed_by: 'Triage Nurse',
        synced: 0,
      },
      {
        id: 2,
        patient_id: null,
        chief_complaint: 'Minor cut requiring stitches',
        triage_level: 4,
        reasoning: 'Standard assessment',
        vitals: JSON.stringify({ hr: 72, bp_sys: 118, spo2: 99, pain: 3 }),
        assessed_at: new Date(Date.now() - 3600000).toISOString(),
        assessed_by: 'Triage Nurse',
        synced: 0,
      },
    ],
    medicalRecords: [],
  };

  localStorage.setItem('hospital_copilot_data', JSON.stringify(sampleData));
  console.log('✅ Sample data loaded for web demo');
};