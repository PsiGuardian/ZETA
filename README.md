# ZETA Evolution Framework — 1.28.0

**METABOLICA / HOMEOSTASIS / CULTURA VITALIS — version candidate autonome.**

ZETA possède la décision, la cognition, la biologie et l'apprentissage ; HYDROS reste l'autorité physique, MORPHOS la représentation et COUPLING la coordination. Aucun fournisseur physique embarqué.

## État actuel — 2 décembre 2026

| Domaine | Capacité disponible | Limite |
|---|---|---|
| SAPIENTIA à CONFIGURATIO | Apprentissage local, accords volontaires, hypothèses géométriques | Construction collective complète non qualifiée |
| ZC / AUCTORITAS | Événements biologiques natifs et locomotion externe opt-in | Monde anatomique commun non qualifié intégralement |
| ASSIMILATIO | Protection expérimentale contre les consommations écologiques concurrentes | Acquisition seule non viable |
| METABOLICA | Déficits liquides régionaux, réserves SI, mémoire des reçus d'ingestion | Aucun crédit physiologique arbitraire |
| HOMEOSTASIS / REGULATIO | Observations régionales, prévisions, mémoire bornée et associations de réponse | Pas de régulation physique intégrale ni d'apprentissage causal qualifiés |
| MAINTENTIO / PERENNITAS | Agenda récurrent, continuité des intentions et prévention des saturations | Exécution physique, choix des sites et transmission à qualifier |

