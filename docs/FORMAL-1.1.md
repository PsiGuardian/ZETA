# ZETA 1.1.0 — FORMAL : audit reproductible

Date : 1 décembre 2026. **Statut : audit numérique exact fini et candidats Lean non compilés.**

## Périmètre

ZETA reste indépendant du jeu hôte et de HYDROS. Aucun changement de loi évolutive, aucune pression fictive supplémentaire. La version passe à 1.1.0 ; le protocole public reste v1. Le vérificateur est indépendant et hors de la boucle de simulation, importable par `zeta-evolution-framework/formal-audit`. Les sauvegardes 1.0.0 peuvent être restaurées ; le journal 1.0.0 est rejoué et son checkpoint est comparé après normalisation du seul numéro de version. Ne jamais ignorer une autre divergence. Les anciens journaux antérieurs à 1.0.0 restent hors de ce mécanisme.

## Registre

| Contrat | Résultat dans cette livraison | Statut |
|---|---|---|
| GRH-001 à 003 | 78 témoins (13 n × 6 classes) vérifiés par division entière BigInt indépendante | audit fini ; existence générale externe |
| GRH-004 | 4914 offsets vérifiés, candidats Lean `mappedOffset` | audit fini + candidat |
| THETA-003 | borne d'erreur de la CDF avec hypothèses explicites ; candidat `cdfError` | preuve mathématique sur les réels, Lean non compilé |
| THETA-004 | intervalles rationnels exacts et comparaison des quantiles pour 54 fenêtres, N=256 | audit fini |
| THETA-001/002/005 | choix de fenêtre historique conservé | Float64, non certifié ; bornes externes sous RH |
| EVO-GAP | identité de différence polynomiale et tests de domaine | candidat Lean + tests |
| EVO-ZETA | produit d'Euler rationnel s=2, 101 profils uniformes | audit fini + candidat facteur |
| COGNITION | normalisation d'un posterior binaire | candidat Lean |
| MATTER | conservation du stock discret | candidat Lean + tests existants |
| DYNAMICS | conservation des individus | candidat Lean + tests existants |
| SESSION | migration et rejeu 1.0.0 | tests JS, pas de preuve du code |

## Audit rationnel THETA : dérivation

Échelle entière S=10^24. Pour tout entier n≥1, choisir k tel que 2^k≤n<2^(k+1), puis a=n et b=2^k, d’où n=2^k(a/b) et 1≤a/b<2. Poser z=(a−b)/(a+b), donc 0≤z≤1/3. La série classique obtenue en intégrant la série géométrique 1/(1−z²) donne

    ln(a/b)=2 Σ_{j≥0} z^(2j+1)/(2j+1).

Avec M=24, les M premiers termes sont encadrés en multipliant par S puis en utilisant planchers et plafonds entiers. Le reste est non négatif et majoré par

    2 z^(2M+1) / ((2M+1)(1−z²)).

Le calcul de ln 2 utilise la même série avec z=1/3 ; les intervalles sont additionnés k fois. Aucun appel à Math.log, Math.sqrt ou Float64 pour établir les bornes. Le crible entier est indépendant de la table THETA du moteur. Ce raisonnement suppose les opérations BigInt et le crible corrects ; il n'est pas encore formalisé dans Lean. Les entiers de contrôle du crible sont dans le domaine exact de Number.

Pour le poids cumulé W_j=Σ_{a<p≤a+j stride} ln p, on calcule des entiers ℓ_j,h_j tels que ℓ_j/S≤W_j≤h_j/S. Si ℓ_P>0, alors

    ℓ_j/h_P ≤ F_j=W_j/W_P ≤ h_j/ℓ_P.

Les deux extrémités exactes de F sont 0 et 1. Les inégalités aux points de grille |F_j−j/P|≤1/4 sont vérifiées par multiplication croisée. Pour chaque seuil de quantile u=(2r+1)/(2N), l'audit doit prouver soit F_j≥u, soit F_j<u ; si les intervalles ne permettent pas de trancher, l'audit échoue. Il compare ensuite chaque comptage de préfixe avec celui de la CDF Float64 de production et vérifie exactement |C_j−Nj/P|≤N/4+1/2. Les comptages déterminent tous les bins des quantiles triés. Cet audit ne garantit pas la borne sur toute la fenêtre continue, ni la minimalité ou la validité théorique de la largeur choisie par la borne Lee–Nosal. Il ne couvre que les paramètres énumérés dans `results/formal/audit.json` ; aucune extrapolation à l'ensemble des fenêtres possibles.

Ce contrôle local fini ne dépend pas de RH. RH garde son rôle distinct dans la sélection des fenêtres par des bornes analytiques générales. Il ne faut pas attribuer à la démonstration de novembre 2026 les travaux antérieurs ni prétendre que le moteur prouve l'évolution biologique.

## Euler individuel

Pour s=2 et c_i=m_i/d, 0≤m_i≤d, chaque facteur vaut d p_i²/(d p_i²−m_i). La fonction `eulerExcessExact` renvoie le numérateur et dénominateur de Z−1, sans arrondi. Le dénominateur est positif, le numérateur est non négatif. Chaque facteur est croissant en m_i pour d fixé. L'indice individuel reste une mesure conventionnelle, dépendante de l'affectation des premiers ; le gap adaptatif ne constitue pas le gap physique Yang–Mills. Aucune conclusion de supériorité évolutive.

## Lean : projet et statut

`formal/lean-toolchain` fixe Lean 4.27.0 ; le Lakefile référence Mathlib v4.27.0. Les quatre anciens candidats sont conservés dans IntegrationContracts.lean. FormalContracts.lean propose dix nouveaux énoncés avec scripts de preuve et `#print axioms`. Aucun `sorry` ni `admit` ajouté aux nouveaux candidats. Le compilateur est absent et le réseau du conteneur ne résout pas github.com ; aucune exécution Lean ni audit des axiomes n'a eu lieu. Des ajustements de tactiques ou de dépendances peuvent être nécessaires. Sur une machine avec elan et accès réseau :

```sh
cd formal
lake update
lake exe cache get
lake build FormalContracts IntegrationContracts
lake env lean FormalContracts.lean
lake env lean IntegrationContracts.lean
```

Conserver le `lake-manifest.json` généré, la version de Lean et les journaux. N'attribuer le statut certifié qu'après compilation sans sorryAx et audit des dépendances. Les théorèmes abstraits ne démontrent pas un raffinement des fonctions JavaScript. Le projet Lean amont Riemann/GRH reste séparé, conformément à `RIEMANN-2026.md`, notamment pour sa version de toolchain. Ne pas importer `UpstreamCheck.lean` dans ce projet local.

## Provenance scientifique

- Lee–Nosal, Journal of Number Theory 2026 : https://doi.org/10.1016/j.jnt.2025.12.003
- Dudek–Grenié–Molteni 2019 : https://doi.org/10.1142/S1793042119500441
- État des vérifications RH/GRH au 27 novembre 2026 : https://www.math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/ ; https://leanprover-community.github.io/blog/posts/riemann-hypothesis/ ; https://cairn-commons.com/guides/riemann-hypothesis-proof-claim-november-2026 . Les sources font état de contrôles Lean externes, distincts de la procédure de reconnaissance institutionnelle. Aucune reconstruction locale de ces preuves.

## Reproduction

```sh
npm test
npm run test:hydros
npm run formal:audit
node examples/formal-compatibility.js /chemin/vers/ZETA-Evolution-Framework-1.0.0
```

HYDROS 0.1.0 est inchangé ; MECHANICS et l'intégration 3D d'ARKHÉ sont des travaux distincts non effectués dans cette livraison.
