# Addendum 1.7.1 — prioritaire
Ne jamais embarquer de fournisseur physique ; injecter le port MATTER v1 depuis l’hôte. `npm test` est autonome ; `test:all` requiert un fournisseur externe pour les tests physiques. Les anciennes prescriptions relatives à src/hydros sont historiques.

# ZETA — règles de développement

- Préserver l'autonomie : les opportunités et influences modulent les scores, ne forcent pas les actions.
- Préserver les comparaisons A/B/C et les conditions initiales communes ; conserver également les contrôles D/E/F. Versionner toute modification des règles ou du protocole.
- Toute modification du format snapshot impose une stratégie de migration ou un rejet explicite de la version.
- Tracer chaque nouveau théorème jusqu’à ses sources, conserver les prémisses et les bornes ; tester les invariants démographiques, arithmétiques, mémoire et énergie ; ne jamais annoncer de certification Lean sans preuves effectivement vérifiées.
- Ne pas présenter les sorties du moteur comme lois scientifiques de l'évolution humaine. Distinguer preuves, tests et hypothèses de design.
- Ne pas intégrer le laboratoire 2D à la place du rendu 3D d'ARKHÉ.
- Les livraisons sont des archives de fichiers finaux, avec tests et rapport des changements, pas des scripts de patch.
- MATTER : distinguer stocks et masse des spécimens, énergie de sonde et énergie physique totale. Préserver les checkpoints historiques et la non-interférence tant que le couplage causal n'est pas explicitement versionné. Documenter les hypothèses constitutives, les unités SI et le domaine de validité. Ne pas présenter l'interface HYDROS comme un solveur de Navier–Stokes.

- Depuis 0.6.1 : HYDROS possède les lois, propriétés, stocks physiques et résolution ; ZETA possède décision, apprentissage et transmission. Aucune duplication de calcul physique ni dépendance inverse HYDROS → ZETA. Préserver la version du port, les migrations et les audits de non-régression.

- COGNITION : ne jamais fournir au planificateur les résultats physiques non observés ; le solveur HYDROS est réservé aux expériences effectivement réalisées et aux audits hors simulation. Distinguer hypothèses, croyances et causalité ; conserver les témoins et mesurer les erreurs avant mise à jour.

## Exigences pour EVOLUTION 0.8.0 (préparation)

- Lire `docs/ZETA-ARCHITECTURE.md` et `docs/evolution/EVOLUTION.md`, puis toutes les spécifications liées avant de modifier les sources. Ces documents décrivent la cible, pas des fonctionnalités déjà livrées.
- Le joueur incarne Ψ ; l'Arche transmet son influence fictive. Aucune émission attribuée au joueur ne peut être générée spontanément par les agents. Provenance du laboratoire distincte. L'agent reste autonome ; aucun déplacement, dégât direct, changement de croyance ou gain de capacité imposé par Ψ.
- Distinguer tension, bifurcation latente, isolement observé et progression réelle. Ne pas récompenser automatiquement la pression ou l'isolement ; conserver et mesurer les issues défavorables.
- HYDROS garde toute la physique ; le gap adaptatif est une analogie et l'indice ζ individuel n'est pas la fonction ζ de Riemann. Conserver les prémisses et le statut des preuves externes. Aucun avantage évolutif présumé.
- EVOLUTION opt-in, neuf modes historiques préservés, nouveaux tirages indépendants, migrations testées, résultats comparatifs réellement exécutés. Ne passer le code et `package.json` en 0.8.0 qu'après réalisation et validation.

## Couplage avec des jeux externes (obligatoire)

Le port public `src/game-bridge.js` et son Worker `src/game-worker.js` sont indépendants d'ARKHÉ, de Three.js et des Gardiens. Voir `docs/GAME-BRIDGE.md`. Préserver le protocole v1, les identifiants et les garanties de provenance/idempotence, ou fournir une migration explicite. Le canal actuel `action-suggestion` n'est pas Ψ ; `psi` ne sera annoncé qu'après implémentation effective. Le jeu est responsable des permissions et des transports, ZETA des décisions autonomes, HYDROS de la physique. Ajouter tout nouveau mécanisme d'EVOLUTION à ce port et tester son usage par un jeu externe fictif sans dépendance d'ARKHÉ.

## Livraison 0.8.0
Le rapport `docs/evolution/IMPLEMENTATION.md` distingue le prototype exécutable des spécifications cibles. Le canal `psi` est opérationnel après activation explicite. Maintenir les limites et ne pas annoncer les contrats partiels comme prouvés.

