import React, { useState, useEffect } from 'react';
import { livresAPI } from '../../services/api';

const GestionLivres = () => {
  const [livres, setLivres] = useState([]);
  const [livresFiltres, setLivresFiltres] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [filtre, setFiltre] = useState('');
  
  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const livresParPage = 5;
  
  const [formData, setFormData] = useState({
    isbn: '',
    titre: '',
    auteur: ''
  });

  useEffect(() => {
    chargerLivres();
  }, []);

  // Filtrer les livres quand le filtre change
  useEffect(() => {
    if (filtre.trim() === '') {
      setLivresFiltres(livres);
    } else {
      const filtreLower = filtre.toLowerCase();
      const resultats = livres.filter(livre => 
        (livre.titre || '').toLowerCase().includes(filtreLower) ||
        (livre.auteur || '').toLowerCase().includes(filtreLower) ||
        (livre.isbn || '').toLowerCase().includes(filtreLower)
      );
      setLivresFiltres(resultats);
    }
    // Réinitialiser à la page 1 quand le filtre change
    setCurrentPage(1);
  }, [filtre, livres]);

  // Calculer les indices pour la pagination
  const indexDernierLivre = currentPage * livresParPage;
  const indexPremierLivre = indexDernierLivre - livresParPage;
  const livresActuels = livresFiltres.slice(indexPremierLivre, indexDernierLivre);
  
  // Calculer le nombre total de pages
  const nombrePages = Math.ceil(livresFiltres.length / livresParPage);

  const chargerLivres = async () => {
    try {
      setLoading(true);
      const response = await livresAPI.getAll();
      setLivres(response.data);
      setLivresFiltres(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des livres:', error);
      alert('Erreur lors du chargement des livres');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFiltreChange = (e) => {
    setFiltre(e.target.value);
  };

  const reinitialiserFiltre = () => {
    setFiltre('');
  };

  const handleEdit = (livre) => {
    setEditingBook(livre);
    setFormData({
      isbn: livre.isbn,
      titre: livre.titre,
      auteur: livre.auteur
    });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingBook(null);
    setFormData({ isbn: '', titre: '', auteur: '' });
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      
      if (editingBook) {
        await livresAPI.update(editingBook.id, formData);
        alert('Livre modifié avec succès !');
      } else {
        await livresAPI.create(formData);
        alert('Livre ajouté avec succès !');
      }
      
      await chargerLivres();
      setFormData({ isbn: '', titre: '', auteur: '' });
      setShowForm(false);
      setEditingBook(null);
      
    } catch (error) {
      console.error('Erreur lors de l\'opération:', error);
      alert(error.response?.data?.message || `Erreur lors de ${editingBook ? 'la modification' : 'l\'ajout'} du livre`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bookId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce livre ?')) {
      try {
        await livresAPI.delete(bookId);
        await chargerLivres();
        alert('Livre supprimé avec succès !');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression du livre');
      }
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

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestion des Livres</h2>
        <button 
          className="btn btn-primary"
          onClick={() => {
            setEditingBook(null);
            setFormData({ isbn: '', titre: '', auteur: '' });
            setShowForm(!showForm);
          }}
          disabled={loading}
        >
          {showForm ? 'Annuler' : 'Ajouter un Livre'}
        </button>
      </div>

      {/* Barre de filtre */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-6">
              <label htmlFor="filtre" className="form-label">
                <strong>Filtrer les livres :</strong>
              </label>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  id="filtre"
                  placeholder="Rechercher par titre, auteur ou ISBN..."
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
                Tapez pour filtrer par titre, auteur ou ISBN
              </div>
            </div>
            <div className="col-md-6">
              <div className="text-muted">
                <strong>{livresFiltres.length}</strong> livre(s) trouvé(s)
                {filtre && livres.length !== livresFiltres.length && (
                  <span> sur {livres.length} au total</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title">
              {editingBook ? 'Modifier le livre' : 'Ajouter un nouveau livre'}
            </h5>
            <div>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">ISBN</label>
                  <input
                    type="text"
                    className="form-control"
                    name="isbn"
                    value={formData.isbn}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Titre</label>
                  <input
                    type="text"
                    className="form-control"
                    name="titre"
                    value={formData.titre}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Auteur</label>
                  <input
                    type="text"
                    className="form-control"
                    name="auteur"
                    value={formData.auteur}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                  />
                </div>
              </div>
              <div className="d-flex gap-2">
                <button 
                  onClick={handleSubmit} 
                  className="btn btn-success"
                  disabled={loading}
                >
                  {loading ? 'En cours...' : (editingBook ? 'Modifier le livre' : 'Ajouter le livre')}
                </button>
                {editingBook && (
                  <button 
                    onClick={handleCancelEdit}
                    className="btn btn-secondary"
                    disabled={loading}
                  >
                    Annuler
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {loading && <div className="text-center">Chargement...</div>}

      {/* Informations de pagination */}
      {livresFiltres.length > 0 && (
        <div className="mb-3">
          <small className="text-muted">
            Affichage de {indexPremierLivre + 1} à {Math.min(indexDernierLivre, livresFiltres.length)} sur {livresFiltres.length} livre(s)
          </small>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>ISBN</th>
              <th>Titre</th>
              <th>Auteur</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {livresActuels.map(livre => (
              <tr key={livre.id}>
                <td>{livre.id}</td>
                <td>{livre.isbn}</td>
                <td>{livre.titre}</td>
                <td>{livre.auteur}</td>
                <td>
                  <div className="btn-group" role="group">
                    <button 
                      className="btn btn-secondary btn-sm me-2"
                      onClick={() => handleEdit(livre)}
                      disabled={loading}
                    >
                      Modifier
                    </button>
                    
                    <button 
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDelete(livre.id)}
                      disabled={loading}
                    >
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {livresFiltres.length === 0 && !loading && (
          <p className="text-center text-muted">
            {filtre ? 'Aucun livre ne correspond à votre recherche' : 'Aucun livre trouvé'}
          </p>
        )}
      </div>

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
          Page {currentPage} sur {nombrePages} - Total: {livresFiltres.length} livre(s)
          {filtre && livres.length !== livresFiltres.length && (
            <span> (sur {livres.length} au total)</span>
          )}
        </small>
      </div>
    </div>
  );
};

export default GestionLivres;