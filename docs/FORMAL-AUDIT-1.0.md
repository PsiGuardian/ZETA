# Audit mathématique — préparation FORMAL

Statut : audit local de cohérence des interfaces et des dérivations documentées. Aucun exécutable Lean disponible. Aucun nouveau résultat externe revalidé dans cette livraison, aucune preuve Lean exécutée. Les attributions historiques sont conservées comme provenance à contrôler indépendamment avant diffusion scientifique.

| Contrat | Statut | Limite |
|---|---|---|
| GRH-001 à 005 | Dérivation documentée sous prémisse externe, témoins entiers testés | Pas de chaîne Lean reliant GRH au corollaire DGM ; les témoins finis ne dépendent pas de la preuve externe pour leur vérification. |
| THETA-001 à 005 | Bornes analytiques référencées, dérivation de la CDF et stratification | Évaluation Float64, pas d'arithmétique d'intervalles certifiée. |
| ENTROPY | Identités Shannon et bilans discrets | Entropie numérique et échantillonnage de la population. |
| TOPOLOGY | Rangs sur F2 et graphes finis | Pas de preuve de complexité ni de persistance zigzag. |
| DISCOVERY/HYDROS | Bilans entiers de stocks/énergie de sonde | Pas de bilan énergétique de l'univers, ni de solveur de fluides. |
| COGNITION | Bayes discret et information mutuelle attendue | Modèles paramétriques et mesures limitées, aucune preuve de causalité générale. |
| EVOLUTION | Potentiel quartique et produit d'Euler fini | Gap adaptatif fictif, distinct du gap de masse Yang–Mills. `individualZeta` renvoie Z−1, pas Z. |
| DYNAMICS | Matrice des survivants et bilan | Observateur descriptif, ne prouve pas d'attracteurs. |
| INTEGRATION | Rejeu, migration, provenance déclarée et cohérence des deltas | Vérifications logicielles, non preuves formelles du code. |

Le calcul de THETA utilise la relation exacte F(r)−r = [e(x)−(1−r)e(a)−r e(b)]/[θ(b)−θ(a)]. Pour L>2E(b), la borne 2E(b)/(L−2E(b)) suit de l'inégalité triangulaire et de la positivité du dénominateur, sous la borne monotone documentée. Le produit fini Z_i est compris entre 1 et ζ(s) pour s>1 et capacités dans [0,1] ; l'excédent Z_i−1 est positif ou nul. Le seuil 2/(3√3) suit de l'annulation simultanée de h+x−x³ et de sa dérivée. Ces résultats ne démontrent ni que la pression est bénéfique ni que la société suit RH.

Pour l'intégration, quatre lemmes abstraits sont proposés dans `formal/IntegrationContracts.lean` (Mathlib, `omega`). À compiler dans un projet Mathlib compatible avec `lake env lean /chemin/IntegrationContracts.lean`. Ils ne constituent pas une certification du framework. `formal/UpstreamCheck.lean` reste séparé et dépend du projet amont indiqué dans RIEMANN-2026.md. Une vérification future devra fixer une révision mathlib et un toolchain, exécuter les lemmes, contrôler les axiomes, formaliser le chaînage analytique et prouver le raffinement vers l'implémentation. Ne pas déclarer ces tâches accomplies.
