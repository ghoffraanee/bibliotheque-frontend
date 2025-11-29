import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Intercepteur pour ajouter le token JWT aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Gestion des erreurs globales
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/cnx', credentials),
  register: (userData) => {
    console.log('Données envoyées au backend:', userData);
    return api.post('/auth/inscription', userData)
      .then(response => {
        console.log('Réponse du backend:', response.data);
        return response;
      })
      .catch(error => {
        console.error('Erreur lors de l\'inscription:', error.response?.data);
        throw error;
      });
  },
};

export const livresAPI = {
  getAll: (page = 1, size = 5) => api.get(`/livres?page=${page - 1}&size=${size}`),
  getDisponibles: () => api.get('/livres/disponibles'),
  getById: (id) => api.get(`/livres/${id}`),
  create: (livre) => api.post('/livres', livre),
  update: (id, livre) => api.put(`/livres/${id}`, livre),
  delete: (id) => api.delete(`/livres/${id}`),
  search: (params) => api.get('/livres/search', { params }),
};

export const adherentsAPI = {
  getAll: () => api.get('/adherents'),
  getById: (id) => api.get(`/adherents/${id}`),
  update: (id, adherent) => api.put(`/adherents/${id}`, adherent),
  update: (id, data) => api.put(`/adherents/${id}`, data),
  delete: (id) => api.delete(`/adherents/${id}`),
};

export const empruntsAPI = {
  emprunter: (adherentId, livreId) => api.post(`/emprunts/emprunter?adherentId=${adherentId}&livreId=${livreId}`),
  retourner: (empruntId) => api.post(`/emprunts/${empruntId}/retourner`),
  getByAdherent: (adherentId) => api.get(`/emprunts/adherent/${adherentId}`),
  getByEmail: (email) => api.get(`/emprunts/adherent/email/${email}`),
  getAll: () => api.get('/emprunts'),
};

export default api;