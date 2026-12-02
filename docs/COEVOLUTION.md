# COEVOLUTION — ZETA 1.5.0

Prototype opt-in de couplage entre un trait héritable abstrait, les décisions cognitives et les traces culturelles locales. Il ne modélise ni génome réel ni neurobiologie. HYDROS reste l'autorité physique. Le joueur reste l'origine de Ψ ; le nouveau module n'émet aucune influence. Aucun objectif civilisationnel imposé.

## Contrat et politiques

| Politique | Trait héritable actif | Niche active |
|---|---|---|
| observe | non (mesure neutre) | non (mesure) |
| genetic | oui | non |
| cultural | non | oui, sensibilité fixe 0,5 |
| coupled | oui | oui, sensibilité g/1000 |

Toutes initialisent les mêmes profils et traces à graine commune ; l'activation est prospective et immuable. L'observation seule ne change aucun état historique. Les tirages dédiés 1501 et 1502 n'affectent pas le générateur historique. Les interactions ne sont pas forcément identiques après divergence des décisions.

## Trait et coût

Le trait g est un entier dans [0,1000], initialisé uniformément sur 150–850 via le tirage indexé. Il désigne une propension à investir dans l'expérimentation et la communication, pas une intelligence ni une capacité mesurée. À la naissance : g' = clip(g_parent + U, 0,1000), U entier entre -60 et +60. Le trait est constant durant la vie. La transmission parentale est uniparentale ; les connaissances apprises ne sont pas copiées dans ce trait. Les mécanismes de filiation et de connaissance historiques restent présents.

Dans genetic et coupled, z=g/1000 ajoute 0,40z au score expérimental et 0,20z au score de communication. Un coût supplémentaire de min(énergie disponible non négative, 0,12z) est débité après le coût ordinaire de l'action et avant sa résolution, à chaque tick de l'agent. L'énergie de l'agent est abstraite, pas en joules. Les actions interdites restent interdites ; aucun bonus de savoir ni gain automatique de nourriture. Les décisions utilisent les mêmes scores dans la trace avec/sans opportunité, sauf l'opportunité elle-même.

## Niche culturelle

Chaque cellule contient deux entiers L et G dans [0,1000]. Ils mesurent respectivement les traces des acquisitions de savoir abstrait et des dons effectivement réalisés entre agents encore présents dans la même cellule à la résolution. Un enseignement local n'est compté que si une acquisition est enregistrée par le moteur et si l'interlocuteur est vivant à ce moment. Les dons institutionnels sont un sous-compteur des dons dont le donateur appartenait à l'association précédente de la cellule. Ni une tentative ni une association sans don ne crée de trace.

Après résolution du tick :

- L' = min(1000, floor(97 L / 100) + 60 n_leçons).
- G' = min(1000, floor(97 G / 100) + 40 n_dons).

Ces traces persistent après départ des agents puis décroissent jusqu'à zéro. Elles ne constituent ni un stock physique, ni une bibliothèque d'équations, ni une mesure de la culture réelle. Le tick suivant seulement, la politique cultural ou coupled utilise r=0,5 ou z pour ajouter 0,75 r L/1000 à la communication, 0,75 r G/1000 à la coopération, et soustraire 0,35 r (L+G)/2000 à l'exploration. Aucune immobilisation ou action forcée. Un comportement peut augmenter les traces, lesquelles modifient ensuite les comportements et, dans coupled, leur interaction avec le trait transmissible.

## Équation de Price avec générations chevauchantes

Pour N individus au début et M à la fin d'un tick, chaque survivant est rattaché à lui-même et chaque nouveau-né à son unique parent du début du tick (même si le parent décède). Soient S le nombre de survivants, B les naissances, A la somme des g initiaux, V la somme des g survivants, P la somme des g parentaux comptés une fois par naissance, F la somme des g finaux. M=S+B. Dénominateur commun Q=1000 NM. Les numérateurs entiers sont :

- survie : NV-AS ;
- fécondité : NP-AB ;
- sélection : N(V+P)-AM ;
- transmission : N(F-V-P) ;
- variation : NF-AM.

La somme des trois contributions est exactement NF-AM par distributivité. La division par Q donne la décomposition du changement de moyenne du trait normalisé. C'est l'identité de Price sur ce mapping à un pas ; elle ne prétend pas mesurer la fitness sur une vie entière. N et M sont au plus 2000 : les produits sont au plus 4e9 en valeur absolue, donc les entiers JS sont exacts. Si N ou M est nul, Price est `null`, les comptes démographiques restent définis. Les sommes temporelles des rapports sont en Float64, les numérateurs et dénominateurs par tick restent exacts. Le registre historique conserve 128 ticks, les compteurs cumulés ne sont pas tronqués. La sélection du trait neutre en observe peut être non nulle par hasard, structure démographique ou association avec d'autres traits ; la covariance n'établit pas à elle seule une causalité.

