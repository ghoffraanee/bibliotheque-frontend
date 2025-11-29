import React, { useState, useEffect } from 'react';
import { empruntsAPI } from '../../services/api';

const GestionEmprunts = () => {
  const [emprunts, setEmprunts] = useState([]);
  const [empruntsFiltres, setEmpruntsFiltres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtre, setFiltre] = useState('');

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const empruntsParPage = 5;

  useEffect(() => {
    loadEmprunts();
  }, []);

  useEffect(() => {
    if (filtre.trim() === '') {
      setEmpruntsFiltres(emprunts);
    } else {
      const filtreLower = filtre.toLowerCase();
      const resultats = emprunts.filter(emprunt => {
        const adherentNom = emprunt.adherentNom || '';
        const adherentPrenom = emprunt.adherentPrenom || '';
        const adherentEmail = emprunt.adherentEmail || '';
        const livreTitre = emprunt.livreTitre || '';
        const livreAuteur = emprunt.livreAuteur || '';
        const livreIsbn = emprunt.livreIsbn || '';
        const statut = emprunt.statut || '';

        return (
          adherentNom.toLowerCase().includes(filtreLower) ||
          adherentPrenom.toLowerCase().includes(filtreLower) ||
          adherentEmail.toLowerCase().includes(filtreLower) ||
          livreTitre.toLowerCase().includes(filtreLower) ||
          livreAuteur.toLowerCase().includes(filtreLower) ||
          livreIsbn.toLowerCase().includes(filtreLower) ||
          statut.toLowerCase().includes(filtreLower)
        );
      });
      setEmpruntsFiltres(resultats);
    }
    // Réinitialiser à la page 1 quand le filtre change
    setCurrentPage(1);
  }, [filtre, emprunts]);

  // Calculer les indices pour la pagination
  const indexDernierEmprunt = currentPage * empruntsParPage;
  const indexPremierEmprunt = indexDernierEmprunt - empruntsParPage;
  const empruntsActuels = empruntsFiltres.slice(indexPremierEmprunt, indexDernierEmprunt);
  
  // Calculer le nombre total de pages
  const nombrePages = Math.ceil(empruntsFiltres.length / empruntsParPage);

  const loadEmprunts = async () => {
    try {
      setLoading(true);
      const response = await empruntsAPI.getAll();
      setEmprunts(response.data);
      setEmpruntsFiltres(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des emprunts:', error);
      setError('Erreur lors du chargement des emprunts');
    } finally {
      setLoading(false);
    }
  };

  const handleFiltreChange = (e) => {
    setFiltre(e.target.value);
  };

  const reinitialiserFiltre = () => {
    setFiltre('');
  };

  const handleRetourner = async (empruntId) => {
    if (window.confirm('Confirmer le retour de ce livre ?')) {
      try {
        await empruntsAPI.retourner(empruntId);
        alert('Livre retourné avec succès !');
        loadEmprunts();
      } catch (error) {
        console.error('Erreur lors du retour:', error);
        alert('Erreur lors du retour du livre');
      }
    }
  };

  const getStatusBadge = (statut, dateRetourPrevue) => {
    if (!statut) return <span className="badge bg-secondary">Inconnu</span>;
    
    const today = new Date();
    const retourPrevue = dateRetourPrevue ? new Date(dateRetourPrevue) : null;
    
    if (statut === 'RENDU') {
      return <span className="badge bg-success">Rendu</span>;
    } else if (statut === 'RETARD') {
      return <span className="badge bg-danger">En retard</span>;
    } else if (retourPrevue && today > retourPrevue) {
      return <span className="badge bg-warning">À retourner</span>;
    } else {
      return <span className="badge bg-primary">En cours</span>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch (error) {
      console.error('Erreur de format de date:', dateString);
      return 'Date invalide';
    }
  };

  // Fonctions de pagination
  const changerPage = (numeroPage) => {
    setCurrentPage(numeroPage);
  };

  const pageSuivante = () => {
    if (currentPage < nombrePages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const pagePrecedente = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestion des Emprunts</h2>
        <button 
          className="btn btn-primary"
          onClick={loadEmprunts}
          disabled={loading}
        >
          Actualiser
        </button>
      </div>

      {/* Barre de filtre */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-6">
              <label htmlFor="filtre" className="form-label">
                <strong>Filtrer les emprunts :</strong>
              </label>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  id="filtre"
                  placeholder="Rechercher par adhérent, livre, auteur, ISBN ou statut..."
                  value={filtre}
                  onChange={handleFiltreChange}
                  disabled={loading}
                />
                {filtre && (
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={reinitialiserFiltre}
                    disabled={loading}
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="form-text">
                Tapez pour filtrer par nom, prénom, email, titre, auteur, ISBN ou statut
              </div>
            </div>
            <div className="col-md-6">
              <div className="text-muted">
                <strong>{empruntsFiltres.length}</strong> emprunt(s) trouvé(s)
                {filtre && emprunts.length !== empruntsFiltres.length && (
                  <span> sur {emprunts.length} au total</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Informations de pagination */}
      {empruntsFiltres.length > 0 && (
        <div className="mb-3">
          <small className="text-muted">
            Affichage de {indexPremierEmprunt + 1} à {Math.min(indexDernierEmprunt, empruntsFiltres.length)} sur {empruntsFiltres.length} emprunt(s)
          </small>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead>
            <tr>
              <th>Adhérent</th>
              <th>Livre</th>
              <th>Date d'emprunt</th>
              <th>Date retour prévue</th>
              <th>Date retour effective</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {empruntsActuels.map(emprunt => (
              <tr key={emprunt.id}>
                <td>
                  {(emprunt.adherentPrenom || '')} {(emprunt.adherentNom || '')}
                  <br />
                  <small className="text-muted">{emprunt.adherentEmail || 'Email non disponible'}</small>
                </td>
                <td>
                  {emprunt.livreTitre || 'Titre non disponible'}
                  <br />
                  <small className="text-muted">
                    {(emprunt.livreAuteur || 'Auteur inconnu')} - {emprunt.livreIsbn || 'ISBN non disponible'}
                  </small>
                </td>
                <td>{formatDate(emprunt.dateEmprunt)}</td>
                <td>{formatDate(emprunt.dateRetourPrevue)}</td>
                <td>
                  {emprunt.dateRetourEffective 
                    ? formatDate(emprunt.dateRetourEffective)
                    : '-'
                  }
                </td>
                <td>{getStatusBadge(emprunt.statut, emprunt.dateRetourPrevue)}</td>
                <td>
                  {emprunt.statut === 'EN_COURS' && (
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleRetourner(emprunt.id)}
                      title="Marquer comme retourné"
                    >
                      Retourner
                    </button>
                  )}
                  {emprunt.statut === 'RENDU' && (
                    <span className="text-muted">Déjà retourné</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {empruntsFiltres.length === 0 && !loading && (
        <div className="alert alert-info text-center">
          {filtre ? 'Aucun emprunt ne correspond à votre recherche' : 'Aucun emprunt trouvé.'}
        </div>
      )}

      {/* Pagination */}
      {nombrePages > 1 && (
        <nav aria-label="Pagination">
          <ul className="pagination justify-content-center">
            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
              <button 
                className="page-link" 
                onClick={pagePrecedente}
                disabled={currentPage === 1}
              >
                Précédent
              </button>
            </li>
            
            {[...Array(nombrePages)].map((_, index) => (
              <li 
                key={index + 1} 
                className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}
              >
                <button 
                  className="page-link" 
                  onClick={() => changerPage(index + 1)}
                >
                  {index + 1}
                </button>
              </li>
            ))}
            
            <li className={`page-item ${currentPage === nombrePages ? 'disabled' : ''}`}>
              <button 
                className="page-link" 
                onClick={pageSuivante}
                disabled={currentPage === nombrePages}
              >
                Suivant
              </button>
            </li>
          </ul>
        </nav>
      )}

      {/* Compteur total */}
      <div className="mt-3 text-center">
        <small className="text-muted">
          Page {currentPage} sur {nombrePages} - Total: {empruntsFiltres.length} emprunt(s)
          {filtre && emprunts.length !== empruntsFiltres.length && (
            <span> (sur {emprunts.length} au total)</span>
          )}
        </small>
      </div>
    </div>
  );
};

export default GestionEmprunts;