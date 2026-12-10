# Bois & Flamme — boutique de bois de chauffage premium en Europe

Boutique e-commerce complète en **français**, ciblée sur l’Europe francophone et européenne : catalogue de bois de chauffage, panier, commande, paiement en ligne sécurisé ou à la livraison, suivi de commande et back-office de gestion.

- **Stack** : Next.js 16 (App Router, React 19, Server Actions), TypeScript, Tailwind CSS v4
- **Base de données** : MySQL 8 / MariaDB 11 (`mysql2`)
- **Paiement** : passerelle en ligne sécurisée (carte bancaire, PayPal, virement) — mode démonstration par défaut, mode live avec vérification serveur
- **Design** : identité « maison du feu » — ivoire, charbon, cuivre, serif Fraunces & Manrope
- **Devise** : EUR · français par défaut, traduction DE / EN / IT / ES / NL / PT / ZH / RU / AR / HE · livraison en Europe
- **Commande minimum** : 100 € · certains produits à l’unité démarrent à 3 ou 4 unités
- **Messagerie client ↔ admin**, e-mails transactionnels et assistant IA inclus

---

## 1. Démarrage rapide

### Prérequis

- **Node.js 22.13 ou supérieur** (Next.js 16 refuse les versions antérieures en production)
- **MySQL 8** ou **MariaDB 11**
- npm

### Installation

```bash
npm install
cp .env.example .env.local   # puis adaptez les valeurs
```

### Base de données

Option A — Docker (recommandé pour découvrir) :

```bash
docker compose up -d
# MySQL écoute sur 127.0.0.1:3306, base bois_flamme, utilisateur bois_app / BoisApp!2026
```

Option B — MySQL/MariaDB local : créez la base et l’utilisateur, puis renseignez `.env.local`.

```sql
CREATE DATABASE bois_flamme CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bois_app'@'localhost' IDENTIFIED BY 'BoisApp!2026';
GRANT ALL PRIVILEGES ON bois_flamme.* TO 'bois_app'@'localhost';
FLUSH PRIVILEGES;
```

Puis initialisez le schéma, les produits, l’administrateur et les commandes de démonstration :

```bash
npm run db:setup
```

Le script est **idempotent** : il peut être relancé sans dupliquer les données. Les produits et catégories sont remis à jour, l’administrateur est recréé avec le mot de passe du `.env.local`.

### Lancement

```bash
npm run dev
```

- Boutique : http://localhost:3000
- Administration : http://localhost:3000/admin

### Compte administrateur par défaut

| Champ | Valeur |
| --- | --- |
| URL | `/admin/login` |
| E-mail | `admin@bois-et-flamme.com` |
| Mot de passe | `Admin@2026!` |

> Ces valeurs proviennent de `ADMIN_EMAIL` / `ADMIN_PASSWORD` dans `.env.local`. **Changez-les avant toute mise en production**, puis relancez `npm run db:setup` ou modifiez directement l’utilisateur.

### Commandes de démonstration

| Référence | Statut | Paiement |
| --- | --- | --- |
| `BF-2026-DEMO1` | Livrée | Paiement en ligne payé |
| `BF-2026-DEMO2` | En préparation | Paiement en ligne payé |
| `BF-2026-DEMO3` | En attente | Paiement en ligne à finaliser (messagerie + e-mails de démo) |
| `BF-2026-DEMO4` | Expédiée | Paiement en ligne payé |
| `BF-2026-DEMO5` | Livrée | Paiement à la livraison payé |

Essayer le suivi : http://localhost:3000/suivi?ref=BF-2026-DEMO3

---

## 2. Fonctionnalités

### Boutique

