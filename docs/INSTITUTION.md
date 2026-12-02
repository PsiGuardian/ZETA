# INSTITUTION 1.4.0 — associations d'entraide et réputation

Statut : prototype expérimental opérationnel, indépendant de tout jeu. Pas de preuve de sociologie humaine, de gouvernance autonome ni de certification Lean. Les institutions initiales sont des associations détectées à partir de transferts réellement résolus par GENESIS ; aucune ressource physique n'est créée et HYDROS reste inchangé. Le joueur reste la seule origine des interventions Ψ attribuées au joueur.

## Mécanisme

À l'activation, aucun groupe et aucune réputation observée n'existent. Pour les 32 derniers ticks, on conserve les tentatives de coopération résolues entre deux agents co-localisés au moment du transfert. Une tentative échouée peut avoir une quantité nulle ; un don est strictement positif. Les transferts historiques entre agents qui ont changé de cellule durant la résolution d'un tick restent possibles dans GENESIS et sont exclus du registre local. Le module ne corrige pas cette règle héritée.

Pour une cellule c, ne retenir comme preuves de convention que les dons dont les deux participants sont toujours vivants et actuellement dans c. Former une association si l'on observe au moins trois dons, au moins deux donateurs et deux bénéficiaires distincts, au moins trois participants distincts et au moins un participant ayant joué les deux rôles. Cette dernière condition est une réciprocité faible de rôles, pas une preuve de réciprocité directe, d'engagement ni de consentement explicite. Tous les participants des dons admissibles constituent le groupe observé. Il existe au plus une association par cellule ; des réseaux indépendants peuvent être agrégés par ce critère et des acteurs qui reviennent peuvent réactiver de vieux échanges encore présents dans la fenêtre. La structure n'est donc ni une institution juridique ni une partition complète de la population.

### Identité et continuité

Une association conserve son identifiant au tick suivant seulement si la cellule reste la même, le critère reste vrai et au moins un membre subsiste. Sinon, elle se dissout. Une nouvelle association reçoit un identifiant monotone inédit. Les fondateurs sont les membres présents à la création ; le renouvellement complet est enregistré une seule fois si aucun fondateur n'est encore membre d'une association demeurée continue. Cela n'implique pas que les fondateurs soient morts, ni qu'une règle ait été enseignée aux nouveaux membres. La continuité est une convention d'observation explicite. Les adhésions et départs sont inférés de la participation effective, et non déclarés par les agents.

### Réputation et décisions

Soient S(c,i) et A(c,i) les nombres de dons positifs et tentatives locales du donateur i dans c pendant la fenêtre. Avec un prior Beta(1,1) et une vraisemblance Bernoulli idéalisée, la moyenne postérieure est

    R(c,i) = (S(c,i) + 1)/(A(c,i) + 2).

L'interprétation est limitée : les tentatives ne sont ni nécessairement indépendantes ni identiquement distribuées ; la réussite dépend de l'énergie et de l'ordre de résolution. Il s'agit d'une estimation lissée de réussite des tentatives, pas d'une mesure morale, ni d'une probabilité calibrée de fiabilité. Le registre local partagé représente une visibilité idéale des échanges, sans diffusion par LINGUA.

Politiques :
- `observe` (défaut) : observation seule ; aucune modification de score, partenaire ni état historique.
- `random-control` : si l'agent appartient à l'association de sa cellule et dispose d'au moins un partenaire réalisable à la planification, ajouter 0,30 au score de coopération, puis sélectionner uniformément (max de tirages indexés) un partenaire parmi ceux-ci si l'action coopération est choisie.
- `active` : même bonus et ensemble de candidats ; choisir le partenaire maximisant R(c,i) + 0,05 U, où U est un tirage déterministe indexé indépendant des tirages historiques. Les candidats sont les pairs co-localisés, vivants, ayant moins d'énergie que le donateur après coût d'action anticipé. La disponibilité peut changer avant la résolution. Les autres actions et leur sélection sont intactes. Le bonus est un mécanisme conçu, pas une norme inventée par l'agent. Le destinataire ne doit pas nécessairement appartenir à l'association.

Le don reste exactement la règle GENESIS : quantité entre 0 et 3 unités abstraites d'énergie, soustraite au donateur et ajoutée au bénéficiaire, après coût d'action. Aucune quantité n'est donnée sur simple proposition. Un don nul ne vaut pas coopération accomplie. Le registre des tentatives locales ne couvre pas toutes les coopérations historiques. Ce n'est pas une énergie en joules ni une transaction HYDROS.

