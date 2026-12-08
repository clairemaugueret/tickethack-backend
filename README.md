# Tickethack — Backend

API REST du projet **Tickethack**, un site de réservation de billets de train : rechercher un trajet, l'ajouter au panier, l'acheter et retrouver ses réservations.

Ce dépôt contient uniquement le backend (Express + MongoDB). Le client web qui le consomme est écrit en HTML, CSS et JavaScript vanilla (dépôt `tickethack-frontend`).

**Démo :** [tickethack-frontend-opal-zeta.vercel.app](https://tickethack-frontend-opal-zeta.vercel.app)

## Stack technique

| Rôle                      | Techno                      |
| ------------------------- | --------------------------- |
| Serveur                   | Node.js, Express 4          |
| Base de données           | MongoDB, Mongoose 8         |
| Variables d'environnement | dotenv                      |
| Divers                    | cors, morgan, cookie-parser |
| Déploiement               | Vercel (`@vercel/node`)     |

## Installation

```bash
yarn install
```

Créer un fichier `.env` à la racine :

```env
CONNECTION_STRING=mongodb+srv://<user>:<password>@<cluster>/tickethack
```

Remplir les horaires, puis lancer le serveur (port `3000` par défaut, surchargeable via `PORT`) :

```bash
yarn seed
yarn start
```

| Commande     | Description                                                            |
| ------------ | ---------------------------------------------------------------------- |
| `yarn seed`  | Remplit la collection `schedules` (la remplace, sans créer de doublon) |
| `yarn start` | Lance le serveur                                                       |

## Des trajets générés à partir d'horaires

Dans la version d'origine, la base contenait 2 000 trajets datés, générés au hasard sur deux semaines d'avril 2025. Passé ces dates, la recherche ne trouvait plus rien et la démo était devenue inutilisable.

Le projet a donc été repris pour fonctionner comme une vraie grille horaire : la base ne stocke plus des trajets datés mais des **horaires types** (« Paris → Lyon, tous les jours à 08:15, 45 € »). Les trajets d'un jour donné sont construits à la demande à partir de ces horaires. La démo ne se périme plus.

Le script [scripts/seed-schedules.js](scripts/seed-schedules.js) génère la grille : 4 villes (Paris, Lyon, Marseille, Bruxelles), 12 liaisons et 8 départs par jour et par liaison, entre 6 h et 21 h 30. Chaque liaison a un tarif de base, majoré aux heures de pointe (7 h-9 h, 17 h-19 h) et minoré pour les premiers et derniers trains. Les horaires sont légèrement décalés d'une liaison à l'autre pour éviter que tous les trains partent à la même minute.

## Modèles de données

### `schedules`

Horaire type : `departure`, `arrival`, `time` (heure de départ, `"HH:MM"`, heure de Paris) et `price`. Index sur `{ departure, arrival }`, le couple utilisé par chaque recherche.

### `carts`

Trajet ajouté au panier : `departure`, `arrival`, `date` (date et heure complètes du départ) et `price`, recopiés depuis l'horaire au moment de l'ajout.

### `bookings`

Trajet acheté, même structure que `carts`. Un achat déplace le document du panier vers les réservations.

Panier et réservations stockent une copie du trajet plutôt qu'une référence vers l'horaire : modifier un tarif dans la grille ne change pas le prix d'un billet déjà réservé.

## Routes

Les réponses suivent le format `{ result: true, ... }` en cas de succès et `{ result: false, error: "..." }` en cas d'échec.

### Trajets — `/trips`

| Méthode | Route           | Body                             | Description                                                                                       |
| ------- | --------------- | -------------------------------- | ------------------------------------------------------------------------------------------------- |
| POST    | `/trips/search` | `departure`, `arrival`, `date`   | Trajets du jour demandé (`date` au format `YYYY-MM-DD`), triés par heure, avec leurs heures formatées |

Les noms de ville sont normalisés (`paris`, `PARIS` → `Paris`). Si la date est aujourd'hui, les trajets déjà partis ne sont pas proposés.

### Panier — `/cart`

| Méthode | Route       | Body                 | Description                                                                 |
| ------- | ----------- | -------------------- | --------------------------------------------------------------------------- |
| POST    | `/cart`     | `scheduleId`, `date` | Ajoute le trajet de cet horaire à cette date                                |
| GET     | `/cart`     | —                    | Contenu du panier, trié par date de départ                                  |
| DELETE  | `/cart/:id` | —                    | Retire un trajet du panier et renvoie le panier à jour                      |

À l'ajout, le serveur ne reçoit que l'identifiant de l'horaire et la date : l'heure exacte et le prix sont recalculés depuis la grille. Un client ne peut donc pas fixer lui-même son prix, et un trajet déjà parti est refusé.

### Réservations — `/bookings`

| Méthode | Route           | Body | Description                                              |
| ------- | --------------- | ---- | -------------------------------------------------------- |
| POST    | `/bookings/:id` | —    | Achète un trajet du panier : il passe dans les réservations |
| GET     | `/bookings`     | —    | Toutes les réservations, triées par date de départ       |

**Codes de retour** : `200` succès · `400` champs manquants, date ou identifiant invalide, trajet déjà parti · `404` horaire ou trajet du panier introuvable · `500` erreur serveur.

## Gestion des dates

Les trajets suivent l'heure de Paris, alors que le serveur Vercel tourne en UTC. [modules/time.js](modules/time.js) fait le lien :

- `toParisDate(day, time)` convertit « 2026-12-24 » + « 08:15 » (heure de Paris) en date absolue, en tenant compte de l'heure d'été et de l'heure d'hiver ;
- `formatHour(date)` affiche une date à l'heure de Paris (« 08:15 ») ;
- `isValidDay(day)` vérifie le format et l'existence de la date (le 31 février est refusé).

Toutes les comparaisons (trajet déjà parti ou non) se font côté serveur, avec son horloge : le client n'envoie jamais « l'heure actuelle ».

## Organisation du code

```
app.js                 middlewares globaux et montage des routers
bin/www                lanceur HTTP (mode local)
models/                schémas Mongoose et connexion à la base
routes/                endpoints : trips, cart, bookings
modules/               fonctions utilitaires (dates)
scripts/               remplissage de la grille horaire
```

## Déploiement

Le projet est déployé sur Vercel : [vercel.json](vercel.json) route l'ensemble du trafic vers `app.js`. La variable d'environnement `CONNECTION_STRING` doit être configurée dans le dashboard Vercel.

Le délai de connexion à MongoDB ([models/connection.js](models/connection.js)) est fixé à 8 secondes : assez pour un démarrage à froid de la fonction serverless, et sous la limite de 10 secondes de Vercel, pour qu'un échec renvoie une erreur plutôt qu'un dépassement de délai.

## Limites connues

- Il n'y a pas de comptes utilisateurs : le panier et les réservations sont communs à tous les visiteurs, comme dans l'exercice d'origine.
- Les réservations ne peuvent pas être annulées, et les anciennes ne sont jamais purgées.
- Aucun test automatisé n'a été écrit.

## Ce que ce projet m'a appris

- Concevoir une API REST simple avec Express et Mongoose.
- Modéliser un parcours d'achat en trois étapes : recherche, panier, réservation.
- Reprendre un projet existant pour corriger un défaut de conception (des données datées qui se périment) plutôt que de le contourner.
- Manipuler des dates et des fuseaux horaires côté serveur, sans dépendre de l'horloge du client.
- Ne jamais faire confiance aux données envoyées par le client : prix et horaires recalculés côté serveur.

## Auteur

Projet réalisé dans le cadre de la formation La Capsule en avril 2025, puis repris en décembre 2026 — Claire Mauguéret.

## Licence

Ce projet est distribué sous licence MIT : voir le fichier [LICENSE](LICENSE).