- Accueil éditorial (hero, catégories, favoris, histoire, avis, livraison)
- Catalogue filtrable par catégorie, recherche, prix, stock, tri et pagination
- Fiche produit avec galerie, fiche technique, produits associés et JSON-LD
- Panier persistant en `localStorage`
- Commande en 2 étapes : création de commande puis paiement en ligne ou à la livraison
- Paiement en ligne sécurisé (carte bancaire, PayPal, virement) ou paiement à la livraison
- Commande minimum de 100 € et quantités minimales automatiques (3 ou 4 unités) sur les produits à petit prix
- Livraison dans toute l’Europe avec frais et délais affichés **selon la destination** choisie
- Confirmation de commande avec récapitulatif, paiement en attente et relance du paiement
- **Secours paiement** : après 1 minute sans réponse du serveur, le client voit un message rassurant, reçoit un e-mail et la commande est signalée à l’administration
- **Messagerie sécurisée par commande** : le client écrit depuis `/commande/confirmation/[reference]/messagerie`, l’admin répond depuis `/admin/messages`
- **Assistant IA client** : 24 h/24 pour les produits, la livraison, le paiement et le suivi ; refuse les sujets internes
- **Plus de 100 avis clients** multilingues (FR, DE, EN, ZH) avec défilement automatique sur l’accueil
- Suivi de commande public par référence, sans compte
- Pages maison, contact, FAQ, livraison & retours
- Newsletter (stockée en base) · WhatsApp flottant · 404 et loading soignés
- `robots.txt`, `sitemap.xml`, métadonnées Open Graph
- Sélecteur de langue FR / EN / IT / PT / DE / ES / NL / ZH-CN / RU / AR / HE avec traduction automatique

### Administration

- Connexion sécurisée (JWT `jose` dans un cookie HTTP-only, mot de passe bcrypt)
- Tableau de bord : chiffre d’affaires, commandes, panier moyen, stock faible, ventes 7 jours
- Gestion des produits : création, édition, images, galerie, specs, stock, mise en avant, activation
- Upload d’images local (`public/images/uploads`, 6 Mo max, JPG/PNG/WebP/AVIF)
- Gestion des commandes : filtres, détail, changement de statut, marquage payé, impression
- Annulation avec **remise en stock automatique** ; commande COD livrée → marquée payée
- **Messagerie client** : liste des conversations, compteur de non-lus, réponse par commande, envoi d’e-mail au client
- Page paramètres : configuration boutique, livraison, compte admin, environnement

---

## 3. Flux de paiement

Le flux est conçu pour ne jamais confirmer une commande sur la seule foi du navigateur.

1. Le client valide le formulaire. L’API `POST /api/orders` crée la commande en base **avant** le paiement et réserve le stock dans une transaction.
2. **Mode démo** : une boîte de dialogue simule le paiement, puis `POST /api/payments/verify` reçoit un identifiant `DEMO-...`.
3. **Mode live** : la passerelle de paiement est chargée côté client, puis le navigateur appelle `POST /api/payments/verify` avec la référence de transaction.
4. Le serveur interroge la passerelle (`/api/v1/transactions/status`), vérifie le succès, le montant et l’unicité de la transaction, puis marque la commande payée et la passe en préparation.
5. En cas d’échec ou de fermeture du module, la commande reste **en attente** ; le client peut réessayer depuis la confirmation ou le suivi.
6. **Secours après 1 minute** : si le serveur de paiement ne répond pas, le client voit le message « commande lancée et enregistrée », un e-mail lui est envoyé, l’administration reçoit une alerte et un message système ouvre la conversation. Le client peut répondre dans la messagerie sécurisée ; l’admin voit le dossier dans `/admin/messages`.

### Passer en production

Dans `.env.local` :

```env
KKIAPAY_MODE=live
NEXT_PUBLIC_KKIAPAY_MODE=live
NEXT_PUBLIC_KKIAPAY_PUBLIC_KEY=votre_cle_publique
KKIAPAY_PRIVATE_KEY=votre_cle_privee
KKIAPAY_SECRET_KEY=votre_cle_secrete
NEXT_PUBLIC_KKIAPAY_SANDBOX=false
```

Redémarrez le serveur. Le mode live exige que le montant encaissé corresponde exactement au total de la commande et refuse une transaction déjà utilisée par une autre commande. Un webhook est également disponible sur `POST /api/payments/webhook` pour les intégrations serveur à serveur.

> Le webhook n’est pas nécessaire au parcours standard : la vérification est faite au retour du module. En production, configurez le webhook et protégez-le selon votre contrat.

