import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const MainPage = () => {
    const { user } = useContext(AuthContext);
    const [recipes, setRecipes] = useState([]);
    
    // 🔍 États pour la RECHERCHE
    const [ingredient, setIngredient] = useState('');
    const [author, setAuthor] = useState('');
    const [dateDebut, setDateDebut] = useState('');
    const [dateFin, setDateFin] = useState('');

    // 🍳 États pour CRÉER UNE NOUVELLE RECETTE
    const [newTitle, setNewTitle] = useState('');
    const [newIngredients, setNewIngredients] = useState('');
    const [newContent, setNewContent] = useState('');

    // 💬 État pour les COMMENTAIRES
    const [commentInputs, setCommentInputs] = useState({});

    // ⭐ BONUS 2 : État du Mode Sombre
    const [darkMode, setDarkMode] = useState(false);

    // 🌟 NOUVEAU : État pour n'afficher que les favoris
    const [showFavorites, setShowFavorites] = useState(false);

    // Fonction pour charger les recettes depuis le serveur
    const fetchRecipes = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/messages', {
                params: {
                    ingredient: ingredient || undefined,
                    author: author || undefined,
                    dateDebut: dateDebut || undefined,
                    dateFin: dateFin || undefined
                }
            });
            setRecipes(response.data);
        } catch (error) {
            console.error("Erreur lors de la récupération des recettes", error);
        }
    };

    useEffect(() => {
        fetchRecipes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Gérer la couleur de fond du site entier pour le Mode Sombre
    useEffect(() => {
        document.body.style.backgroundColor = darkMode ? '#121212' : '#f4f7f6';
        document.body.style.transition = 'background-color 0.3s ease';
        
        // Force la racine du site à prendre la même couleur pour supprimer les marges blanches
        const rootElement = document.getElementById('root');
        if (rootElement) {
            rootElement.style.backgroundColor = darkMode ? '#121212' : '#f4f7f6';
            rootElement.style.minHeight = '100vh';
        }
    }, [darkMode]);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchRecipes();
    };

    const handleReset = () => {
        setIngredient('');
        setAuthor('');
        setDateDebut('');
        setDateFin('');
        setShowFavorites(false); // 🌟 NOUVEAU : on réinitialise aussi le filtre favoris
        axios.get('http://localhost:5000/api/messages').then(res => setRecipes(res.data));
    };

    // 🚀 FONCTION POUR PUBLIER UNE RECETTE
    const handleCreateRecipe = async (e) => {
        e.preventDefault();
        
        // 🚨 AJOUT : Vérifier si l'utilisateur est connecté
        if (!user) {
            alert("Tu dois être connecté pour partager une recette !");
            return; // On arrête tout ici
        }

        if (!newTitle.trim() || !newContent.trim()) {
            alert("Veuillez remplir au moins un titre et une description !");
            return;
        }

        try {
            await axios.post('http://localhost:5000/api/messages', {
                title: newTitle,
                content: newContent,
                ingredients: newIngredients,
                author: user ? user.pseudo : "Anonyme"
            });

            setNewTitle('');
            setNewIngredients('');
            setNewContent('');
            fetchRecipes();
        } catch (error) {
            console.error("Erreur publication:", error);
        }
    };

    // 💬 FONCTION POUR POSTER UN COMMENTAIRE
    const handleAddComment = async (recipeId) => {
        const text = commentInputs[recipeId];
        if (!text || !text.trim()) return;

        try {
            await axios.post(`http://localhost:5000/api/messages/${recipeId}/comments`, {
                author: user ? user.pseudo : "Anonyme",
                content: text
            });

            setCommentInputs({ ...commentInputs, [recipeId]: '' });
            fetchRecipes();
        } catch (error) {
            console.error("Erreur commentaire:", error);
        }
    };

    // 🗑️ FONCTION DE SUPPRESSION POUR L'ADMIN
    const handleDeleteRecipe = async (recipeId) => {
        if (window.confirm("⚠️ Es-tu sûre de vouloir supprimer cette recette définitivement ?")) {
            try {
                await axios.delete(`http://localhost:5000/api/messages/${recipeId}`);
                fetchRecipes();
            } catch (error) {
                console.error("Erreur lors de la suppression", error);
                alert("Impossible de supprimer la recette.");
            }
        }
    };

    // 🌟 NOUVEAU : Ajouter/Retirer un vrai Favoris (Like)
    const handleLike = async (recipeId) => {
        if (!user) {
            alert("Connecte-toi pour ajouter aux favoris !");
            return;
        }
        try {
            // On envoie le pseudo pour que le serveur sache qui a cliqué
            await axios.put(`http://localhost:5000/api/messages/${recipeId}/like`, { pseudo: user.pseudo });
            fetchRecipes(); // Rafraîchir pour voir le changement
        } catch (error) { console.error("Erreur Like:", error); }
    };

    // ⭐ BONUS 4 : Bouton Partager
    const handleShare = (recipeTitle) => {
        navigator.clipboard.writeText(`Regarde cette recette incroyable sur CookAlgo : ${recipeTitle} !`);
        alert("🔗 Lien copié dans le presse-papier !");
    };

    // --- Thèmes de couleurs (Mode Clair / Sombre) ---
    const theme = {
        bg: darkMode ? '#121212' : '#f4f7f6', // On remet de vraies couleurs de fond
        text: darkMode ? '#f1f1f1' : '#2c3e50',
        cardBg: darkMode ? '#1e1e1e' : 'white',
        border: darkMode ? '#333' : '#e1e8ed',
        inputBg: darkMode ? '#333' : 'white',
        inputText: darkMode ? 'white' : 'black'
    };

    // 🌟 NOUVEAU : On filtre la liste si l'utilisateur clique sur "Mes favoris"
    const displayedRecipes = showFavorites 
        ? recipes.filter(r => r.likedBy && r.likedBy.includes(user?.pseudo)) 
        : recipes;

    return (
        <div style={{ padding: '0', minHeight: '100vh', background: theme.bg, color: theme.text, transition: '0.3s' }}>
            {/* On met le même maxWidth que dans App.js (1200px) */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0' }}>
                
                {/* En-tête avec Bouton Mode Sombre */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <h1 style={{ margin: 0 }}>🍳 CookAlgo - Espace Recettes</h1>
                    <button 
                        onClick={() => setDarkMode(!darkMode)}
                        style={{ padding: '8px 15px', borderRadius: '20px', cursor: 'pointer', background: darkMode ? '#f1c40f' : '#2c3e50', color: darkMode ? 'black' : 'white', border: 'none', fontWeight: 'bold' }}
                    >
                        {darkMode ? '☀️ Mode Clair' : '🌙 Mode Sombre'}
                    </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                    
                    {/* --- 1. BLOC DE RECHERCHE AVANCÉE --- */}
                    <form onSubmit={handleSearch} style={{ background: theme.cardBg, padding: '20px', borderRadius: '8px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ marginTop: 0, color: theme.text }}>🔍 Recherche avancée</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.9em', fontWeight: 'bold' }}>Ingrédient :</label>
                                <input type="text" placeholder="Ex: Tomate..." value={ingredient} onChange={e => setIngredient(e.target.value)} style={{ width: '95%', padding: '8px', background: theme.inputBg, color: theme.inputText, borderRadius: '4px', border: `1px solid ${theme.border}` }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.9em', fontWeight: 'bold' }}>Auteur :</label>
                                <input type="text" placeholder="Ex: Mehdi..." value={author} onChange={e => setAuthor(e.target.value)} style={{ width: '95%', padding: '8px', background: theme.inputBg, color: theme.inputText, borderRadius: '4px', border: `1px solid ${theme.border}` }} />
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.9em', fontWeight: 'bold' }}>Du :</label>
                                    <input type="date" value={dateDebut} onChange={e => setDateDebut(e.target.value)} style={{ width: '90%', padding: '8px', background: theme.inputBg, color: theme.inputText, borderRadius: '4px', border: `1px solid ${theme.border}` }} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', fontSize: '0.9em', fontWeight: 'bold' }}>Au :</label>
                                    <input type="date" value={dateFin} onChange={e => setDateFin(e.target.value)} style={{ width: '90%', padding: '8px', background: theme.inputBg, color: theme.inputText, borderRadius: '4px', border: `1px solid ${theme.border}` }} />
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '15px' }}>
                            <button type="button" onClick={handleReset} style={{ padding: '8px 15px', background: '#95a5a6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Vider</button>
                            <button type="submit" style={{ padding: '8px 15px', background: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Filtrer</button>
                        </div>
                    </form>

                    {/* --- 2. FORMULAIRE POUR AJOUTER UNE RECETTE --- */}
                    <form onSubmit={handleCreateRecipe} style={{ background: theme.cardBg, padding: '20px', borderRadius: '8px', border: `1px solid ${theme.border}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ marginTop: 0, color: '#27ae60' }}>➕ Partager une recette</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.9em', fontWeight: 'bold' }}>Titre de la recette :</label>
                                <input type="text" placeholder="Ex: Pâtes à la Carbonara" value={newTitle} onChange={e => setNewTitle(e.target.value)} style={{ width: '95%', padding: '8px', background: theme.inputBg, color: theme.inputText, borderRadius: '4px', border: `1px solid ${theme.border}` }} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.9em', fontWeight: 'bold' }}>Ingrédients :</label>
                                <input type="text" placeholder="Ex: Pâtes, Lardons" value={newIngredients} onChange={e => setNewIngredients(e.target.value)} style={{ width: '95%', padding: '8px', background: theme.inputBg, color: theme.inputText, borderRadius: '4px', border: `1px solid ${theme.border}` }} />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.9em', fontWeight: 'bold' }}>Instructions :</label>
                                <textarea placeholder="Explique comment faire..." value={newContent} onChange={e => setNewContent(e.target.value)} style={{ width: '95%', padding: '8px', background: theme.inputBg, color: theme.inputText, borderRadius: '4px', border: `1px solid ${theme.border}`, height: '65px', resize: 'none' }} required />
                            </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '15px' }}>
                            <button type="submit" style={{ padding: '8px 20px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>🚀 Publier la recette</button>
                        </div>
                    </form>

                </div>

                {/* --- 3. LISTE DES RECETTES --- */}
                <div style={{ marginTop: '20px' }}>
                    
                    {/* 🌟 NOUVEAU : En-tête avec bouton Favoris */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0 }}>📋 Recettes partagées ({displayedRecipes.length})</h3>
                        {user && (
                            <button 
                                onClick={() => setShowFavorites(!showFavorites)}
                                style={{ padding: '6px 12px', background: showFavorites ? '#e74c3c' : '#bdc3c7', color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                                {showFavorites ? '⭐ Voir toutes les recettes' : '⭐ Voir mes favoris'}
                            </button>
                        )}
                    </div>

                    {displayedRecipes.length === 0 ? (
                        <p style={{ color: '#7f8c8d', fontStyle: 'italic' }}>Aucune recette disponible.</p>
                    ) : (
                        displayedRecipes.map(recipe => {
                            // ⭐ BONUS 3 : Badges Intelligents
                            const isNew = (new Date() - new Date(recipe.date)) < 86400000;
                            // 🌟 NOUVEAU : Compteur de likes intelligent
                            const likesCount = recipe.likedBy ? recipe.likedBy.length : 0;
                            const isPopular = likesCount >= 3;
                            // 🌟 NOUVEAU : On vérifie si l'utilisateur connecté a déjà liké
                            const hasLiked = user && recipe.likedBy && recipe.likedBy.includes(user.pseudo);
                            
                            // ⭐ BONUS 5 : Temps de préparation estimé
                            const prepTime = Math.ceil(recipe.content.length / 30); 

                            return (
                                <div key={recipe._id} style={{ background: theme.cardBg, padding: '15px', borderRadius: '6px', marginBottom: '20px', border: `1px solid ${theme.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                    
                                    {/* Titre + Badges + Boutons */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                        <h4 style={{ margin: 0, fontSize: '1.25em' }}>
                                            {recipe.title}
                                            {isNew && <span style={{ background: '#2ecc71', color:'white', fontSize:'0.6em', padding:'3px 6px', borderRadius:'10px', marginLeft:'10px', verticalAlign:'middle' }}>🆕 Nouveau</span>}
                                            {isPopular && <span style={{ background: '#e74c3c', color:'white', fontSize:'0.6em', padding:'3px 6px', borderRadius:'10px', marginLeft:'5px', verticalAlign:'middle' }}>🔥 Populaire</span>}
                                        </h4>
                                        
                                        <div>
                                            <button onClick={() => handleShare(recipe.title)} style={{ background: 'none', border:'none', cursor:'pointer', fontSize:'1.2em' }} title="Copier le lien">🔗</button>
                                            
                                            {/* 🌟 NOUVEAU : Le bouton Like dynamique (Coeur rouge si favoris, sinon gris) */}
                                            <button onClick={() => handleLike(recipe._id)} style={{ background: hasLiked ? '#ff7675' : '#ecf0f1', color: hasLiked ? 'white' : '#333', border:'none', borderRadius:'20px', padding:'5px 12px', cursor:'pointer', marginLeft:'10px', fontWeight:'bold' }}>
                                                {hasLiked ? '❤️' : '🤍'} {likesCount}
                                            </button>
                                            
                                            {/* Bouton Supprimer pour l'Admin */}
                                            {user && user.isAdmin && (
                                                <button onClick={() => handleDeleteRecipe(recipe._id)} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85em', marginLeft: '10px' }}>
                                                    🗑️ Supprimer
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <p style={{ margin: '0 0 10px 0', lineHeight: '1.4' }}>{recipe.content}</p>
                                    
                                    <div style={{ fontSize: '0.85em', color: '#7f8c8d', marginBottom: '15px', background: darkMode ? '#2c2c2c' : '#f8f9fa', padding: '10px', borderRadius: '6px' }}>
                                       <span>👤 Par : <strong><Link to={`/profile/${recipe.author}`} style={{ color: 'inherit' }}>{recipe.author}</Link></strong></span>
                                        <span style={{ marginLeft: '10px' }}>📅 {new Date(recipe.date).toLocaleDateString('fr-FR')}</span> |
                                        <span style={{ marginLeft: '10px' }}>⏱️ ~{prepTime} min</span>
                                        {recipe.ingredients && (
                                            <div style={{ marginTop: '8px' }}>
                                                🛒 Ingrédients : <span style={{ background: darkMode ? '#444' : '#e8f4f8', padding: '3px 8px', borderRadius: '4px', color: darkMode ? '#66b2ff' : '#2980b9', fontWeight: '500' }}>{recipe.ingredients}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* SECTION DES COMMENTAIRES */}
                                    <div style={{ borderTop: `1px dashed ${theme.border}`, paddingTop: '15px', marginTop: '15px' }}>
                                        <h5 style={{ margin: '0 0 10px 0', color: theme.text, fontSize: '1em' }}>💬 Réponses & Commentaires</h5>
                                        
                                        {/* 🌟 L'ASTUCE DU SCROLL : On limite la hauteur de cette boîte à 220px */}
                                        <div style={{ maxHeight: '220px', overflowY: 'auto', paddingRight: '10px', marginBottom: '10px' }}>
                                            {recipe.comments && recipe.comments.length > 0 ? (
                                                recipe.comments.map((comment, index) => (
                                                    <div key={index} style={{ background: darkMode ? '#333' : '#f1f3f5', padding: '10px 12px', borderRadius: '8px', marginBottom: '8px', fontSize: '0.9em' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', color: '#7f8c8d', fontSize: '0.85em' }}>
                                                            <strong>👤 {comment.author}</strong>
                                                            <span>{new Date(comment.date).toLocaleDateString('fr-FR')}</span>
                                                        </div>
                                                        <p style={{ margin: '5px 0', color: theme.text, lineHeight: '1.4' }}>{comment.content}</p>
                                                        
                                                        {/* Bouton Répondre pour identifier la personne (Style Instagram) */}
                                                        <button 
                                                            onClick={() => setCommentInputs({ ...commentInputs, [recipe._id]: `@${comment.author} ` })}
                                                            style={{ background: 'none', border: 'none', color: '#3498db', fontSize: '0.85em', cursor: 'pointer', padding: 0, fontWeight: 'bold', marginTop: '5px' }}
                                                        >
                                                            ↪️ Répondre
                                                        </button>
                                                    </div>
                                                ))
                                            ) : (
                                                <p style={{ fontSize: '0.85em', color: '#bbb', fontStyle: 'italic', margin: '0 0 10px 0' }}>Aucune réponse pour le moment. Sois le premier !</p>
                                            )}
                                        </div>

                                        {/* 🌟 LE NOUVEAU FORMULAIRE PLUS GRAND ET ARRONDI */}
                                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                            <input 
                                                type="text" 
                                                placeholder="Écrire une réponse..." 
                                                value={commentInputs[recipe._id] || ''} 
                                                onChange={e => setCommentInputs({ ...commentInputs, [recipe._id]: e.target.value })}
                                                style={{ flex: 1, padding: '12px 15px', borderRadius: '20px', border: `1px solid ${theme.border}`, background: theme.inputBg, color: theme.inputText, fontSize: '0.95em' }}
                                                onKeyDown={e => { if (e.key === 'Enter') handleAddComment(recipe._id); }}
                                            />
                                            <button 
                                                onClick={() => handleAddComment(recipe._id)}
                                                style={{ padding: '10px 20px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.95em', transition: '0.2s' }}
                                            >
                                                Envoyer
                                            </button>
                                        </div>
                                    </div>

                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
};

export default MainPage;
