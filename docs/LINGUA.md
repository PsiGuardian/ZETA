# LINGUA — ZETA 1.3.0

Statut : prototype de jeux de signalisation contextualisés, pas de langage humain ouvert ni de grammaire émergente complète. La feuille de route approuvée est dans [ROADMAP.md](../ROADMAP.md). ZETA reste indépendant de tout jeu ; HYDROS garde la physique et LOGOS la construction des hypothèses. Le joueur reste la source de Ψ.

## 1. Référents, symboles et interaction

Soit D l'ensemble des 56 masques non vides de 1 à 4 matériaux parmi 6 (6+15+20+15) et un thème supplémentaire, « hypothèse LOGOS », d'identifiant 64. Ces référents sont des abstractions préprogrammées, non un vocabulaire humain ; leur signification est accessible au moteur et à l'observateur. L'alphabet anonyme S contient 16 symboles, numérotés 0 à 15. Aucun symbole n'est initialement associé à un référent. Les fondateurs et nouveau-nés ont un lexique vide.

Lorsque le comportement historique `communicate` est choisi, l'individu initiateur devient le récepteur et son pair pré-sélectionné l'émetteur. Le thème est un savoir que le pair possédait à la planification, de préférence inconnu du récepteur ; à défaut, un savoir quelconque de ce pair. L'échange n'est exécuté que si le pair est encore vivant selon l'état au moment de la résolution. L'occupation de la cellule est celle de la planification pré-action, comme dans le moteur historique. Le choix du thème et le traitement de l'éventuel modèle LOGOS (issu du pair au moment de la résolution) sont des conventions de protocole ; le choix de communiquer, du pair et les connaissances disponibles restent issus des agents. Une action peut donner au plus deux tours de signalisation, l'un pour un savoir abstrait et l'autre pour une hypothèse LOGOS.

Le contexte partagé C, de cardinal 4, contient le thème cible d et trois distracteurs uniformément échantillonnés sans remplacement dans D ; ses positions sont mélangées. Ce contexte est synthétique, pas une perception physique riche. La cible n'est pas transmise au décodeur. Chaque agent i possède des poids entiers privés w_i(d,s) entre 0 et 32, initialement nuls. Émission : choisir un maximum de w_émetteur(d,s) sur S. Réception : choisir un maximum de w_récepteur(c,s) sur C pour le symbole reçu. Les égalités sont départagées par des variates déterministes indexées par graine, tick, émetteur, récepteur, numéro de tour et rôle. Les clés 1313/1314 sont nouvelles. Le témoin ignore les poids lors des choix mais enregistre le même feedback.

Après la réponse, le protocole révèle le vrai référent (feedback ostensible idéal, supposé gratuit et exact). Les deux agents incrémentent le poids de l'association effectivement émise, plafonné à 32, succès ou échec. Il s'agit d'une règle associative locale, sans optimisation globale et sans dictionnaire universel. Le feedback de l'échec apprend une association mais n'accorde pas au récepteur le savoir abstrait cible. Les conventions peuvent rester ambiguës et incompatibles entre agents. Le nombre de poids est borné par 57×16 par agent ; aucun héritage direct du lexique ni oubli des associations hors décès dans ce prototype.

## 2. Politiques et causalité

