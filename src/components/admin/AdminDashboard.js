import React, { useState } from 'react';
import GestionLivres from './GestionLivres';
import GestionAdherents from './GestionAdherents';
import GestionEmprunts from './GestionEmprunts';
import './AdminDashboard.css'; // Créer ce fichier CSS

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('livres');

  const renderContent = () => {
    switch (activeTab) {
      case 'livres':
        return <GestionLivres />;
      case 'adherents':
        return <GestionAdherents />;
      case 'emprunts':
        return <GestionEmprunts />;
      default:
        return <GestionLivres />;
    }
  };

  return (
    <div className="container-fluid admin-dashboard">
      <div className="row">
        <div className="col-md-3 col-lg-2 sidebar">
          <div className="position-sticky pt-3">
            <h4 className="text-center mb-4">Admin Dashboard</h4>
            <ul className="nav nav-pills flex-column">
              <li className="nav-item">
                <button
                  className={`nav-link w-100 text-start ${activeTab === 'livres' ? 'active' : ''}`}
                  onClick={() => setActiveTab('livres')}
                >
                  📚 Gestion des Livres
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link w-100 text-start ${activeTab === 'adherents' ? 'active' : ''}`}
                  onClick={() => setActiveTab('adherents')}
                >
                  👥 Gestion des Adhérents
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link w-100 text-start ${activeTab === 'emprunts' ? 'active' : ''}`}
                  onClick={() => setActiveTab('emprunts')}
                >
                  📖 Gestion des Emprunts
                </button>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="col-md-9 col-lg-10 ms-sm-auto px-4 main-content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;