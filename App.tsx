import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import ClientDashboard from './pages/ClientDashboard';
import AdvocateSearchPage from './pages/AdvocateSearchPage';
import AdvocateProfilePage from './pages/AdvocateProfilePage';
import AdvocateDashboard from './pages/AdvocateDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminManageAdvocates from './pages/AdminManageAdvocates';
import AdminAllBookings from './pages/AdminAllBookings';
import Header from './components/Header';
import Footer from './components/Footer';
import { Role } from './types';
import ChatPage from './pages/ChatPage';

const PrivateRoute: React.FC<{ children: React.ReactNode; roles: Role[] }> = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/login" />;
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
    const { user } = useAuth();

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
            <Header />
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/" element={user ? <Navigate to={`/${user.role.toLowerCase()}/dashboard`} /> : <Navigate to="/login" />} />
                    
                    {/* Client Routes */}
                    <Route path="/client/dashboard" element={<PrivateRoute roles={[Role.Client]}><ClientDashboard /></PrivateRoute>} />
                    <Route path="/advocates" element={<PrivateRoute roles={[Role.Client, Role.Admin]}><AdvocateSearchPage /></PrivateRoute>} />
                    <Route path="/advocates/:id" element={<PrivateRoute roles={[Role.Client, Role.Admin]}><AdvocateProfilePage /></PrivateRoute>} />

                    {/* Advocate Routes */}
                    <Route path="/advocate/dashboard" element={<PrivateRoute roles={[Role.Advocate]}><AdvocateDashboard /></PrivateRoute>} />
                    <Route path="/chat/:clientId" element={<PrivateRoute roles={[Role.Advocate]}><ChatPage /></PrivateRoute>} />
                    
                    {/* Admin Routes */}
                    <Route path="/admin/dashboard" element={<PrivateRoute roles={[Role.Admin]}><AdminDashboard /></PrivateRoute>} />
                    <Route path="/admin/manage-advocates" element={<PrivateRoute roles={[Role.Admin]}><AdminManageAdvocates /></PrivateRoute>} />
                    <Route path="/admin/all-bookings" element={<PrivateRoute roles={[Role.Admin]}><AdminAllBookings /></PrivateRoute>} />


                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
};


const App: React.FC = () => {
  return (
    <AuthProvider>
        <HashRouter>
            <AppRoutes />
        </HashRouter>
    </AuthProvider>
  );
};

export default App;