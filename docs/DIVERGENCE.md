# DIVERGENCE 1.6.0 — Trajectoires prospectives Ψ–GAP–ζ

## Objet et statut

Observateur optionnel passif de trajectoires individuelles. Cette livraison approfondit **la mesure** du mécanisme, et non les lois adaptatives d'EVOLUTION 0.8.0. Aucun bonus, déplacement imposé, mécanisme de survie, mutation ou apprentissage nouveau. Ψ demeure une intervention du jeu externe (`player`) ou du laboratoire (`laboratory`), pas une émission spontanée de ZETA. HYDROS conserve toute la physique. Le gap adaptatif est une analogie avec Yang–Mills, non le gap physique ; l'indice ζ est une construction finie, non la fonction de Riemann. Aucune conclusion sur la psychologie ou l'évolution humaine.

## Mesures et hypothèse opérationnelle

Pour chaque agent, avec les six capacités historiques c dans [0,1] et p=(2,3,5,7,11,13), A=ζ_ind(2)−1 = produit (1−c_p/p²)^−1 −1. A est calculé par l'implémentation historique `individualZeta`. L'indice égalitaire B=somme(c)/6 est également exposé comme contrôle de pondération. La moyenne M(t) est celle des agents vivants au tick t, et M0 celle de leur population à l'inscription prospective t0. Les rapports sont r=A/M et f=A/M0, indéfinis (`null`) lorsque leur dénominateur est nul. Le rapport égalitaire est B/moyenne(B). Les six compteurs d'échantillons sont conservés : un zéro de compétence non évaluée n'est pas une incapacité démontrée.

Critère historique conservé : r(t0) ≤ 0,75 ; sur **huit ticks consécutifs après t0**, r(t) ≥ 1,5 et A(t)−A(t0) ≥ 0,02. Les seuils sont conventionnels et non ajustés au résultat. Le même critère avec f(t) ≥ 1,5 constitue un diagnostic secondaire à référence fixe. Les deux critères ne sont pas équivalents. Le second contrôle la variation du dénominateur, sans contrôler tous les biais de mesure. `firstExceptional` est le tick de confirmation d'une première séquence, même si l'agent meurt ensuite ; `exceptionalAlive` exige encore huit ticks de réussite et un agent vivant. Une mort interrompt la séquence. La moyenne des vivants à chaque instant n'est pas celle d'une cohorte fixe. Aucun rapport relatif terminal n'est attribué à un mort.

## Phases et isolement

Chaque dossier conserve l'état initial, la dernière observation vivante, 32 observations consécutives récentes, les premiers ticks d'exposition positive, de passage x<=0 à x>0, d'isolement cellulaire (EVOLUTION), d'isolement dans le graphe (composante singleton pendant 8 ticks après inscription), de dépassement de la moyenne et de confirmation des deux critères. Les premières occurrences sont indépendantes ; elles ne sont pas forcées dans un ordre. Le banc compte aussi les trajectoires dont les premières occurrences vérifient exposition <= passage <= isolement cellulaire <= confirmation, sans prétendre identifier une médiation causale. Un singleton peut partager une cellule avec des pairs ; une cellule isolée peut contenir un agent encore relié à son réseau. La projection sociale max avec seuil 2 reprend la convention DYNAMICS. Les pairs du composant de départ restent fixés ; `originConnected` est la fraction des pairs d'origine encore vivants appartenant au même composant que l'agent (null si aucun). `isolationGain` est la somme des variations absolues entre deux observations successives toutes deux en isolement cellulaire ; c'est une description, non un effet causal. `maxAbsolute` concerne les observations vivantes.

Les décès sont enregistrés avant la suppression des profils par EVOLUTION. `terminal` conserve l'indice de fin de tick, la réception, la tension, l'état latent, l'âge, la limite d'âge et l'énergie abstraite. `cause` désigne exclusivement le prédicat de suppression du moteur (`energy`, `age`, `both`), non une cause médicale ou un effet causal de Ψ. Aucun dossier n'est retiré après décès. Le dernier état vivant est distinct de l'état terminal. Les compteurs de franchissement et d'exposition incluent le dernier tick même s'il est fatal.

## Interface publique et sauvegardes

```js
world.enableEvolution({policy:'psi-gap-zeta'});
world.enableDivergence(); // avant les interventions actives
world.trackDivergence(27); // facultatif, témoin ou inscription prospective
world.emitInfluence({eventId:'psi-1',origin:'player',agentId:27,channel:'psi',intensity:.65,duration:40});
world.step(16);
const dossier = world.divergenceReport(27);
```

Game Bridge inscrit automatiquement la cible de toute nouvelle intervention Ψ acceptée lorsque DIVERGENCE est activé, même si l'émission est annulée avant un tick ou de dose nulle. Un événement refusé n'inscrit rien ; un événement répété n'ajoute pas de dossier. Les inscriptions explicites requièrent un agent vivant. L'activation est prospective, après activation d'EVOLUTION, refusée si Ψ est déjà actif ; pas de reconstruction rétroactive des anciennes expositions. Une inscription répétée ne remet pas la référence à zéro. Un nouvel événement sur la même cible vivante continue le dossier. `counterfactual` inscrit la cible dans les deux copies et retourne `controlDivergence` et `treatedDivergence` sans toucher à la source. Pour une branche issue d'un état avec une exposition précédente, « témoin » désigne uniquement l'absence de la nouvelle intervention. Les snapshots sont versionnés, activation et inscription journalisées dans le SDK v1 ; rejeu comparé à l'état sauvegardé. Les contrôles de restauration vérifient les identités, les bornes, la chronologie, les échantillons récents et la cohérence avec les profils vivants. Les preuves historiques sorties de la fenêtre de 32 observations ne sont pas entièrement reconstituables depuis un seul snapshot ; le journal permet le rejeu. Aucun dispositif d'authentification réseau ajouté.

