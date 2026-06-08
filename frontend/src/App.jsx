import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Levels from './pages/Levels';
import Modules from './pages/Modules';
import Resources from './pages/Resources';
import Quiz from './pages/Quiz';
import QuizReview from './pages/QuizReview';
import Results from './pages/Results';
import AdminRoute from './routes/AdminRoute';
import ContentManagement from './pages/admin/ContentManagement';
import ModuleManagement from './pages/admin/ModuleManagement';
import ResourceManagement from './pages/admin/ResourceManagement';
import QuizManagement from './pages/admin/QuizManagement';

import Layout from './components/Layout';

// A wrapper to handle redirection if user is already logged in
const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/levels" element={<Levels />} />
          <Route path="/levels/:levelId/modules" element={<Modules />} />
          <Route path="/modules/:moduleId/resources" element={<Resources />} />
          <Route path="/quiz/:moduleId" element={<Quiz />} />
          <Route path="/quiz-review/:moduleId" element={<QuizReview />} />
          <Route path="/results" element={<Results />} />
        </Route>
      </Route>

      {/* Admin Routes */}
      <Route element={<AdminRoute />}>
        <Route element={<Layout />}>
          <Route path="/admin/content" element={<ContentManagement />} />
          <Route path="/admin/content/:levelId" element={<ModuleManagement />} />
          <Route path="/admin/module/:moduleId/resources" element={<ResourceManagement />} />
          <Route path="/admin/module/:moduleId/quiz" element={<QuizManagement />} />
        </Route>
      </Route>
      
      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
};

export default App;
