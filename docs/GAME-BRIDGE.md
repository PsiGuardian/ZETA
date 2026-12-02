> Addendum 1.7.1 : fournisseur physique externe injecté, voir ../src/physics-port.js et ../README.md. Les références à HYDROS embarqué et aux anciennes commandes sont historiques.

# ZETA Game Bridge — API publique v1

Statut : API v1 opérationnelle sur ZETA 0.8.0. Le canal historique et le canal `psi` opt-in sont distincts. Voir [implémentation](evolution/IMPLEMENTATION.md).

## Architecture et responsabilités

Le jeu hôte (ARKHÉ ou tout autre logiciel) possède le rendu, les contrôles du joueur, l'identité des utilisateurs, les permissions et la présentation. ZETA possède l'identité interne des agents, les décisions, l'horloge discrète, la mémoire et l'évolution. HYDROS reste l'autorité physique. Le bridge ne dépend d'aucune bibliothèque graphique, d'aucun moteur de jeu, et ne référence aucun Gardien. Le jeu associe les personnages rendus à la paire `(worldId, agentId)` ; les identifiants internes ne sont jamais réutilisés dans une trajectoire. Un monde restauré ou cloné est une branche ; le jeu doit lui donner une identité de session distincte s'il expose plusieurs branches simultanées.

Le jeu ne doit pas simuler en parallèle la même population avec des positions et des décisions contradictoires. Dans cette version ZETA possède une grille discrète ; la conversion grille/coordonnées graphiques appartient au jeu. Les mouvements, obstacles et temps physiques continus restent à coupler à HYDROS. Un tick n'est pas une seconde ni une image ; le jeu choisit un rapport entre son temps et les ticks. Les sauvegardes du jeu doivent inclure le checkpoint du bridge et ses propres associations d'identités.

## Installation locale

Depuis le dossier du jeu : `npm install /chemin/vers/ZETA-Evolution-Framework-0.8.0` (paquet local privé, non publié sur npm). Import ES module :

```js
import { ZetaGameBridge } from 'zeta-evolution-framework/game-bridge';
const world = new ZetaGameBridge({worldId: 'my-game', config: {seed: 27}});
const {agents} = world.observe();
const target = agents[0].id;
const receipt = world.emitInfluence({
  eventId: 'session-1:command-42', origin: 'player', agentId: target,
  channel: 'action-suggestion', action: 'explore', intensity: 0.6, duration: 12
});
const view = world.step(1);
world.cancelInfluence(receipt.event.eventId);
const saved = JSON.stringify(world.checkpoint());
const resumed = ZetaGameBridge.restore(JSON.parse(saved));
```

En navigateur sans bundler, servir le dossier `src/` complet et importer `./src/game-bridge.js` depuis une URL appropriée. Pour un Worker de type module : `new Worker(new URL('./src/game-worker.js', import.meta.url), {type:'module'})`. L'URL dépend du chemin du jeu. Le laboratoire de démonstration utilise le Worker public ; `npm run serve`, puis `/lab/game-bridge.html`.

## API et messages

`capabilities()` annonce la version du protocole, du moteur, les canaux, les actions et les limites disponibles. Tester `psiEvolution` avant de présenter l'interface Ψ. Le schéma du canal actuel est :

| Champ | Domaine |
|---|---|
| eventId | Chaîne unique dans le monde, 1–96 caractères ASCII alphanumériques, `_ . : -` (premier caractère alphanumérique) |
| origin | `player` ou `laboratory` ; déclaratif, pas une preuve d'identité |
| agentId | Entier positif, cible vivante lors de la première émission |
| channel | `action-suggestion` |
| action | Une action de `capabilities().actions` |
| intensity | Nombre fini signé dans [-1,1] |
| duration | Entier 1–1000 ticks, avant la fin du monde |

Émission à la frontière courante `startTick`, intervalle demi-ouvert `[startTick,endTick)`. Une seule influence active par agent ; annuler avant de remplacer. Une répétition à contenu identique renvoie l'état courant du reçu, même après expiration. Une répétition conflictuelle est refusée. Le statut évolue de `active` à `cancelled`, `expired` ou `target-dead` (décès prioritaire si simultané à expiration). L'annulation ne revient pas sur les décisions passées. Les identifiants ne sont pas oubliés : limite de 10 000 événements par monde, puis refus explicite. Le serveur du jeu doit limiter les commandes et prévoir une politique de renouvellement de session ; ne pas supprimer arbitrairement le registre. `step(n)` accepte 0–256 ticks et vérifie l'expiration/décès à chaque frontière. `observe()` renvoie une projection détachée : agents vivants, âge, cellule, action, parent, résumé, événements actifs. `event(eventId)` renvoie le reçu détaché. `checkpoint()` contient l'état complet et le registre ; `restore()` valide les correspondances entre influences actives et état moteur. Les checkpoints ne sont pas signés et ne doivent pas être considérés fiables s'ils proviennent du client.

