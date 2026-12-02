# LOGOS 1.2.0 — Découverte symbolique expérimentale

Statut : prototype logiciel validé sur tests finis et simulations. Pas de preuve Lean nouvelle, pas de découverte causale générale ni de loi physique nouvelle. Le code de HYDROS 0.1.0 est inchangé.

## 1. Autorité et finalité

COGNITION départage 17 hypothèses binaires prédéfinies ; LOGOS construit des expressions par composition de variables observées. Les coefficients, les variables retenues et les produits ne sont pas préattribués aux individus. Le langage de recherche, le phénomène cible, les budgets et le score sont conçus par nous. Les modèles restent des hypothèses empiriques révisables, jamais des lois physiques imposées au monde. Seul HYDROS exécute les expériences et résout la physique. Un modèle LOGOS ne remplace jamais le solveur. Aucune mesure n'est fournie avant une expérience réussie. Le port public accepte seulement des commandes d'activation et d'observation, pas d'injection de savoirs.

## 2. Mesures et mémoire

Une expérience consomme les stocks et 60 J selon le port MATTER existant. LOGOS apprend la force nette verticale de flottabilité en N (`fluidProbe.netForce`). Les entrées sont quatre fractions massiques (`m0` pierre, `m1` bois, `m2` fibre, `m3` argile), la porosité, le rapport d'aspect divisé par 4, l'indicatrice d'orientation série et `rho` = densité du fluide / 1000 kg/m³. Ces valeurs sont traitées comme observables sans bruit. Pas d'accès aux constantes physiques du matériau dans la recherche. La densité peut varier selon la cellule ; pas d'action pour modifier le fluide par un agent dans cette version.

Chaque individu retient au plus 48 entrées d'apprentissage et 16 de validation, en FIFO. Les doublons d'une même clé d'observables ne sont pas appris ni notés pendant leur rétention. Après oubli ils peuvent être réappris. La clé JSON canonique du vecteur est partitionnée par un hash FNV-1a 32 bits (reste modulo 4 égal à zéro = validation). Toute occurrence de la même clé, même après oubli, conserve sa partition. Le taux de validation est approximatif, non un tirage iid ; les échantillons peuvent être dépendants. Les expériences de validation ne servent ni aux coefficients, ni à la sélection des termes, ni à la politique de nouveauté. La mesure d'une expérience reste accessible pour d'autres systèmes du moteur comme auparavant ; avec COGNITION actif, le planificateur peut exploiter sa propre mémoire. En mode `active`, COGNITION n'est pas activé.

LOGOS commence à l'activation, sans reconstituer des observations historiques. Les enfants débutent avec une mémoire vide. À la mort les observations sont perdues, les compteurs agrégés sont conservés. Pas de transmission de modèles LOGOS en 1.2.0 ; les mécanismes de transmission historiques restent intacts.

## 3. Grammaire et sélection

Soit x dans R^8, y en N. La grammaire initiale B contient 8 variables, 36 produits (carrés compris), soit 44 monômes non constants de degré 1 ou 2. Un modèle est

    f(x) = b0 + Σ_{j=1..k} b_j B_{q_j}(x),   k ≤ 4.

