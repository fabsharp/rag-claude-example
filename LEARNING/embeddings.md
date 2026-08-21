# Matrice d'embeddings

Le modèle ne travaille pas directement avec le texte "mange". Il fait essentiellement ceci :

`"mange" → ID du token → vecteur`

Imaginons un vocabulaire très simplifié :

```text
Token ID
"Je" 42
"mange" 1837
"une" 91
"pomme" 725
"." 7
```

Donc :

`"mange" → 1837`

Le nombre 1837 n'a aucune signification sémantique. Il ne veut pas dire que "mange" est « plus grand » que "pomme". C'est seulement une adresse dans une table.

Cette table est ce qu'on appelle la matrice d'embeddings. Imaginons qu'on ait un vocabulaire de 50 000 tokens et que chaque token soit représenté par un vecteur de 512 nombres. On a alors une matrice :

Embedding matrix = 50 000 × 512

Conceptuellement :

```text
ID 0 → [ 0.12, -0.41, 0.07, ..., 0.31 ]
ID 1 → [-0.22, 0.18, 0.63, ..., -0.10 ]
ID 2 → [ 0.51, 0.08, -0.34, ..., 0.27 ]
...
ID 1837 → [ 0.21, -0.72, 0.13, ..., 0.91 ]
...
```

Quand le modèle reçoit le token "mange" avec l'ID 1837, il fait simplement, conceptuellement :

```text
embedding_matrix[1837]
```

et récupère par exemple :

```text
[0.21, -0.72, 0.13, 0.91, ...]
```

C'est ce vecteur que le réseau neuronal va ensuite manipuler.

Le point important est : d'où viennent les valeurs 0.21, -0.72, etc. ? Au départ, elles sont généralement initialisées avec des valeurs essentiellement aléatoires. Ensuite, pendant l'entraînement du réseau, elles sont modifiées par descente de gradient, exactement comme les autres poids du réseau.

Petit à petit, les tokens utilisés dans des contextes similaires développent des représentations qui ont certaines proximités. Par exemple, de façon très simplifiée :

```text
"chat" → [0.8, 0.1, -0.4, ...]
"chien" → [0.75, 0.15, -0.35, ...]
"voiture"→ [-0.2, 0.9, 0.1, ...]
```

Les vecteurs de "chat" et "chien" peuvent donc devenir relativement proches dans l'espace vectoriel parce qu'ils apparaissent souvent dans des contextes similaires.

Il faut toutefois éviter une simplification fréquente : une dimension donnée ne correspond généralement pas à quelque chose d'aussi net que « dimension 1 = animal », « dimension 2 = taille », etc. Le sens est distribué sur beaucoup de dimensions.

Pour ta phrase :

```text
Je mange une pomme.
```

on passe donc grossièrement par :

```text
texte
↓
["Je", "mange", "une", "pomme", "."]
↓
[42, 1837, 91, 725, 7]
↓
[
[0.13, -0.51, ...], ← Je
[0.21, -0.72, ...], ← mange
[0.04, 0.19, ...], ← une
[0.67, -0.11, ...], ← pomme
[-0.31, 0.07, ...] ← .
]
```

Donc une séquence de 5 tokens devient une séquence de 5 vecteurs.

Il y a maintenant une question fondamentale :

Comment le modèle fait-il pour que le vecteur d'un token tienne compte des autres tokens de la phrase ?

Parce que pour l'instant, ton embedding de "pomme" est essentiellement lié au token "pomme" lui-même.

Mais compare :

Je mange une pomme.
La pomme de douche est cassée.

Le token "pomme" peut initialement partir du même embedding, alors que son sens dans le contexte n'est pas le même.

C'est le rôle du [Transformer et du mécanisme d'attention](./attention.md).
