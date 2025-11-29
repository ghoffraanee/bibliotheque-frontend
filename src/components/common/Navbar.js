import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css'; // Fichier CSS séparé

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const getUserDisplayName = () => {
    if (user.prenom && user.nom) {
      return `${user.prenom} ${user.nom}`;
    }
    return user.email;
  };

  const getRoleDisplay = () => {
    return user.role === 'ADMIN' ? 'Administrateur' : 'Adhérent';
  };

  return (
    <nav className="custom-navbar">
      <div className="nav-container">
        {/* Logo/Brand */}
        <div className="nav-brand">
          <Link to={user.role === 'ADMIN' ? '/admin' : '/books'}>
            <div className="brand-content">
              <span className="brand-icon">📚</span>
              <span className="brand-text">Bibliothèque</span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="nav-links">
          {user.role === 'USER' && (
            <>
              <Link 
                to="/books"
                className={`nav-link ${location.pathname === '/books' ? 'active' : ''}`}
              >
                <span className="nav-icon">📖</span>
                <span className="nav-text">Catalogue</span>
              </Link>
              <Link 
                to="/mes-emprunts"
                className={`nav-link ${location.pathname === '/mes-emprunts' ? 'active' : ''}`}
              >
                <span className="nav-icon">🔄</span>
                <span className="nav-text">Mes Emprunts</span>
              </Link>
            </>
          )}
          
          
        </div>

        {/* User Info & Logout */}
        <div className="nav-user-section">
          <div className="user-info">
            
            <div className="user-details">
              <div className="user-name">{getUserDisplayName()}</div>
              <div className="user-role">{getRoleDisplay()}</div>
            </div>
          </div>
          
          <button 
            className="logout-btn"
            onClick={logout}
            title="Déconnexion"
          >
    
            <span className="logout-text">Déconnexion</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;