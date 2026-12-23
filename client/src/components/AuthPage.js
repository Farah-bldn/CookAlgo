import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    
    // Les états pour stocker les données du formulaire
    const [nom, setNom] = useState('');
    const [prenom, setPrenom] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [pseudo, setPseudo] = useState('');
    
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isLogin) {
                const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
                login(res.data.token);
                navigate('/'); 
            } else {
                // Envoi des données complètes demandées par le cahier des charges
                await axios.post('http://localhost:5000/api/auth/register', { 
                    nom, prenom, email, password, passwordConfirm, pseudo 
                });
                alert('Inscription réussie ! Tu peux maintenant te connecter.');
                setIsLogin(true);
            }
        } catch (error) {
            alert(error.response?.data?.message || 'Erreur lors de la communication avec le serveur');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '40px auto', padding: '30px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
            <h2 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '25px' }}>
                {isLogin ? '🔒 Connexion' : '📝 Créer un compte'}
            </h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {!isLogin && (
                    <>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input type="text" placeholder="Prénom" value={prenom} onChange={e => setPrenom(e.target.value)} required style={{ padding: '10px', width: '100%', borderRadius: '6px', border: '1px solid #e1e8ed' }} />
                            <input type="text" placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} required style={{ padding: '10px', width: '100%', borderRadius: '6px', border: '1px solid #e1e8ed' }} />
                        </div>
                        <input type="text" placeholder="Pseudo informatique" value={pseudo} onChange={e => setPseudo(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #e1e8ed' }} />
                    </>
                )}
                
                <input type="email" placeholder="Adresse email" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #e1e8ed' }} />
                <input type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #e1e8ed' }} />
                
                {!isLogin && (
                    <input type="password" placeholder="Confirmer le mot de passe" value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #e1e8ed' }} />
                )}
                
                <button type="submit" style={{ padding: '12px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px', fontSize: '1em' }}>
                    {isLogin ? 'Se connecter' : "S'inscrire"}
                </button>
            </form>
            
            <button onClick={() => setIsLogin(!isLogin)} style={{ marginTop: '20px', background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', width: '100%', textDecoration: 'underline', fontSize: '0.9em' }}>
                {isLogin ? "Pas encore de compte ? Créer un espace" : "Déjà un compte ? Se connecter"}
            </button>
        </div>
    );
};

export default AuthPage;
