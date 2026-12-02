# Intégration future à ARKHÉ

ZETA est séparé du rendu. Le jeu 3D reste fondé sur Three.js/WebGL et des actifs GLB/glTF. Pour cette livraison, aucune archive du jeu ARKHÉ 0.0.3 n'a été modifiée ni testée : l'interface actuelle est un laboratoire indépendant. Ne pas remplacer le moteur existant sans migration et tests de non-régression.

Interface livrée : `src/worker.js` possède l'instance ZetaEngine via `src/protocol.js`. Les requêtes sont de la forme `{id, command, args}` ; la réponse est `{id, ok, value}` ou `{id, ok:false, error}`. Les commandes sont `init` (config), `step` (n), `snapshot`, `restore` (snapshot), `summary`, `influence` (agentId, action, strength, duration), `clearInfluence` (agentId), `traceStep` (agentId), `opportunity` (epoch, cell), `assertInvariants`. Le thread graphique pourra recevoir des snapshots complets ; les deltas et l'adaptateur Three.js ne sont pas livrés. L'interface actuelle du laboratoire reste synchrone. Une unité temporelle du moteur n'est pas une année historique. La conversion pas/temps du jeu reste à définir.

Le serveur PHP/MariaDB d'ARKHÉ pourra enregistrer un snapshot versionné, la configuration, les événements autorisés et un compteur de pas. La sauvegarde du laboratoire est locale JSON ; aucune route serveur n'est livrée. L'autorité serveur, la synchronisation, les contrôles d'intégrité et les migrations nécessiteront un travail spécifique.

Le moteur d'influence fournit une suggestion par individu (amplitude [-1,1], durée 1–1000 pas), sans garantie d'action, remplaçable et révocable. Les six Gardiens Ω, Ψ, Χ, Φ, Λ, Θ ne sont pas encore associés à des pouvoirs spécifiques. Aucun effet de dégâts directs du joueur n'est implémenté.

## Jalons révisés

0.1.0 Genesis, 0.2.0 Causality/GRH, 0.3.0 THETA, 0.4.0 ENTROPY, 0.5.0 TOPOLOGY : livrés. 0.6.0 MATTER (expérimentation ouverte, propriétés des matériaux et future interaction HYDROS), puis généalogie étendue, dynamique sociale et intégration 3D : à développer. Le solveur HYDROS est un projet séparé. La certification Lean et la validation mobile restent à réaliser.

```js
const worker = new Worker(new URL('./src/worker.js', import.meta.url), {type:'module'});
worker.onmessage = ({data}) => console.log(data);
worker.postMessage({id:1, command:'init', args:{config:{mode:'grh',seed:27}}});
worker.postMessage({id:2, command:'step', args:{n:8}});
worker.postMessage({id:3, command:'snapshot'});
```

## ENTROPY 0.4.0

Commandes Worker supplémentaires : `enableEntropy` (sans arguments) puis `entropyReport` (sans arguments). L'activation est idempotente et ne modifie pas les décisions. `snapshot` conserve l'observation si elle est active. Un ancien snapshot ne permet pas de reconstruire les pertes passées. Le rendu peut afficher les indicateurs sans modifier les agents.

## TOPOLOGY 0.5.0

Commande Worker `topologyReport` avec `args:{threshold:1,projection:'max'}` (ou `mutual`). Pas d'état additionnel sauvegardé. Pour le jeu, calculer à une fréquence réduite, hors boucle de rendu. Le calcul est synchrone dans le laboratoire ; la commande Worker permet l'isolation du thread pour ARKHÉ.

## Architecture 0.6.1

HYDROS 0.1.0 est livré sous `src/hydros/` et en paquet autonome. La physique MATTER y est centralisée, ZETA conserve la recherche expérimentale. Voir `DECOUPLING.md`. Les méthodes historiques restent disponibles.

## Mise à jour 1.0.0
Le contrat actuel est [INTEGRATION-1.0.md](INTEGRATION-1.0.md). Les sections précédentes sont historiques.
