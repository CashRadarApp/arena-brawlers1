# Arena Brawlers — PWA iPhone prototype

Version 0.2 : prototype web installable sur l'écran d'accueil de l'iPhone.

## Fichiers
- `index.html` : interface du jeu
- `style.css` : design mobile
- `game.js` : gameplay local contre bots
- `manifest.webmanifest` : identité de l'application web
- `sw.js` : cache hors ligne des fichiers principaux
- `icons/` : icônes de l'application

## Publier gratuitement avec GitHub Pages
1. Crée un dépôt public `arena-brawlers` sur GitHub.
2. Téléverse tous les fichiers et le dossier `icons` à la racine.
3. Dans le dépôt : Settings > Pages.
4. Choisis Deploy from a branch, branche `main`, dossier `/ (root)`, puis Save.
5. Ouvre l'adresse GitHub Pages générée dans Safari sur ton iPhone.

## Ajouter à l'écran d'accueil (iPhone)
1. Ouvre l'adresse publiée dans **Safari** (important : iOS propose l'ajout PWA depuis le menu de partage Safari).
2. Appuie sur le bouton Partager.
3. Choisis **Sur l'écran d'accueil**.
4. Active **Ouvrir comme app web** si cette option est proposée, puis Ajouter.

Chrome sur iPhone utilise le moteur WebKit d'iOS et ne fournit pas toujours le même flux d'installation. Pour ajouter l'icône, utilise Safari après publication.

## Limites de cette version
C'est une application web installable (PWA), pas encore une application native App Store. Le mode de jeu actuel est local contre des bots. Le multijoueur réel et le passage au natif sont des étapes futures.
