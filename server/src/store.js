const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const THESIS_CHAPTERS = [
  { key: 'introduction', title: 'Introduction', order: 1, description: 'Background, problem statement, objectives, scope, and thesis outline.' },
  { key: 'literature_review', title: 'Literature Review', order: 2, description: 'Review of existing research, related systems, and identified gaps.' },
  { key: 'methodology', title: 'Methodology', order: 3, description: 'System architecture, tools, UML/design diagrams, and implementation plan.' },
  { key: 'results', title: 'Results', order: 4, description: 'System implementation outcomes, screenshots, testing, and evaluation.' },
  { key: 'conclusion', title: 'Conclusion', order: 5, description: 'Summary of achievements, limitations, and future recommendations.' }
];

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function daysFromNow(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function isoDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function buildSeedData() {
  const passwordHash = bcrypt.hashSync('Password123!', 10);

  const users = [
    {
      id: 'usr-admin-1',
      name: 'Dr. Sadia Afridi',
      email: 'admin@saggcc.edu.pk',
      passwordHash,
      role: 'admin',
      department: 'Department of Computer Science',
      designation: 'FYP Coordinator / Administrator',
      phone: '+92-91-9210455',
      regNo: 'STAFF-001',
      active: true,
      createdAt: isoDaysAgo(60)
    },
    {
      id: 'usr-sup-1',
      name: 'Prof. Ayesha Siddiqui',
      email: 'ayesha.siddiqui@saggcc.edu.pk',
      passwordHash,
      role: 'supervisor',
      department: 'Department of Computer Science',
      designation: 'Assistant Professor (Web & Software Engineering)',
      phone: '+92-300-5550112',
      regNo: 'FAC-104',
      expertise: ['Web Engineering', 'Cloud Systems', 'Software Architecture'],
      active: true,
      createdAt: isoDaysAgo(58)
    },
    {
      id: 'usr-sup-2',
      name: 'Ms. Hina Gul',
      email: 'hina.gul@saggcc.edu.pk',
      passwordHash,
      role: 'supervisor',
      department: 'Department of Computer Science',
      designation: 'Lecturer (AI & Data Science)',
      phone: '+92-301-5550198',
      regNo: 'FAC-112',
      expertise: ['Machine Learning', 'NLP', 'Database Systems'],
      active: true,
      createdAt: isoDaysAgo(55)
    },
    {
      id: 'usr-stu-1',
      name: 'Maryam Khan',
      email: 'maryam.khan@saggcc.edu.pk',
      passwordHash,
      role: 'student',
      department: 'Department of Computer Science',
      batch: 'BS CS 2022-2026',
      regNo: 'SBBWU-CS-2201',
      phone: '+92-333-5550101',
      groupMembers: ['Maryam Khan', 'Fouzia Khan', 'Hifza Nadeem'],
      active: true,
      createdAt: isoDaysAgo(50)
    },
    {
      id: 'usr-stu-2',
      name: 'Fouzia Khan',
      email: 'fouzia.khan@saggcc.edu.pk',
      passwordHash,
      role: 'student',
      department: 'Department of Computer Science',
      batch: 'BS CS 2022-2026',
      regNo: 'SBBWU-CS-2202',
      phone: '+92-333-5550102',
      groupMembers: ['Maryam Khan', 'Fouzia Khan', 'Hifza Nadeem'],
      active: true,
      createdAt: isoDaysAgo(50)
    },
    {
      id: 'usr-stu-3',
      name: 'Hifza Nadeem',
      email: 'hifza.nadeem@saggcc.edu.pk',
      passwordHash,
      role: 'student',
      department: 'Department of Computer Science',
      batch: 'BS CS 2022-2026',
      regNo: 'SBBWU-CS-2203',
      phone: '+92-333-5550103',
      groupMembers: ['Maryam Khan', 'Fouzia Khan', 'Hifza Nadeem'],
      active: true,
      createdAt: isoDaysAgo(50)
    },
    {
      id: 'usr-stu-4',
      name: 'Zainab Tariq',
      email: 'zainab.tariq@saggcc.edu.pk',
      passwordHash,
      role: 'student',
      department: 'Department of Computer Science',
      batch: 'BS CS 2022-2026',
      regNo: 'SBBWU-CS-2214',
      phone: '+92-345-5550140',
      groupMembers: ['Zainab Tariq', 'Sana Qureshi'],
      active: true,
      createdAt: isoDaysAgo(46)
    }
  ];

  // Create sample downloadable text/doc files for realism
  const sampleIntroFile = 'sample-ch1-intro-v2.txt';
  const sampleIntroPath = path.join(UPLOAD_DIR, sampleIntroFile);
  if (!fs.existsSync(sampleIntroPath)) {
    fs.writeFileSync(
      sampleIntroPath,
      [
        'Chapter 1: Introduction (Sample Revision v2)',
        'Smart FYP Management & Progress Tracking System with AI Assistance',
        'Submitted By: Maryam Khan, Fouzia Khan, Hifza Nadeem',
        'Shaheed Alamzeb Government Girls Commerce College, Peshawar',
        '',
        '1.1 Background',
        'The Final Year Project (FYP) is a capstone requirement for undergraduate Computer Science students...',
        '',
        '1.2 Problem Statement',
        'Manual email chains, fragmented messaging apps, and unstructured document versioning make deadline tracking difficult...',
        '',
        '1.3 Objectives',
        '- Centralize the complete FYP lifecycle from proposal submission to final thesis review.',
        '- Enable structured chapter-wise submissions and supervisor feedback.',
        '- Integrate limited AI assistance for proposal wording and initial milestone planning.'
      ].join('\n'),
      'utf8'
    );
  }

  const sampleLitFile = 'sample-ch2-lit-review-v1.txt';
  const sampleLitPath = path.join(UPLOAD_DIR, sampleLitFile);
  if (!fs.existsSync(sampleLitPath)) {
    fs.writeFileSync(
      sampleLitPath,
      [
        'Chapter 2: Literature Review (Sample Draft v1)',
        'Smart FYP Management & Progress Tracking System with AI Assistance',
        '',
        '2.1 Existing Academic Project Portals',
        'A comparison of LMS-based workflows, standalone tracking tools, and spreadsheet-based departmental tracking...',
        '',
        '2.2 Research Gap',
        'Few lightweight web platforms unify weekly reporting, chapter-wise revision histories, and ethical AI planning support.'
      ].join('\n'),
      'utf8'
    );
  }

  const samplePropFile = 'sample-proposal-smart-fyp.txt';
  const samplePropPath = path.join(UPLOAD_DIR, samplePropFile);
  if (!fs.existsSync(samplePropPath)) {
    fs.writeFileSync(
      samplePropPath,
      [
        'PROJECT PROPOSAL',
        'Smart FYP Management & Progress Tracking System with AI Assistance',
        'Submitted By: Maryam Khan, Fouzia Khan, Hifza Nadeem',
        'Department of Computer Science, Shaheed Alamzeb Government Girls Commerce College, Dalazak Road, Peshawar',
        'Affiliated with Shaheed Benazir Bhutto Women University, Peshawar',
        '',
        'Technologies: React.js, Tailwind CSS, Node.js, Express.js, Firebase Auth, Cloud Firestore, Firebase Storage, AI API.'
      ].join('\n'),
      'utf8'
    );
  }

  const projects = [
    {
      id: 'proj-1',
      title: 'Smart FYP Management & Progress Tracking System with AI Assistance',
      domain: 'Web Engineering & EdTech',
      session: '2025-2026',
      studentIds: ['usr-stu-1', 'usr-stu-2', 'usr-stu-3'],
      leadStudentId: 'usr-stu-1',
      supervisorId: 'usr-sup-1',
      status: 'In Progress',
      proposal: {
        title: 'Smart FYP Management & Progress Tracking System with AI Assistance',
        abstract: 'A centralized web platform that manages the entire Final Year Project lifecycle from proposal submission and supervisor review to task tracking, weekly progress updates, chapter-wise thesis revisions, and final report approval, enhanced with limited AI assistance for proposal wording and initial milestone planning.',
        problemStatement: 'In many academic settings, FYP activities are managed across separate emails, messaging applications, and manual records. This fragments deadlines, task ownership, document versions, and chapter-wise supervisor feedback.',
        objectives: [
          'Develop a centralized web platform covering proposal submission through final thesis review.',
          'Provide role-based dashboards for Students, Supervisors, and Administrators.',
          'Support separate thesis chapter uploads with revision tracking and chapter-wise feedback.',
          'Integrate ethical AI assistance for proposal wording refinement and initial milestone suggestions.'
        ],
        methodology: 'Agile iterative development across 10 weeks using React.js, React Router, Tailwind CSS, Node.js, Express.js, Firebase Auth/Firestore/Storage, and an AI API.',
        technologies: 'HTML, CSS, Tailwind CSS, JavaScript, React.js, Node.js, Express.js, Firebase Authentication, Cloud Firestore, Firebase Cloud Storage, AI API',
        status: 'Approved',
        submittedAt: isoDaysAgo(42),
        reviewedAt: isoDaysAgo(38),
        reviewerName: 'Prof. Ayesha Siddiqui',
        supervisorComment: 'Well-structured and practically valuable proposal for our department. Clearly maintain the academic integrity boundary on the AI assistant module (suggestions only, no thesis writing). Approved to proceed with Phase 1.',
        attachment: {
          originalName: 'Smart-FYP-Proposal.txt',
          storedName: samplePropFile,
          mimeType: 'text/plain',
          size: fs.statSync(samplePropPath).size,
          uploadedAt: isoDaysAgo(42)
        },
        history: [
          {
            status: 'Pending Review',
            note: 'Initial proposal submitted by Maryam Khan (on behalf of group).',
            by: 'Maryam Khan',
            at: isoDaysAgo(42)
          },
          {
            status: 'Approved',
            note: 'Approved with note to keep AI scope strictly limited to wording improvement and milestone planning.',
            by: 'Prof. Ayesha Siddiqui',
            at: isoDaysAgo(38)
          }
        ]
      },
      finalReport: {
        status: 'Not Submitted',
        submittedAt: null,
        reviewedAt: null,
        supervisorComment: '',
        notes: '',
        attachment: null
      },
      createdAt: isoDaysAgo(45),
      updatedAt: isoDaysAgo(1)
    },
    {
      id: 'proj-2',
      title: 'Smart Campus Library Seat & Resource Reservation System',
      domain: 'Campus Automation',
      session: '2025-2026',
      studentIds: ['usr-stu-4'],
      leadStudentId: 'usr-stu-4',
      supervisorId: 'usr-sup-2',
      status: 'Proposal Review',
      proposal: {
        title: 'Smart Campus Library Seat & Resource Reservation System',
        abstract: 'A responsive web system enabling students to check real-time study seat availability, reserve textbooks, and receive automated due-date notifications, with analytics for librarians.',
        problemStatement: 'During examination weeks, students struggle to find available library seats and reference books due to the lack of a digital booking and availability portal.',
        objectives: [
          'Build real-time seat status maps and time-slot reservations.',
          'Provide QR-based check-in simulation and overdue book alerts.',
          'Give library administrators utilization insights.'
        ],
        methodology: 'Component-driven web architecture with Express REST API and Firestore real-time updates.',
        technologies: 'React.js, Tailwind CSS, Node.js, Express.js, Cloud Firestore',
        status: 'Pending Review',
        submittedAt: isoDaysAgo(4),
        reviewedAt: null,
        reviewerName: null,
        supervisorComment: '',
        attachment: null,
        history: [
          {
            status: 'Pending Review',
            note: 'Proposal submitted for initial supervisor evaluation.',
            by: 'Zainab Tariq',
            at: isoDaysAgo(4)
          }
        ]
      },
      finalReport: {
        status: 'Not Submitted',
        submittedAt: null,
        reviewedAt: null,
        supervisorComment: '',
        notes: '',
        attachment: null
      },
      createdAt: isoDaysAgo(12),
      updatedAt: isoDaysAgo(4)
    }
  ];

  const tasks = [
    {
      id: 'tsk-1',
      projectId: 'proj-1',
      title: 'Requirement gathering and planning',
      description: 'Finalize FYP scope, functional requirements, and user role matrix.',
      weekLabel: 'Week 1',
      deliverable: 'Project scope and requirements',
      dueDate: daysFromNow(-30),
      status: 'Completed',
      priority: 'High',
      assignee: 'Maryam Khan',
      source: 'Supervisor',
      createdAt: isoDaysAgo(37)
    },
    {
      id: 'tsk-2',
      projectId: 'proj-1',
      title: 'System analysis and interface planning',
      description: 'Prepare use cases, ERD/Firestore schema, and dashboard wireframes.',
      weekLabel: 'Week 2',
      deliverable: 'Use cases and initial page designs',
      dueDate: daysFromNow(-23),
      status: 'Completed',
      priority: 'High',
      assignee: 'Fouzia Khan',
      source: 'Supervisor',
      createdAt: isoDaysAgo(37)
    },
    {
      id: 'tsk-3',
      projectId: 'proj-1',
      title: 'Database and application setup',
      description: 'Configure Express backend, React Vite client, Tailwind CSS, and Firestore rules.',
      weekLabel: 'Week 3',
      deliverable: 'Firestore structure and project setup',
      dueDate: daysFromNow(-16),
      status: 'Completed',
      priority: 'High',
      assignee: 'Hifza Nadeem',
      source: 'Supervisor',
      createdAt: isoDaysAgo(30)
    },
    {
      id: 'tsk-4',
      projectId: 'proj-1',
      title: 'Frontend development (Student, Supervisor, Admin)',
      description: 'Build reusable dashboard layout, role-specific pages, forms, and status badges.',
      weekLabel: 'Week 4-5',
      deliverable: 'Student, supervisor, and admin interfaces',
      dueDate: daysFromNow(-2),
      status: 'In Progress',
      priority: 'High',
      assignee: 'All Members',
      source: 'Supervisor',
      createdAt: isoDaysAgo(22)
    },
    {
      id: 'tsk-5',
      projectId: 'proj-1',
      title: 'Authentication and database integration',
      description: 'Wire Firebase Auth/Firestore or local JWT persistence with role-based access.',
      weekLabel: 'Week 6-7',
      deliverable: 'Core features connected to backend/Firebase',
      dueDate: daysFromNow(12),
      status: 'In Progress',
      priority: 'High',
      assignee: 'Maryam Khan',
      source: 'Supervisor',
      createdAt: isoDaysAgo(14)
    },
    {
      id: 'tsk-6',
      projectId: 'proj-1',
      title: 'AI-assisted features and thesis chapter module',
      description: 'Implement proposal wording improver, milestone planner, and versioned chapter uploads.',
      weekLabel: 'Week 8',
      deliverable: 'Proposal suggestions and chapter upload workflow',
      dueDate: daysFromNow(19),
      status: 'To Do',
      priority: 'Medium',
      assignee: 'Fouzia Khan',
      source: 'Supervisor',
      createdAt: isoDaysAgo(14)
    },
    {
      id: 'tsk-7',
      projectId: 'proj-1',
      title: 'Testing and chapter review workflow fixes',
      description: 'Run end-to-end tests across proposal, weekly progress, chapter review, and admin export.',
      weekLabel: 'Week 9',
      deliverable: 'Tested proposal, progress, and thesis submission features',
      dueDate: daysFromNow(26),
      status: 'To Do',
      priority: 'Medium',
      assignee: 'Hifza Nadeem',
      source: 'Supervisor',
      createdAt: isoDaysAgo(10)
    },
    {
      id: 'tsk-8',
      projectId: 'proj-1',
      title: 'Documentation, final report, and demo preparation',
      description: 'Compile complete thesis PDF, user guide, and viva presentation slides.',
      weekLabel: 'Week 10',
      deliverable: 'Final documentation and presentation',
      dueDate: daysFromNow(33),
      status: 'To Do',
      priority: 'High',
      assignee: 'All Members',
      source: 'Supervisor',
      createdAt: isoDaysAgo(10)
    }
  ];

  const weeklyReports = [
    {
      id: 'wr-1',
      projectId: 'proj-1',
      weekNumber: 3,
      title: 'Week 3: Backend & Database Setup Complete',
      summary: 'Initialized Express.js REST API, React + Tailwind frontend structure, and drafted Cloud Firestore and Storage security rules.',
      accomplishments: 'Completed folder architecture, created authentication endpoints, and tested file uploads.',
      nextSteps: 'Start building Student, Supervisor, and Administrator dashboard interfaces.',
      blockers: 'Pending institutional Firebase project credentials; local demo mode is active for testing.',
      submittedBy: 'Hifza Nadeem',
      submittedAt: isoDaysAgo(15),
      attachment: null,
      comments: [
        {
          id: 'c-wr-1',
          authorId: 'usr-sup-1',
          authorName: 'Prof. Ayesha Siddiqui',
          authorRole: 'supervisor',
          text: 'Great progress on the architecture. Dual mode (local + Firebase) is a smart fallback for departmental viva demos.',
          createdAt: isoDaysAgo(14)
        }
      ]
    },
    {
      id: 'wr-2',
      projectId: 'proj-1',
      weekNumber: 4,
      title: 'Week 4: Role-Based Dashboards & Proposal Module',
      summary: 'Implemented login/registration flow, Student dashboard, proposal submission/revision workflow, and initial Supervisor review views.',
      accomplishments: 'Built responsive sidebar navigation, status badges, proposal status history, and task completion bars.',
      nextSteps: 'Upload Literature Review v1 and refine AI wording assistant prompts.',
      blockers: 'None at this stage.',
      submittedBy: 'Maryam Khan',
      submittedAt: isoDaysAgo(5),
      attachment: null,
      comments: [
        {
          id: 'c-wr-2',
          authorId: 'usr-sup-1',
          authorName: 'Prof. Ayesha Siddiqui',
          authorRole: 'supervisor',
          text: 'UI looks clean and easy to navigate. Please make sure the AI assistant displays a clear academic integrity reminder.',
          createdAt: isoDaysAgo(3)
        }
      ]
    }
  ];

  const chapters = [
    {
      id: 'ch-p1-1',
      projectId: 'proj-1',
      key: 'introduction',
      title: 'Introduction',
      order: 1,
      status: 'Approved',
      versions: [
        {
          versionNumber: 1,
          originalName: 'Chapter1-Introduction-v1.txt',
          storedName: sampleIntroFile,
          mimeType: 'text/plain',
          size: fs.statSync(sampleIntroPath).size,
          notes: 'Initial draft covering background, problem statement, and objectives.',
          uploadedBy: 'Maryam Khan',
          uploadedAt: isoDaysAgo(20)
        },
        {
          versionNumber: 2,
          originalName: 'Chapter1-Introduction-v2.txt',
          storedName: sampleIntroFile,
          mimeType: 'text/plain',
          size: fs.statSync(sampleIntroPath).size,
          notes: 'Added scope boundaries and refined problem statement as requested.',
          uploadedBy: 'Maryam Khan',
          uploadedAt: isoDaysAgo(10)
        }
      ],
      comments: [
        {
          id: 'chc-1',
          authorId: 'usr-sup-1',
          authorName: 'Prof. Ayesha Siddiqui',
          authorRole: 'supervisor',
          text: 'Please clarify the exact scope of the AI module in Section 1.3 and tighten the problem statement.',
          action: 'Corrections Requested',
          versionNumber: 1,
          createdAt: isoDaysAgo(17)
        },
        {
          id: 'chc-2',
          authorId: 'usr-sup-1',
          authorName: 'Prof. Ayesha Siddiqui',
          authorRole: 'supervisor',
          text: 'Much clearer now. Chapter 1 (Introduction) is approved.',
          action: 'Approved',
          versionNumber: 2,
          createdAt: isoDaysAgo(8)
        }
      ],
      updatedAt: isoDaysAgo(8)
    },
    {
      id: 'ch-p1-2',
      projectId: 'proj-1',
      key: 'literature_review',
      title: 'Literature Review',
      order: 2,
      status: 'Corrections Requested',
      versions: [
        {
          versionNumber: 1,
          originalName: 'Chapter2-Literature-Review-v1.txt',
          storedName: sampleLitFile,
          mimeType: 'text/plain',
          size: fs.statSync(sampleLitPath).size,
          notes: 'Reviewed 8 existing FYP management portals and identified research gaps.',
          uploadedBy: 'Fouzia Khan',
          uploadedAt: isoDaysAgo(6)
        }
      ],
      comments: [
        {
          id: 'chc-3',
          authorId: 'usr-sup-1',
          authorName: 'Prof. Ayesha Siddiqui',
          authorRole: 'supervisor',
          text: 'Add a comparative feature table contrasting existing tools against your proposed system, and include 3 more recent citations (2022–2025).',
          action: 'Corrections Requested',
          versionNumber: 1,
          createdAt: isoDaysAgo(2)
        }
      ],
      updatedAt: isoDaysAgo(2)
    },
    {
      id: 'ch-p1-3',
      projectId: 'proj-1',
      key: 'methodology',
      title: 'Methodology',
      order: 3,
      status: 'Not Submitted',
      versions: [],
      comments: [],
      updatedAt: isoDaysAgo(45)
    },
    {
      id: 'ch-p1-4',
      projectId: 'proj-1',
      key: 'results',
      title: 'Results',
      order: 4,
      status: 'Not Submitted',
      versions: [],
      comments: [],
      updatedAt: isoDaysAgo(45)
    },
    {
      id: 'ch-p1-5',
      projectId: 'proj-1',
      key: 'conclusion',
      title: 'Conclusion',
      order: 5,
      status: 'Not Submitted',
      versions: [],
      comments: [],
      updatedAt: isoDaysAgo(45)
    },
    // Empty chapters for project 2
    ...THESIS_CHAPTERS.map((ch) => ({
      id: `ch-p2-${ch.order}`,
      projectId: 'proj-2',
      key: ch.key,
      title: ch.title,
      order: ch.order,
      status: 'Not Submitted',
      versions: [],
      comments: [],
      updatedAt: isoDaysAgo(12)
    }))
  ];

  return { users, projects, tasks, weeklyReports, chapters };
}

function readDB() {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const seed = buildSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeDB(db) {
  ensureDirs();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function createEmptyChaptersForProject(projectId) {
  const now = new Date().toISOString();
  return THESIS_CHAPTERS.map((ch) => ({
    id: `ch-${projectId}-${ch.order}`,
    projectId,
    key: ch.key,
    title: ch.title,
    order: ch.order,
    status: 'Not Submitted',
    versions: [],
    comments: [],
    updatedAt: now
  }));
}

module.exports = {
  DATA_DIR,
  UPLOAD_DIR,
  THESIS_CHAPTERS,
  readDB,
  writeDB,
  sanitizeUser,
  createEmptyChaptersForProject,
  ensureDirs
};
