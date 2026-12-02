# PERCEPTIO — candidat 1.19.0, rapport de validation

Code validé : 97f435cabb141df872a01aec5a8d5791b83740a1.
CI native : https://github.com/PsiGuardian/ZETA/actions/runs/46833413262 (145 tests, 145 réussis, 0 échec).
CI workspace épinglé : https://github.com/PsiGuardian/COUPLING/actions/runs/46834191825 (job integration : 1246 exécutions réussies dont des tests ZETA redondants ; job provider-recipe : 1 exécution supplémentaire réussie).

## Périmètre
I : observations scalaires et mémoire bornée.
II : projection des identités humaines VITA, filiation, âge, sexe, croissance et paramètres physiologiques autorisés.
III : observations vectorielles et événements admis par le port sensoriel.
IV : fusion gaussienne scalaire conditionnelle ; hypothèses d'indépendance et de stationnarité déclarées.
V : PerceptioSession compose le moteur GameBridge natif, capture au tick courant, mémoires privées et checkpoint enveloppant. Recette avec vrai moteur VITA, port sensoriel de fixture, rejeu déterministe.
VI : suite native et intégration épinglée réussies sur les SHA indiqués ; promotion officielle non effectuée.

## Limites et décision
La session est opt-in, pas intégrée aux décisions des agents du profil historique ni au SDK utilisé par ARKHÉ. Le fournisseur doit garantir l'accessibilité sensorielle ; pas de modèle de bruit calibré, pas de fusion de preuves corrélées, pas de projection animale dans PERCEPTIO. La recette ne démontre ni apprentissage spontané ni technologie émergente. AETAS et profils historiques non modifiés.
Le package et src/release.js restent 1.18.0 : ARKHÉ 0.0.48 vérifie strictement le manifeste commun, et COUPLING/workspace/tools/versions.mjs contrôle les métadonnées générées. Une promotion autonome exige une matrice de compatibilité inter-dépôts et la coordination du consommateur ; ne pas falsifier les versions ni contourner les contrôles. Aucun changement dans le dépôt ARKHE.

## Addendum — promotion 1.19.0

Le blocage de métadonnées décrit ci-dessus est levé pour la composition de référence. Version 1.19.0 publiée dans package.json et src/release.js au commit 682978e0ad2aabf20b05ffb8a34f5da7c580c195 ; CI post-promotion [145/145 tests réussis, 0 échec](https://github.com/PsiGuardian/ZETA/actions/runs/46834711189). Le profil de sauvegarde CIRCULATIO reste 1.18.0. Les limitations fonctionnelles du rapport initial restent valides ; la publication du framework n'active pas PERCEPTIO dans ARKHÉ. La compatibilité de la composition est évaluée séparément par COUPLING.
