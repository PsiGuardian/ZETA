# Ψ — spécification de l'intervention du joueur

> Spécification fondatrice historique. Pour les fonctionnalités réalisées et les écarts, voir [IMPLEMENTATION.md](IMPLEMENTATION.md).

Statut : cible EVOLUTION 0.8.0.

## Identité de Ψ

**Le joueur est Ψ lorsqu'il exerce le pouvoir de Ψ. L'Arche transmet son influence. ZETA calcule la réponse autonome.** Ψ n'est ni un agent autonome de la population, ni le nom d'une pression naturelle, ni une intelligence indépendante qui harcèle des cibles sans action du joueur. Un Gardien constitue le mode fictif d'intervention utilisé par le joueur. Les autres Gardiens ne sont pas redéfinis ici.

Le joueur peut sélectionner un personnage fictif, initier une influence, la maintenir, l'arrêter ou changer de cible. Il peut chercher à provoquer une divergence du groupe, mais ne peut pas ordonner la séparation ni sélectionner le résultat évolutif. L'agent peut rester, chercher du soutien, s'éloigner, se reposer, explorer ou adopter une autre action réalisable. Les conséquences indirectes ne sont pas des dégâts directs administrés par le joueur.

## Événement et propagation

L'événement minimal envisagé comprend un identifiant unique, une provenance (`player` ou `laboratory`), une cible, un tick initial, une durée, une intensité bornée, un canal de perturbation et éventuellement une annulation. Aucun événement `player` ne peut naître dans la boucle interne de ZETA. L'autorisation du joueur est une responsabilité du jeu ; le port valide les paramètres, pas l'identité réelle.

Pour un premier modèle, une influence ciblée est une enveloppe u_i(t) dans [0,1] qui vaut zéro sans événement actif. L'intensité est sans dimension. La propagation spatiale et une modulation ondulatoire facultative peuvent être ajoutées plus tard, avec des paramètres bornés et une sémantique de ciblage explicite. Une onde visuelle ne constitue ni une mesure physique ni une simulation quantique.

Proposition de réception : q_i(t) = χ_i(t) u_i(t), avec χ_i dans [0,1]. Le moteur conserve la commande brute, la réception et l'effet effectif séparément. Si des interventions simultanées sont admises, leur composition doit être saturée et déterministe ; pour la première implémentation, une seule intervention active par cible est recommandée. Le remplacement et l'annulation sont tracés. L'expiration suit l'intervalle de ticks [start, end), sans événement posthume.

## Séparation des pressions

- Ψ : apport exclusivement exogène, d'origine joueur ou laboratoire explicitement signalée.
- C : contraintes et conflits sociaux produits par les agents eux-mêmes.
- E : contraintes environnementales, avec HYDROS comme autorité physique pour ce qu'il résout.
- T : état adaptatif interne qui peut persister après l'arrêt de Ψ.

Un individu peut s'isoler naturellement sans intervention. Une pression persistante après annulation ne doit jamais être présentée comme une émission persistante du joueur. L'effet de Ψ n'est pas un marqueur de faute, de valeur ou de supériorité.

## Interface utilisateur future

Afficher la cible et l'état de l'émission, l'intensité, la durée et les observations accessibles au joueur. Ne pas garantir une issue, ni afficher une connaissance omnisciente que le mode de jeu ne permet pas. Le laboratoire de recherche peut afficher davantage de variables et les trajectoires jumelles sans exposer ces informations aux agents. Les limites de fréquence et de budget d'intervention sont à valider avec le cahier des charges du jeu.

## Tests spécifiques

Absence de Ψ sans commande ; cible inexistante refusée ; amplitude et durée validées ; arrêt et expiration ; absence d'effet direct sur la position ou la santé ; préconditions d'action inviolables ; provenance intacte après reprise ; absence de modification d'HYDROS par une commande d'influence. Voir [VALIDATION.md](VALIDATION.md).
