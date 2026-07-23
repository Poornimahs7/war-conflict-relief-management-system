import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ConflictsPage from "./pages/ConflictsPage";
import CampsPage from "./pages/CampsPage";
import RefugeesPage from "./pages/RefugeesPage";
import AidPage from "./pages/AidPage";
import VolunteersPage from "./pages/VolunteersPage";
import NGOsPage from "./pages/NGOsPage";
import EmergencyPage from "./pages/EmergencyPage";
import ReportsPage from "./pages/ReportsPage";
import ProfilePage from "./pages/ProfilePage";

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <DashboardPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/conflicts"
        element={
          <ProtectedRoute>
            <Layout>
              <ConflictsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/camps"
        element={
          <ProtectedRoute>
            <Layout>
              <CampsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/refugees"
        element={
          <ProtectedRoute>
            <Layout>
              <RefugeesPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/aid"
        element={
          <ProtectedRoute>
            <Layout>
              <AidPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/volunteers"
        element={
          <ProtectedRoute>
            <Layout>
              <VolunteersPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/ngos"
        element={
          <ProtectedRoute>
            <Layout>
              <NGOsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/emergency"
        element={
          <ProtectedRoute>
            <Layout>
              <EmergencyPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Layout>
              <ReportsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Layout>
              <ProfilePage />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
