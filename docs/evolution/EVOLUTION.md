# EVOLUTION 0.8.0 — spécification maîtresse

> Spécification fondatrice historique. Pour les fonctionnalités réalisées et les écarts, voir [IMPLEMENTATION.md](IMPLEMENTATION.md).

Statut : **spécification de développement**, pas une implémentation livrée. Base : ZETA 0.7.0 et HYDROS 0.1.0.

## Vision

Faire évoluer non seulement les savoirs d'un individu, mais sa capacité à apprendre, sa stratégie, son rapport à la société et sa descendance. Un individu mal adapté à la norme locale peut se différencier et, sous certaines conditions, développer une spécialisation supérieure à sa référence initiale. Il peut aussi rester stable, perdre des capacités, revenir au groupe ou mourir selon les règles de survie. Aucune réussite n'est garantie.

Le mécanisme narratif et expérimental Ψ–ζ (« vilain petit canard ») est central : le joueur incarne Ψ lorsqu'il exerce son influence fictive par l'Arche ; la réponse individuelle est calculée par ZETA. L'isolement est une issue émergente et non un ordre du joueur, ni un prérequis obligatoire au progrès. Ω représente une possibilité de confluence, jamais une réunion forcée. Voir [PSI.md](PSI.md).

## Exigences non négociables

- Ψ-joueur est exogène. Aucun agent, ordonnanceur ou IA de ZETA ne doit inventer une intervention attribuée au joueur. Les scénarios automatisés de laboratoire sont étiquetés comme tels.
- L'Arche est un ordinateur quantique fictif. Le champ d'influence est un mécanisme de jeu, pas une affirmation de contrôle mental réel.
- Pas d'attaque directe ni de téléportation, de prise de contrôle, de changement forcé d'action ou de capacité par une commande Ψ. Les conséquences passent par les décisions et les lois du monde.
- Pression externe Ψ, contraintes du milieu, conflits entre agents et apprentissage autonome doivent pouvoir être séparés dans les traces.
- Ne pas assimiler « inférieur à la moyenne » à une valeur morale, biologique ou humaine. Les indicateurs décrivent seulement des capacités modélisées dans un contexte.
- Pas de bonus automatique lié à la souffrance, à l'isolement, à une bifurcation ou à la pression. La progression résulte d'expériences, de ressources et de compétences effectivement acquises.
- HYDROS demeure propriétaire de la physique ; ZETA ne simule pas un champ quantique réel.
- Riemann et GRH continuent de fournir les contrats arithmétiques du moteur ; aucun lien avec la biologie ou Yang–Mills n'est déclaré démontré.

## Composants cibles

| Composant conceptuel | Entrées | Sorties / propriété |
|---|---|---|
| `PsiIntervention` | Commande explicite du joueur ou scénario identifié | Événement immuable, validé, borné, annulable |
| `PsiField` | Interventions actives et position | Influence fictive reçue, jamais une décision |
| `IndividualSusceptibility` | Traits, contexte, historique | Sensibilité bornée |
| `AdaptivePressure` | Exposition, conflits, récupération | Tension et sources séparées |
| `AdaptiveGap` / `Bifurcation` | Tension effective, état adaptatif | Indicateurs de stabilité et changement de régime |
| `SocialWithdrawal` | Choix et interactions réels | Observation de détachement, non commande de déplacement |
| `IsolationEvolution` | Ressources, décisions, apprentissage | Acquisition ou perte de capacités en contexte isolé |
| `IndividualZeta` | Capacités effectivement acquises | Profil et indice arithmétique relatif |
| `AdaptiveResistance` | Historique, récupération, apprentissage | Modulation bornée de la sensibilité future |
| `NaturalSelection` / `Heredity` | Survie, reproduction, traits | Variation générationnelle, pas de récompense arbitraire |
| `OmegaConfluence` | Contacts volontaires, savoirs compatibles | Réintégration ou formation de nouveaux réseaux |

Ces noms définissent des responsabilités, pas des classes JavaScript existantes. L'organisation en fichiers est proposée dans [INTEGRATION-0.8.0.md](INTEGRATION-0.8.0.md).

## Ordre causal cible

ARKHÉ reçoit une intention du joueur → valide et transmet l'événement Ψ → ZETA évalue l'exposition et les contraintes → l'agent choisit une action réalisable → HYDROS résout les interactions physiques nécessaires → l'agent observe les résultats → les capacités et relations peuvent évoluer → ENTROPY et TOPOLOGY mesurent les états résultants.

Aucune flèche ne doit permettre au joueur d'écrire directement les traits, la position, les relations, les croyances, l'énergie ou l'indice ζ de la cible. Aucun observateur ne doit inventer un événement causal.

## Critère de livraison

Le moteur 0.8.0 ne pourra être annoncé comme livré que lorsque ses sources, migrations, tests historiques et nouveaux tests, laboratoire et rapport comparatif réellement exécuté auront été produits. Les contrats et paramètres proposés ci-dessous sont à réviser si les tests démontrent un défaut ; aucune certification Lean n'est déclarée avant exécution réelle de la preuve.
