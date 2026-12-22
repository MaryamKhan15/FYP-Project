# Smart FYP Management & Progress Tracking System with AI Assistance

**Department of Computer Science**  
Shaheed Alamzeb Government Girls Commerce College, Dalazak Road, Peshawar  
*Affiliated with Shaheed Benazir Bhutto Women University, Peshawar*

**Submitted By:** Maryam Khan, Fouzia Khan, Hifza Nadeem

---

## Overview

A centralized, role-based web platform designed to manage the complete Final Year Project (FYP) lifecycle — from proposal submission and supervisor review to tasks & milestones, weekly progress updates, chapter-wise thesis uploads & revisions, final report approval, and administrator oversight.

Includes a **strictly scoped AI Assistance module** that improves proposal wording clarity and suggests initial 10-week task/milestone plans (it never writes thesis chapters or makes academic decisions).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js (Vite), React Router, Tailwind CSS, Lucide Icons, Firebase JS SDK |
| **Backend** | Node.js, Express.js, JWT Auth (`bcryptjs` + `jsonwebtoken`), Multer file uploads |
| **Database & Storage** | Dual mode: persistent local JSON store (`server/data/db.json` + `server/uploads/`) out of the box, plus ready-to-connect **Firebase Auth, Cloud Firestore, and Firebase Cloud Storage** (`firebase.json`, `firestore.rules`, `storage.rules`) |
| **AI Assistance** | Live **Google Gemini API** or **OpenAI API** via `.env`, with built-in offline academic assistant fallback |

---

## Modules & Features

### 1. Student Module
- Account creation & sign-in
- Proposal drafting, document upload, submission, revision resubmission, and status history
- Assigned supervisor & group member details
- Tasks & milestones tracking (`To Do` / `In Progress` / `Completed`) with deadlines & progress bar
- Weekly progress updates with file attachments and supervisor feedback threads
- **Thesis Chapters Module** (separate uploads, version history `v1`/`v2`/..., comments, and correction requests):
  1. Introduction
  2. Literature Review
  3. Methodology
  4. Results
  5. Conclusion
- Final thesis / project report submission with readiness checklist
- **AI Assistant**:
  - Proposal wording & academic clarity improver
  - Initial 10-week task & milestone plan generator (with one-click import into Tasks)

### 2. Supervisor Module
- Dashboard summarizing assigned student groups, pending proposals, pending chapter reviews, and final reports
- Proposal review (Approve / Reject / Request Revisions with written remarks)
- Project detail view: create/delete tasks & milestones, monitor weekly reports, send feedback
- Chapter-wise thesis review: download submitted versions, post comments, request corrections, or approve chapters
- Final thesis / project report review & final status recording

### 3. Administrator Module
- System-wide KPI overview (students, supervisors, projects, proposal & chapter status)
- User account management (create, edit roles, activate/deactivate, delete, filter & search)
- FYP project record management & supervisor/student assignment
- Consolidated departmental records table & **CSV Export**

---

## Quick Start (Windows / macOS / Linux)

### Prerequisite
Install **Node.js LTS (v18+)** if not already installed:
- Download from https://nodejs.org/  
- Or on Windows via PowerShell:
  ```powershell
  winget install OpenJS.NodeJS.LTS
  ```

### 1. Install Dependencies
From the root `FYP/` folder:
```bash
npm run install:all
```

### 2. Run Both Frontend & Backend
```bash
npm run dev
```
- **Frontend (React + Tailwind):** http://localhost:5173
- **Backend (Express API):** http://localhost:5000/api/health

*(To run them separately: `npm run dev:server` and `npm run dev:client`.)*

### 3. Production Build (Frontend)
```bash
npm run build
```

---

## Demo Accounts (Pre-Seeded)

All seeded accounts use password: **`Password123!`**

| Role | Name | Email |
| --- | --- | --- |
| **Student** | Maryam Khan | `maryam.khan@saggcc.edu.pk` |
| **Supervisor** | Prof. Ayesha Siddiqui | `ayesha.siddiqui@saggcc.edu.pk` |
| **Administrator** | Dr. Sadia Afridi | `admin@saggcc.edu.pk` |

*(Quick one-click demo login buttons are also available on the Sign In page.)*

---

## Optional: Connecting Live AI API (Gemini or OpenAI)

1. Copy `server/.env.example` to `server/.env`.
2. Add either `GEMINI_API_KEY` or `OPENAI_API_KEY`:
   ```env
   GEMINI_API_KEY=your_key_here
   AI_MODEL=gemini-2.0-flash
   ```
3. Restart the server. The AI Assistant badge will switch automatically from **Built-in Academic Assistant (Offline Mode)** to **Google Gemini API** (or **OpenAI API**).

---

## Optional: Connecting Firebase (Auth, Firestore, Storage)

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password), **Cloud Firestore**, and **Firebase Storage**.
3. Deploy the included security rules (`firebase.json`, `firestore.rules`, `storage.rules`):
   ```bash
   npx firebase-tools deploy --only firestore:rules,storage:rules
   ```
4. Copy `client/.env.example` to `client/.env`, paste your Firebase web config values, and set `VITE_DATA_MODE=firebase`.

---

## Folder Structure

```text
FYP/
├── package.json            # Root scripts (install:all, dev, build)
├── firebase.json           # Firebase rules configuration
├── firestore.rules         # Production Cloud Firestore security rules
├── storage.rules           # Production Firebase Cloud Storage rules
├── server/                 # Node.js + Express.js REST API
│   ├── .env.example
│   ├── data/db.json        # Auto-created & seeded on first start
│   ├── uploads/            # Uploaded proposals, reports & thesis chapters
│   └── src/
│       ├── index.js
│       ├── store.js
│       ├── middleware/auth.js
│       ├── services/aiService.js
│       └── routes/         # auth, projects, tasks, progress, chapters, ai, admin, files
└── client/                 # React + Vite + Tailwind CSS frontend
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── config/firebase.js
        ├── context/        # AuthContext, ToastContext
        ├── services/api.js
        ├── components/     # Layout, Modal, StatusBadge, StatCard, FileUploadField
        └── pages/
            ├── LandingPage.jsx, LoginPage.jsx, RegisterPage.jsx
            ├── student/    # 7 Student module pages
            ├── supervisor/ # 5 Supervisor module pages
            └── admin/      # 4 Administrator module pages
```