Protocole JSON, identique en Worker et dans un hôte serveur :

```json
{"id":"req-1","apiVersion":1,"command":"init","args":{"worldId":"demo","config":{"seed":27}}}
```

Réponse `{id,apiVersion:1,ok:true,value}` ou `{id,apiVersion:1,ok:false,error}`. Commandes : `init`, `restore` (args `{checkpoint}`), `capabilities`, `observe`, `step` (args `{n}`), `emitInfluence` (args = événement), `cancelInfluence` et `event` (args `{eventId}`), `checkpoint`, `enableDiscovery` (args `{policy}`), `enableEntropy`. L'initialisation, la restauration, les pas et l'activation d'observateurs sont des opérations de l'hôte de confiance, pas des permissions accordées au joueur. Les identifiants de requête servent à corréler les réponses ; seuls les identifiants d'événements rendent les émissions idempotentes. Les transports non ordonnés doivent être sérialisés par l'hôte. Le serveur de laboratoire ne fournit pas de service réseau de simulation ; un backend doit encapsuler `createGameProtocol()` par monde/session et authentifier les requêtes. Les clients Unity, Godot, Unreal, etc. pourront utiliser le même JSON via un adaptateur HTTP/WebSocket à construire. Aucun adaptateur natif ni serveur public n'est livré.

## Extension EVOLUTION 0.8.0

Le canal `psi` est disponible après `enableEvolution({policy:'psi-gap-zeta'})`, ou avec les politiques `pressure` et `gap`. Intensité dans [0,1], aucune action spécifiée. `evolutionReport(agentId)` renvoie les mesures détachées ; `counterfactual(event,n)` compare deux clones sans toucher au monde courant (nouvel événement, horizon 0–256 ticks). Les commandes Worker correspondantes sont `enableEvolution` (args: policy), `evolutionReport` (args: agentId), `counterfactual` (args: event,n). L'hôte doit contrôler l'accès à ces diagnostics de laboratoire et l'autorisation des interventions. L'onde visuelle appartient au jeu. Les résultats d'exposition décrivent le dernier tick résolu, tandis que le registre actif décrit le tick courant.

## Validation

Contrats BRIDGE-001 : indépendance et observation détachée ; BRIDGE-002 : identité, validation, atomicité du refus ; BRIDGE-003 : durée et annulation déterministes ; BRIDGE-004 : idempotence des événements ; BRIDGE-005 : restauration et cohérence du registre ; BRIDGE-006 : non-interférence sans événement ; BRIDGE-007 : annonce fidèle des canaux et séparation des opérations de confiance. Voir `tests/game-bridge.test.js`. Ces tests ne constituent pas une certification formelle ni un audit de sécurité réseau.

## Extension DYNAMICS 0.9.0
`enableDynamics({threshold:2,projection:'max',isolationTicks:8,window:16,shiftThreshold:0.15})` puis `dynamicsReport()`. Commandes JSON homonymes, API v1 inchangée. Le rapport inclut les composantes, les flux, l'information culturelle, les transferts observés et l'historique borné. `counterfactual` ajoute les deux rapports lorsque DYNAMICS est activé. Voir [DYNAMICS.md](DYNAMICS.md).

## Extension 1.0.0
Voir [INTEGRATION-1.0.md](INTEGRATION-1.0.md) pour le SDK, les sessions journalisées, le Worker et les commandes `setFluidField` et `matterReport`. Le protocole v1 est conservé.

## Extension LOGOS (ZETA 1.2.0, API v1 inchangée)

`enableLogos({policy:'observe'|'active'|'active-control'})` après `enableDiscovery`. Les deux politiques actives exigent `enableDiscovery({policy:'random'})`. `logosReport()` agrège les mesures, `logosReport(agentId)` retourne les hypothèses, données et scores d'un agent vivant. Protocole JSON : `command:'enableLogos', args:{policy:'active'}`, `command:'logosReport', args:{agentId:1}` (ou `{}`). `capabilities().logos` et `.logosEnabled` annoncent disponibilité et activation. Activation journalisée ; checkpoint et rejeu versionnés. Le contrefactuel ajoute les deux rapports si LOGOS est actif. Aucun endpoint d'injection de formule ni de mesure. Voir [LOGOS](LOGOS.md).