---

## 4. Variables d’environnement

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `DB_HOST` | Hôte MySQL | `127.0.0.1` |
| `DB_PORT` | Port MySQL | `3306` |
| `DB_USER` | Utilisateur MySQL | `root` |
| `DB_PASSWORD` | Mot de passe MySQL | vide |
| `DB_NAME` | Nom de la base | `bois_flamme` |
| `AUTH_SECRET` | Secret de signature des sessions admin | à changer absolument |
| `NEXT_PUBLIC_SITE_URL` | URL publique (métadonnées, sitemap) | `http://localhost:3000` |
| `KKIAPAY_MODE` | `demo` ou `live` côté serveur | `demo` |
| `NEXT_PUBLIC_KKIAPAY_MODE` | `demo` ou `live` côté client | `demo` |
| `NEXT_PUBLIC_KKIAPAY_PUBLIC_KEY` | Clé publique de la passerelle | vide |
| `KKIAPAY_PRIVATE_KEY` | Clé privée de la passerelle | vide |
| `KKIAPAY_SECRET_KEY` | Secret de la passerelle | vide |
| `NEXT_PUBLIC_KKIAPAY_SANDBOX` | Active le mode sandbox du module | `true` |
| `NEXT_PUBLIC_PAYMENT_FALLBACK_DELAY_MS` | Délai avant le message de secours paiement | `60000` |
| `RESEND_API_KEY` | Envoi réel des e-mails transactionnels (sinon journal `email_outbox`) | vide |
| `MAIL_FROM` | Expéditeur des e-mails | `contact@bois-et-flamme.com` |
| `OPENAI_API_KEY` | Active l’assistant IA distant (sinon moteur local) | vide |
| `OPENAI_MODEL` | Modèle utilisé par l’assistant | `gpt-4o-mini` |
| `ADMIN_EMAIL` | E-mail admin créé par `db:setup` | `admin@bois-et-flamme.com` |
| `ADMIN_PASSWORD` | Mot de passe admin créé par `db:setup` | `Admin@2026!` |

---

## 5. Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Serveur de production (après build) |
| `npm run typecheck` | Vérification TypeScript |
| `npm run lint` | ESLint |
| `npm run db:setup` | Schéma + données de démonstration |

---

## 6. Structure du projet

```text
src/
├─ app/
│  ├─ (store)/                 # Boutique publique (header, footer, panier)
│  │  ├─ page.tsx              # Accueil
│  │  ├─ boutique/             # Catalogue
│  │  ├─ produit/[slug]/       # Fiche produit
│  │  ├─ panier/               # Panier
│  │  ├─ commande/             # Checkout + confirmation/[reference] + messagerie
│  │  ├─ suivi/                # Suivi public par référence
│  │  ├─ a-propos/, contact/, faq/, livraison/
│  │  └─ not-found.tsx, loading.tsx
│  ├─ admin/
│  │  ├─ login/                # Connexion publique
│  │  └─ (protected)/          # Dashboard, produits, commandes, messagerie, paramètres
│  │  └─ actions.ts            # Server Actions (produits, commandes, réponses messagerie)
│  ├─ api/
│  │  ├─ orders/               # Création de commande + signalement paiement
│  │  ├─ messages/             # Messagerie client (GET/POST)
│  │  ├─ assistant/            # Assistant IA / moteur local
│  │  ├─ payments/verify/      # Vérification du paiement
│  │  ├─ payments/webhook/     # Webhook
│  │  ├─ admin/upload/         # Upload d’images
│  │  └─ newsletter/
│  ├─ layout.tsx, globals.css, robots.ts, sitemap.ts, not-found.tsx
├─ components/                 # UI boutique, panier, checkout, admin
├─ lib/                        # db, queries, orders, payments, auth, constantes
└─ types/
sql/schema.sql                 # Schéma MySQL/MariaDB
scripts/setup-db.mjs           # Seed idempotent
public/images/                 # Visuels du site + uploads
```

---

## 7. Déploiement Netlify

