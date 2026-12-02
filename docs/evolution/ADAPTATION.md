# Adaptation, isolement, évolution et confluence

> Spécification fondatrice historique. Pour les fonctionnalités réalisées et les écarts, voir [IMPLEMENTATION.md](IMPLEMENTATION.md).

Statut : spécification cible, non implémentée.

## 1. L'individu et ses stratégies

Séparer les traits transmissibles, les capacités acquises, les croyances, les ressources et les préférences adaptatives. Une prédisposition à apprendre n'est pas un savoir hérité. Une préférence sociale n'est pas une aptitude à coopérer. La représentation initiale doit rester compacte pour les simulations mobiles.

Proposition de capacités observables : observation, exploration, apprentissage expérimental, transmission, coopération et autonomie pratique. Leurs mesures devront être définies à partir de résultats d'actions normalisés, avec nombre d'observations et incertitude ; une capacité non mesurée n'est pas automatiquement nulle. L'échelle [0,1] est conventionnelle. Le registre de premiers et les critères de mesure sont à versionner avant benchmark. Ne pas attribuer une valeur globale à un individu sur son seul rang ζ.

## 2. Divergence sociale volontaire

La séparation peut être relationnelle, géographique ou cognitive. Ces trois dimensions ne sont pas interchangeables. L'agent évalue l'intérêt des interactions et des actions de déplacement en tenant compte de son état, des ressources connues, du coût, de ses liens et de la perturbation reçue. Le moteur historique a déjà une action `explore` ; la première intégration peut moduler ses scores plutôt que créer une téléportation ou une action obligatoire `isolate`.

Mesures candidates : nombre de voisins locaux, poids des liens actifs, appartenance à une composante, temps passé hors du réseau d'origine, distance entre répertoires de connaissances. Employer une fenêtre temporelle et deux seuils (entrée/sortie) pour limiter les oscillations de classification. Les valeurs de seuil et de durée doivent être explicitement fixées et testées ; TOPOLOGY mesure les liens effectivement réalisés. Le réseau d'origine est figé au début de la cohorte d'observation, avec traitement explicite des décès. L'absence de voisins due à une extinction n'est pas un retrait volontaire.

## 3. Plasticité et évolution en isolation

L'isolement peut réduire l'accès aux savoirs sociaux et aux ressources collectives, mais augmenter la part d'expérimentation individuelle dans certaines conditions. Aucune augmentation de compétence n'est accordée au simple fait d'être isolé.

Règle candidate pour une capacité c :

```text
c(t+1) = clamp(c(t) + ℓ_i (1-c(t)) u(t) - d_i c(t) v(t), 0, 1)
```

u est un signal de réussite d'apprentissage observé (pas l'intensité de Ψ), v un signal de coût, oubli ou dégradation explicitement défini, ℓ_i et d_i des coefficients bornés. En l'absence de signaux, aucun changement. Les expériences utilisent les mêmes préconditions et coûts que les autres agents ; HYDROS garde la propriété des ressources matérielles et des mesures. La règle est un modèle discret, non une loi biologique.

Les capacités peuvent influer ultérieurement sur les préférences ou l'efficacité d'actions réellement définies ; leur influence doit être bornée et vérifiable. L'indice ζ n'entre pas directement dans les scores. La résistance à Ψ peut augmenter ou diminuer selon des événements observés, sans immunité garantie et sans transférer automatiquement une adaptation acquise à la descendance.

## 4. Sélection et hérédité

Préserver la sélection démographique par survie et reproduction effectives. La base 0.7.0 utilise une filiation abstraite à un parent et deux traits transmis avec variation. Une première extension doit rester compatible avec cette convention : enregistrer les traits héritables, générer des variations bornées à la naissance via des tirages déterministes dédiés, distinguer la mémoire et l'apprentissage culturel. Une extension à deux parents et à une génétique plus riche est hors périmètre initial sauf décision explicite.

Les coûts des traits (temps d'apprentissage, consommation, erreurs, opportunités manquées) doivent être explicités ; aucune stratégie n'est universellement dominante par construction. La dynamique du réplicateur peut constituer un témoin analytique séparé : dx_i/dt=x_i(f_i-Σ_j x_j f_j), sur le simplexe des fréquences. Elle ne doit pas être présentée comme une conséquence déjà prouvée du moteur individuel ni appliquer une sélection supplémentaire arbitraire.

## 5. Confluence Ω

Un retour vers le groupe, une nouvelle communauté ou une transmission à distance peuvent apparaître par interaction volontaire. Ω désigne ici une possibilité de confluence, pas une commande automatique de réintégration ou une intervention du joueur sous Ψ. Aucun nouveau pouvoir d'Ω n'est implémenté par cette spécification. Conserver la provenance des savoirs, détecter les doublons, mesurer la contribution au répertoire collectif et autoriser le rejet ou l'oubli.

## 6. Issues à observer

Stabilité sans divergence, isolement suivi de progrès, isolement sans progrès, perte de capacités, retour, nouvelle composante, décès. Les catégories doivent être déterminées à partir de traces et non d'une trajectoire scénarisée. Le « vilain petit canard » correspond à une transition observée d'une faible position initiale à une spécialisation durable élevée, avec hausse absolue vérifiée ; fixer les critères avant mesure. Conserver les échecs et les décès dans le dénominateur des cohortes.
