import React, { useContext } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import AuthPage from './components/AuthPage';
import MainPage from './components/MainPage';
import ProfilePage from './components/ProfilePage';
import { AuthContext } from './context/AuthContext';
import AdminPage from './components/AdminPage';

function App() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
      logout();
      navigate('/login');
  };

  return (
    <div style={{ fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif', padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <nav style={{ 
          background: 'white', 
          padding: '15px 25px', 
          marginBottom: '30px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          borderRadius: '12px', 
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)' 
      }}>
        <h2 style={{ margin: 0, color: '#2c3e50', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.5em' }}>🍳</span> CookAlgo
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <Link to="/" style={{ textDecoration: 'none', color: '#34495e', fontWeight: '600' }}>Le Forum</Link>
          {user ? (
              <>
                  <Link to="/profile" style={{ textDecoration: 'none', color: '#0066cc', fontWeight: '600' }}>👤 Mon Profil</Link>
                  <button onClick={handleLogout} style={{ background: 'transparent', color: '#e74c3c', border: '1px solid #e74c3c', padding: '6px 15px', borderRadius: '6px', cursor: 'pointer' }}>Déconnexion</button>
              </>
          ) : (
              <Link to="/login" style={{ textDecoration: 'none', color: 'white', background: '#27ae60', padding: '8px 18px', borderRadius: '6px' }}>Connexion</Link>
          )}
        </div>
      </nav>

      <Routes>
    <Route path="/" element={<MainPage />} />
    <Route path="/login" element={<AuthPage />} />
    <Route path="/admin" element={<AdminPage />} />
    
    {/* 1. La route avec pseudo doit être là */}
    <Route path="/profile/:pseudo" element={<ProfilePage />} />
    
    {/* 2. La route simple pour TON profil */}
    <Route path="/profile" element={<ProfilePage />} />
</Routes>
    </div>
  );
}

export default App;