## Contrats vérifiés

- 0 <= dons <= tentatives ; 0 <= quantité transférée <= 3*dons (tolérance Float64).
- créations - dissolutions = associations actuelles ; prochain identifiant = créations + 1.
- entrées - sorties = nombre de membres actuels ; au plus une association par cellule.
- preuves récentes, identifiants et ordre des ticks valides ; une tentative locale au plus par donateur par tick.
- groupes admissibles recalculés à la restauration ; historique borné à 128 observations. Les groupes et la réputation ne sont pas un oracle sur l'avenir.
- aucune modification de trajectoire historique en mode observe ou lorsque le module est désactivé ; les nouveaux tirages ne modifient pas les anciens.
- continuité de groupe après remplacement complet des fondateurs et dissolution sans chevauchement vérifiées sur fixtures déterministes. Cela ne démontre pas l'émergence de ces événements dans une simulation libre.
- le snapshot schema 1 contient la politique, les événements locaux, groupes, compteur monotone, historique et bilans. Replay SDK version 1 inclut enableInstitution.

## API

```js
await zeta.call('enableInstitution', {policy:'active'});
await zeta.call('step', {n:128});
const report = await zeta.call('institutionReport');
```

L'activation est prospective et la politique est fixe. Le rapport détaché expose groups (id, cellule, création, âge, fondateurs, membres, indicateur de renouvellement, réputation), totals et history. Les Game Bridge, SDK local et Worker, protocole historique et session contrefactuelle peuvent utiliser ces commandes. Le jeu peut représenter les groupes mais ne leur impose pas de membres. Les autres modules sont optionnels. Les rapports contrefactuels incluent les deux états institutionnels lorsque le module est actif.

## Expérience préliminaire

`npm run institution -- 4 256 results/institution` : 3 modes arithmétiques × 4 graines × 3 politiques, grille 3×3, 64 agents initialement, plafond 120, 256 ticks. LINGUA active, EVOLUTION et DYNAMICS actifs ; découverte physique désactivée pour ce pilote. Aucun changement de paramètres après constat des résultats. Les trajectoires peuvent diverger : on apparie les configurations initiales, pas les événements réalisés. Les trois modes réutilisent les mêmes graines ; aucune inférence statistique générale. Le pilote ne vise pas une civilisation historique.

| Indicateur cumulé (12 mondes/politique) | Observe | Témoin aléatoire | Active |
|---|---:|---:|---:|
| Coopérations historiques | 132 | 134 | 134 |
| Dons locaux | 114 | 114 | 114 |
| Associations formées | 4 | 4 | 4 |
| Associations dissoutes | 4 | 4 | 4 |
| Groupe-ticks (somme des groupes présents à chaque observation) | 6 | 6 | 6 |
| Membre-ticks | 32 | 34 | 33 |
| Renouvellements complets | 0 | 0 | 0 |
| Âge maximal observé | 1 | 1 | 1 |
| Population finale moyenne | 14,67 | 14,17 | 14,25 |

Un âge maximal de 1 signifie deux observations consécutives au maximum. Le résultat principal est négatif : aucun gain de persistance ni émergence durable. L'identité survit au renouvellement des fondateurs dans le test construit, pas dans les 36 mondes libres. L'instabilité du voisinage et la raréfaction de la population limitent les occasions ; le pilote ne permet pas de quantifier séparément ces causes. La réputation n'apporte pas de bénéfice démontré par rapport au témoin à bonus identique. Toutes les valeurs individuelles sont dans results/institution/benchmark.json et .csv.

## Suite

COEVOLUTION : permettre des différences héritables dans les coûts et préférences, l'apprentissage des conventions et la transmission culturelle ; comparer à des témoins avec budgets comparables. LINGUA devra porter les règles et la réputation plutôt que supposer un registre parfaitement visible. Une norme devrait pouvoir être proposée, contestée, adoptée ou abandonnée par des agents, avec engagements explicites. Une institution durable exigera des mécanismes de mémoire et de renouvellement, non un bonus arbitrairement plus grand. Biens communs, gouvernance, droits, spécialisation, sanctions, autorités et organisations multi-cellules ne sont pas livrés. Ne pas annoncer une grammaire autonome ni une théorie générale de l'institution.
