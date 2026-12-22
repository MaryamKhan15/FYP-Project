# Smart FYP Management & Progress Tracking System

A role-based Final Year Project (FYP) management, progress tracking, and thesis review web application.

---

## Overview

A centralized web platform that manages the FYP lifecycle across three dedicated role-based portals (**Student**, **Supervisor**, and **Administrator**) — covering proposal submission and review, task and milestone tracking, weekly progress updates, chapter-wise thesis uploads with version history, final report review, and CSV record export.

Includes a scoped **AI Assistant** for proposal wording refinement and initial task/milestone suggestions. It does not write thesis chapters or make academic approval decisions.

---

## Tech Stack (Active)

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js (Vite), React Router, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js, Express.js, JWT Auth (`bcryptjs` + `jsonwebtoken`), Multer file uploads |
| **Database & File Storage** | Local JSON persistence (`server/data/db.json`) & local uploads (`server/uploads/`) |
| **AI Assistant** | Built-in offline academic assistant (supports optional Gemini or OpenAI API key via `server/.env`) |

---

## Implemented Modules & Features

### 1. Student Portal
- Sign in and self-registration
- Proposal drafting, document upload, submission, revision resubmission, and review history
- Assigned supervisor details and project group overview
- Task & milestone tracking (`To Do` / `In Progress` / `Completed`) with deadlines and progress charts
- Weekly progress updates with file attachments and threaded supervisor feedback
- **Thesis Chapters** (separate uploads, version history `v1`/`v2`/..., comments, and correction requests):
  1. Introduction
  2. Literature Review
  3. Methodology
  4. Results
  5. Conclusion
- Final thesis / project report submission with chapter readiness checklist
- **AI Assistant**:
  - Proposal wording & clarity improver
  - Initial task/milestone plan generator (with one-click import into Tasks)

### 2. Supervisor Portal
- Dashboard with group progress comparison and review status charts
- Proposal review (Approve / Reject / Request Revisions with comments)
- Project detail view: assign/delete tasks & milestones, review weekly updates, leave feedback
- Chapter-wise thesis review: download submitted versions, add comments, request corrections, or approve chapters
- Final thesis / project report review and approval status recording

### 3. Administrator Portal
- Overview dashboard with role distribution and milestone completion charts
- User account management (create, edit roles, activate/deactivate, delete, filter & search)
- Project record management and supervisor/student assignment
- Consolidated project records table with search and **CSV Export**

---

## Quick Start

### Prerequisite
- **Node.js LTS (v18+)**

### 1. Install Dependencies
From the root `FYP/` folder:
```bash
npm run install:all
```

### 2. Run Development Servers
```bash
npm run dev
```
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health

*(Run separately with `npm run dev:server` and `npm run dev:client`.)*

### 3. Build Frontend for Production
```bash
npm run build
```

---

## Demo Accounts (Pre-Seeded)

Password for all demo accounts: **`Password123!`**

| Role | Name | Email |
| --- | --- | --- |
| **Student** | Maryam Khan | `maryam.khan@smartfyp.app` |
| **Supervisor** | Prof. Ayesha Siddiqui | `ayesha.siddiqui@smartfyp.app` |
| **Administrator** | Dr. Sadia Afridi | `admin@smartfyp.app` |

*(One-click demo sign-in buttons are also available on the login page.)*

---

## Optional: Enable Live AI API

The AI Assistant runs in offline rule-based mode by default. To connect a live AI model:
1. Copy `server/.env.example` to `server/.env`.
2. Set either `GEMINI_API_KEY` or `OPENAI_API_KEY` (and optional `AI_MODEL`).
3. Restart the backend server.

---

## Project Structure

```text
FYP/
├── package.json            # Root scripts (install:all, dev, build)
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
    ├── public/favicon.svg
    └── src/
        ├── App.jsx
        ├── context/        # AuthContext, ToastContext
        ├── services/api.js
        ├── components/     # Layout, Charts, Modal, StatusBadge, StatCard, FileUploadField
        └── pages/
            ├── LandingPage.jsx, LoginPage.jsx, RegisterPage.jsx
            ├── student/    # 7 Student portal pages
            ├── supervisor/ # 5 Supervisor portal pages
            └── admin/      # 4 Administrator portal pages
```