## DYNAMICS 0.9.0
Préserver le caractère passif du moniteur, le port public v1 et les checkpoints 0.8.0. Les composantes instantanées ne sont pas des identités sociales persistantes. Ω mesure des acquisitions effectives ; ne pas récompenser automatiquement les fusions, la pression ou l'isolement. Distinguer signaux de régime et preuves de bifurcations/attracteurs. Voir `docs/DYNAMICS.md`.

## INTEGRATION 1.0.0
Maintenir SDK et protocole public v1, séparation HYDROS / ZETA et indépendance du rendu. Journaliser les mutations externes ordonnées et les champs physiques ; restaurer uniquement après contrôle. Ne pas confondre cohérence du rejeu et authentification. Voir docs/INTEGRATION-1.0.md et docs/FORMAL-AUDIT-1.0.md. Le rendu ne doit jamais devenir autorité sur les agents ; aucune simulation humaine réelle ni certification Lean non vérifiée.

## FORMAL 1.1.0
Préserver le vérificateur indépendant et le statut non compilé des candidats Lean jusqu’à vérification effective. Distinguer audit fini exact, preuve générale, contrôle Float64, et raffinement du code. Voir docs/FORMAL-1.1.md. Ne pas réinterpréter le gap adaptatif comme Yang–Mills physique ni les indices comme des lois humaines. Maintenir le rejeu 1.0.0 et le protocole public v1.

## LOGOS 1.2.0
Suivre la feuille approuvée dans ROADMAP.md. LOGOS est optionnel ; aucune loi physique réimplémentée, aucun accès aux mesures HYDROS non réalisées. Les expressions sont des hypothèses, pas des lois certifiées. Séparer entraînement/validation par clé, ne pas sélectionner selon les résultats de validation, mesurer l'erreur avant apprentissage. Comparer les protocoles actifs à un témoin avec le même générateur de candidats et les mêmes ressources initiales ; conserver échecs et absences de modèles. Voir docs/LOGOS.md. Maintenir les garanties du SDK v1, migrations, audit FORMAL et la séparation ZETA/HYDROS. LINGUA ne devra pas imposer un langage préétabli ni assimiler transfert d'un symbole à compréhension.

## LINGUA 1.3.0
Lire docs/LINGUA.md. Préserver la distinction entre référents conçus par le moteur, conventions symboliques apprises, feedback ostensible et hypothèses reçues par un canal structuré. Ne pas annoncer une grammaire autonome ni une compréhension démontrée. Décodeur sans cible ; mesure avant feedback ; échecs conservés. Les modèles reçus n'alimentent pas LOGOS comme mesures directes. Témoin à même protocole, `observe` sans effet historique ; activation prospective, API v1, sauvegardes et journal. Ne pas inférer une supériorité générale de l'information mutuelle empirique ou des petits échantillons. HYDROS inchangé, aucune certification Lean sans compilation et audit. Suite : INSTITUTION selon ROADMAP.md, en tenant compte des limites de la communication.

## INSTITUTION 1.4.0
Lire docs/INSTITUTION.md. Les groupes sont des associations détectées à partir de dons locaux effectifs, non des gouvernements ou des adhésions consenties. Les critères et le bonus de coopération sont des choix de conception. Réputation lissée, pas de jugement moral. Aucune création d'énergie, aucun gain institutionnel imposé. Préserver observe sans interférence, le témoin actif, les migrations et le journal SDK. Conserver les résultats négatifs (durée maximale 2 observations, aucun renouvellement en simulation libre). Le test construit de renouvellement n'est pas une preuve d'émergence. HYDROS inchangé, certification Lean non ajoutée. Suite : COEVOLUTION selon ROADMAP.md ; étudier transmission de normes, coûts et hérédité, sans imposer de politique préétablie.

## COEVOLUTION 1.5.0
Lire docs/COEVOLUTION.md. Préserver les quatre témoins factoriels et les tirages indexés ; ne pas assimiler le trait héritable à l'intelligence. Aucun héritage direct des acquis dans g, aucune création de ressources par les traces culturelles. Coût abstrait distinct de HYDROS. Price utilise survivant→soi et nouveau-né→parent ; identité entière exacte, extinction indéfinie, cumul flottant distinct. Préserver le protocole v1, les rapports contrefactuels et les migrations. Ne pas annoncer une institution durable ni un bénéfice sélectif général : le pilote reste négatif sur ces points. DIVERGENCE doit suivre toutes les cibles Ψ y compris décès, comparer aux témoins et ne pas imposer le succès du « vilain petit canard ».

