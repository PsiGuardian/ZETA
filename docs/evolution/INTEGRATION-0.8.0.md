# EVOLUTION 0.8.0 — intégration technique

> Spécification fondatrice historique. Pour les fonctionnalités réalisées et les écarts, voir [IMPLEMENTATION.md](IMPLEMENTATION.md).

Spécification de port, aucune nouvelle API ci-dessous n'est actuellement livrée. Les noms sont des propositions à stabiliser lors de l'implémentation.

## 1. Organisation cible

```text
src/
  evolution/
    index.js              # orchestration, configuration, état et validation
    psi.js                # commandes, provenance et exposition
    pressure.js           # tension et récupération
    gap.js                # potentiel et transitions latentes
    adaptation.js         # capacités, plasticité et résistance
    individual-zeta.js    # profil et indice
    heredity.js           # traits transmissibles
    report.js             # indicateurs et traces sans effet causal
  index.js                # points d'intégration explicites dans ZetaEngine
  protocol.js             # commandes Worker versionnées
  hydros/                 # paquet physique inchangé
```

Ce découpage évite de mélanger l'état adaptatif et les registres historiques. Il n'est pas nécessaire de créer un fichier par concept si cela duplique les responsabilités. Les fonctions de calcul pur doivent être testables indépendamment.

## 2. Port proposé

```js
// Pseudo-code d'intégration future — non exécutable avec la base 0.7.0.
world.enableEvolution({ policy: 'psi-gap-zeta' });
world.emitPsi({ eventId: 'local-0001', origin: 'player',
  agentId: 7, intensity: 0.6, duration: 12, channel: 'perturbation' });
world.step(1);
world.evolutionReport({ agentId: 7 });
world.cancelPsi('local-0001');
```

`enableEvolution` opt-in, idempotent pour une configuration identique, incompatible avec un changement silencieux de politique. `emitPsi` valide toutes les entrées avant modification et refuse les cibles non vivantes. Identifiants uniques pour rendre la répétition du même événement idempotente ; même identifiant et contenu différent : rejet. Le joueur ne peut pas appeler une opération interne d'écriture d'état adaptatif. `cancelPsi` met fin à l'émission à une frontière de pas documentée ; ne réinitialise pas la mémoire. Les rapports sont des copies détachées.

Le port Worker reprend la forme actuelle `{id, command, args}` / `{id, ok, value}` et ajoute les commandes correspondantes. Le jeu reste responsable de l'authentification, des permissions, de la limitation des appels et de l'autorité de la simulation. Les sauvegardes locales ne constituent pas une sécurité anti-triche. Les limites exactes d'intensité, durée, budget et taille des journaux restent à choisir avant implémentation.

## 3. Ordre de calcul et reproductibilité

1. Valider les événements à la frontière du pas, ordre canonique et provenance.
2. Calculer les opportunités arithmétiques sans modifier le budget ; utiliser l'état pré-action pour la réception et les décisions.
3. Actualiser tension et variable adaptative ; produire seulement des modulations bornées des scores réalisables. Ne jamais lever un score interdit (`-Infinity`).
4. Résoudre les décisions dans l'ordre déterministe historique, avec HYDROS pour les expériences physiques.
5. Actualiser les capacités selon les résultats réellement observés et gérer naissances/décès, sans double mise à jour.
6. Mettre à jour les diagnostics, journaux et observateurs ; conserver séparément les causes et les conséquences.

Documenter précisément les conventions de temps (notamment si une naissance apparaît avant ou après les rapports). Les nouveaux tirages utilisent un espace de clés réservé ; ne jamais décaler les tirages historiques. Les rapports ne tirent aucun hasard influençant la simulation. Le mode historique désactivé doit conserver les mêmes trajectoires, en excluant les nouveaux champs et la version du snapshot de la comparaison.

## 4. Sauvegardes et migration

Proposer un checkpoint `evolution` optionnel avec numéro de schéma, politique, configuration immuable, états adaptatifs des agents vivants, interventions actives, registre d'identifiants, compteurs, références de cohortes et historique borné. Préserver la provenance des commandes. Valider nombres finis, domaines, références, cohérence des ticks, invariants et taille avant restauration. Documenter les événements périmés et les données de cohorte conservées après un décès. Le port ne doit pas exposer de référence mutable vers l'état physique.

Migration 0.7.0 : conserver les données existantes, EVOLUTION désactivé en l'absence d'activation explicite ; ne pas inventer d'exposition historique ni de capacité déjà mesurée. Si un ancien monde active EVOLUTION plus tard, commencer à son tick courant, initialisation documentée et nouvelles observations seulement. Maintenir les anciens chemins de migration déjà supportés, avec tests dédiés. `setInfluence` reste historique ; dans le mode nouveau, choisir explicitement une politique de coexistence pour éviter de compter deux fois une même commande. Préférence : ne pas exposer le port historique dans l'interface Ψ du jeu et interdire la coexistence sur une cible tant que sa sémantique n'est pas validée.

## 5. Étapes de réalisation

A. Fonctions pures : pression, gap, indice individuel, paramètres et tests de domaine.
B. Port Ψ et provenance, sauvegardes, migration, option désactivée par défaut.
C. Couplage aux scores d'action et apprentissage effectif, mesures d'isolement et de retour.
D. Plasticité et traits transmissibles, cohérence des ressources et des décisions.
E. Laboratoire, contrefactuels et benchmarks appariés, profilage des coûts de calcul.
F. Rapport, registre des contrats et éventuel lot Lean distinct.

HYDROS 0.1.0 demeure inchangé dans cette étape. L'adaptateur Three.js, le serveur d'ARKHÉ et les nouveaux solveurs physiques nécessiteront des livraisons séparées.

## Addendum — port public déjà livré en préparation

Le [Game Bridge v1](../GAME-BRIDGE.md) est désormais exécutable pour le canal historique de suggestion d'action. Le protocole public distinct `createGameProtocol()` est le point d'entrée de tout jeu externe. Les API Ψ ci-dessus restent des propositions internes : le canal futur `psi` doit être ajouté au bridge et annoncé uniquement lorsque réellement supporté. Conserver les tests historiques et les contrats BRIDGE-001 à BRIDGE-007. La version moteur reste 0.7.0 dans cette préparation.
