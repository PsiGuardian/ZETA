# DYNAMICS 0.9.0 — transformations collectives et confluence Ω

## Périmètre et architecture

Observateur opt-in, sans modification des scores, ressources, tirages ou agents. ZETA conserve la décision autonome, HYDROS la physique, le jeu externe l'émission volontaire de Ψ. Ω n'est ni un canal de commande ni un bonus. Le module `src/dynamics.js` est accessible depuis le moteur et le Game Bridge v1 (local et protocole JSON). Il peut fonctionner sans EVOLUTION. Les modes historiques et leurs prémisses arithmétiques ne sont pas modifiés.

## Contrats

- DYN-001 : partition des agents vivants en composantes connexes du graphe social pondéré. Seuil par défaut 2 ; projection max (ou min pour la réciprocité). Les composants sont identifiés par leur plus petit ID **pour le tick courant**, pas par une identité sociale stable. Une composante n'est pas nécessairement une communauté au sens sociologique.
- DYN-002 : pour deux partitions consécutives, matrice entière A_ij = |C_i(t) ∩ C_j(t+1)|. Somme des entrées = nombre de survivants ; somme + décès = population précédente ; somme + naissances = population actuelle. Une scission correspond à une ligne ayant au moins deux entrées positives, une fusion à une colonne ayant au moins deux entrées positives. Les événements peuvent coexister, sans appariement arbitraire.
- DYN-003 : isolement relationnel persistant = composante singleton pendant huit observations post-tick consécutives par défaut. Le compteur commence à l'activation, même si l'agent était déjà isolé. Retour = fin d'un tel épisode ; décès = catégorie distincte. Ne pas confondre avec l'isolement géographique d'EVOLUTION ni inférer une intention de retrait.
- DYN-004 : confluence culturelle = acquisition effective d'un savoir historique par communication, dont le donneur et le receveur appartenaient à des composantes distinctes au début du tick. La fusion seule ne compte pas comme un transfert. Le moteur historique choisit le savoir dans le répertoire pré-action ; l'événement mesure ce transfert, même si un participant décède avant la fin du tick. Les savoirs physiques et les observations cognitives ne sont pas encore comptés dans ce registre.
- DYN-005 : tirage uniforme d'une incidence individu–savoir. H(K) = H(K|C) + I(K;C), en bits. La distribution conditionnelle par composante est pondérée par son nombre d'incidences, non sa population. En l'absence de savoirs, les trois valeurs valent zéro par convention. La positivité mathématique de l'information mutuelle suit de la divergence KL ; les calculs sont en flottants.
- DYN-006 : L_t = taille de la plus grande composante / population (0 si vide). Comparer la moyenne des W dernières observations à celle des W précédentes ; signal si |différence| >= seuil. W=16 et seuil=0,15 par défaut ; compter l'entrée dans la zone de signal, non chaque tick. Ce détecteur descriptif n'établit pas l'existence d'un attracteur, d'une transition de phase ou d'une bifurcation mathématique.
- DYN-007 : observations passives, aucun appel à un générateur aléatoire. Snapshots 0.8.0 migrés sans historique fictif. Le checkpoint 0.9.0 contient le moniteur optionnel, un historique borné à 128 observations, les compteurs d'isolement et les cumuls. Le rapport est une copie détachée. Le contrôle de format ne remplace ni une signature cryptographique ni la validation d'un serveur autoritaire.

## Couplage externe

```js
world.enableDynamics({threshold:2, projection:'max', isolationTicks:8, window:16, shiftThreshold:0.15});
world.step(16);
const report = world.dynamicsReport();
console.log(report.current, report.groups, report.totals, report.shift);
```

Les commandes JSON `enableDynamics` (mêmes options) et `dynamicsReport` (sans arguments) sont disponibles dans Game Bridge API v1. `capabilities().dynamicsEnabled` indique l'activation. `counterfactual` renvoie également `controlDynamics` et `treatedDynamics` lorsque le moniteur est actif. Aucune intervention Ψ n'est créée par DYNAMICS. Les options sont fixées à l'activation ; démarrer un autre monde pour comparer des seuils. Les données `lastTransfers` et `lastFlow` concernent le dernier tick seulement. Le jeu peut conserver les rapports de son choix pour une histoire complète.

## Protocole reproductible

`npm run dynamics -- 4 192 results/dynamics` : trois modes random, grh, theta ; quatre graines communes ; deux branches par graine et mode, soit 24 simulations de 192 ticks. Population initiale 32, plafond 80, grille 4×4. EVOLUTION complète et DYNAMICS activés, DISCOVERY désactivé pour isoler les effets comportementaux. À t=16 sélectionner les quatre agents ayant le plus faible excédent ζ (ordre ID en cas d'égalité). La branche traitée seule reçoit une influence laboratoire de 0,9 pendant 40 ticks. Les agents morts restent dans le dénominateur de survie. Les opportunités sont identiques, les actions et ressources effectivement utilisées peuvent différer. Les 12 paires ne sont pas 12 graines indépendantes (4 graines réutilisées sur les 3 modes). Les résultats JSON contiennent chaque branche, les différences appariées et les moyennes.

Résultats : plus grande composante moyenne sur t=17..192 : 0,521737 (témoin), 0,480836 (Ψ). Information inter-composantes : 0,409077 contre 0,469981 bit. Transferts inter-composantes : 75 contre 76,5 ; transferts totaux : 150 contre 135,167. Survie des cibles : 30/48 contre 17/48. Aucun bénéfice général de la pression démontré. Les paramètres et seuils sont des conventions de modélisation, non des valeurs biologiques.

## Validation et limites

107 tests ZETA, 6 HYDROS ; 225 paires de partitions à quatre sommets, contrôles analytiques de scission/fusion, d'isolement, d'information et de confluence. 72 snapshots comparés au code 0.8.0, hors version et nouveau moniteur ; 72 migrations. Tests Node du port JSON. Le laboratoire navigateur n'a pas été testé interactivement. Pas de preuve Lean. L'homologie temporelle zigzag, le suivi des identités collectives à long terme, la stabilité des attracteurs, la sélection par traits avec coûts et les institutions restent ouverts. La prochaine étape est l'intégration universelle, la validation des performances, et un protocole long de coévolution culturelle.
