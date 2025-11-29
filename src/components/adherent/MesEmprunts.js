import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { empruntsAPI } from '../../services/api';
import './MesEmprunts.css';

const MesEmprunts = () => {
  const [emprunts, setEmprunts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const empruntsPerPage = 6; // 6 emprunts par page pour une grille 3x2

  useEffect(() => {
    if (user) {
      chargerMesEmprunts();
    }
  }, [user]);

  const chargerMesEmprunts = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await empruntsAPI.getByAdherent(user.id);
      setEmprunts(response.data);
      
    } catch (error) {
      console.error('Erreur lors du chargement des emprunts:', error);
      setError('Erreur lors du chargement de vos emprunts');
    } finally {
      setLoading(false);
    }
  };

  const handleRetourner = async (empruntId, livreTitre) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir retourner le livre "${livreTitre}" ?`)) {
      return;
    }

    try {
      setLoading(true);
      await empruntsAPI.retourner(empruntId);
      await chargerMesEmprunts();
      alert('Livre retourné avec succès !');
      
    } catch (error) {
      console.error('Erreur lors du retour du livre:', error);
      alert('Erreur lors du retour du livre: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (statut) => {
    const statusConfig = {
      'EN_COURS': { class: 'status-en-cours', text: 'En cours', icon: '🔄' },
      'RENDU': { class: 'status-rendu', text: 'Rendu', icon: '✅' },
      'RETARD': { class: 'status-retard', text: 'En retard', icon: '⚠️' }
    };
    
    const config = statusConfig[statut] || { class: 'status-default', text: statut, icon: '❓' };
    return (
      <span className={`status-badge ${config.class}`}>
        <span className="status-icon">{config.icon}</span>
        {config.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const isOverdue = (dateRetourPrevue) => {
    if (!dateRetourPrevue) return false;
    return new Date(dateRetourPrevue) < new Date();
  };

  // Calculer les indices pour la pagination
  const indexLastEmprunt = currentPage * empruntsPerPage;
  const indexFirstEmprunt = indexLastEmprunt - empruntsPerPage;
  const currentEmprunts = emprunts.slice(indexFirstEmprunt, indexLastEmprunt);
  
  // Calculer le nombre total de pages
  const totalPages = Math.ceil(emprunts.length / empruntsPerPage);

  // Fonctions de pagination
  const changePage = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="emprunts-loading">
        <div className="loading-spinner"></div>
        <p>Chargement de vos emprunts...</p>
      </div>
    );
  }

  return (
    <div className="mes-emprunts-container">
      <div className="emprunts-header">
        <div className="header-stats">
          {/* Informations de pagination */}
          {emprunts.length > 0 && (
            <div className="pagination-info">
              <small className="text-muted">
                Affichage de {indexFirstEmprunt + 1} à {Math.min(indexLastEmprunt, emprunts.length)} sur {emprunts.length} emprunt(s)
              </small>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      <div className="emprunts-content">
        {emprunts.length > 0 ? (
          <>
            <div className="emprunts-grid">
              {currentEmprunts.map(emprunt => (
                <div key={emprunt.id} className="emprunt-card">
                  <div className="emprunt-header">
                    <div className="book-info">
                      <h3 className="book-title">{emprunt.livreTitre}</h3>
                      <p className="book-author">{emprunt.livreAuteur}</p>
                      <div className="book-isbn">ISBN: {emprunt.livreIsbn}</div>
                    </div>
                    <div className="emprunt-status">
                      {getStatusBadge(emprunt.statut)}
                      {isOverdue(emprunt.dateRetourPrevue) && emprunt.statut === 'EN_COURS' && (
                        <div className="overdue-warning">
                          <i className="fas fa-clock"></i>
                          Retard
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="emprunt-dates">
                    <div className="date-item">
                      <label>Date d'emprunt</label>
                      <span>{formatDate(emprunt.dateEmprunt)}</span>
                    </div>
                    <div className="date-item">
                      <label>Retour prévu</label>
                      <span className={isOverdue(emprunt.dateRetourPrevue) ? 'date-overdue' : ''}>
                        {formatDate(emprunt.dateRetourPrevue)}
                      </span>
                    </div>
                    <div className="date-item">
                      <label>Retour effectif</label>
                      <span>{formatDate(emprunt.dateRetourEffective)}</span>
                    </div>
                  </div>

                  <div className="emprunt-actions">
                    {(emprunt.statut === 'EN_COURS' || emprunt.statut === 'RETARD') ? (
                      <button 
                        className="return-btn"
                        onClick={() => handleRetourner(emprunt.id, emprunt.livreTitre)}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <div className="btn-spinner"></div>
                            Traitement...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-undo"></i>
                            Retourner le livre
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="action-completed">
                        <i className="fas fa-check-circle"></i>
                        Livre retourné
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination-container">
                <nav aria-label="Pagination des emprunts">
                  <ul className="pagination justify-content-center">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button 
                        className="page-link" 
                        onClick={prevPage}
                        disabled={currentPage === 1}
                      >
                        <i className="fas fa-chevron-left"></i> Précédent
                      </button>
                    </li>
                    
                    {[...Array(totalPages)].map((_, index) => (
                      <li 
                        key={index + 1} 
                        className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}
                      >
                        <button 
                          className="page-link" 
                          onClick={() => changePage(index + 1)}
                        >
                          {index + 1}
                        </button>
                      </li>
                    ))}
                    
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button 
                        className="page-link" 
                        onClick={nextPage}
                        disabled={currentPage === totalPages}
                      >
                        Suivant <i className="fas fa-chevron-right"></i>
                      </button>
                    </li>
                  </ul>
                </nav>

                {/* Compteur de page */}
                <div className="page-counter">
                  <small className="text-muted">
                    Page {currentPage} sur {totalPages}
                  </small>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-book-open"></i>
            </div>
            <h3>Aucun emprunt</h3>
            <p>Vous n'avez aucun livre emprunté pour le moment.</p>
            <button className="browse-btn" onClick={() => window.location.href = '/books'}>
              <i className="fas fa-search"></i>
              Parcourir le catalogue
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MesEmprunts;