# MovieZ

Application web de découverte de films et séries, en HTML, CSS et JavaScript sans compilation.

## Démarrage local

Depuis le dossier du projet, lancez un serveur HTTP

```bash
python3 -m http.server 3000
```

Ouvrez ensuite http://localhost:3000. Une connexion Internet est nécessaire pour le catalogue TMDB et les lecteurs intégrés.

La configuration TMDB est chargée depuis `config.js`. La clé peut aussi être renseignée dans les paramètres de l’application. Les listes et l’historique sont enregistrés dans le navigateur.

## Navigation

- La barre supérieure donne accès aux films, séries, filtres, liste et historique.
- La recherche affiche les résultats TMDB au fil de la saisie.
- Les flèches directionnelles permettent de déplacer le focus entre les éléments interactifs. Entrée active l’élément sélectionné.
- Les fiches permettent de choisir une saison et un épisode pour les séries.

## Lecture

Les commandes de lecture appartiennent au lecteur intégré du fournisseur sélectionné. Leur disponibilité dépend de ce fournisseur. Une intégration externe ne communique pas nécessairement le temps de lecture à MovieZ. L’historique mémorise donc le titre et l’épisode ouverts, et permet de marquer un titre comme vu.

## Vérifications

La syntaxe JavaScript peut être vérifiée avec `node --check app.js`. Les parcours accueil, recherche, fiche, liste et sélection d’épisodes ont été vérifiés dans Chromium. Le catalogue et la recherche ont également été testés avec TMDB.
