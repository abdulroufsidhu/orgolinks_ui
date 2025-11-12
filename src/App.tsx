import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '@/context/AuthContext';
import Layout from '@/components/layout/Layout';
import {AuthGuard} from '@/components/auth/AuthGuard';
import ErrorBoundary from '@/components/common/ErrorBoundary';

// Lazy load pages for better performance
const LoginPage = React.lazy(() => import('@/pages/LoginPage'));
const RegisterPage = React.lazy(() => import('@/pages/RegisterPage'));
const DashboardPage = React.lazy(() => import('@/pages/DashboardPage'));
const ProjectsPage = React.lazy(() => import('@/pages/ProjectsPage'));
const ProjectDetailsPage = React.lazy(() => import('@/pages/ProjectDetailsPage'));
const UsersPage = React.lazy(() => import('@/pages/UsersPage'));
const TokensPage = React.lazy(() => import('@/pages/TokensPage'));
const SettingsPage = React.lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'));
const PublicProjectsPage = React.lazy(() => import('@/pages/PublicProjectsPage'));

// Loading component
function LoadingSpinner() {
  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="100vh"
      flexDirection="column"
    >
      <CircularProgress size={40} />
      <Box mt={2} color="text.secondary">
        Loading...
      </Box>
    </Box>
  );
}

function App() {
  const { state } = useAuth();

  if (state.isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public routes */}
          <Route
            path="/login"
            element={
              state.isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginPage />
              )
            }
          />
          <Route
            path="/register"
            element={
              state.isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <RegisterPage />
              )
            }
          />
          <Route path="/public/projects" element={<PublicProjectsPage />} />

          {/* Protected routes */}
          <Route
            path="/*"
            element={
              <AuthGuard>
                <Layout>
                  <Routes>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/projects/:projectKey" element={<ProjectDetailsPage />} />
                    <Route path="/projects/:projectKey/users" element={<UsersPage />} />
                    <Route path="/tokens" element={<TokensPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Layout>
              </AuthGuard>
            }
          />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;