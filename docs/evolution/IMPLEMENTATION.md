# EVOLUTION 0.8.0 — rapport de livraison

Les documents EVOLUTION, PSI, PSI-GAP-ZETA, ADAPTATION, INTEGRATION et VALIDATION conservent les spécifications fondatrices. Le présent rapport décrit les fonctionnalités effectivement réalisées et les écarts. Aucun lien physique ou biologique entre Riemann, Yang–Mills et l'adaptation n'est revendiqué.

## Port public

```js
import {ZetaGameBridge} from 'zeta-evolution-framework/game-bridge';
const world = new ZetaGameBridge({worldId:'my-game',config:{seed:27}});
world.enableEvolution({policy:'psi-gap-zeta'});
const target = world.observe().agents[0].id;
const event = {eventId:'psi-1',origin:'player',agentId:target,channel:'psi',intensity:.8,duration:40};
const comparison = world.counterfactual(event,40); // facultatif, sans effet sur le monde
world.emitInfluence(event);
world.step(8);
console.log(world.evolutionReport(target));
world.cancelInfluence(event.eventId);
```

Une commande par cible, 10 000 événements par monde, durée 1–1000, intensité 0–1, intervalle [start,end). Origine `player` ou `laboratory`. La couche hôte est responsable de l'identité et des permissions. Aucun paquet graphique, aucune dépendance ARKHÉ. En l'absence d'activation, le comportement historique est conservé. HYDROS inchangé. Le checkpoint contient les profils vivants, événements actifs et compteurs ; les morts sont comptés mais leurs profils individuels ne sont pas archivés. Le bridge conserve le registre des événements clos. Le canal `psi` ne prend pas de champ `action`.

## Modèle discret

`src/evolution/index.js` regroupe volontairement les responsabilités du prototype. Tension T dans [0,1], réception q = intensité × sensibilité × (1-résistance), contrainte e = 1-énergie/100. T' = clamp(0.92 T + 0.16 q + 0.025 e). Le conflit social explicite n'est pas encore implémenté. Sous q=e=0, T décroît géométriquement. La résistance augmente lors d'une action de repos sous exposition et énergie >10 (modèle conventionnel).

Potentiel V(x,h)=(x²−1)²/4−hx, h=0.8T, seuil analytique h_c=2/(3√3). Intégration par 32 sous-pas d'Euler de taille 1/32. Sur [-2,2], la dérivée de l'application discrète est >=1−11/32 et l'application des extrémités reste dans l'intervalle pour |h|<=0.8. On compte le passage de x<=0 à x>0, distinct de la disparition du minimum. Modulations bornées des scores existants ; les scores -Infinity restent interdits. Pas de champ physique ni de déplacement forcé. La variante `pressure` ne calcule pas le potentiel ; `plasticity` n'accepte pas Ψ ; le modèle complet ajoute des préférences dépendant des capacités observées.

Six capacités conventionnelles : observation, exploration, expérimentation, transmission (acquisition sociale), coopération (transfert d'énergie positif), alimentation (gain de nourriture). Chaque action correspondante produit un échantillon ; un succès vérifié augmente c de 0.12×plasticité×(1−c), un échec diminue c de 0.015c. L'apprentissage est mesuré par les acquisitions nettes de connaissances ou de configurations physiques mémorisées, pas par le seul fait de subir Ψ. Ce proxy ne mesure pas toutes les découvertes, notamment si une mémoire pleine remplace une entrée. Aucun gain direct par franchissement de seuil. Traits de plasticité et de sensibilité héritables avec mutation bornée ±0.1 ; compétences acquises non héritées par cette couche. Les règles historiques de reproduction et de transmission culturelle sont préservées.

Isolement : quatre ticks consécutifs seul dans une cellule, sortie après deux ticks consécutifs avec d'autres agents. Un indicateur supplémentaire `departures` exige un déplacement précédemment décidé depuis une cellule avec des pairs, suivi de l'isolement. C'est un proxy de départ, pas une preuve d'intention ou un isolement topologique durable. Pas d'Ω forcé. Aucun agent n'est déplacé par une intervention.

Indice absolu A = Z−1, produit fini d'Euler s=2 et premiers [2,3,5,7,11,13], dans l'ordre des capacités ci-dessus. `relative` = A/moyenne courante des vivants, null si moyenne nulle. `meanCapability` est un témoin non arithmétique. `samples` distingue capacités non observées (initialisées à zéro conventionnellement) et évaluées. L'indice est diagnostique uniquement ; les capacités, pas l'indice, modulent certaines préférences du modèle complet. L'ordre des premiers est arbitraire et testé pour sa sensibilité. Riemann/GRH/THETA restent dans l'ordonnanceur historique.

## Validation exécutée

96 tests ZETA (83 historiques + 13 nouveaux), 6 HYDROS. 54 comparaisons d'états et 54 migrations au code de préparation (moteur 0.7.0) pour neuf modes et trois politiques de découverte. Le rapport de compatibilité et les journaux sont dans `results/evolution/`. Aucun nouveau test interactif navigateur, aucune preuve Lean.

Pilote : 84 simulations (3 modes random/grh/theta × 4 graines × 7 bras), 24 ticks de préparation puis 64 ticks. Cible fixée à l'identifiant 1 avant mesure ; événement de laboratoire 0.95 pendant 40 ticks. Les trois politiques acceptant Ψ sont appariées avec/sans événement, plus plasticité seule. Aucun module de découverte physique activé dans ce pilote, pour isoler les décisions historiques ; l'intégration avec DISCOVERY est vérifiée dans les tests de rétrocompatibilité désactivée. Critère vilain petit canard : ratio initial <=0.75, ratio final >=1.5 et hausse absolue >=0.02 pendant les huit derniers ticks. Les morts et absents restent au dénominateur, les moyennes individuelles excluent les données absentes. Aucune réussite dans ce pilote. Les 12 cibles par bras restent vivantes. Le modèle complet avec Ψ présente un gain moyen apparié d'A de 0.008776 contre le même modèle sans Ψ ; pas de conclusion statistique. Les quatre graines répétées dans trois modes ne constituent pas douze graines indépendantes. Les résultats bruts sont disponibles dans `results/evolution/benchmark.json`.

## Contrats et limites

EVO-001/002/003/004/005/009/010/011 : tests de provenance, bornes, seuil, indice, observation, migration et budget. EVO-006/007/008 : implémentations réduites, sans réseau d'origine figé, mesure complète des succès physiques, coûts spécifiques des traits, hérédité multiparentale ou plasticité calibrée. EVO-012 : contrefactuel à horizon borné et pilote, pas d'inférence causale sur le monde réel. Les documents cibles restent plus ambitieux : conflit social explicite, référence locale/historique, traces complètes des cohortes, dynamique du réplicateur, confluence culturelle détaillée, certification Lean, optimisation mobile et intégration au jeu hôte restent à réaliser. Le pilote ne démontre ni l'avantage de Ψ ni celui d'un ordonnanceur arithmétique. Aucun résultat externe nouveau n'a été réaudité dans cette livraison.
