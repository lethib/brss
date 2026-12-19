# Bases de remboursement Sécu

Site statique qui synthétise les bases de remboursement de la Sécurité sociale (BRSS) pour les
soins courants en France métropolitaine. Chaque ligne cite sa source officielle. Le site comprend
un simulateur de remboursement et un guide du parcours de soins.

## Pages

| Adresse              | Contenu                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| `/`                  | Accueil : définition de la BRSS, exemple chiffré, liens vers les pages   |
| `/simulateur`        | Simulateur de remboursement                                              |
| `/tarifs`            | Tableau des tarifs, alerte sur les baisses de 2027, lexique              |
| `/parcours-de-soins` | Faut-il passer par le médecin traitant, comparaison dans / hors parcours |
| `/reste-a-charge`    | Participation forfaitaire, franchises, plafonds, prise en charge à 100 % |

Le tableau lit sa recherche et son filtre dans l'adresse (`/tarifs?q=kiné&filtre=Dentaire`) et la
tient à jour : une recherche se partage par lien. Le simulateur et le guide du parcours mènent au
tableau de cette façon.

## Stack

- [Astro](https://astro.build) génère un site statique de cinq pages.
- [Svelte 5](https://svelte.dev) pour les composants. Seuls le simulateur et le tableau sont des
  îlots interactifs ; le reste est rendu en HTML au build, sans JavaScript.
- [Tailwind CSS 4](https://tailwindcss.com) et [shadcn-svelte](https://shadcn-svelte.com) pour
  l'interface.
- [Bun](https://bun.sh) installe et exécute tout : pas de Node.
- [zod](https://zod.dev) valide les données au build, [oxlint](https://oxc.rs) analyse le code,
  `bun fmt` le formate.

## Commandes

```sh
bun install            # installer les dépendances
bun run dev            # serveur de développement (http://localhost:4321)
bunx --bun astro dev stop   # arrêter le serveur de développement
bun run build          # construire le site dans dist/
bun run preview        # servir dist/ en local
bun run check          # types : astro check + svelte-check
bun run lint           # oxlint
bun run format         # formater src/ (bun fmt)
bun run format:check   # vérifier le formatage sans rien modifier
```

Avant de publier : `bun run format:check && bun run lint && bun run check && bun run build`.

## Organisation

```
src/
  data/                     Toutes les données, en YAML
    rates/*.yaml            Un fichier par catégorie, une entrée par soin (voir rates/README.md)
    sources.yaml            Sources officielles citées (id, titre, adresse)
    categories.yaml         Ordre des catégories du tableau et filtres
    rules.yaml              Participation forfaitaire, franchises, plafonds, pénalité hors parcours
  lib/
    data/                   Schémas zod, validation croisée et chargement des données
    simulator/              Simulateur, en fonctions pures, sans interface
      questions.ts          Arbre de décision : questions à poser selon les réponses ; la
                            situation particulière est cochée d'office (« Aucune »)
      care-cases.ts         Une règle par professionnel : tarif, parcours de soins, précisions
      compute.ts            Calcul du remboursement : taux, pénalité, participation, franchise
      statement.ts          Décompte : prix, remboursement Sécu, reste à payer avant mutuelle
      assumptions.ts        Hypothèses du calcul (prix, situation) en une phrase
      options.ts            Options proposées et leurs libellés
      rate-ids.ts           Tarifs lus par le simulateur
    rates-table.svelte.ts   État du tableau (recherche, filtre), lien avec l'adresse, filtrage
    routes.ts               Liste des pages et adresses internes (préfixe `base` compris)
    format.ts               Montants, taux, dates, recherche sans accents
    components/ui/          Composants shadcn-svelte (générés, voir plus bas)
  components/               Sections des pages (Svelte) ; SiteNav et Footer sur toutes les pages
    simulator/              Simulateur : questions, résultat, barre mobile
    rates/                  Tableau des tarifs
  layouts/Base.astro        Squelette HTML, navigation et pied de page
  pages/*.astro             Une page par fichier (voir « Pages »)
  styles/app.css            Thème : palette, polices, variables shadcn
prototype/index.html        Première version en une seule page, gardée pour référence
```

Le code (noms de fichiers, variables, clés YAML, ids) est en anglais ; les textes affichés, la
documentation et les commentaires sont en français.

## Mettre à jour un tarif

1. Modifier l'entrée dans `src/data/rates/<catégorie>.yaml` : `base`, `reimbursed`, `since`, et
   `sources` si la source change.
2. Lancer `bun run build`.

Le simulateur lit ses montants dans ces mêmes fichiers, par l'`id` du tarif (liste dans
`src/lib/simulator/rate-ids.ts`) : il n'y a rien à modifier ailleurs. Les exemples de l'accueil et
de la page parcours de soins sont calculés par le simulateur.

Les règles générales (participation forfaitaire, franchises, plafonds) sont dans
`src/data/rules.yaml`.

Le build échoue si une donnée est invalide : champ inconnu, source inexistante, id en double, date
mal écrite, tarif du simulateur manquant ou non numérique.

## Interface

- **Mobile d'abord** : les classes Tailwind sans préfixe décrivent l'affichage sur téléphone ; les
  préfixes `sm:`, `md:`, `lg:` et `xl:` l'adaptent aux écrans plus larges. Sur téléphone, le
  tableau s'affiche en fiches et une barre en bas d'écran rappelle le résultat du simulateur.
- **Thème** : la palette (glacier, encre, rose, ambre, bleu ciel) est définie dans
  `src/styles/app.css` et suit le mode sombre du système.
- **Ajouter un composant shadcn-svelte** :
  `bunx --bun shadcn-svelte@latest add <composant>`. Les fichiers arrivent dans
  `src/lib/components/ui/` et peuvent être modifiés.

## À surveiller

- **1er janvier 2027** : baisse prévue des taux pour le dentaire, l'optique, l'audition, les
  transports et certains médicaments (décrets du 21/08/2026). Les lignes concernées ont
  `cut_2027: true`.
- Les adresses des pages ameli changent souvent : vérifier les liens de `sources.yaml` à chaque
  mise à jour.

## Déploiement sur GitHub Pages

Pas encore configuré. Il faudra renseigner `site` et `base` dans `astro.config.mjs`, puis ajouter
un workflow GitHub Actions. Les liens internes passent tous par `href()` (`src/lib/routes.ts`), qui
ajoute `base` : ne pas écrire d'adresse interne en dur.
