> Addendum 1.7.1 : fournisseur physique externe injecté, voir ../src/physics-port.js et ../README.md. Les références à HYDROS embarqué et aux anciennes commandes sont historiques.

# ZETA 1.0.0 — contrat d'intégration public

**Version de référence de l'API, non certification de production.** ZETA 1.0.0 conserve les règles de 0.9.0. Le moteur de jeu, la physique et la représentation demeurent indépendants. Aucun code 3D d'ARKHÉ n'est incorporé.

## Démarrage (Node >=20, aucune dépendance npm)

```sh
npm test
npm run test:hydros
npm run integration
npm run serve
```

Depuis un jeu tiers : `npm install /chemin/ZETA-Evolution-Framework-1.0.0`. Le paquet est privé (installation locale, pas de publication npm autorisée par cette livraison).

```js
import {ZetaClient, createSessionProtocol} from 'zeta-evolution-framework/sdk';
const z = new ZetaClient(createSessionProtocol(), {prefix:'host-1'});
await z.call('init', {worldId:'my-world', config:{seed:27, mode:'theta'}});
await z.call('enableEvolution', {policy:'psi-gap-zeta'});
await z.call('enableDynamics');
const state = await z.call('observe');
await z.call('emitInfluence', {eventId:'psi-1', origin:'player', agentId:state.agents[0].id, channel:'psi', intensity:.7, duration:40});
const frame = await z.call('step', {n:16});
const save = await z.call('exportSave');
```

Pour le navigateur, déployer `src/` dans les actifs statiques du jeu, puis créer `new Worker(new URL('./src/session-worker.js', import.meta.url), {type:'module'})`. Passer `workerTransport(worker)` au `ZetaClient`. Les requêtes d'un client sont sérialisées. Employer un préfixe unique par client et par reprise. En cas de perte du transport, les résultats des commandes envoyées peuvent être inconnus : le client bloque les commandes suivantes ; reconnecter puis inspecter l'état avant de réessayer. Ne jamais réémettre aveuglément une mutation.

## Autorité et identité

- ZETA possède l'identité, les décisions, le cycle de vie, les savoirs et les cellules des agents. HYDROS possède les calculs MATTER et les stocks physiques. Le jeu possède son rendu, ses permissions, ses commandes et son horloge graphique.
- `VisualHost` (`adapters/visual-host.js`) adapte les observations à un graphe de scène par callbacks `create(agent)`, `update(object,agent)`, `remove(object,id)` ; `agentDelta` calcule créations, mises à jour et suppressions. Les deltas sont calculés côté hôte à partir des observations complètes, pas compressés sur le fil. L'identité ne doit pas dépendre du niveau de détail graphique. Réinitialiser la projection après restauration ou changement de monde.
- Le jeu doit distinguer les commandes d'influence de leurs conséquences. `psi` n'accepte pas d'action imposée. L'origine `player` doit provenir d'une commande authentifiée par l'hôte ; ce champ n'est pas une authentification. `laboratory` sert aux expériences distinctes.
- Les coordonnées continues du jeu ne sont pas importées automatiquement : définir une projection cellule → espace graphique. Ne pas traiter les pas comme des années ni rejouer le cycle démographique dans le moteur graphique. Le pont ne permet pas l'import arbitraire des habitants d'un monde 3D existant.

## Couplage physique

```js
await z.call('enableDiscovery', {policy:'cognitive'});
await z.call('setFluidField', {cell:0, fluid:{density:998, viscosity:0.001, temperature:293.15, velocity:[0.2,0,0]}});
const report = await z.call('matterReport');
```

Les champs sont en SI (kg/m³, Pa·s, K, m/s). HYDROS 0.1.0 valide la sonde, et seul HYDROS calcule les propriétés physiques. L'échange s'effectue à la frontière entre deux commandes `step`; aucune intégration de Navier–Stokes ni de locomotion 3D n'est ajoutée. Un futur solveur externe devra produire le champ et être synchronisé par l'orchestrateur ; sa propre sauvegarde doit être conservée par le jeu, associée au même tick. Le champ transmis est journalisé. L'interface ne vérifie pas que le champ est effectivement issu d'un solveur fiable.

