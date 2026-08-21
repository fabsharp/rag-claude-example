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

Nous pouvons maintenant arriver au mécanisme central du Transformer : la self-attention.

L'idée générale est assez intuitive :

Pour construire la représentation d'un jeton, le modèle regarde les autres jetons et détermine lesquels sont importants pour comprendre celui-ci.

Prenons :

Le chat mange la souris.

Lorsque le Transformer traite "mange", certains mots peuvent être particulièrement utiles :

```text
Le
chat      ← important
mange     ← jeton traité
la
souris    ← important
```

Le modèle peut apprendre que "chat" et "souris" apportent beaucoup d'informations pour comprendre "mange".

On peut représenter très grossièrement l'attention de "mange" comme :

```text
Le → 0.02
chat → 0.40
mange → 0.10
la → 0.03
souris → 0.45
```

Ces valeurs sont appelées ici des poids d'attention.

Elles indiquent l'importance relative accordée aux différents jetons pour cette opération d'attention.

Chaque jeton construit une nouvelle représentation

Prenons :

```text
Le chat mange la souris
```

Après l'étape d'embedding, chaque jeton possède un vecteur :

```text
Le → vecteur_Le
chat → vecteur_chat
mange → vecteur_mange
la → vecteur_la
souris → vecteur_souris
```

Mais ces vecteurs ne prennent pas encore suffisamment en compte le contexte de cette phrase.

Le mécanisme de self-attention va donc construire un nouveau vecteur pour chaque position, en utilisant des informations provenant des différentes positions de la séquence.

Prenons "mange".

Pour construire sa nouvelle représentation, le mécanisme d'attention va déterminer quelle importance donner aux différentes positions :

importance pour "mange"

```text
Le faible
chat forte
mange ...
la faible
souris forte
```

On peut imaginer, uniquement pour comprendre le principe :

```text
Le → 0.02
chat → 0.40
mange → 0.10
la → 0.03
souris → 0.45
```

Ces nombres sont des poids d'attention.

Ils permettent au modèle de combiner les informations provenant des différentes positions pour construire une nouvelle représentation de "mange".

Mais ce calcul n'est pas effectué uniquement pour "mange".

Il est effectué pour chaque position :

| ↓ construit \ source → | Le  | chat | mange | la  | souris |
| ---------------------- | :-: | :--: | :---: | :-: | :----: |
| **Le**                 |  ✓  |  ✓   |   ✓   |  ✓  |   ✓    |
| **chat**               |  ✓  |  ✓   |   ✓   |  ✓  |   ✓    |
| **mange**              |  ✓  |  ✓   |   ✓   |  ✓  |   ✓    |
| **la**                 |  ✓  |  ✓   |   ✓   |  ✓  |   ✓    |
| **souris**             |  ✓  |  ✓   |   ✓   |  ✓  |   ✓    |

Chaque ligne correspond donc à la question :

De quelles positions dois-je récupérer de l'information, et dans quelles proportions, pour construire ma nouvelle représentation ?

On pourrait par exemple obtenir :

| ↓ construit \ source → | Le  | chat | mange | la  | souris |
| ---------------------- | :-: | :--: | :---: | :-: | :----: |
| **Le**                 | .40 | .35  |  .15  | .05 |  .05   |
| **chat**               | .10 | .30  |  .45  | .05 |  .10   |
| **mange**              | .02 | .40  |  .10  | .03 |  .45   |
| **la**                 | ... | ...  |  ...  | ... |  ...   |
| **souris**             | ... | ...  |  ...  | ... |  ...   |

Chaque ligne donne une distribution différente.

### Mais comment calcule-t-on ces poids ?

C'est maintenant qu'on peut introduire [Query, Key et Value](./query-key-value.md).