Qualification autonome HOMEOSTASIS : [261/261 tests](https://github.com/PsiGuardian/ZETA/actions/runs/46962744126). REGULATIO : [265/265](https://github.com/PsiGuardian/ZETA/actions/runs/46963718869). MAINTENTIO : [267/267](https://github.com/PsiGuardian/ZETA/actions/runs/46964170337). PERENNITAS : [273/273](https://github.com/PsiGuardian/ZETA/actions/runs/46967203363). SUSTENTATIO : [279/279](https://github.com/PsiGuardian/ZETA/actions/runs/46968427198). TRADITIO VITALIS : [282/282](https://github.com/PsiGuardian/ZETA/actions/runs/46970341101). HEREDITAS : [286/286](https://github.com/PsiGuardian/ZETA/actions/runs/46971719622). CULTURA VITALIS : CI à qualifier. Profils historiques, AETAS et versions des simulations inchangés. Aucun déploiement ARKHÉ ni release stable annoncé.

## Démarrage

```bash
npm test
npm run release:check
npm run serve
```

Les tests autonomes ne nécessitent pas HYDROS. Les tests physiques `npm run test:all` exigent un fournisseur injecté conforme. La version autonome est déclarée dans `release-manifest.json` ; `node tools/release.mjs --write` régénère `src/release.js` après mise à jour cohérente de `package.json`. Le workspace historique est un instantané distinct.

Contrats : [ZC](docs/ZC-contract-candidate.md), [AUCTORITAS](docs/AUCTORITAS-candidate.md), [METABOLICA](docs/METABOLICA-candidate.md), [HOMEOSTASIS](docs/HOMEOSTASIS-candidate.md), [REGULATIO](docs/REGULATIO-candidate.md), [MAINTENTIO](docs/MAINTENTIO-candidate.md), [PERENNITAS](docs/PERENNITAS-candidate.md), [SUSTENTATIO](docs/SUSTENTATIO-candidate.md), [TRADITIO VITALIS](docs/TRADITIO-VITALIS-candidate.md), [HEREDITAS](docs/HEREDITAS-candidate.md), [CULTURA VITALIS](docs/CULTURA-VITALIS-candidate.md).

<details>
<summary>Historique du README (versions antérieures)</summary>

## 1.16.1 — ANATOMIA : profil circulatio-v2, observations de croissance et d’action pour les ports, état régional nommé. Ancien profil circulatio-v1 non migré.

## W15-C — TRADITIO (candidat partiel)
ZETA 1.14.0, COUPLING 0.2.25, ARKHÉ 0.0.34 ; HYDROS 1.0.9 et MORPHOS 1.1.4 inchangés. ECHO v5 : pratiques observées, essais autonomes avec résultat personnel, provenance culturelle et apprentissage parental après naissance. Aucun jeton de connaissance hérité à la naissance en ECHO. Pas de compréhension causale, variation intentionnelle de technique ni tradition collective stable démontrées. Nouvelle partie ; conserver INQUISITIO pour les sauvegardes v4. Les 226 exigences R6 restent au registre. Voir `docs/architecture/W15-C-TRADITIO.md`, `Coupling/contracts/echo-v5.md`, `docs/reports/W15-C/VALIDATION.md`.

## W15-B.2 — INQUISITIO (candidat partiel)
ZETA 1.13.0, COUPLING 0.2.24, ARKHÉ 0.0.33 ; HYDROS 1.0.9 et MORPHOS 1.1.4 inchangés. ECHO v4 : intention persistante, suspension/reprise, nouveaux repères datés et clôture de pistes. 960 tests distincts réussis, 117 exécutions autonomes ZETA redondantes ; six pilotes libres, deux repères ultérieurs observés sur 103, aucune intention active ou contre-épreuve spatiale échantillonnée. Déclin démographique non masqué. Nouvelle partie, echo-v3 non migré. Pas de recette interactive ni de causalité démontrée ; seuils provisoires. Les 226 exigences, 120 ondes et 15 combinaisons demeurent au registre sans promotion. Voir `docs/architecture/W15-B.2-INQUISITIO.md`, `Coupling/contracts/echo-v4.md`, `docs/reports/W15-B.2/VALIDATION.md`.

## W15-B.1 — CAUSA (candidat partiel)
ZETA 1.12.0, HYDROS 1.0.9, COUPLING 0.2.23, ARKHÉ 0.0.32 ; MORPHOS 1.1.4 inchangé. ECHO v3 : repères statiques physiquement observés, navigation d'enquête et fréquence conditionnelle à deux sites. Aucune source Ψ révélée. 953 tests distincts sans échec, suites restantes relancées après limite d'exécution ; six pilotes libres sans contre-épreuve spatiale observée. Pas de causalité démontrée ni de recette WebGL. Nouvelle partie ; echo-v2 non migré. Conserver les 226 obligations R6. Voir `docs/architecture/W15-B.1-CAUSA.md`, `Coupling/contracts/echo-v3.md`, `docs/reports/W15-B.1/VALIDATION.md`.

## W15-B — INTERPRETATIO (candidat partiel)
ZETA 1.11.0, COUPLING 0.2.22, ARKHÉ 0.0.31 ; HYDROS 1.0.8 et MORPHOS 1.1.4 inchangés. ECHO v2 : hypothèses prédictives localisées/récurrentes/sporadiques, observations autonomes et avis de pairs sans fusion des preuves. Aucun accès à la cause Ψ. 946 tests distincts réussis ; pilote 3 graines : un essai à 24 ticks, aucune comparaison spontanée. Profil echo-v1 non migré ; conserver l'archive précédente. Les 226 exigences restent ouvertes selon le registre, pas de réputation ou causalité démontrée. Voir `docs/architecture/W15-B-INTERPRETATIO.md`, `Coupling/contracts/echo-v2.md`, `docs/reports/W15-B/VALIDATION.md`.

## W15 — ECHO (candidat partiel)
ZETA 1.10.0, COUPLING 0.2.21, ARKHÉ 0.0.30 ; HYDROS 1.0.8 et MORPHOS 1.1.4 inchangés. Profil `echo-v1` activé pour les nouveaux mondes. Mémoire bornée, témoignage local, témoin moteur, biais de décision et non-récurrence ; aucun identifiant de source Ψ dans les souvenirs. Six tests nouveaux distincts ; campagne complète 941 tests distincts sans échec, 102 exécutions autonomes ZETA redondantes. Pilotes libres 3 graines : 4 souvenirs persistants par graine, aucun témoignage à 24 ticks. Pas de preuve d'adoption culturelle ni d'hypothèse causale. Les 226 exigences, 120 ondes et 15 combinaisons restent au registre. Recette interactive et reliquats W14 ouverts. Voir `docs/architecture/W15-ECHO.md`, `Coupling/contracts/echo-v1.md`, `docs/reports/W15/VALIDATION.md`.

## 1.9.5 — KINESIS
Port moteur KINESIS : sélection native, arbitrage et épisode exécuté après reçu physique injecté. Voir `docs/KINESIS.md`.

## 1.9.4 — PHANTASIA
Export `./phantasia`, perception subjective native et rappel d’action réelle, sans création d’objet physique. Voir `docs/PHANTASIA.md`. Les stimuli spatiaux utilisent le port NATURA injecté ; le rappel est autonome.

## 1.9.3 — NATURA v2
Décisions localisées humaines et animales, mémoire des sources, recherche de nourriture et d’ombre, prédation prototype. Les ports `natura`, `wildlife`, `portableFood` et `edibleTissue` sont injectés ; aucun import d’un autre framework. `npm test` teste ZETA autonome ; la recette de NATURA physique nécessite un fournisseur conforme et les tests couplés. Exports `./natura`, `./fauna-natura`, `./portable-food`. Voir `docs/NATURA-v2.md`.

# ZETA Evolution Framework / SPECTRUM

**W14-C — SPECTRUM.** ARKHÉ 0.0.23, ZETA 1.9.1, Coupling 0.2.14. Douze presets partiels ; cinq nouveaux canaux subjectifs natifs et affichage de la résultante. Les ressources et modèles 0.0.5 sont conservés. Voir `docs/architecture/W14-C-SPECTRUM.md` et `Coupling/contracts/spectrum-v1.md`. Les 108 autres entrées restent indisponibles dans l’éditeur.

**W14-B — HARMONIA.** ZETA 1.9.0, ARKHÉ 0.0.22, Coupling 0.2.13. Quatre primitives exécutables sur les 120 ondes, banque atomique multicanal, signaux continus/pulsés/alternés, délai, annulation et arbitrage exclusif Ω. Voir `docs/architecture/W14-B-HARMONIA.md` à la racine. Rendu humain : géométrie skinnée originale 0.0.5 réintégrée à proximité, variante tunique sans barbe, sprites à distance ; option primitives MORPHOS conservée. Ce choix artistique supplante la restriction historique sans GLB humain ; aucune population concurrente.


**W13-VITA-C.2 — BIOSPHERA (noyau v1).** Profil actuel des nouvelles parties : ressources environnementales partagées entre humains et animaux dans HYDROS, sans stocks parallèles de FAUNA. Les profils historiques restent identifiés distinctement. Voir `docs/architecture/W13-VITA-C.2-BIOSPHERA.md` et `Coupling/contracts/biosphere-v1.md` à la racine. Versions de livraison déclarées dans `workspace.json` ; `node tools/versions.mjs --check` refuse les mélanges.

**W13-VITA-C.1 — METABOLISMOS (port v1).** Nouvelles parties : `metabolism: "metabolismos-v1"` avec VITA, PHYSIOLOGIA et FAUNA. Réserves environnementales finies (g), prélèvements, charge thermique (J), contrat HYDROS injecté. Les profils historiques restent disponibles. Bilan corporel fermé, ressources communes à la faune, climat, vêtements physiques et recette navigateur restent ouverts. Voir `docs/architecture/W13-VITA-C.1-METABOLISMOS.md` et `Coupling/contracts/metabolism-v1.md` à la racine.

**W13-VITA-C — PHYSIOLOGIA (noyau v1).** Nouvelles parties : `physiology: "physiologia-v1"` avec VITA et FAUNA, checkpoint 1.8.2. Besoins complémentaires et soins parentaux natifs, anciens profils conservés. Ressources écologiques abstraites ; bilan HYDROS, physiologie animale avancée et recette navigateur ouverts. Voir `docs/architecture/W13-VITA-C-PHYSIOLOGIA.md` et `Coupling/contracts/physiologia-v1.md` à la racine.

**W13-VITA-B.** Nouvelles parties : `biology: "vita-v1", fauna: "fauna-v1"`, checkpoint 1.8.1. Quatre espèces fondatrices, registre natif et projection GLB animale. Anciennes sauvegardes 1.8.0 et 1.7.2 conservées, sans injection rétroactive d’animaux. Voir `docs/architecture/W13-VITA-B-FAUNA.md` à la racine.

**W13-VITA-A.** Nouvelles parties ARKHÉ : profil `biology: "vita-v1"`, checkpoint 1.8.0 ; mode historique 1.7.2 inchangé. Besoins, gestation, filiation, croissance natifs ZETA. Lire `../docs/architecture/W13-VITA-A.md` (dans le Workspace). Faune, ressources physiques et recette interactive restent ouvertes.


Version SOCLE : moteur évolutif autonome, port physique MATTER v1 optionnel injecté par l'hôte. Aucun import de HYDROS, aucune copie des lois physiques, aucune dépendance au jeu.

```bash
npm test
npm run serve
```
Ces commandes autonomes couvrent l'évolution sans MATTER. Les modes nécessitant un fournisseur physique refusent explicitement de démarrer sans celui-ci. Le laboratoire autonome ne propose pas MATTER. Pour les tests physiques complets, depuis le Workspace W11-A : `node tools/zeta.mjs test:all` ; démo `node tools/zeta.mjs integration`. Le fournisseur est composé par COUPLING, pas par ZETA. Voir `src/physics-port.js` pour le contrat de capacités ; l'hôte peut fournir `{physicsPort}` à `new ZetaEngine(config, {physicsPort})`, à `ZetaEngine.restore` et aux constructeurs de protocoles. Une inscription explicite du fournisseur par `configurePhysicsPort` est disponible pour les entrées historiques ; aucun chargement automatique. Les métadonnées des checkpoints 1.7.0 restent acceptées par la restauration.

Les modules de recherche et leurs documents sont conservés dans `docs/`. Les instructions historiques relatives à HYDROS embarqué ou `test:hydros` sont obsolètes. Les descripteurs du port MATTER v1 restent ceux du modèle historique à quatre solides : ce contrat ne constitue pas encore le système ouvert natif HYDROS 1.0.


## 1.9.6
Le port HARMONIA public accepte jusqu’à 768 événements par transaction atomique ; limite par individu et lois cognitives inchangées. Voir `docs/GAME-BRIDGE.md`.


</details>