Limite : 10 000 dossiers par monde, pas de réutilisation d'ID ni éviction de morts ; le coût de stockage croît avec les dossiers et les pairs d'origine. Rapport intégral potentiellement volumineux ; préférer `divergenceReport(agentId)` pour l'interface. Pas de nouveau benchmark Android. Le laboratoire autonome `/lab/divergence.html` compare deux copies et permet d'arrêter l'émission. Il n'est pas le jeu ARKHÉ.

## Banc prospectif — protocole fixé avant résultats

3 modes (random, grh, theta) × 4 graines × 4 doses (0 ; 0,30 ; 0,65 ; 0,95). Monde 3×3, 64 agents initiaux, plafond 120 ; 32 ticks de préparation, 256 ticks d'observation, émission de laboratoire pendant 80 ticks maximum. Les quatre indices absolus les plus faibles parmi les vivants sont sélectionnés avant intervention (égalité départagée par ID). Les quatre branches partent du même checkpoint par mode et graine. Les 48 cibles de référence satisfont toutes le critère initial. Les modules EVOLUTION complet, DYNAMICS, LINGUA actif, INSTITUTION actif et COEVOLUTION couplé sont actifs. DISCOVERY et LOGOS ne le sont pas dans ce pilote, pour isoler les décisions abstraites. Un test de non-interférence avec tous ces modules actifs, y compris DISCOVERY et LOGOS, est néanmoins effectué pour les neuf ordonnanceurs. Les 192 trajectoires constituent des observations groupées, non 192 individus indépendants ; les mêmes quatre cibles sont suivies dans quatre branches, et les graines sont réutilisées entre modes. L'exposition simultanée de quatre agents inclut des interactions et effets de groupe : ce n'est pas un effet individuel isolé. Les différences de durée d'exposition réalisée sont conservées, notamment en cas de mort précoce. `benchmark.json` contient les trajectoires échantillonnées tous les 8 ticks, les jalons, les critères calculés à chaque tick et les comparaisons appariées. `benchmark.csv` conserve une ligne par cible-branche.

| Indicateur (48 cibles par dose) | 0 | 0,30 | 0,65 | 0,95 |
|---|---:|---:|---:|---:|
| Franchissements (cibles ayant franchi) | 0 | 22 | 40 | 47 |
| Isolement cellulaire observé après inscription | 7 | 3 | 3 | 0 |
| Singleton persistant | 40 | 41 | 40 | 41 |
| Survivants à +64 ticks | 13 | 7 | 4 | 2 |
| Survivants à +128 ticks | 11 | 7 | 4 | 1 |
| Survivants à +256 ticks | 0 | 0 | 0 | 0 |
| Décès par énergie épuisée | 37 | 41 | 44 | 47 |
| Décès par âge limite seul | 11 | 7 | 4 | 1 |
| Durée moyenne de survie restreinte à 256 ticks | 73,15 | 59,98 | 48,33 | 39,21 |
| Critère exceptionnel atteint au moins une fois | 0 | 0 | 0 | 0 |
| Critère à référence fixe atteint | 0 | 0 | 0 | 0 |

Le gain moyen absolu entre l'inscription et la dernière observation vivante vaut 0,02593 / 0,02477 / 0,02568 / 0,02491 ; ces gains sont observés sur des durées différentes et ne constituent pas une comparaison à horizon commun. Toutes les cibles meurent à l'horizon, donc les gains finaux parmi survivants sont indéfinis. La durée moyenne de survie restreinte est la moyenne des min(T,256) où T est le délai de décès après inscription. Les différences appariées sont −13,17, −24,81 et −33,94 ticks par rapport à la dose nulle. Ce résultat négatif ne valide pas le récit du vilain petit canard : le gap est franchi sans spécialisation exceptionnelle et sans hausse de l'isolement cellulaire. La pression module notamment les préférences vers l'exploration et le repos au détriment de la coopération et de la communication ; le lien causal de chaque composant reste à isoler. Aucun paramètre n'est retouché pour produire un succès. Le modèle présente une mortalité de référence élevée : il faudra examiner les conditions de survie et les ressources, puis comparer des horizons et cohortes préenregistrés. Aucun résultat n'autorise une conclusion biologique ou psychologique réelle.

## Vérification

192 tests ZETA (180 historiques + 12 nouveaux), 6 HYDROS. 108 états historiques identiques hors version, 108 migrations, 36 continuations et rejeu d'une session 1.5.0 avec LOGOS, LINGUA, INSTITUTION et COEVOLUTION. HYDROS inchangé octet par octet. Tests construits de réussite sur huit ticks et de disparition après réussite distincts du pilote libre. Syntaxe JS du laboratoire vérifiée ; pas de validation interactive sous navigateur, pas de certification Lean nouvelle.

```sh
npm test
npm run test:hydros
npm run divergence -- 4 256 results/divergence
node examples/divergence-compatibility.js ../ZETA-Evolution-Framework-1.5.0
npm run serve
```

## CONFLUENCE (suite)

Étudier les transmissions après une divergence sans privilégier automatiquement les rares réussites. Définir les connaissances nouvelles par rapport aux pairs d'origine et leur provenance ; distinguer la reprise de contact, l'acquisition effective et la persistance du savoir au-delà des individus. Les décès et les retours sans transmission doivent rester comptabilisés. Pas de réintégration ou de bénéfice Ω imposé.
