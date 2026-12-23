import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useParams } from 'react-router-dom'; // 1. Import useParams

const ProfilePage = () => {
    const { user } = useContext(AuthContext);
    const { pseudo } = useParams(); // 2. Récupère le pseudo dans l'URL
    const [profileData, setProfileData] = useState(null);
    const [myRecipes, setMyRecipes] = useState([]);

    // Détermine si on est sur le profil de l'utilisateur connecté
    const isOwnProfile = !pseudo || (user && pseudo === user.pseudo);
    const targetPseudo = pseudo || (user?.pseudo);

    useEffect(() => {
        if (!targetPseudo) return;

        // Charger infos profil
        axios.get(`http://localhost:5000/api/users/${targetPseudo}`)
            .then(res => setProfileData(res.data))
            .catch(err => console.error(err));

        // Charger recettes
        axios.get('http://localhost:5000/api/messages')
            .then(res => {
                const filtered = res.data.filter(r => r.author === targetPseudo);
                setMyRecipes(filtered);
            });
    }, [targetPseudo]);

    const handleDelete = async (id) => {
        if (window.confirm("🗑️ Supprimer cette recette ?")) {
            await axios.delete(`http://localhost:5000/api/messages/${id}`);
            setMyRecipes(myRecipes.filter(r => r._id !== id));
        }
    };

    if (!profileData) return <div>Chargement...</div>;

    return (
        <div style={{ background: '#ffffff', padding: '30px', borderRadius: '12px' }}>
            <h2>👤 Profil de {profileData.pseudo}</h2>
            <div style={{ marginTop: '20px' }}>
                {myRecipes.map((recipe) => (
                    <div key={recipe._id} style={{ border: '1px solid #eee', padding: '15px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <h4>{recipe.title}</h4>
                            <p>🛒 {recipe.ingredients}</p>
                        </div>
                        {/* 3. Bouton supprimer n'apparaît que si c'est TON propre profil */}
                        {isOwnProfile && (
                            <button onClick={() => handleDelete(recipe._id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '10px', borderRadius: '6px' }}>
                                Supprimer
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProfilePage;
