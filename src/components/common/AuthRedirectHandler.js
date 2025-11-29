// components/common/AuthRedirectHandler.js (créer ce composant)
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AuthRedirectHandler = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      const currentPath = location.pathname;
      
      // Si l'utilisateur est sur login/register, le rediriger
      if (currentPath === '/' || currentPath === '/login' || currentPath === '/register') {
        if (user.role === 'ADMIN') {
          navigate('/admin');
        } else {
          navigate('/books');
        }
      }
      
      // Empêcher les non-admins d'accéder à /admin
      if (currentPath.startsWith('/admin') && user.role !== 'ADMIN') {
        navigate('/books');
      }
    }
  }, [user, navigate, location]);

  return null;
};

export default AuthRedirectHandler;