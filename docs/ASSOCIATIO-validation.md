# ASSOCIATIO 1.20.0 — validation de livraison

Code publié : beec053733c52a4852a420f68143a3b9976d33ee.
CI native post-promotion : https://github.com/PsiGuardian/ZETA/actions/runs/46836764388 : 155 tests exécutés et réussis, zéro échec. Dix nouveaux tests ASSOCIATIO par rapport à PERCEPTIO 1.19.0. Sources et tests : src/associatio.mjs, tests/associatio.test.mjs. Le raccordement au moteur est réalisé par ZetaEngine.stepWithAssociations et PerceptioSession.stepAssociated.

## Périmètre vérifié
- Association d'épisodes action/résultat accessibles dans les historiques privés PERCEPTIO ; séparation témoignages/essais propres, rejet des données incomplètes, tardives ou étrangères.
- Classification par seuil signé et marge d'incertitude déclarée, fréquence des résultats propres sous modèle Bernoulli à prior uniforme, non causalité démontrée.
- Filtrage contextuel explicite, représentation des séquences lacunaires, distinction entre séquences témoins et essais propres.
- Proposition exploratoire bornée dans les scores natifs, tirage déterministe, préservation de TRADITIO et des influences existantes, rejet d'événements futurs avant mutation.
- Checkpoint et restauration du parcours opt-in avec mêmes objectifs et port sensoriel.

## Limites
Le port sensoriel de confiance et les objectifs sont fournis par l'hôte. Le moteur ne génère pas encore ses objectifs expérimentaux ni les plans multi-opérations : EXPERIMENTUM et STRATEGIA restent ouverts. Le raccordement natif actuel concerne forage, explore, experiment et rest, non les futures opérations physiques ; la recette utilise des données sensorielles de fixture. Le seuil de trois échecs par défaut et le bonus maximal de 0,32 sont des choix de politique configurables ou à calibrer, pas des lois cognitives établies. La complétude d'une démonstration n'est jamais présumée. Le profil de sauvegarde CIRCULATIO reste 1.18.0, l'ancien SDK n'active pas ces capacités, et le checkpoint enveloppant PERCEPTIO est requis pour ce parcours. AETAS inchangé. Pas de preuve d'émergence FABER.

Voir [spécification](ASSOCIATIO-candidate.md) et la matrice COUPLING pour la composition de référence.
