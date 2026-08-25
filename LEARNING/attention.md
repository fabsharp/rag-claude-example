# Transformer et mécanisme d'attention

Pour la phrase :

`Je mange une pomme.`

nous avons maintenant (voir [tokens](./tokens.md) et [matrice d'embedding](./embeddings.md)) quelque chose comme :

```text
"Je" → [0.13, -0.51, ...]
"mange" → [0.21, -0.72, ...]
"une" → [0.04, 0.19, ...]
"pomme" → [0.67, -0.11, ...]
"." → [-0.31, 0.07, ...]
```

Nous avons donc transformé du texte en nombres.

Mais il reste un problème majeur :

chaque vecteur représente pour l'instant essentiellement son propre jeton.

Le modèle doit maintenant comprendre les relations entre les jetons.

C'est notamment le rôle du Transformer et de son mécanisme d'attention.

## Le problème du contexte

Prenons deux phrases :

`Je mange une pomme.`

et :

`La pomme de douche est cassée.`

Le jeton "pomme" peut initialement être associé au même vecteur dans les deux phrases.

Pourtant, son sens dépend fortement des autres mots :

`mange → pomme`

nous fait penser au fruit.

Alors que :

`pomme → douche`

nous fait comprendre qu'il s'agit d'une pomme de douche.

Le modèle doit donc pouvoir utiliser les autres jetons de la phrase pour construire une représentation contextualisée de chaque jeton.

C'est l'une des fonctions essentielles de la self-attention.

## Avant l'attention : la position

Il existe également un autre problème.

Nous avons une séquence de vecteurs :

```text
[
vecteur("Je"),
vecteur("mange"),
vecteur("une"),
vecteur("pomme")
]
```

Le Transformer doit pouvoir exploiter l'ordre des éléments.

Compare :

`Le chien mord le facteur.`

et :

`Le facteur mord le chien.`

Les mots sont presque exactement les mêmes, mais leur ordre change complètement le sens.

Il faut donc fournir au Transformer une information sur la position des jetons.

De façon conceptuelle, on peut imaginer :

```text
embedding du token +
information de position
↓
vecteur d'entrée du Transformer
```

Par exemple :

```text
"Je" + position 0
"mange" + position 1
"une" + position 2
"pomme" + position 3
```

Les Transformers modernes utilisent différentes techniques pour représenter cette information de position. Pour l'instant, l'idée importante est simplement :

Le Transformer doit disposer d'informations lui permettant de distinguer les positions des différents jetons.

## La self-attention

Nous avons maintenant une séquence de vecteurs :

```text
Le      → vecteur_Le
chat    → vecteur_chat
mange   → vecteur_mange
la      → vecteur_la
souris  → vecteur_souris
```

Ces vecteurs donnent au Transformer une représentation de départ de chaque jeton.

Mais il manque encore quelque chose d'essentiel : **le contexte de la phrase**.

Prenons le jeton :

```text
"mange"
```

Pour mieux représenter `"mange"`, il est utile de savoir :

- **qui mange ?** → `"chat"`
- **quoi ?** → `"souris"`

Autrement dit, le vecteur de `"mange"` ne devrait pas contenir uniquement de l'information provenant de `"mange"`.

Il devrait également récupérer de l'information provenant des autres jetons pertinents de la phrase.

C'est précisément ce que permet la **self-attention**.

### Construire un nouveau vecteur pour "mange"

On part du vecteur actuel de `"mange"` :

```text
mange → vecteur_mange
```

Le mécanisme d'attention va examiner les différentes positions de la phrase :

```text
Le      → vecteur_Le
chat    → vecteur_chat
mange   → vecteur_mange
la      → vecteur_la
souris  → vecteur_souris
```

et déterminer **quelle quantité d'information récupérer à chaque position**.

Imaginons par exemple que le modèle calcule :

```text
Pour construire la nouvelle représentation de "mange" :

Le      → 0.02
chat    → 0.40
mange   → 0.10
la      → 0.03
souris  → 0.45
```

Ces nombres sont les **poids d'attention**.

Ils indiquent ici dans quelles proportions les informations provenant des différentes positions vont participer à la construction de la nouvelle représentation de `"mange"`.

On peut donc imaginer, de manière simplifiée :

```text
nouveau vecteur de "mange"

        0.02 × information de "Le"
      + 0.40 × information de "chat"
      + 0.10 × information de "mange"
      + 0.03 × information de "la"
      + 0.45 × information de "souris"
```

Le résultat est un **nouveau vecteur pour `"mange"` qui contient maintenant de l'information provenant de son contexte**.

Conceptuellement :

```text
avant la self-attention

mange
  ↓
[vecteur représentant principalement "mange"]


après la self-attention

chat ─────┐
          │
mange ────┼──→ nouveau vecteur de "mange"
          │
souris ───┘
```

Ce nouveau vecteur peut donc représenter `"mange"` **dans le contexte de cette phrase précise**.

### Et cela se produit pour chaque jeton

Le Transformer ne fait pas ce calcul uniquement pour `"mange"`.

Il construit également une nouvelle représentation de `"Le"`, puis de `"chat"`, de `"la"` et de `"souris"`.

Pour construire `"chat"`, par exemple, les poids pourraient être différents :

```text
Le      → 0.10
chat    → 0.30
mange   → 0.45
la      → 0.05
souris  → 0.10
```

Pour construire `"mange"` :

```text
Le      → 0.02
chat    → 0.40
mange   → 0.10
la      → 0.03
souris  → 0.45
```

Chaque position pose donc, en quelque sorte, sa propre question :

> **De quelles positions dois-je récupérer de l'information, et dans quelles proportions, pour construire ma nouvelle représentation ?**

On peut représenter l'ensemble des poids calculés sous la forme d'une matrice :

| ↓ représentation construite \ source → |  Le | chat | mange |  la | souris |
| -------------------------------------- | --: | ---: | ----: | --: | -----: |
| **Le**                                 | .40 |  .35 |   .15 | .05 |    .05 |
| **chat**                               | .10 |  .30 |   .45 | .05 |    .10 |
| **mange**                              | .02 |  .40 |   .10 | .03 |    .45 |
| **la**                                 | ... |  ... |   ... | ... |    ... |
| **souris**                             | ... |  ... |   ... | ... |    ... |

Chaque **ligne** correspond donc à la construction d'une nouvelle représentation.

Par exemple, la ligne `"mange"` signifie :

```text
Je suis en train de construire
la nouvelle représentation de "mange".

Quelle importance dois-je donner
aux informations provenant de :

Le ?
chat ?
mange ?
la ?
souris ?
```

### La matrice n'est pas symétrique

En regardant le tableau, on pourrait s'attendre à ce que la case `"mange" → "chat"` et la case `"chat" → "mange"` contiennent la même valeur. Ce n'est pas le cas : l'une vaut `.40`, l'autre `.45`.

C'est normal, car **une case ne mesure pas une ressemblance entre deux jetons**, ce qui serait effectivement symétrique. Elle mesure **un besoin orienté** :

```text
case ("mange", "chat") = .40

    Pour me construire, moi "mange",
    j'ai besoin de "chat" à hauteur de .40


case ("chat", "mange") = .45

    Pour me construire, moi "chat",
    j'ai besoin de "mange" à hauteur de .45
```

Ce sont deux questions différentes, posées par deux positions différentes. Rien n'impose que les réponses coïncident, et intuitivement elles ne le font pas : `"mange"` cherche surtout qui mange et quoi, tandis que `"chat"` cherche plutôt son déterminant `"Le"` et le verbe qui le gouverne.

Autrement dit : _j'ai besoin de toi_ n'implique pas _tu as besoin de moi autant_.

### Pourquoi les lignes se lisent, mais pas les colonnes

Cette asymétrie a une conséquence pratique sur la façon de lire le tableau.

**Une ligne est une répartition complète** : ses poids somment toujours à 1. C'est la définition même de « dans quelles proportions je récupère de l'information », et cela garantit qu'une position ne peut pas s'alimenter d'une quantité d'information arbitraire.

```text
ligne "mange"

    .02 + .40 + .10 + .03 + .45 = 1
```

**Une colonne, elle, ne somme à rien de particulier.** Ce n'est pas une répartition, simplement une collection de demandes indépendantes adressées au même jeton. Une colonne dont les valeurs sont globalement élevées indique un jeton très sollicité, donc influent dans la phrase — mais ce n'est qu'une observation, pas une grandeur que le modèle contrôle.

C'est pour cela qu'on parle de **self-attention** :

le mécanisme d'attention est appliqué entre les éléments **d'une même séquence**.

```text
séquence
   │
   ├── Le ─────┐
   ├── chat ───┤
   ├── mange ──┼──→ chaque position récupère
   ├── la ─────┤    de l'information des autres
   └── souris ─┘
```

À la sortie de cette étape, nous avons toujours **un vecteur par position** :

```text
Le      → nouveau_vecteur_Le
chat    → nouveau_vecteur_chat
mange   → nouveau_vecteur_mange
la      → nouveau_vecteur_la
souris  → nouveau_vecteur_souris
```

Mais contrairement aux vecteurs de départ, ces nouvelles représentations ont intégré de l'information provenant du contexte.

### Mais comment le modèle décide-t-il que "mange" doit regarder fortement "chat" et "souris" ?

C'est là qu'interviennent les trois notions fondamentales du mécanisme d'attention :

- **Query (Q)**
- **Key (K)**
- **Value (V)**

Elles permettent respectivement de déterminer **ce qu'une position recherche**, **ce que chaque position peut faire correspondre**, puis **quelle information sera effectivement récupérée**.

C'est l'objet de la section suivante : [Query, Key et Value](./query-key-value.md).
