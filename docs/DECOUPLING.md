> Addendum 1.7.1 : fournisseur physique externe injecté, voir ../src/physics-port.js et ../README.md. Les références à HYDROS embarqué et aux anciennes commandes sont historiques.

# ZETA 0.6.1 / HYDROS 0.1.0 — Découplage physique

## Architecture

ARKHÉ orchestre à terme deux moteurs. ZETA conserve la décision, les politiques d'expérimentation, les scores d'utilité, les connaissances, la transmission, la démographie et les modules arithmétiques, entropiques et topologiques. HYDROS est seul propriétaire du modèle physique MATTER : catalogue de paramètres SI, géométrie, propriétés effectives, sondes de fluide, stocks et budget de chauffage. HYDROS ne connaît aucun individu. Il n'importe aucun module ZETA.

`src/discovery.js` contient la recherche cognitive. `src/matter.js` est une façade historique qui réexporte les symboles publics. `src/hydros/` est le paquet autonome HYDROS 0.1.0, interface locale v1. Les anciennes fonctions physiques publiques de ZETA sont des réexports de la même implémentation. `DiscoveryEngine` et `MatterEngine` sont des alias ; les anciennes commandes Web Worker et les méthodes `enableMatter`, `matterReport`, `setFluidField` restent compatibles.

## Contrat transactionnel local

1. ZETA demande les matériaux disponibles et propose un design.
2. HYDROS valide la conception, vérifie les ressources et calcule les mesures avant de débiter ses stocks privés.
3. HYDROS retourne `completed` ou `exhausted`. Un refus ou une entrée invalide ne modifie aucun stock. ZETA comptabilise séparément les tentatives sans matériau disponible.
4. ZETA attribue une utilité comportementale aux mesures, mémorise et transmet le résultat. Le score de flottabilité garde le fluide de référence historique ; la mesure locale est également conservée. Ce comportement préexistant est intentionnellement préservé pour la migration.

Les cellules renvoyées à ZETA et au laboratoire sont des copies détachées. Les compteurs de découvertes ne peuvent pas modifier directement les stocks. Les audits recoupent la masse de chaque matériau consommé avec les comptages du catalogue cognitif. Pas de transaction distribuée, ni d'injection de solveur arbitraire : l'interface actuelle est locale et synchrone.

## Sauvegardes

Le format `matter.schema=1` est maintenu. `matter.cells` représente l'état physique sérialisé par HYDROS ; `catalog`, `memory`, `totals`, `best`, `last` représentent les observations et l'état cognitif. `ZetaEngine.restore` accepte explicitement 0.6.0, reconstruit HYDROS et valide les deux bilans. Les snapshots 0.5.0 et antérieurs restent soumis aux règles de compatibilité déjà présentes. Les résultats historiques de 0.6.0 sont conservés sans les présenter comme des benchmarks nouveaux.

## Contrats de séparation

| ID | Propriété | Validation |
|---|---|---|
| ZETA-HYD-001 | Aucun import de ZETA par HYDROS | Test d'architecture et paquet autonome |
| ZETA-HYD-002 | Une seule implémentation des mesures | Identité des fonctions réexportées |
| ZETA-HYD-003 | Refus sans débit, état privé | Tests physiques |
| ZETA-HYD-004 | Conservation exacte des stocks et du budget de sonde | Tests et audits inter-moteurs |
| ZETA-HYD-005 | Migration et continuation déterministe | Comparaison avec code 0.6.0 |

## Reproduction

```
npm test
npm run test:hydros
node examples/decoupling-audit.js ../ZETA-Evolution-Framework-0.6.0 3
```

Le dernier audit compare 54 configurations (3 graines × 9 modes × 2 politiques), 256 pas chacune, 4 checkpoints par configuration et 3 vérifications de migration/reprise par configuration. Il compare le snapshot entier après normalisation du numéro de version et le rapport MATTER. Les résultats sont dans `results/decoupling/`. Node 22.16.0. Ce n'est pas une preuve de compatibilité pour toute entrée.

## Limites et prochaines étapes

Pas de changement des règles comportementales, de nouveau théorème mathématique, de solveur de fluides ni de certification Lean. Les ressources alimentaires, la fatigue et l'ancien masque de connaissances sont des abstractions historiques de ZETA, non un modèle physique complet ; leur futur couplage causal à HYDROS est à concevoir. Les corps spatiaux, collisions, dynamique, échanges de matière/énergie et intégration ARKHÉ 3D restent à développer. Prochaine version ZETA : COGNITION. Prochaine version HYDROS : MECHANICS.
