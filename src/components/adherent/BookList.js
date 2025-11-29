import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { livresAPI, empruntsAPI } from '../../services/api';
import './BookList.css';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const booksPerPage = 6; // 6 livres par page pour une grille 3x2

  useEffect(() => {
    chargerLivres();
  }, []);

  // Réinitialiser à la page 1 quand la recherche change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const chargerLivres = async () => {
    try {
      setLoading(true);
      const response = await livresAPI.getAll();
      setBooks(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des livres:', error);
      alert('Erreur lors du chargement des livres');
    } finally {
      setLoading(false);
    }
  };

  const handleEmprunter = async (bookId) => {
    if (!user) {
      alert('Vous devez être connecté pour emprunter un livre');
      return;
    }

    if (!window.confirm('Êtes-vous sûr de vouloir emprunter ce livre ?')) {
      return;
    }

    try {
      setLoading(true);
      const adherentId = user.id;
      
      if (!adherentId) {
        alert('Erreur: ID adhérent non trouvé');
        return;
      }

      await empruntsAPI.emprunter(adherentId, bookId);
      alert('Livre emprunté avec succès !');
      await chargerLivres();
      
    } catch (error) {
      console.error('Erreur lors de l\'emprunt:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          'Erreur lors de l\'emprunt du livre';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les livres selon la recherche
  const filteredBooks = books.filter(book =>
    book.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.auteur?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.isbn?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculer les indices pour la pagination
  const indexLastBook = currentPage * booksPerPage;
  const indexFirstBook = indexLastBook - booksPerPage;
  const currentBooks = filteredBooks.slice(indexFirstBook, indexLastBook);
  
  // Calculer le nombre total de pages
  const totalPages = Math.ceil(filteredBooks.length / booksPerPage);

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

  return (
    <div className="book-list-container">
      <div className="book-list-header">
        <div className="search-section">
          <div className="search-box">
            <i className="fas fa-search search-icon"></i>
            <input
              type="text"
              placeholder="Rechercher un livre, auteur ou ISBN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Informations de pagination */}
        {filteredBooks.length > 0 && (
          <div className="pagination-info">
            <small className="text-muted">
              Affichage de {indexFirstBook + 1} à {Math.min(indexLastBook, filteredBooks.length)} sur {filteredBooks.length} livre(s)
            </small>
          </div>
        )}
      </div>

      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Chargement des livres...</p>
        </div>
      )}

      <div className="books-grid">
        {currentBooks.map(book => (
          <div key={book.id} className="book-card">
            <div className="book-content">
              <div className="book-header">
                <div>
                  <h3 className="book-title">{book.titre}</h3>
                  {book.disponible === false && (
                    <div className="book-unavailable-badge">
                      <span>Indisponible</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="book-meta">
                <div className="meta-item">
                  <i className="fas fa-user-pen"></i>
                  <span>{book.auteur}</span>
                </div>
                <div className="meta-item">
                  <i className="fas fa-barcode"></i>
                  <span>{book.isbn}</span>
                </div>
                {book.anneePublication && (
                  <div className="meta-item">
                    <i className="fas fa-calendar"></i>
                    <span>{book.anneePublication}</span>
                  </div>
                )}
              </div>
              
              <div className="book-actions">
                <button 
                  className={`borrow-btn ${!book.disponible ? 'disabled' : ''}`}
                  onClick={() => handleEmprunter(book.id)}
                  disabled={loading || !book.disponible}
                >
                  {loading ? (
                    <>
                      <div className="btn-spinner"></div>
                      Traitement...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-bookmark"></i>
                      {book.disponible ? 'Emprunter' : 'Indisponible'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredBooks.length === 0 && !loading && (
        <div className="empty-state">
          <i className="fas fa-book-open"></i>
          <h3>Aucun livre trouvé</h3>
          <p>
            {searchTerm 
              ? `Aucun résultat pour "${searchTerm}"` 
              : 'Aucun livre disponible dans le catalogue'
            }
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination-container">
          <nav aria-label="Pagination des livres">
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
    </div>
  );
};

export default BookList;