## DIVERGENCE 1.6.0
Lire docs/DIVERGENCE.md. Observateur passif opt-in ; aucun gain, isolement ou succès induit par l'observateur. Inscrire les cibles Ψ avant exposition et conserver les morts, états terminaux, références initiales, critères inchangés et contrôles appariés. Ne pas confondre ratio aux vivants, gain absolu, ratio à moyenne fixe, isolement cellulaire, singleton social et rupture du réseau d'origine. Le pilote négatif (aucun critère exceptionnel atteint, toutes les cibles mortes à +256 ticks, délai de survie décroissant selon dose) reste publié. Pas de conclusion sur des êtres humains. Préserver la non-interférence, le SDK v1, les journaux, les migrations et HYDROS. CONFLUENCE doit mesurer les transmissions réelles et leur provenance, sans récompenser arbitrairement la divergence ou forcer les regroupements.

## CONFLUENCE 1.7.0
Lire docs/CONFLUENCE.md. Observateur passif opt-in après DIVERGENCE. Aucune reconnexion ni transmission forcée. Racines initiales de provenance historique inconnue ; acquisitions nouvelles, héritage et transmission horizontale distingués. Comptabiliser les pertes par décès, ne pas confondre racines et copies. Séparation durable mesurée relativement aux pairs initiaux encore vivants ; leur disparition ne vaut pas preuve de séparation. Nouveauté relative au répertoire initial de la cohorte, pas découverte universelle. Retour vers un pair via un relais distinct de reconnexion physique/sociale du créateur. Modèles LOGOS reçus via LINGUA comptés séparément et jamais assimilés à mesures directes ; pas de diffusion de formules par un nouveau canal. Préserver le bilan exact, les états historiques, le SDK v1, les journaux et la séparation HYDROS. Conserver le pilote négatif (aucune découverte nouvelle pendant une séparation durable, aucune reconnexion et aucun retour de ce type) et le test contrôlé de persistance posthume. EMERGENCE ne doit pas déclarer la civilisation ouverte démontrée : examiner la mortalité, la rareté des échanges, la persistance des groupes et la robustesse des conventions sans régler les seuils pour garantir le succès.

## W13-VITA-A — 2026-12-01
Profil VITA v1 natif ZETA 1.8.0 actif pour les nouvelles parties. Les anciens journaux 1.7.2 conservent leurs lois et ne sont pas convertis en généalogies inventées. Conceptions mutuelles, gestation, registre à deux parents, cinq jauges et croissance testés ; proximité cellulaire et réserves écologiques abstraites, non bilan HYDROS. Aucun assaut manuel, aucun contrôle reproductif direct, aucun GLB vivant. W13-VITA-B (faune et ports spécifiques), W13-VITA-C (physiologie physique, enfance, apparences et besoins complémentaires), recette interactive restent à traiter. Les 226 exigences V–XV demeurent obligatoires, avant RESONANCE lorsque dépendance. Voir `docs/architecture/W13-VITA-A.md` et `Coupling/contracts/vita-port-v1.md` à la racine.


## W15 — ECHO (candidat partiel)
ZETA 1.10.0, COUPLING 0.2.21, ARKHÉ 0.0.30 ; HYDROS 1.0.8 et MORPHOS 1.1.4 inchangés. Profil `echo-v1` activé pour les nouveaux mondes. Mémoire bornée, témoignage local, témoin moteur, biais de décision et non-récurrence ; aucun identifiant de source Ψ dans les souvenirs. Six tests nouveaux distincts ; campagne complète 941 tests distincts sans échec, 102 exécutions autonomes ZETA redondantes. Pilotes libres 3 graines : 4 souvenirs persistants par graine, aucun témoignage à 24 ticks. Pas de preuve d'adoption culturelle ni d'hypothèse causale. Les 226 exigences, 120 ondes et 15 combinaisons restent au registre. Recette interactive et reliquats W14 ouverts. Voir `docs/architecture/W15-ECHO.md`, `Coupling/contracts/echo-v1.md`, `docs/reports/W15/VALIDATION.md`.


## W15-B.1 — CAUSA (candidat partiel)
ZETA 1.12.0, HYDROS 1.0.9, COUPLING 0.2.23, ARKHÉ 0.0.32 ; MORPHOS 1.1.4 inchangé. ECHO v3 : repères statiques physiquement observés, navigation d'enquête et fréquence conditionnelle à deux sites. Aucune source Ψ révélée. 953 tests distincts sans échec, suites restantes relancées après limite d'exécution ; six pilotes libres sans contre-épreuve spatiale observée. Pas de causalité démontrée ni de recette WebGL. Nouvelle partie ; echo-v2 non migré. Conserver les 226 obligations R6. Voir `docs/architecture/W15-B.1-CAUSA.md`, `Coupling/contracts/echo-v3.md`, `docs/reports/W15-B.1/VALIDATION.md`.


