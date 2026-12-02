# ENTROPY — 0.4.0

## Objet et provenance

Couche d'observation indépendante des décisions. Les neuf ordonnanceurs arithmétiques de THETA/GRH sont conservés sans changement. La résolution RH/GRH annoncée le 20 novembre 2026 et vérifiée extérieurement reste la prémisse des contrats précédents (voir RIEMANN-2026.md et THETA.md). La version communautaire maintenue est https://github.com/leanprover-community/riemann-hypothesis ; guide indépendant https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/ . Ce module ne démontre ni RH ni un lien universel entre les nombres premiers et l'évolution biologique.

Sources : Claude Shannon, *A Mathematical Theory of Communication* (1948), DOI https://doi.org/10.1002/j.1538-7305.1948.tb01338.x ; Lou Jost, *Entropy and diversity* (2006), DOI https://doi.org/10.1111/j.2006.0030-1299.14714.x ; *Partitioning diversity into independent alpha and beta components* (2007), DOI https://doi.org/10.1890/06-1736.1 . Les applications à ARKHÉ sont nos choix de modélisation, pas des résultats empiriques de ces articles.

## Mesure et décomposition (ZETA-ENT-001, 002)

Tirer uniformément un couple (individu vivant, savoir détenu). A désigne l'identifiant de l'individu, C sa cellule et K le savoir. L'unité est le bit. Soit n_k le nombre de détenteurs de k, M la somme des n_k et p_k=n_k/M. H(K)=-Σ p_k log2 p_k. La diversité effective est 2^H(K), l'équivalent en types équiprobables. Les répertoires sont mesurés séparément sur les individus, y compris ceux sans savoir. Pour M=0, tous les indicateurs de l'expérience sur les incidences sont conventionnellement zéro (pas de loi de probabilité sous-jacente).

C est une fonction de A. La règle de chaîne de l'information mutuelle donne exactement, en arithmétique réelle :

    H(K) = H(K|A) + I(K;A|C) + I(K;C).

Les trois termes sont non négatifs. H(K|A)=Σ_a |K_a|/M log2 |K_a|, car les savoirs d'un individu sont uniques et équiprobables conditionnellement à cet individu. H(K|C) est la moyenne des entropies des cellules pondérée par leurs incidences. I(K;C)=H(K)-H(K|C), I(K;A|C)=H(K|C)-H(K|A). La spécialisation est un terme statistique, non une causalité et non une division du travail démontrée. La diversité effective globale se factorise en 2^H(K|C) × 2^I(K;C) lorsque M>0. Les logarithmes sont Float64 ; de petites valeurs négatives dues aux arrondis sont ramenées à zéro. L'identité est testée à tolérance 1e-10, pas formalisée sous Lean.

## Bilan culturel entier (ZETA-ENT-003)

M_t est le nombre de couples vivants (individu, savoir), comptant les copies chez des individus distincts. En observant chaque pas, enregistrer O observations acquises, I innovations acquises, T acquisitions par communication, B savoirs copiés lors des naissances, D incidences emportées par les décès. Toutes ces acquisitions sont comptées uniquement après insertion réussie d'un savoir nouveau pour l'individu. Le noyau ne retire aucun savoir autrement que par la mort d'un individu.

    M_t = M_0 + O_t + I_t + T_t + B_t - D_t.

Preuve : chaque opération change M par son nombre exact d'insertions ou de suppressions ; les autres opérations ne changent pas M. L'addition télescopique des variations donne l'identité. Le code instrumente les opérations réelles, puis compare ce bilan au recomptage des détenteurs à chaque pas. Toute divergence déclenche une exception. Ce n'est pas une loi de conservation thermodynamique ni une quantité de bits conservée.

## Mémoire des pertes (ZETA-ENT-004)

Pour chaque type, suivre le nombre de détenteurs aux fins de pas. Une disparition est une transition n_k>0 vers n_k=0, un retour est une transition n_k=0 vers n_k>0 après une présence constatée. Une première présence est distincte d'un retour. Une disparition puis réapparition à l'intérieur d'un même pas n'est pas observée par cette définition. Un type absent à la fin de l'expérience n'est pas nécessairement perdu irréversiblement. Le moteur autorise la redécouverte ; il ne possède ni archive externe ni oubli individuel. Un savoir à détenteur unique constitue un indicateur de fragilité, pas une probabilité de disparition.

## Transmission verticale et collectivités (ZETA-ENT-005, 006)

Couverture verticale = nombre total de savoirs hérités à la naissance / somme des tailles des répertoires des parents à ces naissances ; null si le dénominateur est nul. C'est un rapport pondéré par le nombre de savoirs parentaux, non une moyenne des proportions individuelles, ni la conservation entre générations complètes. La règle Genesis ne transmet au plus qu'un savoir par naissance. Les composantes connexes faibles des liens sociaux vivants sont calculées par union-find, incluant les individus isolés. Elles ne constituent pas encore une détection de communautés durables.

## API, migration et validation

`engine.enableEntropy()` active l'observation à l'instant courant, sans rétroactivité ; `engine.entropyReport()` retourne une copie des indicateurs. Les snapshots 0.4.0 incluent le checkpoint facultatif. `restore()` valide les principaux invariants et restaure le checkpoint. Les snapshots 0.1–0.3 admissibles restent lisibles ; l'observation peut commencer à leur instant courant mais aucune histoire passée n'est inventée. Le protocole Worker accepte `enableEntropy` et `entropyReport`. La couche observe des événements sans consommer d'aléa ni modifier les décisions. L'état du moteur 0.4.0 a été comparé directement au code 0.3.0 : 9 modes × 2 graines × 816 pas, quatre checkpoints par trajectoire. Les 18 trajectoires concordent.

## Protocole expérimental

`npm run entropy -- 12 816 results` : 108 simulations, mêmes graines et paramètres, observation à chaque pas et échantillonnage des indicateurs d'entropie tous les huit pas (102 échantillons par trajectoire, pas initial exclu). Les pertes sont comptées à chaque pas. Résultats CSV/JSON, moyennes, écarts-types et différences appariées. Les modes disposent tous de 3672 opportunités. Les données ne démontrent pas un avantage spécifique du mode THETA Lee–Nosal. En particulier, la diversité effective temporelle est une autre statistique que la diversité au dernier pas. La richesse finale n'est pas une mesure de progrès. Il n'y a pas de test d'hypothèse confirmatoire préenregistré.

| Contrat | Statut |
|---|---|
| ZETA-ENT-001 Entropie et diversité effective | Théorie externe, implémentation testée |
| ZETA-ENT-002 Décomposition hiérarchique | Identité sur les réels, tests numériques |
| ZETA-ENT-003 Bilan culturel | Preuve élémentaire, invariant entier à chaque pas |
| ZETA-ENT-004 Disparitions et retours | Automate de suivi, tests |
| ZETA-ENT-005 Couverture verticale | Définition et instrumentation |
| ZETA-ENT-006 Composantes sociales faibles | Algorithme union-find, tests |

Prochaines étapes : TOPOLOGY (évolution temporelle des groupes, persistance des relations), puis expérimentation matérielle ouverte. Le répertoire actuel reste borné à 56 types au plus (six matériaux, sous-ensembles de taille 1 à 4), pas de langage ni de connaissances composées récursivement. Formalisation Lean et tests mobiles restent à réaliser.
