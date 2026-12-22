import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { roleHomePath } from './utils/constants';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProposal from './pages/student/StudentProposal';
import StudentTasks from './pages/student/StudentTasks';
import StudentProgress from './pages/student/StudentProgress';
import StudentChapters from './pages/student/StudentChapters';
import StudentFinalReport from './pages/student/StudentFinalReport';
import StudentAIAssistant from './pages/student/StudentAIAssistant';

// Supervisor pages
import SupervisorDashboard from './pages/supervisor/SupervisorDashboard';
import SupervisorProposals from './pages/supervisor/SupervisorProposals';
import SupervisorProjectDetail from './pages/supervisor/SupervisorProjectDetail';
import SupervisorChapters from './pages/supervisor/SupervisorChapters';
import SupervisorFinalReports from './pages/supervisor/SupervisorFinalReports';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProjects from './pages/admin/AdminProjects';
import AdminReports from './pages/admin/AdminReports';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={roleHomePath(user.role)} replace />;
  return <LandingPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Student Module */}
      <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/proposal" element={<ProtectedRoute allowedRoles={['student']}><StudentProposal /></ProtectedRoute>} />
      <Route path="/student/tasks" element={<ProtectedRoute allowedRoles={['student']}><StudentTasks /></ProtectedRoute>} />
      <Route path="/student/progress" element={<ProtectedRoute allowedRoles={['student']}><StudentProgress /></ProtectedRoute>} />
      <Route path="/student/chapters" element={<ProtectedRoute allowedRoles={['student']}><StudentChapters /></ProtectedRoute>} />
      <Route path="/student/final-report" element={<ProtectedRoute allowedRoles={['student']}><StudentFinalReport /></ProtectedRoute>} />
      <Route path="/student/ai-assistant" element={<ProtectedRoute allowedRoles={['student']}><StudentAIAssistant /></ProtectedRoute>} />

      {/* Supervisor Module */}
      <Route path="/supervisor" element={<ProtectedRoute allowedRoles={['supervisor']}><SupervisorDashboard /></ProtectedRoute>} />
      <Route path="/supervisor/proposals" element={<ProtectedRoute allowedRoles={['supervisor']}><SupervisorProposals /></ProtectedRoute>} />
      <Route path="/supervisor/projects/:projectId" element={<ProtectedRoute allowedRoles={['supervisor']}><SupervisorProjectDetail /></ProtectedRoute>} />
      <Route path="/supervisor/chapters" element={<ProtectedRoute allowedRoles={['supervisor']}><SupervisorChapters /></ProtectedRoute>} />
      <Route path="/supervisor/final-reports" element={<ProtectedRoute allowedRoles={['supervisor']}><SupervisorFinalReports /></ProtectedRoute>} />

      {/* Administrator Module */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/projects" element={<ProtectedRoute allowedRoles={['admin']}><AdminProjects /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
