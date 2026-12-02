# ZETA Evolution Framework — architecture de référence

**Base exécutable : 0.7.0 (COGNITION). Cible : 0.8.0 (EVOLUTION / Ψ–GAP–ζ).**

Ce document fait partie de la préparation de la version 0.8.0. Il ne constitue pas une annonce de livraison du moteur EVOLUTION. Les documents historiques décrivent les versions correspondantes ; les exigences nouvelles sont regroupées dans [evolution/EVOLUTION.md](evolution/EVOLUTION.md).

## 1. Finalité

ZETA est le moteur d'évolution du vivant, des connaissances et des sociétés d'ARKHÉ — L'Origine. Il ne contient pas une histoire de l'humanité à rejouer. Il représente des individus autonomes, des ressources, des relations, des opportunités et des processus d'apprentissage dont les interactions doivent pouvoir produire des trajectoires distinctes.

Trois responsabilités sont non interchangeables :

- **ARKHÉ** : univers du jeu, joueur, Gardiens, interface, orchestration, temps et rendu 3D. L'Arche est un ordinateur quantique fictif, antérieur à l'humanité dans le récit.
- **HYDROS** : autorité sur les lois physiques, propriétés, états matériels et bilans physiques. Le solveur MATTER 0.1.0 est actuellement le composant disponible ; les autres domaines physiques sont futurs.
- **ZETA** : décisions individuelles, adaptation, apprentissage, démographie, transmission et structures sociales. Le moteur ne doit pas réimplémenter les lois de HYDROS.

Le laboratoire 2D et le Worker sont des outils de simulation, pas le moteur graphique d'ARKHÉ. Aucun personnage réel ni donnée personnelle n'est nécessaire.

## 2. Modules disponibles dans la base 0.7.0

| Module | Fichier principal | Responsabilité effective |
|---|---|---|
| GENESIS | `src/index.js` | Monde discret, agents, ressources alimentaires abstraites, décisions, démographie, mémoire courte, liens sociaux. |
| CAUSALITY / GRH | `src/arithmetic.js`, `src/grh.js` | Neuf modes d'opportunités au total avec THETA, témoins premiers et trace contrefactuelle locale. |
| THETA | `src/theta.js` | Fenêtres arithmétiques, quantiles et contrôle du déséquilibre temporel. |
| ENTROPY | `src/entropy.js` | Observateur optionnel des savoirs, bilans et diversité ; sans effet sur les décisions. |
| TOPOLOGY | `src/topology.js` | Observateur des relations, composantes, ponts, articulations et persistance H0/H1. |
| DISCOVERY | `src/discovery.js`, façade `src/matter.js` | Choix d'expériences, mémoire, utilité et transmission ; port vers HYDROS. |
| COGNITION | `src/cognition.js` | Hypothèses concurrentes, inférence bayésienne et planification limitée à deux sondes sur la flottabilité. |
| HYDROS | `src/hydros/` | Copie embarquée du paquet physique autonome 0.1.0 ; aucune dépendance inverse. |
| EVOLUTION | À implémenter | Pression adaptative, divergence, plasticité, hérédité étendue et fonction individuelle ζ. |

Modes arithmétiques actuels : `random`, `prime`, `zeta`, `spectral-control`, `grh-control`, `grh`, `theta`, `theta-schoenfeld`, `theta-control`. Le mode par défaut de l'API est `grh`. Le laboratoire peut choisir des défauts différents. Les neuf modes doivent rester disponibles et indépendants de la politique évolutive.

## 3. Fonctionnement d'un pas de simulation

La base utilise une grille de cellules et un temps discret. Une graine et des clés déterministes produisent les tirages pseudo-aléatoires. Le moteur planifie les opportunités d'une époque ; à chaque pas, il renouvelle les ressources alimentaires abstraites, construit les groupes locaux, calcule les scores d'action à partir de l'état pré-action, résout les actions et met à jour les agents. Les décisions incluent `forage`, `explore`, `experiment`, `communicate`, `cooperate`, `rest`, `reproduce`. Les préconditions demeurent obligatoires, notamment pour la reproduction et les actions sociales.

La méthode actuelle `setInfluence(id, action, strength, duration)` ajoute une suggestion temporaire bornée à un score, sans imposer l'action. Elle sera conservée pour les anciens modes et explicitement distinguée du nouveau protocole Ψ. Le tirage n'est pas cryptographique. L'identité binaire des flottants entre architectures n'est pas garantie.

