import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import 'bootstrap/dist/css/bootstrap.min.css';

// Composants
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import BookList from './components/adherent/BookList';
import MesEmprunts from './components/adherent/MesEmprunts';
import AdminDashboard from './components/admin/AdminDashboard';
import Navbar from './components/common/Navbar';
import AuthRedirectHandler from './components/common/AuthRedirectHandler'; // AJOUT

// Composant de routage protégé
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="text-center mt-5">Chargement...</div>;
  }
  
  if (!user) {
    return <Navigate to="/" />;
  }
  
  if (adminOnly && user.role !== 'ADMIN') {
    return <Navigate to="/books" />;
  }
  
  return children;
};

const AppContent = () => {
  const [showLogin, setShowLogin] = useState(true);

  const switchToRegister = () => setShowLogin(false);
  const switchToLogin = () => setShowLogin(true);

  return (
    <Router>
      <AuthRedirectHandler /> {/* REMPLACER l'ancien */}
      <Navbar />
      
      <Routes>
        <Route 
          path="/" 
          element={
            showLogin ? (
              <Login onSwitchToRegister={switchToRegister} />
            ) : (
              <Register onSwitchToLogin={switchToLogin} />
            )
          } 
        />
        
        <Route 
          path="/login" 
          element={<Navigate to="/" />} 
        />
        
        <Route 
          path="/books" 
          element={
            <ProtectedRoute>
              <BookList />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/mes-emprunts" 
          element={
            <ProtectedRoute>
              <MesEmprunts />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppContent />
      </div>
    </AuthProvider>
  );
}

export default App;