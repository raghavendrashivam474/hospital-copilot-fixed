# 🏥 SwasthyaSathi (Clinical Companion)
**SwasthyaSathi** is a robust, AI-powered Hospital Management System (HMS) specifically designed to empower Tier 2 and Tier 3 healthcare facilities. It bridges the gap between high-end medical technology and low-resource environments by providing an offline-resilient, cloud-synced, and mobile-first platform.

## 🚀 Key Features

### 🔐 Multi-Tenant Authentication & Security
- **Role-Based Access:** Specialized dashboards for Admins, Doctors, and Nurses.
- **Data Isolation:** Secure staff-level data privacy. Doctors/Nurses see only their patients, while Admins have global oversight.
- **Cloud-Native:** Powered by Supabase (PostgreSQL) for secure, real-time identity management.

### 📋 Patient Management & Case Files
- **Smart Onboarding:** A 4-step guided wizard for patient registration, including Department and Ward allocation.
- **Digital Case Files:** Unified view of patient history, vital trends, and prescriptions.
- **High-Performance Search:** Instant lookup by Name or MRN.

### 🚨 Logic-Based Triage
- **Emergency Leveling:** Automated L1-L5 triage based on vital signs and "Danger Keyword" detection.
- **Instant Reporting:** One-click WhatsApp sharing of triage reports to senior consultants or emergency teams.
- **History Tracking:** 7-day triage logs with detailed reasoning and vitals snapshots.

### 📉 Clinical Vitals & Analytics
- **Trend Visualization:** Standard line charts tracking Blood Pressure and Heart Rate trajectories over time.
- **Comprehensive History:** Complete vital sign logs accessible via interactive detailed modals.
- **Offline-First Engine:** Local caching allows staff to record and view data even in Wi-Fi "dead zones."

### 💊 Prescription Management
- **Digital Scripts:** Eliminate handwritten errors with typed prescriptions (Medicine, Dosage, Frequency, Instructions).
- **Direct-to-Patient Sharing:** Share prescriptions instantly via WhatsApp to the patient or hospital pharmacy.

### 👔 Admin & Management Oversight
- **Global Analytics:** Real-time monitoring of Hospital Census, Emergency Rates, and Bed Occupancy.
- **Staff Productivity:** Track activity levels across the entire facility to optimize manpower.

---

## 🛠️ Technical Stack
- **Frontend:** React Native (Expo)
- **UI Framework:** React Native Paper (Material Design 3)
- **Database:** Supabase (PostgreSQL)
- **AI Brain:** Google Gemini 1.5 (Free Tier via Node.js Proxy)
- **Backend:** Node.js / Express
- **Networking:** NetInfo for Offline-First sync logic

## 📦 Project Structure
- `/` - React Native Mobile Application (Frontend)
- `/hospital-backend` - AI Proxy Server (Backend)

## 🔒 Offline-First Sync Logic
The app implements a sophisticated **Sync Engine**:
1. **Reads:** Data is fetched from Cloud ➔ Cached locally. If offline, the app serves the Cache.
2. **Writes:** Data is saved to a Local Queue ➔ Uploaded to Cloud when internet returns.
3. **Deduplication:** Automatic logic prevents duplicate entries during network flickers.
