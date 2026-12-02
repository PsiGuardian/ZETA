# Ψ–GAP–ζ — fondements mathématiques et contrats candidats

> Spécification fondatrice historique. Pour les fonctionnalités réalisées et les écarts, voir [IMPLEMENTATION.md](IMPLEMENTATION.md).

Statut : modèle proposé pour EVOLUTION 0.8.0. Les paramètres et fonctions de couplage ne sont ni calibrés ni implémentés. Les équations suivantes sont des hypothèses de modélisation, sauf identités ou propriétés dérivées explicitement.

## 1. Pression avec mémoire

Pour chaque agent, séparer la pression reçue q_i, le conflit c_i et la contrainte environnementale e_i, tous normalisés dans [0,1]. Proposition discrète :

```text
T_i(t+1) = min(Tmax, (1-r_i) T_i(t) + α_i q_i(t) + β_i c_i(t) + η_i e_i(t))
```

T_i dans [0,Tmax], r_i dans (0,1], coefficients non négatifs et finis. Si Tmax > 0 et les entrées sont dans leur domaine, l'intervalle est invariant. Si les trois entrées sont nulles sur k pas, T_i(t+k)=(1-r_i)^k T_i(t) (r constant). Cela n'efface pas immédiatement la mémoire lorsqu'une émission s'arrête. Les contributions brutes sont à journaliser séparément ; avec saturation, leur somme ne constitue pas une décomposition additive exacte de la tension.

Le modèle ne dit pas que la tension réelle humaine suit cette équation. Les pas de simulation n'ont pas de durée biologique calibrée.

## 2. Barrière adaptative et bifurcation

Modèle réduit de potentiel à deux puits, en unités adimensionnelles :

```text
V(x; h) = (x²-1)²/4 - h x
 dx/dτ = -∂V/∂x = h + x - x³
```

h est un biais adaptatif effectif, construit à partir de la tension et du contexte ; ce n'est pas l'amplitude Ψ brute. Les points critiques satisfont x³-x=h ; les minima locaux ont 3x²-1>0. Un point critique dégénéré vérifie 3x²-1=0 ; en substituant x=±1/√3, on trouve |h_c|=2/(3√3). Pour |h|<h_c, trois points critiques réels distincts (deux minima et un maximum). À |h|=h_c, deux points critiques fusionnent ; au-delà, un seul minimum subsiste.

À h=0, V(±1)=0 et V(0)=1/4 : la barrière entre un minimum et le maximum vaut 1/4. Cette barrière et le seuil critique h_c sont deux grandeurs différentes. Pour h constant, le long d'une solution régulière, dV/dτ=-(∂V/∂x)²≤0. Pour h variable, un terme supplémentaire -x dh/dτ intervient : aucune décroissance générale n'est garantie.

Il s'agit d'une bifurcation selle-nœud classique, pas du gap de masse de Yang–Mills. Le véritable gap de masse concerne le spectre d'une théorie quantique des champs et ne fournit aucune loi de transformation sociale. Un « gap adaptatif » désigne ici exclusivement notre barrière de potentiel.

Implémentation candidate : intégrer une variable latente x bornée avec sous-pas ou méthode stable documentée ; tester convergence, absence de NaN et cas proches du seuil. Un pas de grande taille peut provoquer un franchissement numérique artificiel. Ne pas confondre disparition d'un minimum et franchissement effectif d'une trajectoire, ni franchissement de x et isolement social réel. Le potentiel influe au plus sur des préférences bornées ; il ne déplace pas l'agent et ne crée pas de capacité.

## 3. Fonction arithmétique individuelle ζ

Pour un ensemble FINI de premiers distincts P (registre versionné, commun aux agents), et des capacités c_ip(t) dans [0,1], définir pour s réel >1 :

```text
Z_i(s,t) = ∏_{p∈P} (1-c_ip(t) p^(-s))^(-1)
L_i(s,t) = log Z_i(s,t) = -Σ_{p∈P} log(1-c_ip(t) p^(-s))
```

Z_i est une fonction propre à ZETA inspirée du produit d'Euler, pas la fonction ζ(s) de Riemann. La variable s et le registre de capacités restent fixés pour toute comparaison. Calcul recommandé avec `log1p` puis `expm1` pour Z_i-1. Chaque facteur est dans [1,(1-p^(-s))^(-1)], donc :

```text
1 ≤ Z_i(s,t) ≤ ∏_{p∈P}(1-p^(-s))^(-1) ≤ ζ(s).
```

Pour une capacité donnée, ∂L_i/∂c_ip = p^(-s)/(1-c_ip p^(-s)) > 0. Ainsi, l'indice croît avec cette capacité toutes choses égales. Cette propriété ne prouve aucune supériorité biologique. La pondération dépend fortement du premier choisi ; attribuer le premier 2 à une capacité privilégie celle-ci. Documenter l'ordre, tester des permutations de premiers, publier les profils vectoriels et un témoin non arithmétique. Aucun premier ne doit être associé à la valeur morale d'un agent.

Pour mesurer le positionnement relatif dans une population de référence R, définir A_i=Z_i-1, moyenne m_R, puis r_i=A_i/m_R lorsque m_R>0. Si m_R=0 ou R est vide, retourner `null` (non défini) et un statut explicite, sans division. Pour R contenant N agents et incluant i, Σr_i=N et 0≤r_i≤N. Si le référentiel est externe ou historique, cette dernière borne N ne s'applique pas. Un dénominateur très petit rend le rapport fragile : afficher le niveau absolu A_i et m_R, en plus du ratio. Pour les comparaisons temporelles, conserver un référentiel initial figé et un référentiel local courant ; ne pas confondre hausse absolue et baisse de la moyenne.

« ζ minuscule » signifie ici une faible valeur excédentaire A_i ou un faible ratio relatif, et non Z_i<1. « ζ élevée » désigne une valeur relative élevée dans ce contexte. Pour s fixé, Z_i est bornée ; un rapport élevé n'implique pas que la fonction de Riemann elle-même diverge. L'indice est d'abord diagnostique, sans bonus d'expérience ni avantage de survie automatique.

## 4. Riemann dans la dynamique

Les neuf ordonnanceurs déjà implémentés fournissent des opportunités réalisables. Les modes GRH et THETA utilisent des contrats d'existence de premiers et d'écarts de distribution explicités dans [RIEMANN-2026.md](../RIEMANN-2026.md) et [THETA.md](../THETA.md). Le mode spectral utilise des ordonnées arrondies de zéros. Aucun de ces résultats ne prouve qu'une pression Ψ augmente les capacités. La contribution arithmétique à EVOLUTION consiste à exposer des occasions d'explorer et à mesurer une spécialisation, tout en conservant les budgets comparables.

Une application nouvelle de RH/GRH doit être documentée comme théorème précis, avec prémisses et domaine. Les témoins premiers finis sont vérifiables indépendamment ; la chaîne complète de preuve Lean reste à établir. Pour Yang–Mills, ne pas annoncer un résultat de masse ni une certification sans source exacte et vérification. La présente préparation ne réaudite pas les publications de 2026.