Les expériences de matière sont résolues par HYDROS ; une expérience refusée ne débite pas ses stocks. ZETA reçoit une mesure et peut mémoriser, transmettre ou réviser une hypothèse. Les politiques cognitives actuelles n'ont pas encore d'effet sur la survie ni la production. Les abstractions alimentaires et énergétiques historiques ne sont pas un bilan physique universel.

## 4. Invariants de conception

1. Aucun scénario historique obligatoire, aucune invention accordée simplement en fonction d'un niveau.
2. Le joueur intervient par l'Arche ; les individus conservent leurs décisions et leurs contraintes.
3. Le hasard, les opportunités arithmétiques, les influences externes, les pressions endogènes et les conséquences doivent rester traçables séparément.
4. ENTROPY et TOPOLOGY restent observateurs ; activer un observateur ne doit pas modifier les trajectoires. Une future politique utilisant leurs sorties devra être explicite et versionnée.
5. Aucune duplication de la physique ; aucune connaissance des lois cachées du solveur donnée au planificateur cognitif.
6. Toute nouvelle loi de simulation doit préciser ses unités, domaines, hypothèses, paramètres, effets, limites et tests.
7. Les sauvegardes et modes historiques sont préservés ou font l'objet d'une migration explicitement validée. Les rapports historiques ne sont pas des résultats nouveaux.

## 5. Provenance mathématique

La fonction ζ de Riemann, le champ spectral historique et l'indice individuel proposé sont trois objets distincts. Les contrats GRH et THETA préexistants sont documentés dans [RIEMANN-2026.md](RIEMANN-2026.md) et [THETA.md](THETA.md). La chaîne de certification externe décrite dans ces fichiers n'est pas recompilée ni réauditée par cette préparation. Les hypothèses des théorèmes doivent rester visibles tant qu'une vérification de leur provenance et de leur dépendance formelle n'a pas été effectuée.

La fonction individuelle Ξ/ζ et le potentiel adaptatif sont des constructions de simulation, non des théorèmes de biologie. La notion de gap de masse de Yang–Mills inspire la séparation des régimes ; aucun résultat physique sur Yang–Mills ne démontre la dynamique sociale de ZETA. Toute application directe d'une avancée contemporaine devra identifier l'énoncé exact, sa source et sa traduction algorithmique.

## 6. Documentation

- [EVOLUTION : spécification maîtresse](evolution/EVOLUTION.md)
- [PSI : joueur, Arche, autonomie](evolution/PSI.md)
- [PSI–GAP–ZETA : modèle mathématique](evolution/PSI-GAP-ZETA.md)
- [Adaptation, isolement, hérédité et confluence](evolution/ADAPTATION.md)
- [Interfaces, sauvegardes et plan d'implémentation](evolution/INTEGRATION-0.8.0.md)
- [Contrats, tests et protocole scientifique](evolution/VALIDATION.md)

Les spécifications 0.8.0 priment sur les propositions antérieures contradictoires pour les nouveaux modules uniquement. La base 0.7.0 reste inchangée fonctionnellement.

## Mise à jour 1.0.0
ZETA est indépendant de tout jeu ; le rôle de Ψ appartient au joueur du jeu hôte. Le contrat public et le couplage physique sont décrits dans [INTEGRATION-1.0.md](INTEGRATION-1.0.md). Les états précédents sont historiques.


## Extension 1.2.0 — LOGOS
Le document historique ci-dessus est complété par [LOGOS.md](LOGOS.md) et [ROADMAP.md](../ROADMAP.md). LOGOS ajoute une mémoire de mesures directes, une grammaire de régression symbolique, des diagnostics de validation et un choix expérimental optionnel. Le port HYDROS et la distinction entre science simulée et physique du monde restent inchangés.

## Extension 1.3.0 — LINGUA
LINGUA ajoute des jeux de signalisation contextualisés à lexiques privés, un filtre optionnel des acquisitions abstraites et une réception structurée de modèles LOGOS. Ce ne sont pas des grammaires autonomes. Le SDK et le Game Bridge exposent ces états sans imposer de rendu ni de langage humain au jeu. Voir [LINGUA.md](LINGUA.md).
