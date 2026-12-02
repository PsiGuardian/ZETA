# THETA — 0.3.0 — contrat arithmétique multi-échelle

## Sources et statut

- Schoenfeld, *Sharper bounds for the Chebyshev functions θ(x) and ψ(x). II*, Math. Comp. 30 (1976), Cor. 1, (6.3), https://doi.org/10.1090/S0025-5718-1976-0457374-X : sous RH, |θ(x)−x| < sqrt(x) log²(x)/(8π), x≥599.
- Ethan Simpson Lee et Paweł Nosal, *Sharper bounds for the error in the prime number theorem assuming the Riemann Hypothesis*, J. Number Theory (2026), Theorem 1.2 (3), https://doi.org/10.1016/j.jnt.2025.12.003 ; https://arxiv.org/abs/2312.05628 : sous RH, |θ(x)−x| ≤ sqrt(x) log(x)(log(x)−log log(x))/(8π), x≥2657.
- La prémisse RH est fournie par la preuve Alpöge–Claude du 20 novembre 2026, vérifiée extérieurement ; https://github.com/leanprover-community/riemann-hypothesis ; détails dans RIEMANN-2026.md. Aucun de ces résultats analytiques n'a été recompilé ou chaîné dans Lean ici. La borne Lee–Nosal préexiste à cette preuve ; elle ne doit pas lui être attribuée.

## Dérivation ZETA-THETA-003 (mathématiques réelles)

Poser θ(x)=Σ_{p≤x} log p, e(x)=θ(x)−x, E(x) la borne sélectionnée. E est croissante sur les domaines utilisés (dérivation directe ; pour Lee–Nosal, log x−log log x et log x sont positifs et croissants pour x≥2657). Pour a≥4096, b>a, L=b−a>2E(b), θ(b)−θ(a)≥L−2E(b)>0.

Pour x=a+rL, r∈[0,1], définir F(r)=(θ(x)−θ(a))/(θ(b)−θ(a)). Alors

    F(r)−r = [e(x)−(1−r)e(a)−r e(b)]/[θ(b)−θ(a)].

Par inégalité triangulaire, |F(r)−r|≤δ=2E(b)/(L−2E(b)). La formule est valable à toutes les échelles internes à la fenêtre, pas seulement aux points de grille.

## Projection ZETA-THETA-004

Époque k, P pas, a=4096+64k. Chercher une largeur L=P·128·2^m, m≥0, en doublant jusqu'à δ≤1/4. Cette tolérance, l'origine et le pas arithmétique sont des choix de conception, non des constantes biologiques. Les fenêtres peuvent se recouvrir. La borne améliorée est employée pour décider effectivement la largeur, non seulement affichée.

N cellules, rangs r=0,...,N−1, permutation déterministe keyed hash par époque, même pour les trois modes THETA. Chaque cellule reçoit un événement dans le premier bin j=1,...,P tel que F(j/P)≥(r+1/2)/N. Chaque rang est utilisé une fois. Le nombre C(j) des événements dans les j premiers pas satisfait |C(j)−NF(j/P)|≤1/2 (arrondi au plus proche avec égalités vers le haut). D'où |C(j)−Nj/P|≤Nδ+1/2. Pour tout intervalle contigu intérieur à l'époque, la soustraction de deux préfixes donne un écart ≤2Nδ+1. Une époque complète a exactement N événements ; sur plusieurs époques, seules les deux extrémités partielles contribuent au déséquilibre. Ceci contrôle le nombre d'opportunités, pas le nombre de découvertes, la population ni chaque catégorie par pas.

Les catégories sont celles de GRH-control (une de chaque par cellule sur six époques alignées), sans prétendre produire un témoin GRH par événement. Le contrôle uniforme utilise exactement les mêmes rangs et catégories avec F(r)=r. Le mode Schoenfeld ne diffère du mode Lee–Nosal que par l'enveloppe de choix de fenêtre. La stratification réduit volontairement la variabilité globale ; le contrôle uniforme est plus régulier encore. Les différences d'évolution ne sont pas un théorème de RH.

## Implémentation et limites

`src/theta.js` : crible entier jusqu'à 2^21, somme compensée Float64 des logarithmes, cache de fenêtres. Les logarithmes, racines, π et comparaisons ne sont pas en arithmétique d'intervalles ; la preuve ci-dessus concerne les réels et l'exécution est une approximation testée, non un certificat formel. Les violations numériques observées entraînent une exception ; pas de substitution aléatoire. Le domaine opérationnel k=0..9999, P=2..64 couvre le moteur (20000 pas). Pas de revendication sur les fenêtres hors domaine. La table Float64 utilise environ 16 Mio par contexte JS initialisé, sans compter le cache et le crible temporaire. Pas d'intégration Three.js ni de mesure sur mobile.

| Contrat | Statut |
|---|---|
| ZETA-THETA-001 | Schoenfeld, théorème externe sous RH |
| ZETA-THETA-002 | Lee–Nosal, théorème externe sous RH |
| ZETA-THETA-003 | Dérivation sur les réels ci-dessus |
| ZETA-THETA-004 | Quantiles et bornes de comptage, preuve élémentaire et tests |
| ZETA-THETA-005 | Choix dyadique de fenêtre et tests numériques |

## Reproduction

`npm test` ; `npm run benchmark -- 12 816 results` ; `node examples/theta-audit.js`. Ne pas interpréter les douze graines comme une démonstration de supériorité évolutive. La certification Lean de la chaîne RH→Lee–Nosal→contrat et l'arithmétique d'intervalles sont des objectifs ultérieurs.
