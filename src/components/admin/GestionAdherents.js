import React, { useState, useEffect } from 'react';
import { adherentsAPI } from '../../services/api';

const GestionAdherents = () => {
  const [adherents, setAdherents] = useState([]);
  const [adherentsFiltres, setAdherentsFiltres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingAdherent, setEditingAdherent] = useState(null);
  const [filtre, setFiltre] = useState('');
  
  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const adherentsParPage = 5;
  
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: ''
  });

  useEffect(() => {
    chargerAdherents();
  }, []);

  useEffect(() => {
    if (filtre.trim() === '') {
      setAdherentsFiltres(adherents);
    } else {
      const filtreLower = filtre.toLowerCase();
      const resultats = adherents.filter(adherent => 
        adherent.nom.toLowerCase().includes(filtreLower) ||
        adherent.prenom.toLowerCase().includes(filtreLower) ||
        adherent.email.toLowerCase().includes(filtreLower)
      );
      setAdherentsFiltres(resultats);
    }
    // Réinitialiser à la page 1 quand le filtre change
    setCurrentPage(1);
  }, [filtre, adherents]);

  // Calculer les indices pour la pagination
  const indexDernierAdherent = currentPage * adherentsParPage;
  const indexPremierAdherent = indexDernierAdherent - adherentsParPage;
  const adherentsActuels = adherentsFiltres.slice(indexPremierAdherent, indexDernierAdherent);
  
  // Calculer le nombre total de pages
  const nombrePages = Math.ceil(adherentsFiltres.length / adherentsParPage);

  const chargerAdherents = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adherentsAPI.getAll();
      setAdherents(response.data);
      setAdherentsFiltres(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des adhérents:', error);
      setError('Erreur lors du chargement des adhérents');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (adherentId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet adhérent ?')) {
      try {
        setLoading(true);
        await adherentsAPI.delete(adherentId);
        await chargerAdherents();
        alert('Adhérent supprimé avec succès !');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert(error.response?.data?.message || 'Erreur lors de la suppression de l\'adhérent');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEdit = (adherent) => {
    setEditingAdherent(adherent.id);
    setFormData({
      nom: adherent.nom,
      prenom: adherent.prenom,
      email: adherent.email
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFiltreChange = (e) => {
    setFiltre(e.target.value);
  };

  const reinitialiserFiltre = () => {
    setFiltre('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.nom || !formData.prenom || !formData.email) {
      alert('Veuillez remplir tous les champs');
      return;
    }

    try {
      setLoading(true);
      await adherentsAPI.update(editingAdherent, formData);
      await chargerAdherents();
      setEditingAdherent(null);
      alert('Adhérent modifié avec succès !');
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      alert(error.response?.data?.message || 'Erreur lors de la modification de l\'adhérent');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingAdherent(null);
    setFormData({
      nom: '',
      prenom: '',
      email: ''
    });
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
      <h2 className="mb-4">Gestion des Adhérents</h2>
      
      {/* Barre de filtre */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-6">
              <label htmlFor="filtre" className="form-label">
                <strong>Filtrer les adhérents :</strong>
              </label>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  id="filtre"
                  placeholder="Rechercher par nom, prénom ou email..."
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
                Tapez pour filtrer par nom, prénom ou email
              </div>
            </div>
            <div className="col-md-6">
              <div className="text-muted">
                <strong>{adherentsFiltres.length}</strong> adhérent(s) trouvé(s)
                {filtre && adherents.length !== adherentsFiltres.length && (
                  <span> sur {adherents.length} au total</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {error && (
        <div className="alert alert-danger">{error}</div>
      )}
      
      {loading && <div className="text-center">Chargement...</div>}

      {/* Informations de pagination */}
      {adherentsFiltres.length > 0 && (
        <div className="mb-3">
          <small className="text-muted">
            Affichage de {indexPremierAdherent + 1} à {Math.min(indexDernierAdherent, adherentsFiltres.length)} sur {adherentsFiltres.length} adhérent(s)
          </small>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {adherentsActuels.map(adherent => (
              <tr key={adherent.id}>
                <td>{adherent.id}</td>
                <td>
                  {editingAdherent === adherent.id ? (
                    <input
                      type="text"
                      className="form-control"
                      name="nom"
                      value={formData.nom}
                      onChange={handleInputChange}
                    />
                  ) : (
                    adherent.nom
                  )}
                </td>
                <td>
                  {editingAdherent === adherent.id ? (
                    <input
                      type="text"
                      className="form-control"
                      name="prenom"
                      value={formData.prenom}
                      onChange={handleInputChange}
                    />
                  ) : (
                    adherent.prenom
                  )}
                </td>
                <td>
                  {editingAdherent === adherent.id ? (
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  ) : (
                    adherent.email
                  )}
                </td>
                <td>
                  {editingAdherent === adherent.id ? (
                    <div>
                      <button 
                        className="btn btn-success btn-sm me-2"
                        onClick={handleSubmit}
                        disabled={loading}
                      >
                        Sauvegarder
                      </button>
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={handleCancel}
                        disabled={loading}
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <div>
                      <button 
                        className="btn btn-secondary btn-sm me-2"
                        onClick={() => handleEdit(adherent)}
                        disabled={loading}
                      >
                        Modifier
                      </button>
                      <button 
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleDelete(adherent.id)}
                        disabled={loading}
                      >
                        Supprimer
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {adherentsFiltres.length === 0 && !loading && (
          <p className="text-center text-muted">
            {filtre ? 'Aucun adhérent ne correspond à votre recherche' : 'Aucun adhérent trouvé'}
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
          Page {currentPage} sur {nombrePages} - Total: {adherentsFiltres.length} adhérent(s)
          {filtre && adherents.length !== adherentsFiltres.length && (
            <span> (sur {adherents.length} au total)</span>
          )}
        </small>
      </div>
    </div>
  );
};

export default GestionAdherents;