Le projet est prêt pour Netlify (`netlify.toml`, `.nvmrc`, runtime Next.js). L’hébergement Netlify étant serverless, **la base MySQL doit être externe et accessible depuis Internet** : Netlify ne peut pas utiliser `127.0.0.1:3307`.

### Étapes

1. Poussez le dépôt sur GitHub/GitLab, puis « Add new site → Import an existing project » dans Netlify.
2. Netlify lit `netlify.toml` : commande `npm run build`, dossier `.next`, Node `22.13.0`, plugin `@netlify/plugin-nextjs`.
3. Créez une base MySQL managée (PlanetScale, Aiven, Railway, Clever Cloud…) et exécutez le schéma depuis votre poste :
   ```bash
   mysql -h HOST -P PORT -u USER -p DB_NAME < sql/schema.sql
   ```
   Puis lancez le seed avec les variables de production (`DB_*`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `AUTH_SECRET`) :
   ```bash
   npm run db:setup
   ```
4. Dans **Site configuration → Environment variables**, ajoutez au minimum :
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (base distante, SSL si le fournisseur l’exige)
   - `AUTH_SECRET` (32+ caractères aléatoires)
   - `NEXT_PUBLIC_SITE_URL=https://bois-et-flamme.com`
   - `KKIAPAY_MODE=live`, `NEXT_PUBLIC_KKIAPAY_MODE=live`, clés Kkiapay, `NEXT_PUBLIC_KKIAPAY_SANDBOX=false`
   - `RESEND_API_KEY` + `MAIL_FROM=contact@bois-et-flamme.com` (sinon les e-mails restent dans `email_outbox`)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` (uniquement pour le seed)
   - facultatif : `OPENAI_API_KEY`, `OPENAI_MODEL`
5. Déployez. Vérifiez ensuite `/`, `/boutique`, une commande de test, `/admin/messages`, l’assistant et le webhook de paiement.
6. Reliez le domaine `bois-et-flamme.com` dans **Domain management**, puis mettez à jour `NEXT_PUBLIC_SITE_URL` et les URL autorisées côté paiement.

### Points d’attention

- **Uploads admin** : `public/images/uploads` est éphémère sur Netlify. Pour la production, utilisez un stockage externe (S3, R2, Cloudinary) ou téléversez les visuels dans le dépôt.
- **Connexions MySQL** : limitez les connexions (le pool est déjà plafonné) et activez SSL si votre hébergeur le demande.
- **Webhook paiement** : configurez `https://bois-et-flamme.com/api/payments/webhook` chez le prestataire.
- **Test local du délai 1 minute** : lancez `NEXT_PUBLIC_PAYMENT_FALLBACK_DELAY_MS=7000 npm run dev` (minimum accepté : 5 000 ms).

---

## 8. Notes de production

- **Images** : les uploads sont écrits dans `public/images/uploads`. Sur un hébergement serverless ou à plusieurs instances, remplacez ce stockage par S3/R2/Cloudinary.
- **Sessions** : définissez un `AUTH_SECRET` long et aléatoire. Les cookies admin sont `HTTP-only` et signés.
- **Base de données** : sauvegardez régulièrement. Le stock est décrémenté à la création de la commande et restitué lors d’une annulation.
- **E-mails** : les messages sont toujours journalisés dans `email_outbox`. Ajoutez `RESEND_API_KEY` pour un envoi réel depuis `contact@bois-et-flamme.com`, avec `reply-to` vers la même adresse.
- **Messagerie** : l’accès client se fait par le lien de la commande (référence aléatoire). Ne partagez pas publiquement les URL de commande.
- **Assistant** : sans clé OpenAI, le moteur local répond en FR/DE/EN/ZH. Les sujets internes sont refusés dans tous les cas.
- **Paiement** : testez le parcours live en sandbox avant d’encaisser. Vérifiez que `NEXT_PUBLIC_SITE_URL` correspond au domaine autorisé.
- **Node** : utilisez Node 22.13+ pour éviter l’avertissement `EBADENGINE` de Next.js 16.

---

## 9. Crédits

Voir [`CREDITS.md`](./CREDITS.md) pour les photographies et les polices.
