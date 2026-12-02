# EVOLUTION 0.8.0 — validation et programme scientifique

> Spécification fondatrice historique. Pour les fonctionnalités réalisées et les écarts, voir [IMPLEMENTATION.md](IMPLEMENTATION.md).

Statut : critères d'acceptation et protocole proposés. Aucun nouveau test EVOLUTION ni résultat numérique n'est revendiqué à ce stade.

## 1. Registre des contrats candidats

| ID | Propriété | Méthode attendue |
|---|---|---|
| ZETA-EVO-001 | Ψ exogène, nul sans intervention active ; provenance conservée | Tests du port, des ticks et du journal |
| ZETA-EVO-002 | Autonomie et préconditions inviolables ; aucune écriture directe par Ψ | Tests d'architecture et cas limites |
| ZETA-EVO-003 | Bornes de tension et récupération sans apport | Dérivation élémentaire, tests et futur Lean |
| ZETA-EVO-004 | Seuil analytique de bifurcation du potentiel | Dérivation, tests numériques de convergence |
| ZETA-EVO-005 | Bornes et monotonie de l'indice individuel | Dérivation, tests, permutations des premiers |
| ZETA-EVO-006 | Isolement mesuré à partir des états réels ; aucun gain gratuit | Tests sur réseaux et trajectoires synthétiques |
| ZETA-EVO-007 | Plasticité bornée, apprentissage lié aux résultats | Tests sans expérience, avec succès/échec |
| ZETA-EVO-008 | Filiation cohérente, traits bornés, aucun savoir inventé | Tests de naissance, décès et reprise |
| ZETA-EVO-009 | Observation sans effet et HYDROS inchangé | Comparaison d'états et empreintes de fichiers |
| ZETA-EVO-010 | Rétrocompatibilité et reprise déterministe | Comparaison au code réel 0.7.0 |
| ZETA-EVO-011 | Budget arithmétique conservé à configuration identique | Tests des neuf modes et audits de témoins |
| ZETA-EVO-012 | Comparaison contrefactuelle et critères de cohorte non biaisés | Banc d'essai apparié, rapport des échecs |

Le registre distingue identité mathématique, théorème externe, preuve formelle, test exécutable, hypothèse de simulation et résultat empirique. Les tests ne sont pas des preuves universelles. La certification Lean doit préciser version, dépendances, hypothèses et journal du vérificateur.

## 2. Tests prioritaires

- Rejouer les 72 tests ZETA et 6 HYDROS de la base, puis ajouter les tests EVOLUTION.
- Comparer des checkpoints au code 0.7.0 sur les neuf modes et politiques de découverte historiques lorsque EVOLUTION est désactivé. Comparer les trajectoires, ressources, cognition, ENTROPY et TOPOLOGY, ainsi que les migrations et reprises.
- Vérifier qu'un agent sans pairs ne communique pas malgré Ψ, qu'un agent non éligible ne se reproduit pas, qu'une expérience refusée ne débite rien, qu'une commande ne modifie pas directement la position ou la santé.
- Tester l'annulation, expiration, cible morte, valeurs infinies/NaN, dépassements de budget, répétition et conflit d'identifiant ; aucune mutation partielle en cas de rejet.
- Tester tension à zéro et saturation, décroissance sans apport, seuil critique de chaque signe, convergence de l'intégrateur et absence de franchissement purement numérique.
- Tester indice pour capacités nulles, maximales et intermédiaires, ordre des premiers, moyenne nulle, cohortes vides et références externes.
- Tester réseaux avec retrait, retour, décès et isolement naturel ; aucune augmentation de capacité par simple passage d'un seuil.
- Tester reprise pendant une émission, une phase de divergence, une naissance et une expérience cognitive ; vérifier que les observateurs n'altèrent pas le résultat.

## 3. Comparaisons expérimentales

Séparer d'abord la politique adaptative et l'ordonnanceur arithmétique. Exemple de facteurs à ablater :

| Politique | Différence testée |
|---|---|
| A | Base historique, sélection et variation déjà présentes |
| B | Plasticité, sans Ψ |
| C | Plasticité + Ψ borné, sans bifurcation |
| D | Plasticité + Ψ + potentiel adaptatif |
| E | D + couplage adaptatif/héréditaire complet ; indice ζ diagnostique |

L'indice ζ diagnostique ne doit pas produire de différence de trajectoire à lui seul. Si une future politique utilise cet indice pour orienter une décision, l'introduire comme facteur séparé. Pour C–E, inclure des paires avec et sans intervention afin de distinguer l'effet du champ et celui de l'architecture. Comparer ensuite les neuf ordonnanceurs, ou un sous-ensemble déclaré au préalable selon le coût, avec budget d'opportunités identique et témoins GRH/THETA et spectral. Les ressources initiales, graines et interventions (cible et calendrier) sont appariées. Une action ciblant un agent décédé dans un jumeau est tracée comme non applicable, pas remplacée par une autre cible choisie après observation.

Le contrefactuel de trajectoire part d'un même snapshot et reprend les mêmes clés de tirage ; seule l'intervention ou le facteur étudié change. Les interactions ultérieures peuvent diverger : on mesure un effet total simulé, non une causalité chez les humains. Les traces locales `traceNext` actuelles ne sont pas des simulations contrefactuelles complètes.

## 4. Indicateurs et critères

Mesurer : survie, reproduction, consommation, gains et pertes de capacités, diversité effective, spécialisation, isolement et retour, bifurcations réellement franchies, prédiction cognitive, transmission, robustesse des réseaux et scores ζ absolus/relatifs. Distinguer les interventions émises des expositions reçues et des actions réellement choisies.

Pour le « vilain petit canard », fixer avant exécution un seuil initial de faible performance, un seuil final relatif et une hausse absolue minimale, une durée de maintien et une cohorte de référence ; ne pas retenir après coup seulement les trajectoires réussies. Rapporter les décès, censures et valeurs indéfinies. Le choix numérique des seuils reste à justifier par étude de sensibilité. Tester également une métrique non arithmétique et des permutations du registre de premiers.

Choisir un nombre de graines et une durée avant exécution, prévoir un pilote court, puis étendre si le temps de calcul le permet. Publier les résultats par graine, les différences appariées, leur dispersion et des intervalles d'incertitude lorsque le protocole le permet. La graine ou le monde, et non chaque agent ou tick corrélé, constitue l'unité d'analyse des comparaisons entre mondes. Aucun gain n'est présupposé ; un résultat nul ou défavorable est un résultat valide.

## 5. Livraison et limites

Archiver configuration, version des sources, runtime, graines, calendrier d'interventions, résultats bruts, journaux de tests, temps d'exécution et paramètres. Ajouter les limites du navigateur et des performances mobiles effectivement constatées. Si un banc d'essai n'a pas terminé, ne pas inventer de résultat. Maintenir les résultats historiques séparément.

La présente spécification n'est pas une application directe d'une preuve de Yang–Mills, ni une validation biologique de l'isolement. Riemann est utilisé dans les contrats arithmétiques préexistants, sous leur provenance documentée ; la fonction individuelle est une construction originale à évaluer.
