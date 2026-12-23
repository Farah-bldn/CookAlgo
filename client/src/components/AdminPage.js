import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const AdminPage = () => {
    // On récupère 'user' ET 'loading' depuis le coffre-fort global (AuthContext)
    const { user, loading } = useContext(AuthContext);
    const [usersList, setUsersList] = useState([]);

    // Récupération de tous les utilisateurs inscrits au chargement de la page
    useEffect(() => {
        if (user && user.isAdmin) {
            axios.get('http://localhost:5000/api/admin/users')
                .then(res => setUsersList(res.data))
                .catch(err => console.error("Erreur chargement utilisateurs", err));
        }
    }, [user]);

    // Fonction pour modifier les droits (Membre ou Admin) d'un utilisateur
    const handleToggleStatus = async (targetUser, field) => {
        // 🔒 CORRECTION ICI : On utilise userId qui vient du token JWT pour bloquer la modification
        if (targetUser._id === user.userId && field === 'isAdmin') {
            alert("🔒 Sécurité : Tu ne peux pas te retirer tes propres droits d'administrateur.");
            return;
        }

        // On prépare les nouvelles valeurs à envoyer
        const updatedStatus = {
            isAdmin: field === 'isAdmin' ? !targetUser.isAdmin : targetUser.isAdmin,
            isMember: field === 'isMember' ? !targetUser.isMember : targetUser.isMember
        };

        try {
            await axios.put(`http://localhost:5000/api/admin/users/${targetUser._id}/status`, updatedStatus);
            
            // Mise à jour locale de l'affichage
            setUsersList(usersList.map(u => u._id === targetUser._id ? { ...u, ...updatedStatus } : u));
        } catch (error) {
            alert("Erreur lors de la modification du statut");
        }
    };

    // 1. SÉCURITÉ ANTI-RACE CONDITION : On attend que React ait fini de vérifier le localStorage
    if (loading) {
        return (
            <div style={{ padding: '50px', textAlign: 'center', color: '#7f8c8d', fontWeight: 'bold', fontSize: '1.2em' }}>
                ⚡ Vérification des droits administrateur...
            </div>
        );
    }

    // 2. SÉCURITÉ ACCÈS : Si après chargement l'utilisateur n'est pas admin, redirection immédiate
    if (!user || !user.isAdmin) return <Navigate to="/" />;

    return (
        <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
            <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>👑 Tableau de bord Administrateur</h2>
            <p style={{ color: '#7f8c8d' }}>Gère les accès et les comptes des membres du site.</p>

            <table style={{ width: '100%', marginTop: '20px', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                    <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                        <th style={{ padding: '12px' }}>Utilisateur</th>
                        <th style={{ padding: '12px' }}>Email</th>
                        <th style={{ padding: '12px' }}>Statut Membre</th>
                        <th style={{ padding: '12px' }}>Droits Admin</th>
                    </tr>
                </thead>
                <tbody>
                    {usersList.map(u => (
                        <tr key={u._id} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '12px', fontWeight: '500' }}>{u.prenom} {u.nom} ({u.pseudo})</td>
                            <td style={{ padding: '12px', color: '#666' }}>{u.email}</td>
                            
                            {/* Validation du statut de Membre */}
                            <td style={{ padding: '12px' }}>
                                <button 
                                    onClick={() => handleToggleStatus(u, 'isMember')}
                                    style={{ background: u.isMember ? '#2ecc71' : '#e74c3c', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                                >
                                    {u.isMember ? '✅ Validé' : '❌ En attente'}
                                </button>
                            </td>

                            {/* Gestion des droits Admin */}
                            <td style={{ padding: '12px' }}>
                                <button 
                                    onClick={() => handleToggleStatus(u, 'isAdmin')}
                                    style={{ background: u.isAdmin ? '#9b59b6' : '#95a5a6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                                >
                                    {u.isAdmin ? '👑 Admin' : '👤 Simple membre'}
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminPage;
