// context/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      
      if (response.data.token) {
        const userData = {
          token: response.data.token,
          email: response.data.email,
          role: response.data.role, // 'ADMIN' ou 'USER'
          id: response.data.id,
          nom: response.data.nom,
          prenom: response.data.prenom
        };
        
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', response.data.token);
        setUser(userData);
        
        return { 
          success: true, 
          role: response.data.role,
          message: response.data.message 
        };
      } else {
        return { 
          success: false, 
          message: response.data 
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data || 'Erreur de connexion' 
      };
    }
  };

  // NOUVELLE FONCTION: Register
  const register = async (userData) => {
    try {
      console.log('Tentative d\'inscription dans AuthContext:', userData);
      
      const response = await authAPI.register(userData);
      
      console.log('Inscription réussie dans AuthContext:', response.data);
      
      // Si l'inscription retourne directement un token (connexion automatique)
      if (response.data.token) {
        const newUser = {
          token: response.data.token,
          email: response.data.email,
          role: response.data.role || 'USER',
          id: response.data.id,
          nom: response.data.nom,
          prenom: response.data.prenom
        };
        
        localStorage.setItem('user', JSON.stringify(newUser));
        localStorage.setItem('token', response.data.token);
        setUser(newUser);
        
        return {
          success: true,
          message: 'Inscription réussie et connexion automatique',
          role: response.data.role || 'USER'
        };
      }
      
      // Si l'inscription ne connecte pas automatiquement
      return {
        success: true,
        message: response.data.message || 'Inscription réussie ! Vous pouvez maintenant vous connecter.'
      };
      
    } catch (error) {
      console.error('Register error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.response?.data || 'Erreur lors de l\'inscription'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  // AJOUT: register dans le value du Provider
  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, // ← IMPORTANT: Ajouter register ici
      logout, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};