## Protocole universel

Protocole Game Bridge v1 inchangé, avec `setFluidField`, `matterReport`, et couche session additionnelle `exportSave`/`replaySave`. Entrée `{id,apiVersion:1,command,args}` ; sortie `{id,apiVersion:1,ok,value}` ou `{id,apiVersion:1,ok:false,error}`. Les commandes historiques restent disponibles. `npm run stdio` lance une instance locale : une ligne JSON UTF-8 par commande et par réponse, une instance par monde. Le fichier `adapters/python_client.py` constitue un client réellement testé. Le client C# `adapters/ZetaProcessClient.cs` est un exemple .NET 6+ non compilé ici. Unity, Godot et Unreal peuvent utiliser ce contrat via un processus local sur les plateformes qui autorisent les processus enfants ou un transport fourni par le développeur. Aucun plugin natif ni serveur public n'est fourni. Le processus stdio attend un hôte de confiance ; ne pas exposer directement à Internet. Authentification, permissions, quotas, sandboxing et limites réseau sont à implémenter par l'hôte. La limite d'entrée JSONL de 16 Mio est vérifiée après lecture de la ligne, ce n'est pas un contrôle de mémoire pour une entrée hostile.

## Sauvegarde et rejeu

`checkpoint` conserve le format historique Game Bridge. Un checkpoint 0.9.0 peut être restauré et migré par `restore`. Les archives plus anciennes restent prises en charge selon les migrations déjà documentées. `exportSave` ajoute l'enveloppe `format:zeta-session`, version 1, version moteur exacte, journal ordonné des mutations réussies et checkpoint final. `replaySave` reconstruit une instance et compare le checkpoint structurellement avant de remplacer la session active. Un `restore` journalisé constitue une nouvelle base d'état : le journal ne prouve pas l'authenticité de son passé. Le rejeu garantit la cohérence déterministe dans le runtime testé, pas une signature cryptographique, une preuve de provenance ou l'égalité des flottants entre architectures. Limite de 50 000 mutations journalisées, 10 000 événements d'influence, 20 000 ticks. Un identifiant de requête de mutation déjà commis est refusé (distinct de l'idempotence d'eventId). Les commandes d'observation et de simulation contrefactuelle ne sont pas journalisées. Pour un stockage durable, écrire le fichier de sauvegarde atomiquement côté hôte et conserver les versions du jeu, du moteur et de la physique. Une exception interne pendant `step` peut laisser l'état incomplet ; récupérer la dernière sauvegarde valide, pas de rollback automatique. Les sauvegardes de session d'une version moteur différente sont rejetées : migrer un checkpoint historique, puis créer un nouveau journal. Aucune rotation automatique du journal.

## Performances et mobile

`npm run load` exécute trois scénarios (20 000, 1 024, 256 ticks) et mesure le débit, le p95 par lot de 16, les tailles des observations et des deltas et le RSS. Voir `results/integration/load.json`. Une optimisation permet à Game Bridge de grouper les pas lorsqu'aucune influence n'est active ; avec une influence, les événements sont fermés aux frontières exactes. Les résultats sont des mesures Node x64 sur machine de test ; aucune affirmation de FPS ni de validation Android. Sur mobile : utiliser un Worker, limiter le nombre de pas par commande, dissocier cadence graphique et cadence logique, espacer les observations et analyses lourdes. Le banc de charge n'active pas DISCOVERY/COGNITION ; leur coût reste à profiler séparément.

## Intégration ARKHÉ

L'adaptateur graphique et le contrat sont livrés ; le véritable jeu n'est pas modifié, faute d'archive actuelle accessible. Dans ARKHÉ, mapper le clic du joueur sur l'identifiant ZETA, émettre `psi`, puis faire suivre l'animation et la locomotion selon les décisions observées. Ne pas remplacer le rendu 3D par le laboratoire. Voir `lab/integration.html` pour un exemple de couplage distinct de la production. Tester la migration des identités, les sauvegardes, les actions des Gardiens et le rendu sur appareils réels avant activation dans la partie principale.
