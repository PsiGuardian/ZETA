# TOPOLOGY 0.5.0 — contrats mathématiques et protocole

## Objet et choix de modélisation
À un pas fixé, les sommets sont les agents vivants et les relations orientées du moteur ont des poids entiers 1–100. Deux projections non orientées sont proposées : `max` (au moins un sens, poids maximum) et `mutual` (les deux sens, poids minimum). Ces projections sont des conventions de recherche et non des mesures sociologiques calibrées. Elles ne modifient aucune relation ni décision. Les groupes connexes ne constituent pas nécessairement des tribus ou des institutions.

## Filtration de cliques et homologie persistante
Pour un seuil s∈{1,…,100}, G_s comprend tous les sommets vivants et les arêtes de poids ≥s. K_s est son complexe de cliques. On paramètre la filtration par t=100−s, t∈{0,…,99}. Les sommets naissent à t=0, les arêtes à 100−w, les triangles à la valeur maximale des trois temps d'arêtes. Les sommets et arêtes précèdent leurs cofaces à temps égal. Seul le 2-squelette intervient dans H_0 et H_1 sur F₂.

**ZETA-TOP-001 — monotonie.** Si s≥s', alors G_s⊆G_s' et K_s⊆K_s'. Cela découle directement de l'inclusion des ensembles d'arêtes et de la définition des cliques.

**ZETA-TOP-002 — identité de rang.** Au seuil s, avec v sommets, e arêtes, c composantes et r=rank_F₂(∂₂), β₀=c et β₁=e−v+c−r. En effet, rank(∂₁)=v−c (une forêt couvrante fournit v−c colonnes indépendantes ; toute arête est dans leur espace engendré). Comme ∂₁∂₂=0, dim ker∂₁=e−v+c et dim im∂₂=r. Les triangles remplissent les cycles de longueur trois ; le rang cyclomatique du graphe ne doit donc pas être confondu avec β₁ du complexe.

**ZETA-TOP-003 — intervalles.** Les arêtes sont traitées par ordre décroissant de poids. L'union-find identifie les arêtes fusionnant deux composantes (décès H₀) et celles créant un cycle (naissance H₁). Les colonnes de ∂₂ sont réduites par XOR sur F₂, dans un ordre compatible avec la filtration. Le pivot maximal non encore apparié identifie l'arête créatrice tuée par un triangle. Les barres de longueur nulle sont omises. Les classes encore présentes à t=99 ont `death:null` ; elles sont essentielles dans la filtration finie prolongée constamment, pas éternelles dans l'histoire. Les courbes de Betti sont obtenues en comptant les intervalles [birth,death) à chaque seuil.

**ZETA-TOP-004 — articulations et ponts.** Le DFS itératif de Tarjan calcule les valeurs low-link. Une arête arbre (u,v) est un pont si low(v)>disc(u) ; un sommet non racine u est une articulation si un enfant v vérifie low(v)≥disc(u) ; une racine l'est si elle a au moins deux enfants DFS. Les composantes sont également extraites. Le rapport liste les savoirs dont tous les détenteurs vivants sont dans l'ensemble des articulations. Leur disparition est un contrefactuel statique (suppression simultanée sans réponse des agents), et ne constitue pas un pronostic.

**ZETA-TOP-005 — chevauchement temporel.** J(E_t,E_u)=|E_t∩E_u|/|E_t∪E_u|, nul au sens JSON (`null`) si l'union est vide (indéfini). Les identifiants sont stables et les arêtes sont comparées à projection et seuil identiques. Ce chevauchement entre observations ne mesure pas la persistance zigzag : la filtration en seuil est distincte du temps de simulation.

**ZETA-TOP-006 — non-interférence.** `topologyReport()` ne modifie ni l'état, ni les compteurs d'ENTROPY, ni le générateur. L'observateur est sans état, donc aucun nouveau checkpoint nécessaire. Les snapshots 0.4.0, y compris ENTROPY, sont acceptés par 0.5.0.

