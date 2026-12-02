# CONFLUENCE — Ω (ZETA 1.7.0)

## Mission

Après DIVERGENCE, étudier la réunion éventuelle de trajectoires distinctes et la survie des savoirs au-delà de leurs créateurs. L'observateur n'altère ni les scores, ni les tirages, ni les actions, ni les ressources, ni les équations HYDROS. Le joueur reste la seule origine des interventions Ψ attribuées au joueur ; Ω désigne ici des résultats observés, pas un pouvoir. L'absence de confluence est un résultat valide.

## Contrats de provenance

Pour chaque connaissance abstraite k (masque existant de ZETA), chaque agent vivant possède une racine (identifiant d'origine, k, tick, catégorie, marqueur de nouveauté). Le porteur et la racine sont distincts. A l'activation, chaque connaissance déjà détenue devient une racine `baseline`, avec historique inconnu : son porteur initial n'est pas nécessairement son inventeur. Deux origines indépendantes pour un même masque restent distinctes. Les racines n'impliquent pas une équivalence sémantique ou une invention technologique.

- Acquisition locale : `observation` pour un masque d'un bit, `innovation` pour les autres acquisitions locales. Ces catégories reproduisent exactement les compteurs historiques.
- Transmission horizontale : copie de la racine du pair qui détenait effectivement le masque au stade de planification. Le moteur historique autorise certains échanges fondés sur le plan de début de tick même si le pair a bougé ou est décédé au cours de ce tick ; l'observateur ne modifie pas cette règle. L'origine n'est pas réattribuée au relayeur.
- Transmission verticale : copie de la racine du parent vers le nouveau-né. Ce mécanisme de connaissance est distinct de la mutation du trait COEVOLUTION.
- Décès : retrait de toutes les copies détenues par l'agent. Une racine existe encore si un vivant la détient, même si son origine connue est morte. Les racines éteintes ne sont pas conservées en détail hors de l'historique borné ; les compteurs cumulés restent disponibles.

Soit A le nombre de copies à l'activation, O et I les acquisitions locales, H les transmissions horizontales, V les héritages, D les copies perdues au décès. A chaque frontière de tick :

`N_copies = A + O + I + H + V - D`.

Ce bilan entier est vérifié lors des assertions et restaurations. O, I, H et les réceptions de modèles doivent également coïncider avec les différences des compteurs historiques depuis l'activation. Les racines et les copies ne doivent pas être confondues. Aucune preuve Lean du code n'est annoncée.

## Reconnexion sociale et nouveauté

Pour chaque cible DIVERGENCE vivante à son inscription CONFLUENCE, fixer P (ses pairs d'origine enregistrés par DIVERGENCE) et K0 (union des masques du sujet et des pairs vivants lors de l'inscription CONFLUENCE). Pas de reconstruction des états antérieurs à l'activation. Le moniteur utilise les composantes de `socialPartition` au seuil relationnel 2, projection max, même convention que DIVERGENCE. Déclarer une séparation après huit observations consécutives où au moins un pair de P est vivant mais aucun n'est connecté au sujet. Si tous les pairs disparaissent, réinitialiser la série : leur décès ne prouve pas une séparation. Une reconnexion est une connexion avec au moins un pair vivant après une séparation durable. Les épisodes sont comptés, et les premiers instants sont conservés.

Une racine locale est `novel` si elle est créée par un sujet déjà durablement séparé au début du tick et si k n'appartient pas à K0. Il s'agit d'une nouveauté **par rapport à la référence initiale**, non de la première découverte dans le monde, ni d'une preuve de causalité de Ψ. Le seuil de huit ticks est une convention expérimentale. Le retour est une acquisition horizontale d'une telle racine par un des pairs d'origine (y compris via un relais et après la mort de l'origine). Aucun retour n'est attribué à une simple fusion de groupes. La reconnexion du sujet et le retour d'une connaissance sont mesurés séparément. La transmission verticale reste distincte et ne compte pas comme retour horizontal.

Les échanges intercommunautaires sont classés selon les composantes de début de tick. Les événements sont datés de la frontière de tick après résolution. Les cibles déjà décédées à l'activation ne sont pas rétroactivement suivies. Les dossiers des cibles inscrites sont conservés après décès, les 128 derniers événements d'acquisition/réception sont conservés globalement. Les racines sont retenues avec les copies vivantes, et les cohortes sont bornées par la limite DIVERGENCE (10 000). La taille du rapport dépend des agents, de leurs savoirs et de la cohorte ; pas de garantie de performances mobile.

## Expressions LOGOS

Une hypothèse reçue par le canal structuré LINGUA est comptée uniquement lorsqu'une nouvelle entrée de modèle est effectivement ajoutée à la mémoire du destinataire. Une réception déjà présente n'est pas recomptée ; une formule oubliée puis reçue à nouveau peut être recomptée. Aucun modèle n'est injecté dans les observations LOGOS. Le rapport sépare les réceptions, les réceptions intercommunautaires et les entrées retenues dont l'émetteur est mort. La rétention de modèles inclut les entrées LINGUA précédant l'activation, contrairement aux compteurs prospectifs de réceptions. L'émetteur n'est pas une preuve de l'inventeur originel ; pas encore de chaîne de relais pour les expressions ni de grammaire autonome.

## Protocole expérimental 1.7.0

`npm run confluence -- 4 192 results/confluence` : trois modes (random, grh, theta), quatre graines, 64 agents initiaux, plafond 120, grille 3×3. Après 32 ticks, inscrire jusqu'à quatre des plus faibles indices absolus ζ parmi les sujets ayant au moins un pair dans leur composante. Ce critère évite de qualifier un sujet sans groupe initial comme réintégré. Les deux branches partent du même checkpoint, une sans Ψ et une avec intensité .65 pendant 80 ticks. Observer 192 ticks. EVOLUTION, DYNAMICS, DISCOVERY random, LOGOS observe, LINGUA active, INSTITUTION active et COEVOLUTION coupled sont actifs. Pas de changement de loi ni de budget pour atteindre un résultat. Le protocole est exploratoire, les graines sont réutilisées sur les modes, les observations ne sont pas des échantillons indépendants.

| Indicateur cumulé (12 mondes par branche) | Sans Ψ | Ψ .65 |
|---|---:|---:|
| Cibles inscrites | 46 | 46 |
| Cibles vivantes à la fin | 6 | 2 |
| Cibles durablement séparées | 2 | 5 |
| Cibles reconnectées | 0 | 0 |
| Acquisitions observation | 471 | 487 |
| Acquisitions innovation | 164 | 165 |
| Transmissions horizontales | 24 | 14 |
| Dont entre composantes | 21 | 13 |
| Héritages de connaissances | 64 | 69 |
| Réceptions de modèles LOGOS | 1 | 2 |
| Racines nouvelles pendant séparation | 0 | 0 |
| Retours de ces racines | 0 | 0 |
| Copies finales | 1064 | 1043 |
| Racines connues retenues en fin | 334 | 357 |
| Dont origine décédée | 2 | 4 |

Le test construit montre qu'une racine acquise après séparation peut survivre au décès de son créateur et être transmise ensuite à un pair initial par un relayeur. Le pilote libre ne montre **aucune confluence forte** (aucune reconnexion durable préalable, aucun savoir nouveau créé pendant une séparation durable et aucun retour de ce type). Les 2 et 4 racines posthumes relèvent de la circulation générale des connaissances ; elles ne démontrent pas le cycle Ψ–ζ–Ω. Le nombre de cibles est inférieur à 48 car certains mondes avaient moins de quatre candidats connectés. La perte de sujets et la rareté des échanges limitent l'interprétation, sans établir de causalité humaine. Résultats bruts dans `results/confluence/benchmark.json` et CSV.

## Validation logicielle

13 nouveaux tests, 205 tests ZETA au total, 6 HYDROS. Contrôles : registre de départ, séparation et reconnexion distinctes, disparition des pairs, nouveauté relative, relais posthume, héritage, déduplication des modèles, opt-in prospectif, non-interférence avec les neuf ordonnanceurs et modules antérieurs, continuation et contrefactuel, rejet de bilan altéré, journal SDK. 108 états et 108 migrations depuis 1.6.0, 36 continuations, plus rejeu d'une session 1.6.0 avec Ψ et DIVERGENCE. HYDROS inchangé. Pas de compilation Lean ni de validation interactive navigateur. `lab/confluence.html` est un laboratoire de référence, non une intégration dans ARKHÉ.

## EMERGENCE — prochain jalon

Priorité : audit d'ensemble, interactions longues et contrôles factoriels ; étudier l'arbitrage énergie/exploration et la rareté des interactions, distinguer la viabilité du moteur de la preuve d'émergence. Les conventions linguistiques restent fragiles, les associations éphémères, aucune trajectoire exceptionnelle DIVERGENCE n'a été démontrée. Ne pas abaisser rétroactivement les seuils pour obtenir un succès. Introduire toute modification comportementale comme hypothèse versionnée et comparée à un témoin. Les interfaces publiques doivent rester indépendantes du jeu et HYDROS doit conserver l'autorité physique.
