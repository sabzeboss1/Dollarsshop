# Dollars Bijoux — DB Industrie

Plateforme web e-commerce & manufacture corporate complète (**Next.js 15 App Router, TypeScript, Tailwind CSS, Prisma, PostgreSQL**) pour **Dollars Bijoux** et **DB Industrie**.

## Fonctionnalités clés

- **SEO & Indexation Google natif (100 % des bijoux)** :
  - Rendu SSR/ISR de chaque bijou (`/bijoux/[slug]`), catégorie (`/categories/[slug]`) et corps de métier (`/metiers/[slug]`).
  - `sitemap.xml` dynamique, `robots.txt`, balises `canonical` & `OpenGraph`, JSON-LD `Product` + `AggregateRating` (étoiles Google) + `BreadcrumbList` + `Organization`.
  - Vérification **Google Search Console**, **Google Analytics 4** et **Meta Pixel** configurables depuis `/admin/parametres`.
- **Expérience Client B2C & Corps de métier** :
  - Moteur de recherche temps réel insensible aux accents (Header Desktop/Mobile + `/catalogue`).
  - **Configurateur Multistep 3 étapes obligatoire** avant validation de commande (*Essentiels* avec **Guide des tailles interactif**, *Personnalisations & aperçu gravure*, *Écrins avec suppléments dynamiques*).
  - **Paiement à la livraison (`XAF / FCFA`)** avec frais de livraison par ville, seuil de livraison offerte, décrémentation automatique du stock et confirmation WhatsApp.
  - **Avis clients vérifiés** modérés depuis l'admin.
  - **Suivi en temps réel (`/suivi`)** pour commandes B2C (`CMD-...`) et dossiers Corporate (`ECH-...` / `DEV-...`).
- **Espace Corporate B2B (DB Industrie)** :
  - Formulaire multistep 3 étapes orienté **Demande d'échantillon / prototype** et **Devis de production** avec upload sécurisé du logo.
- **Back-office complet (`/admin`)** :
  - Tableau de bord (CA encaissé/en cours, taux SEO Google, alertes stock).
  - CRUD Bijoux (options 3 étapes + aperçu SERP Google), Catégories, Corps de métier, Gammes Corporate.
  - Commandes B2C (détail gravures + **Fiche Atelier / Bon de livraison imprimable PDF** + recrédit stock auto en cas d'annulation).
  - Échantillons & Devis Corporate (workflow 7 statuts + notes internes + **Fiche dossier imprimable PDF**).
  - Modération des **Avis clients** (`/admin/avis`) & **Centre d'Indexation Google** (`/admin/seo`).
  - **Paramètres & Équipe** (`/admin/parametres`) : logo officiel, WhatsApp, zones & frais de livraison, tarifs écrins, tracking SEO, changement mot de passe & comptes `STAFF`/`ADMIN`.
- **Notifications E-mail & Sécurité** :
  - E-mails transactionnels automatiques via **Resend** (configurez `RESEND_API_KEY` dans `.env`).
  - Rate-limiting sur les endpoints publics et filtrage strict des uploads (SVG bloqué côté public).

## Démarrage local

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Application : `http://localhost:3000` • Administration : `http://localhost:3000/admin` (identifiants dans `.env`).