## API
```js
import {ZetaEngine, topologyOverlap} from '../src/index.js';
const world = new ZetaEngine({mode:'theta',seed:27});
world.step(100);
const before = world.topologyReport({threshold:1,projection:'max'});
world.step(48);
const after = world.topologyReport({threshold:1,projection:'max'});
console.log(after.beta0,after.beta1,after.h1,topologyOverlap(before,after));
```
`curve` comporte exactement 100 seuils dans l'ordre décroissant ; `h0`,`h1`, `triangleCount`,`triangleRank`, `finiteH1` et `essentialH1` décrivent toute la filtration, tandis que `edges`, `components`, `bridges`, `articulationIds` et les risques culturels décrivent le seuil demandé. `graphCycleRank` est le rang cyclomatique du graphe, avant remplissage des triangles. Commande Worker `topologyReport` avec arguments `{threshold,projection}`. Pas d'observation automatique coûteuse à chaque pas : interroger selon les besoins du rendu.

## Vérification et expérience
48 tests Node au total, dont dix nouveaux. Oracle indépendant par parcours BFS et élimination BigInt sur F₂ : 1024 graphes simples étiquetés sur cinq sommets et 80 graphes pondérés sur sept sommets × 100 seuils. Les intervalles sont testés sur des motifs connus. Les ponts et articulations sont testés sur des motifs simples. Les 72 points de contrôle de 18 trajectoires contre le vrai code v0.4.0 (9 modes, graines 1 et 27, pas 16/80/240/816) reproduisent exactement l'état et ENTROPY hors numéro de version, et les anciens checkpoints sont restaurés à l'identique.

Banc : `npm run topology -- 12 816 results 48` (9 modes, 12 graines communes, 17 observations par simulation, 108 simulations et 1836 observations). La même simulation est projetée de deux façons ; le budget d'opportunités est 3672 par trajectoire. Les moyennes temporelles sont prises sur les 17 observations (pas 48…816), non sur tous les pas. Les statistiques agrègent les graines et non les observations comme échantillons indépendants. Les fractions Jaccard sans arêtes et pertes culturelles sans savoir sont exclues des moyennes (valeur null). Les comparaisons sont exploratoires, aucun test de supériorité préenregistré. `restrictedH1Area` est la somme discrète de β₁ sur 100 seuils, non un temps historique. Les résultats CSV/JSON contiennent aussi écarts-types et différences appariées.

## Travaux contemporains et limites
La filtration de cliques pondérées est une méthode existante, utilisée ici directement, non un nouveau théorème de 2026. Références :
- Otter et al., *A roadmap for the computation of persistent homology*, https://doi.org/10.1140/epjds/s13688-017-0109-5 (2017).
- *Persistence partitions of real and synthetic networks* (2026), https://doi.org/10.1371/journal.pcsy.0000109 : piste pour des partitions fondées sur la persistance ; l'algorithme de cet article n'est pas implémenté.
- *Spatiotemporal persistence landscapes* (2026), https://doi.org/10.1007/s41468-026-00251-1 : piste pour le suivi spatio-temporel par zigzag étendu, non implémenté.
- *Temporal network analysis using zigzag persistence* (2023), https://doi.org/10.1140/epjds/s13688-023-00379-5 : pour une future persistance temporelle non monotone.

Le calcul est exact en GF(2) et en arithmétique entière pour les rangs, seuils et comptes. Il n'est pas certifié Lean. La réduction creuse peut devenir coûteuse dans le pire cas ; les performances sur smartphone et à 2000 agents n'ont pas été validées. Les relations ont une mémoire bornée (8 sorties/agent), pas de décroissance graduelle et des poids plafonnés à 100 : leur topologie dépend de ces choix de Genesis. Aucun modèle d'institutions, de formation effective de clans, ni d'actions sociales supplémentaires n'est ajouté. Aucun nouveau résultat de RH/GRH n'est revendiqué pour TOPOLOGY ; les contrats arithmétiques existants restent actifs.