Contrats COEVO-001 (autonomie et non-interférence), 002 (hérédité et identité), 003 (démographie), 004 (Price exact et extinction), 005 (coût borné et absence de création d'énergie), 006 (traces effectives et décroissance), 007 (rejeu et migration), 008 (témoins et résultats négatifs). Tests logiciels ; pas de certification Lean nouvelle.

## Protocole expérimental

Quatre politiques × 3 modes (random, grh, theta) × 4 graines (1–4), 384 ticks, grille 3×3, 64 agents initiaux, maximum 120, EVOLUTION psi-gap-zeta, DYNAMICS, LINGUA actif, INSTITUTION actif. Ni émission Ψ ni découverte physique dans ce pilote, pour isoler les décisions sociales et le coût abstrait. Les quatre politiques partagent la configuration initiale ; les ressources effectivement consommées et le nombre d'interactions peuvent diverger. `npm run coevolution -- 4 384 results/coevolution`. Les résultats bruts incluent tous les mondes, y compris les extinctions éventuelles, et les contrastes factoriels appariés. Les moyennes de trait final sont conditionnelles à la survie du monde. Dans ce pilote tous les mondes survivent ; pas de correction ou réglage a posteriori.

| Indicateur | observe | genetic | cultural | coupled |
|---|---:|---:|---:|---:|
| Transmissions | 108 | 192 | 112 | 228 |
| Dons locaux | 150 | 112 | 141 | 126 |
| Population finale moyenne | 19,25 | 19,00 | 19,67 | 19,33 |
| Trait initial moyen | 0,49223 | 0,49223 | 0,49223 | 0,49223 |
| Trait final moyen | 0,53067 | 0,41234 | 0,51272 | 0,45564 |
| Sélection cumulée moyenne | +0,03890 | -0,07918 | +0,02175 | -0,03575 |
| Transmission cumulée moyenne | -0,00046 | -0,00071 | -0,00126 | -0,00085 |
| Associations formées | 4 | 3 | 4 | 4 |
| Âge maximal d'association (ticks depuis formation) | 1 | 2 | 2 | 2 |

18 432 transitions de population avec Price défini et identité entière contrôlée pendant la simulation. 108 états historiques et migrations, 36 continuations et une session active 1.4.0 rejouée. Le couplage augmente descriptivement les acquisitions sociales mais ne garantit ni persistance institutionnelle ni avantage sélectif du trait. La hausse de transmissions par rapport à genetic seul est de 36 acquisitions ; le contraste factoriel total est +32. L'analyse n'est pas une preuve de généralité ni une estimation statistique indépendante : les graines sont répétées dans trois ordonnanceurs. Le coût et les modulations de score sont des choix de conception, pas calibrés biologiquement.

## API et limites

`enableCoevolution({policy:'coupled'})`, `coevolutionReport()` ; activation journalisée, rapport détaché, états versionnés, contrefactuels et API v1. Pas d'API de modification des profils ou des niches. Les rapports contiennent les profils vivants, les traces par cellule et les 128 dernières transitions, ainsi que les compteurs cumulés.

Le modèle ne réalise pas encore de transmission génétique multivariée, de choix de partenaire reproductif, d'héritage épigénétique, de mécanisme général de construction de niche matérielle, ni de transmission des normes. LOGOS et les capacités cognitives détaillées ne sont pas directement modifiées par g ; seul le choix d'action est affecté. Les traces ne stockent pas les modèles LOGOS. Les institutions restent des associations détectées, pas des engagements politiques. Le contrôle des intervalles arithmétiques FORMAL demeure distinct. ARKHÉ non modifié, aucune preuve Lean nouvelle, aucune performance mobile garantie.

## Sources mathématiques

- Frank, S. A. (2012), *Natural selection. IV. The Price equation*, Journal of Evolutionary Biology, DOI 10.1111/j.1420-9101.2012.02498.x. L'identité ci-dessus est dérivée directement du mapping discret ; les coefficients du modèle ne viennent pas de cet article.
- Laland, Odling-Smee et Feldman (2001), *Cultural niche construction and human evolution*, DOI 10.1046/j.1420-9101.2001.00262.x. Inspiration conceptuelle du retour de l'environnement construit sur la sélection, pas validation empirique de ZETA.