- `observe` (défaut à l'activation) : conventions apprises et évaluées ; transferts historiques inchangés. LOGOS/HYDROS et tous les autres états hors LINGUA sont identiques avec/sans observateur.
- `active` : même apprentissage ; un nouveau savoir abstrait historique est transmis seulement si le thème a été correctement décodé. ENTROPY et DYNAMICS comptabilisent alors l'acquisition effective. Les interactions, l'action et ses coûts historiques sont conservés.
- `random-control` : émetteur et récepteur choisissent uniformément dans leurs ensembles de choix, indépendamment des poids. Même budget de tours par action, même règle de gating, mêmes règles de feedback et de réception de modèles. Les trajectoires peuvent diverger en raison des acquisitions différentes, donc les nombres d'expériences ou de contacts réalisés ne sont pas imposés égaux.

LINGUA désactivé : pas de propriété `lingua` dans le snapshot, pas de nouvel effet. Activation prospective et politique fixe pour un monde. LINGUA peut fonctionner sans LOGOS ni HYDROS. Aucun nouveau calcul de physique. Les transferts historiques de catalogues de matière et de COGNITION ne sont pas filtrés par LINGUA dans cette version ; seule l'acquisition de savoirs abstraits (`agent.knowledge`) est filtrée en mode actif/témoin. Pas de coût supplémentaire en joules, pas d'effet direct de l'onde Ψ sur le lexique. Les comportements sociaux et la disponibilité des pairs peuvent dépendre d'EVOLUTION.

## 3. Transmission scientifique

Si le pair dispose d'un modèle LOGOS construit à partir de ses mesures, un second tour utilise le thème 64. Un décodage correct de ce thème permet la réception d'un objet structuré contenant l'intercept et jusqu'à quatre termes (indices des 44 monômes LOGOS et coefficients numériques). Le message est une copie détachée de la syntaxe du modèle, pas des observations ni des données de validation de l'émetteur ; l'expression n'est pas automatiquement assimilée à une loi. L'origine (ID du pair, tick) est conservée. Le canal structuré est un contrat fourni par le moteur, non un langage compositionnel appris par les agents. Le signal de thème ne code PAS à lui seul l'équation. Aucun terme, coefficient ou connaissance n'est tiré de la loi cachée de HYDROS.

La mémoire de réception est limitée à huit expressions distinctes par agent (égalité de la représentation JSON ; une équivalence algébrique plus large n'est pas détectée). Au-delà : éviction FIFO. Un nouveau-né ne reçoit pas de modèles par héritage LINGUA. Le rapport individuel évalue, en lecture seule, une expression reçue sur les observations holdout locales du destinataire si elles existent. Elles ne sont pas garanties disjointes des observations de l'émetteur ; ce n'est pas une réplication indépendante au sens strict. Le diagnostic n'est pas utilisé pour changer le modèle LOGOS, son entraînement, ses décisions ou ses données de validation. Les données directes de LOGOS restent distinctes de la mémoire de modèles reçus.

## 4. Information et compression

Sur l'histogramme cumulé n(d,s), p(d,s)=n(d,s)/N pour N>0. Les marginales donnent H(D), H(S), H(D,S), et I(D;S)=H(D)+H(S)-H(D,S), en bits (convention 0 log 0 = 0). H(S|D)=H(D,S)-H(D). I ne mesure pas à lui seul la compréhension : il ignore le contexte, la diversité des agents et le sens des symboles. L'estimation empirique plug-in est biaisée vers le haut à petit échantillon ; le témoin aléatoire peut donc présenter une information mutuelle positive. L'exactitude du décodeur, mesurée avant feedback, est le critère comportemental principal. Le hasard uniforme sur quatre référents donne une référence de 1/4.

L'alphabet de 16 signes admet un code fixe de quatre bits/signe. Le rapport fournit aussi la longueur moyenne d'un code préfixe de Huffman calculé rétrospectivement sur les fréquences marginales observées (0 bit si un seul symbole et longueur du flux connue). Pour au moins deux symboles, H(S) ≤ L < H(S)+1 ; un code fixe de quatre bits étant réalisable, L ≤ 4. Ce calcul exclut les coûts du contexte, de la révélation du thème, du dictionnaire de compression, des longueurs et du payload LOGOS. Aucun code compressé n'est transmis par le moteur. Il ne prouve ni l'efficacité globale d'un langage ni l'émergence d'une syntaxe. La composition de séquences symboliques et l'apprentissage de grammaires sont des travaux à venir.

## 5. Contrats et sauvegardes

LINGUA-001 : lexiques vides à la naissance, poids privés, domaine borné ; décodeur sans entrée cible.
LINGUA-002 : contexte de quatre thèmes distincts, feedback après prédiction, tirages reproductibles ; témoin ignorant les poids.
LINGUA-003 : aucune attribution automatique d'un savoir abstrait après une erreur en actif/témoin ; observateur sans interférence sur les états historiques.
LINGUA-004 : réception structurée uniquement après reconnaissance du thème LOGOS, sans injection de données d'entraînement ; mémoire et diagnostics distincts.
LINGUA-005 : N = N_concepts + N_modèles ; succès = succès_concepts + succès_modèles ; succès_modèles = modèles_reçus + doublons ; modèles_reçus - évincés - perdus = modèles retenus ; histogramme cohérent ; histoire bornée à 64 tours. Les invariants valident les domaines et les provenances structurelles (pas une authentification des états ni un audit exhaustif de tous les anciens échanges).
LINGUA-006 : naissance/décès, détachement des observations, sauvegardes schema 1, migrations et rejeu journalisé, API publique v1 compatible.
LINGUA-007 : diagnostics de compression et de validation en lecture seule, hypothèses non certifiées.

Les tests sont dans `tests/lingua.test.js`. Aucune nouvelle preuve Lean compilée. Le protocole public permet `enableLingua({policy:'active'})`, `linguaReport()` et `linguaReport(agentId)`, et les commandes SDK équivalentes. `capabilities().lingua` et `.linguaEnabled` indiquent le support. Les rapports contrefactuels incluent LINGUA. Activation enregistrée dans le journal ; restauration vérifiée par rejeu dans le SDK. Voir [GAME-BRIDGE.md](GAME-BRIDGE.md).

## 6. Expérience reproductible

`npm run lingua -- 4 192 results/lingua` exécute 36 simulations : trois modes (random, grh, theta), quatre graines 1–4, trois politiques, population initiale 32, plafond 80, grille 3×3, LOGOS observe, découverte random, ENTROPY, EVOLUTION et DYNAMICS actifs. Les mêmes conditions initiales ne garantissent pas la même exposition réalisée. Les politiques sont comparées sans sélectionner les seules réussites. Les résultats sont agrégés par nombre de tours pour l'exactitude et par simulation pour l'information mutuelle. Un seul banc exploratoire, graines réutilisées entre modes : pas d'inférence statistique générale.

| Indicateur | Observe | Random-control | Active |
|---|---:|---:|---:|
| Tours | 1128 | 1080 | 1084 |
| Corrects | 268 | 235 | 283 |
| Exactitude | 23,76 % | 21,76 % | 26,11 % |
| Transmissions abstraites | 978 | 217 | 248 |
| Hypothèses reçues distinctes (événements) | 5 | 6 | 6 |
| Expériences physiques | 3310 | 3295 | 3279 |
| Connaissances moyennes finales | 9,058 | 7,565 | 7,721 |
| Information mutuelle moyenne empirique (bits) | 2,501 | 1,772 | 2,318 |

Le mode actif dépasse modestement le témoin dans ce pilote (+4,35 points) et reste proche de 25 %. Le transfert historique sans filtre est nettement plus efficace que les deux modes avec décodage : l'apprentissage du langage introduit une difficulté réelle. Le cas contrôlé de deux individus, un thème répété 40 fois, permet au contraire une convention stable (au moins 39 succès sur 40 dans le test déterministe). Les conditions de contacts rares et de mobilité rendent donc le problème collectif beaucoup plus difficile. Seuls quelques modèles reçus ont des mesures locales de validation ; ne pas conclure à une supériorité scientifique à partir de leurs RMSE. Résultats bruts dans `results/lingua/`.

## 7. Suite et limites

Les référents, le feedback ostensible et le nombre de signes sont conçus par nous ; le lexique résulte des interactions, mais ni la sémantique abstraite générale, ni la grammaire, ni la composition de concepts ne sont encore autonomes. Aucun nouveau coût cognitif, protocole de réparation, oubli lexical graduel, dialecte persistant, bruit, échange de preuves ou diffusion multi-sauts des équations n'est implémenté. LINGUA ne crée pas de langage humain naturel. Une suite possible : comparaison de signalisation holistique/compositionnelle à coût comparable, contexte ancré dans la perception, répétition choisie par l'agent, protocole d'enseignement et validation sur groupes séparés. INSTITUTION 1.4.0 devra utiliser les mécanismes sociaux sans présupposer un langage déjà mature.

Le laboratoire `/lab/lingua.html` expose les tours récents et les lexiques privés pour l'observateur externe. Syntaxe vérifiée ; aucun test navigateur interactif ni test Android. Les sources ARKHÉ 3D ne sont pas modifiées. Le moteur HYDROS est identique à 1.2.0.
