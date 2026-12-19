# Tarifs

Un fichier par catégorie du tableau. Le préfixe numérique fixe l'ordre de lecture des fichiers ;
l'ordre d'affichage des catégories est celui de `../categories.yaml`.

```yaml
category: gp # id d'une catégorie de categories.yaml
rates:
  - id: gp-consultation
    label: Consultation, avec médecin traitant
    # …
```

## Champs d'un tarif

| Champ          | Obligatoire | Contenu                                                                                                         |
| -------------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| `id`           | oui         | Identifiant unique, en anglais : minuscules, chiffres et tirets. Le simulateur lit certains tarifs par leur id. |
| `label`        | oui         | Nom du soin, affiché.                                                                                           |
| `code`         | non         | Code de la nomenclature (NGAP, CCAM, LPP).                                                                      |
| `note`         | non         | Précision affichée sous le nom.                                                                                 |
| `care_pathway` | non         | `true` : affiche un lien vers l'explication du parcours de soins.                                               |
| `base`         | oui         | Base de remboursement en euros, ou texte s'il n'y a pas de montant unique.                                      |
| `base_sector2` | non         | Base pour un médecin de secteur 2 sans OPTAM.                                                                   |
| `rate`         | oui         | Taux de la Sécu entre 0 et 1 (`0.7` pour 70 %), ou texte s'il ne s'agit pas d'un simple taux.                   |
| `cut_2027`     | non         | `true` : baisse du taux prévue au 1er janvier 2027.                                                             |
| `reimbursed`   | non         | Montant remboursé, en euros ou en texte.                                                                        |
| `computed`     | non         | `true` : `reimbursed` est calculé (base × taux), pas publié par ameli.                                          |
| `since`        | non         | Date d'entrée en vigueur, au format `JJ/MM/AAAA`.                                                               |
| `sources`      | oui         | Ids de `../sources.yaml`, au moins un.                                                                          |
| `to_verify`    | non         | Point à vérifier, affiché en rose sous le nom en développement seulement (absent du site publié).               |

Le schéma complet est dans `src/lib/data/schema.ts`. Un champ inconnu fait échouer le build.
