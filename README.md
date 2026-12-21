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

## Lecteur

Le module `player.js` regroupe les intégrations et le suivi des sessions. Le mode automatique essaie les sources configurées lorsqu’un lecteur échoue à s’ouvrir ou ne répond pas dans le délai prévu. Une page intégrée ouverte ne prouve pas que la vidéo est lisible. Les événements de lecture VidZee permettent de confirmer la lecture et de mémoriser la progression lorsqu’ils sont émis. Les autres sources peuvent être confirmées manuellement.

Les sources disponibles dans le sélecteur sont VidZee, VidZee V2, VidSrc, Embed.su et SuperEmbed. Leur fonctionnement dépend des services tiers. Les informations « Où regarder » proviennent de TMDB et de JustWatch.

Pour vérifier le module sans dépendance supplémentaire

```bash
node --test tests/player.test.cjs
```


## Défilement du catalogue

Les onglets Films, Séries, Explorer et les collections chargent les pages suivantes de TMDB à l’approche du bas de la liste. Les rangées de l’accueil chargent également la suite à droite, sauf les classements limités au top 10. Un bouton permet de charger la suite au clavier ou de réessayer après une erreur. Le changement de filtre repart de la première page.