## Extension LINGUA (ZETA 1.3.0, API v1 inchangée)

`enableLingua({policy:'observe'|'active'|'random-control'})` (LOGOS optionnel). `linguaReport()` renvoie les compteurs, l'exactitude, les diagnostics informationnels, les tours récents et le nombre de modèles reçus ; `linguaReport(agentId)` ajoute le lexique et les modèles retenus avec leur provenance et leur validation locale. En JSON : `command:'enableLingua',args:{policy:'active'}`, `command:'linguaReport',args:{agentId:1}` (ou `{}`). `capabilities().lingua` et `.linguaEnabled`. L'activation est une mutation journalisée, les rapports sont détachés et en lecture seule ; le contrefactuel ajoute les deux rapports si actif. Aucun endpoint public d'injection de lexique, de réponse ou de formule. Les étiquettes d'affichage du jeu ne sont pas le langage simulé. Voir [LINGUA.md](LINGUA.md).

### INSTITUTION (1.4.0, API v1)

`enableInstitution({policy:'observe'|'random-control'|'active'})` (observe par défaut) active prospectivement l'observation des associations d'entraide et, selon la politique, la modulation optionnelle de coopération. `institutionReport()` sans argument retourne le rapport détaché. `capabilities()` annonce `institution` et `institutionEnabled`. `counterfactual` expose `controlInstitution` et `treatedInstitution` lorsque le module est actif. L'activation est enregistrée dans le journal SDK et rejouable. Aucune API ne crée d'association ni ne force une adhésion. Voir [INSTITUTION.md](INSTITUTION.md) pour les limites, règles et résultats négatifs.

### COEVOLUTION (1.5.0, API v1)

`enableCoevolution({policy:'observe'|'genetic'|'cultural'|'coupled'})` puis `coevolutionReport()` (sans argument). Activation prospective, journalisée et à politique fixe ; `capabilities().coevolution` et `.coevolutionEnabled`. Le contrefactuel ajoute `controlCoevolution` et `treatedCoevolution` lorsque le module est actif. Les niches et traits sont internes au moteur, non éditables via l'API. Les termes de Price sont des numérateurs entiers accompagnés du dénominateur commun, ou `null` en absence d'une des populations. Voir [COEVOLUTION.md](COEVOLUTION.md).

### DIVERGENCE (1.6.0, API v1)

`enableDivergence()` après EVOLUTION et avant émission Ψ active, `trackDivergence(agentId)` pour une inscription explicite, `divergenceReport(agentId?)` pour un dossier ou la cohorte. Les commandes JSON correspondantes prennent `{}`, `{agentId}`, `{agentId?}`. Les deux premières sont journalisées ; toute nouvelle émission `psi` acceptée inscrit sa cible automatiquement si le module est actif. Les décès restent archivés, la référence initiale ne se réinitialise pas, l'historique récent est limité à 32 ticks et la cohorte à 10 000 dossiers. `capabilities().divergence` et `.divergenceEnabled`. Le contrefactuel ajoute `controlDivergence` et `treatedDivergence` et inscrit la cible dans les deux branches pour une intervention Ψ. Pas de modification des décisions. Voir [DIVERGENCE.md](DIVERGENCE.md).

### CONFLUENCE (1.7.0, API v1)

`enableConfluence()` après `enableDivergence()`, puis `confluenceReport(agentId?)`. Commandes JSON homonymes, args `{}` et `{agentId?}`. Activation journalisée ; les rapports sont détachés. `capabilities().confluence` et `.confluenceEnabled` distinguent disponibilité et activation. Les inscriptions DIVERGENCE postérieures à l'activation sont automatiquement enregistrées ; les cohortes vivantes déjà inscrites sont suivies prospectivement à partir de l'activation (les morts antérieurs ne sont pas reconstruits). `counterfactual` ajoute `controlConfluence` et `treatedConfluence`. Les résultats incluent `totals`, `retention`, `cohorts`, `history`, et pour un agent spécifié `agent.knowledge` (racines détenues ; vide si la cible inscrite est morte). Les totaux et la rétention restent à l'échelle du monde même avec un filtre d'agent. Aucun endpoint d'injection, de retour forcé ou d'altération de provenance. Voir [CONFLUENCE.md](CONFLUENCE.md).


### Extension 1.9.6
`emitInfluenceBatch` accepte 1–768 événements `action-schedule` dans une transaction. `capabilities().limits.maxScheduleBatch` annonce 768. Validation intégrale de la banque native avant commit ; 16 slots par individu et 10 000 événements au registre inchangés. Le port reste indépendant du jeu. Aucun changement de profil biologique ni de règle décisionnelle.
