# SOCIETAS — F.1, demandes et consentement privés

Le port opt-in de PerceptioSession expose socialSkills(observer), cooperationProposal(observer,frames) et cooperationResponses(observer). Aucun appel ne décide à la place du destinataire ou n'invoque HYDROS.

## Observations locales (port de confiance)
- social-presence : subject = identifiant natif du pair, performer-id/native-id exact, tick courant.
- cooperation-request:<operation> : subject = societas:<tick>:<id demandeur>:<id destinataire>:<operation>, performer-id exact du demandeur ; le tick encodé est celui de l'émission, l'admission doit être au tick suivant exactement, avec présence du demandeur observée séparément à ce nouveau tick.
- affordance:<operation> : quantité disponible conservatrice positive dans l'unité de l'objectif sur un site local déclaré.

Le port ne transporte que l'identifiant, les acteurs, l'opération et le tick, jamais le livre privé ou le déficit du demandeur. Une proposition n'est pas une preuve de livraison ni une compétence générale ; le futur adaptateur COUPLING doit établir le lien avec une demande réellement émise et un canal local perceptible. La réponse est une décision non contraignante, non une réservation. Les callbacks du capteur restent de confiance et ne sont pas un mécanisme d'authentification.

## Critères retenus
Deux observations positives distinctes, positives majoritaires parmi les épisodes déterminés ; contradictions entre métriques sur le même résultat traitées comme ambiguës. Heuristique déclarée, pas de métier. Une demande par requête d'agenda, un accord maximum par destinataire et tick ; ordre stable. Priorité aux besoins vitaux et au contrôle/agenda natifs. Aucun transfert de connaissance automatique : INVENTIO demeure le chemin d'apprentissage observé. Les fonctions sont sans mutation après capture, ne modifient pas les sauvegardes. Une coordination de gestes, une admission durable et des campagnes sociales non contrôlées restent nécessaires.

## Temporalité F.2
La capture PERCEPTIO est atomique et unique par tick. Une demande dérivée après capture au tick t doit être transportée et observée au tick t+1. Une demande anticipée ou tardive est ignorée ; aucune acceptation n'est un ordre physique. Le futur transport doit garantir l'origine, la livraison et la non-duplication, sans injecter de connaissance privée. Le résultat est dérivé, non journalisé : le port ne garantit pas encore une réservation ou un engagement durable.