## W15-C — TRADITIO (candidat partiel)
ZETA 1.14.0, COUPLING 0.2.25, ARKHÉ 0.0.34 ; HYDROS 1.0.9 et MORPHOS 1.1.4 inchangés. ECHO v5 : pratiques observées, essais autonomes avec résultat personnel, provenance culturelle et apprentissage parental après naissance. Aucun jeton de connaissance hérité à la naissance en ECHO. Pas de compréhension causale, variation intentionnelle de technique ni tradition collective stable démontrées. Nouvelle partie ; conserver INQUISITIO pour les sauvegardes v4. Les 226 exigences R6 restent au registre. Voir `docs/architecture/W15-C-TRADITIO.md`, `Coupling/contracts/echo-v5.md`, `docs/reports/W15-C/VALIDATION.md`.



## W15-C.1-B — CIRCULATIO (candidat partiel)
ZETA 1.16.0, HYDROS 1.0.11, MORPHOS 1.1.5, COUPLING 0.2.27, ARKHÉ 0.0.36. Profil `circulatio-v1` : quatre régions corporelles, transport passif conservatif, déficit local et signal physiologique. Pas de pompe, de dissipation SI, de réparation, de maîtrise apprise ni de longévité indéfinie démontrée. 980 tests distincts réussis par suites, six nouveaux. Pilotes libres 120 ticks : déficits avec réserve >=40 observés, déclin démographique persistant. Nouvelle partie pour le nouveau profil. Les 226 obligations historiques restent applicables. Voir `docs/architecture/W15-C.1-B-CIRCULATIO.md`, `Coupling/contracts/circulatio-v1.md`, `docs/reports/W15-C.1-B/VALIDATION.md`. Prochain lot RHYTHMOS.



## W15-C.1-C — RHYTHMOS (candidat partiel)
ZETA 1.17.0, HYDROS 1.0.13, MORPHOS 1.1.7, COUPLING 0.2.29, ARKHÉ 0.0.38. Profil `circulatio-v3` : oscillateurs attachés aux régions ANATOMIA, coût local conservatif VITALIS, résistance dynamique et gradient actif normalisé. 994 tests distincts réussis, sept nouveaux ; trois pilotes libres avec déficits/désynchronisations et déclin démographique. Pas de circuit fermé, de raccordement direct Ψ, de régénération ou de longévité démontrée. Nouvelle partie, v2 non migré. Les 226 obligations historiques et dix critères VITA demeurent applicables. Voir `docs/architecture/W15-C.1-C-RHYTHMOS.md`, `Coupling/contracts/circulatio-v3.md`, `docs/reports/W15-C.1-C/VALIDATION.md`.

## FUNDAMENTA — protocole permanent de recherche

Les cinq maîtres mots sont **ANGLE — ÉNERGIE — SYMÉTRIE — PERTE — TEMPS**.
Au début de chaque conversation, reprise de chantier ou tentative, relire ces
fondements et les travaux précédents. Classer chaque concept, observation,
grandeur, hypothèse, équation, algorithme, action, résultat et décision sous un
ou plusieurs maîtres mots, en justifiant les liens pertinents. Appliquer la
classification aussi aux expériences infructueuses et aux optimisations.
- ANGLE : géométrie, direction, orientation, relations et configurations.
- ÉNERGIE : ressources, travail, transformations et budgets explicitement définis.
- SYMÉTRIE : invariants, équivalences, asymétries, ruptures et contraintes.
- PERTE : dissipation, transfert hors du périmètre, information perdue, erreurs et coûts.
- TEMPS : ordre causal, durée, évolution, fréquences et échéances.

Cette grille est méthodologique, non une réduction démontrée de toutes les lois.
Ne pas forcer une classification, confondre analogie et grandeur physique, ni
assimiler coût informatique et dissipation physique. Signaler les inconnues.
Pour chaque expérience, consigner dans le registre existant : identifiant stable,
objectif, maîtres mots et justification, hypothèse, état initial et contraintes,
action, prédiction, observation (ou absence de mesure), écart, explication
démontrée ou hypothétique, connaissance acquise, décision et suite. Conserver les
résultats négatifs, distinguer preuves, mesures et hypothèses, rechercher et
réutiliser les mécanismes existants. Respecter l'autorité native du framework ;
aucune nouvelle dépendance ou double autorité ne découle de FUNDAMENTA.

Application ZETA : classer perception, relations, ressources décisionnelles, invariants, oubli, apprentissage et évolution. Les analogies cognitives ne sont pas des lois physiques ; les grandeurs physiques sont reçues via les contrats, sans réimplémenter HYDROS.