Le modèle constant (moyenne des données d'apprentissage) sert de témoin. Il faut au moins 8 clés d'apprentissage. Le nombre de termes autorisés vaut min(4, floor(n/3)−1). À chaque étape de sélection gloutonne on teste l'ajout de chacun des monômes restants, puis on refait les moindres carrés avec une orthogonalisation de Gram–Schmidt modifiée. Une colonne dont la norme résiduelle est ≤ 1e−9 max(1,norme initiale) est rejetée. Coefficients non finis ou supérieurs à 10^6 en valeur absolue rejetés. Aucune promesse de stabilité numérique universelle ; calcul Float64.

Le critère inspiré du BIC est

    J(f) = ln(max(SSE/n, 10^-12)) + C(f) ln(n)/n,
    C(f) = 1 + Σ degré(B_q).

C est une pénalité structurelle conventionnelle, pas un nombre exact de paramètres ni une longueur MDL codée. Un nouveau terme doit réduire J de plus de 10^-10. Les égalités et l'ordre des candidats sont résolus de façon déterministe. Au plus 171 ajustements par modèle. Ce n'est pas une exploration exhaustive de toutes les expressions ni une minimisation globale. Pas de divisions, fonctions transcendantes, dérivées, intégrales, équations différentielles ou hypothèses causales dans la grammaire actuelle. Les expressions peuvent exploiter des corrélations accidentelles (p. ex. porosité). Les prédictions ne sont pas plafonnées au domaine physique.

## 4. Falsification et validation

À l'arrivée d'une clé non retenue, avant toute mise à jour, le modèle précédemment ajusté et la moyenne d'apprentissage prédisent y. L'erreur quadratique est cumulée en N². Le compteur `refutations` correspond aux erreurs absolues > 0,01 N, seuil de design, et non à des réfutations logiques au sens strict. L'expression est ensuite révisée si une observation d'apprentissage a changé. La validation finale par agent compare l'expression ajustée aux clés retenues de validation, et à la moyenne d'apprentissage. Aucune optimisation sur le score de validation. Ces scores ne sont pas des garanties d'extrapolation ; la sélection adaptative des données et les survivants influencent les résultats. Les scores préquentiels incluent toutes les clés nouvelles pour la mémoire (apprentissage et validation), pas nécessairement inédites sur toute la vie.

## 5. Politiques et protocole d'expérience

- `observe` : suit les expériences existantes (toutes politiques DISCOVERY), sans effet causal sur elles ni sur le comportement.
- `active-control` : exige DISCOVERY `random` ; génère jusqu'à 16 propositions avec tirages dédiés, filtre les stocks et le budget de chaleur grâce à HYDROS, déduplique et choisit la première réalisable. Ce n'est pas un tirage uniforme parmi les modèles dédupliqués.
- `active` : même générateur et même filtre, choisit la proposition qui maximise la plus petite distance euclidienne au carré à un vecteur d'apprentissage retenu. Sans mémoire d'apprentissage, même choix que le témoin. Ce score de nouveauté n'est pas une variance postérieure ni un gain d'information espéré. Les choix sont recalculés après les observations. Aucune mesure d'issue non réalisée. Les stocks futurs peuvent diverger en fonction des choix. La décision d'expérimenter reste celle du noyau ; le choix de protocole porte uniquement sur la conception du spécimen. Pas de recherche optimale de causes ni contrôle expérimental de la densité par l'agent.

## 6. API, journal et invariants

```
world.enableDiscovery({policy:'random'});
world.enableLogos({policy:'active'});
world.step(128);
world.logosReport();
world.logosReport(agentId); // ID entier positif d'un agent vivant
```

Sur le noyau direct utiliser `enableMatter` à la place de `enableDiscovery`. Les commandes `enableLogos` et `logosReport` sont disponibles dans le Game Bridge v1, les Workers et SDK. `enableLogos` est une mutation journalisée, les rapports sont des copies détachées. Les rapports contiennent les expressions, les coefficients, les indices de monômes, les données retenues, les scores et les compteurs. Modèles dérivés à la demande ; cache non sauvegardé, invalidé sur ajout d'entraînement. Checkpoint optionnel `logos` schema 1 ; historique 1.1.0 migré sans ajout implicite. Contrefactuels retournent `controlLogos` et `treatedLogos` si actif.

| Contrat | Garantie logicielle testée |
|---|---|
| LOGOS-001 | Aucun résultat physique non observé utilisé par l'ajustement ou le choix ; audit des mesures déjà réalisées séparé |
| LOGOS-002 | Disjonction par clé train/validation ; résultats de validation n'affectent pas l'ajustement |
| LOGOS-003 | Bornes de mémoire et de taille d'expression ; abstention sous 8 échantillons |
| LOGOS-004 | observations = completed − completed à activation = accepted + duplicates |
| LOGOS-005 | accepted − forgotten − lost = nombre de mesures retenues |
| LOGOS-006 | Énergie et stock restent sous autorité HYDROS ; une proposition active faisable par expérience terminée |
| LOGOS-007 | Restauration vérifie clés, bornes, provenance de catalogue, dates et valeurs netForce via HYDROS uniquement pour mesures retenues ; rejeu vérifie la cohérence du journal |
| LOGOS-008 | Non-interférence en observe et lorsqu'absent ; rapport détaché et reprise déterministe |

Les contrôles d'audit ne constituent pas une preuve d'authenticité ; un checkpoint autonome est une entrée de confiance. La provenance physique d'une densité historique n'est pas authentifiée par un stock de matière. Le journal de session rejoué est la référence de cohérence. Aucune certification Lean de ces contrats.

## 7. Expériences reproductibles

`npm run logos -- 4 128 results/logos` : 36 simulations LOGOS (3 ordonnanceurs × 4 graines × 3 politiques), plus 12 contrôles sans LOGOS. Grille 4×4, 32 agents initiaux, limite 80, 128 ticks, densités 600/1000/1500 kg/m³ par cellule. ENTROPY actif, EVOLUTION et DYNAMICS désactivés pour isoler l'effet sur la recherche. Les 36 états abstraits et rapports ENTROPY sont égaux aux témoins de chaque paire ; les stocks physiques diffèrent par composition choisie mais les budgets totaux dépensés sont égaux. Résultats bruts dans results/logos/benchmark.json et CSV.

| Politique | Expériences | Chaleur (J) | RMSE préquentielle (N) | RMSE banque commune (N) |
|---|---:|---:|---:|---:|
| observe | 5916 | 354960 | 0.425596 | 0.389900 |
| active-control | 5916 | 354960 | 0.405011 | 0.317152 |
| active | 5916 | 354960 | 0.360448 | 0.310035 |

La banque commune contient 266 clés de validation, évaluées hors simulation par HYDROS. Aucun de ces inputs ne peut appartenir à l'entraînement LOGOS ; certaines clés peuvent être présentes en validation. Sur 235 instances appariées d'agents vivants disposant d'un modèle dans les trois politiques, 62 510 évaluations par politique. RMSE agrégée sur les observations, non moyenne des RMSE par agent. Ne pas traiter les 235 instances ni les 62 510 évaluations comme indépendantes. Les résultats décrivent ce modèle physique, ces graines et ces conditions seulement. Les erreurs > 0,01 N sont nombreuses ; la sélection active ne constitue pas un succès universel. Exemple `example-agent.json` : agent 4, 11 observations d'entraînement, 6 de validation ; RMSE 0,20315 N contre 0,13227 N pour la moyenne. L'expression utilise le produit m2*porosity, une corrélation locale, pas une loi physique démontrée.

## 8. Suite

LINGUA devra étudier comment des agents associent des symboles aux observables, aux expressions et à leurs contextes, et comment ils transmettent ces hypothèses sans imposer un langage humain. Les futurs travaux LOGOS pourront élargir les grammaires, mesurer la complexité, gérer l'incertitude et concevoir des interventions expérimentales contrôlées. Ni la découverte de lois universelles, ni leur transmission fidèle, ni la validation causale ne sont acquises.
