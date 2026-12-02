# Archive scientifique — Genesis 0.1.0

Ce document est historique. Pour les nouveaux contrats et expériences, consulter RIEMANN-2026.md et CAUSALITY.md.

# Programme scientifique — ZETA Genesis

## RQ-001. Question testable

À nombre d'opportunités identique, la distribution arithmétique des catégories et la modulation spectrale de leur instant modifient-elles les comportements collectifs d'une simulation autonome ? L'effet éventuel est une propriété du modèle, non une démonstration de la dynamique naturelle des civilisations.

## Mathématiques

Les classes résiduelles premières avec 7 sont 1, 2, 3, 4, 5, 6. Pour q fixé, le théorème des nombres premiers dans les progressions arithmétiques fournit une équidistribution asymptotique inconditionnelle. Sous GRH de Dirichlet, on dispose notamment de π(x;q,a) = Li(x)/φ(q) + O_q(√x log x). Cette borne concerne des comptes de premiers jusqu'à x, pas un ordre équilibré dans chaque courte fenêtre de simulation. Notre ordonnancement n'utilise aucun seuil tiré de cette borne.

Les 16 premières ordonnées positives γ_k des zéros non triviaux, arrondies à 6 décimales, définissent Z(u) = Σ a_k cos(γ_k u)/Σ a_k, a_k = 1/hypot(1/2,γ_k). La borne |Z| ≤ 1 vient de l'inégalité triangulaire (à l'arrondi près) et ne nécessite pas RH. Z n'est ni la fonction ζ elle-même ni la formule explicite des nombres premiers. La pondération, les phases par cellule, l'échelle u=(t/32)+phase et β sont des choix de conception.

Le contexte contemporain est celui d'une preuve annoncée par Levent Alpöge le 20 novembre 2026 avec vérifications formelles rapportées, distinctes de la validation institutionnelle. Le moteur repose uniquement sur des zéros numériques connus et sur l'arithmétique élémentaire ; il ne certifie pas cette preuve et ne requiert pas son acceptation.

Références :
- Clay Mathematics Institute, Riemann hypothesis: https://www.claymath.org/millennium/Riemann-Hypothesis/
- NIST DLMF §25.10: https://dlmf.nist.gov/25.10
- Vérification rapportée de la preuve annoncée : https://www.math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/

## Ordonnanceur

Soient W=8 pas, N=36 cellules par défaut, e l'indice de fenêtre, c l'indice de cellule, d un décalage déterministe de 0 à 1023 dépendant de la graine. On indexe les nombres premiers différents de 7 à partir de zéro. Pour B/C, p=p[d+eN+c], la classe p mod 7 détermine une catégorie. Pour A, la catégorie est tirée par hachage à partir de (graine, e, c). Pour A/B l'instant est choisi uniformément dans la fenêtre. Pour C, on choisit le même quantile mais selon les poids w_j=exp(βZ((eW+j)/32+phase_c)). Les poids sont strictement positifs. β=0 reproduit B exactement, à paramètres identiques.

| Classe | Action modulée |
|---|---|
| 1 | exploration |
| 2 | expérimentation |
| 3 | communication |
| 4 | coopération |
| 5 | repos / adaptation |
| 6 | reproduction / diversification |

Chaque cellule a exactement un événement par fenêtre complète : sur E fenêtres complètes, le nombre est E×N, indépendamment du mode ou de la démographie. B et C ont les mêmes catégories par cellule/fenêtre. Le nombre d'agents exposés peut varier ; une opportunité peut n'atteindre aucun agent. L'opportunité ajoute 0,65 au score de l'action et ne bypass pas ses prérequis. Ces propriétés sont testées, pas certifiées Lean.

## Agents et monde

Chaque individu a un ID, âge, énergie, curiosité, sociabilité, lieu, parent, dernier événement reproductif, mémoire des 8 dernières actions, connaissances (masques), relations bornées à 8 voisins mémorisés. Les actions sont alimentation, exploration, expérimentation, communication, coopération, repos et reproduction abstraite. Les scores combinent besoins, traits, mémoire d'échecs alimentaires et opportunité locale. Une perturbation déterministe par (graine,pas,ID,action) diversifie les décisions. L'action de score maximal admissible est choisie. Les décisions utilisent l'état pré-action, les écritures sont résolues dans un ordre pseudo-aléatoire déterministe par pas. Il peut exister des effets d'ordre lors de la consommation et du partage. La nourriture se régénère selon la cellule, les agents consomment leur énergie ; l'environnement fournit six familles de matériaux. Les compositions abstraites de deux à quatre familles ne sont pas des inventions physiquement validées. La transmission copie des savoirs présents chez un voisin au début du pas. Les naissances ont un coût et un délai, le nouveau-né hérite d'un savoir et de traits perturbés. Il n'y a pas de sélection de sexe ou de couple. Le plafond de population protège les ressources du calcul. Les liens ne sont pas nécessairement symétriques (mémoire bornée).

## Comparaison appariée

A = pseudo-aléatoire ; B = premiers ; C = premiers + spectre. Les mêmes graines initialisent les mondes identiques et le hachage est indépendant de l'ordre des appels. Après divergence démographique, des individus de même ID ne représentent pas nécessairement la même lignée. A/B ne diffèrent que par la catégorie ; B/C ne diffèrent que par la distribution temporelle. Toutes les autres règles sont communes. Les interventions sont désactivées. Les 12 graines sont les entiers 1 à 12 ; 800 pas ; 48 agents initialement, capacité 240. Les différences appariées sont descriptives, sans tests de significativité ni affirmation de causalité hors modèle. Les innovations comptent les acquisitions par expérimentation (y compris les redécouvertes) ; les découvertes distinctes sont les masques historiques de taille 2–4 (maximum 50). Les savoirs vivants comptent les masques distincts détenus, maximum 56. L'entropie de Shannon porte sur les fréquences de détention des masques, non sur la diversité linguistique ou culturelle réelle. Les mesures d'extinction sont terminales, la population nulle étant absorbante. Le benchmark inclut les moyennes temporelles de population et d'entropie.

## Limites et prochaine expérience

La combinatoire est rapidement saturée : les 50 compositions ne représentent pas une civilisation ouverte. Les six classes résiduelles sont assignées arbitrairement à des catégories. Les seize zéros sont un sous-ensemble fixe ; l'espérance des catégories n'établit aucune supériorité évolutive. Pour isoler un éventuel effet spécifique à Riemann, comparer à un spectre de fréquences alternatives avec mêmes amplitudes, phases et budget, inclure des permutations de classes, des valeurs de β et des échelles temporelles, pré-enregistrer les métriques et utiliser davantage de graines indépendantes. Les résultats actuels sont exploratoires. Ne pas optimiser artificiellement le modèle C après observation pour lui donner l'avantage.
