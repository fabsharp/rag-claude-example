# Query, Key et Value — Q, K, V

Nous avons vu que la self-attention permet de construire une nouvelle représentation de chaque position en utilisant les informations provenant des autres positions.

Prenons :

```text
Le chat mange la souris
```

Pour `"mange"`, nous pourrions obtenir des poids d'attention comme :

```text
Le       → 0.02
chat     → 0.40
mange    → 0.10
la       → 0.03
souris   → 0.45
```

Mais une question reste sans réponse :

> **Comment le Transformer détermine-t-il que `"chat"` et `"souris"` sont plus pertinents pour `"mange"` que `"Le"` ou `"la"` ?**

C'est là qu'interviennent **Query, Key et Value** :

```text
Q = Query
K = Key
V = Value
```

---

## L'idée générale

Pour chaque position, le Transformer doit résoudre deux problèmes :

1. **Quelles autres positions sont pertinentes pour moi ?**
2. **Quelles informations dois-je récupérer auprès d'elles ?**

Pour cela, chaque vecteur d'entrée est transformé en trois vecteurs différents :

```text
                  ┌──→ Query (Q)
vecteur du token ─┼──→ Key   (K)
                  └──→ Value (V)
```

Ces trois vecteurs ont des rôles différents.

On peut retenir, de façon simplifiée :

```text
Query → ce que je recherche

Key   → ce qui permet de déterminer
        si je corresponds à la recherche

Value → l'information que je peux transmettre
```

---

## Query — Q

La **Query** représente ce qu'une position recherche auprès des autres positions.

Prenons `"mange"` :

```text
Le chat mange la souris
        ↑
```

À partir du vecteur associé à `"mange"`, le Transformer produit un nouveau vecteur :

```text
vecteur_mange
      ↓
transformation
      ↓
Q_mange
```

`Q_mange` est la **Query de `"mange"`**.

On peut l'interpréter intuitivement comme :

> « Quelles informations présentes dans les autres positions pourraient être pertinentes pour construire ma nouvelle représentation ? »

Attention : `"mange"` ne pose évidemment pas cette question sous forme de texte.

`Q_mange` est simplement **un vecteur de nombres**.

Par exemple, de manière totalement fictive :

```text
Q_mange = [0.7, -0.2, 0.4, ...]
```

Le sens de cette Query a été appris par le réseau pendant son entraînement.

---

## Key — K

Chaque position possède également une **Key**.

La Key sert à déterminer si cette position correspond bien à ce que recherche une Query.

Pour notre phrase :

```text
Le      → K_Le
chat    → K_chat
mange   → K_mange
la      → K_la
souris  → K_souris
```

Comme les Queries, les Keys sont simplement des vecteurs.

Par exemple :

```text
K_chat   = [0.6, -0.1, 0.5, ...]
K_souris = [0.8, -0.3, 0.2, ...]
```

Le Transformer va comparer la Query de `"mange"` aux différentes Keys :

```text
                 K_Le
                   ↑
                 K_chat
                   ↑
Q_mange ───────→ K_mange
                   ↓
                  K_la
                   ↓
                K_souris
```

Autrement dit :

```text
Q_mange ↔ K_Le

Q_mange ↔ K_chat

Q_mange ↔ K_mange

Q_mange ↔ K_la

Q_mange ↔ K_souris
```

Chaque comparaison produit un **score**.

---

## Query + Key = pertinence

La comparaison entre une Query et une Key se fait avec un **produit scalaire**.

Par exemple :

```text
Q_mange · K_chat
```

produit un nombre.

Imaginons :

```text
Q_mange · K_Le      = 0.3
Q_mange · K_chat    = 2.1
Q_mange · K_mange   = 0.8
Q_mange · K_la      = 0.2
Q_mange · K_souris  = 2.4
```

Les scores élevés indiquent que la Query et la Key sont davantage compatibles pour cette opération d'attention.

Ici :

```text
chat    → 2.1
souris  → 2.4
```

obtiennent des scores élevés.

Alors que :

```text
Le → 0.3
la → 0.2
```

obtiennent des scores faibles.

On commence donc à comprendre d'où viennent les poids d'attention.

---

## Transformer les scores en poids

Les scores sont ensuite normalisés grâce à une fonction appelée **softmax**.

Nous partons par exemple de :

```text
Le       → 0.3
chat     → 2.1
mange    → 0.8
la       → 0.2
souris   → 2.4
```

Après normalisation, on pourrait obtenir quelque chose comme :

```text
Le       → 0.05
chat     → 0.34
mange    → 0.08
la       → 0.04
souris   → 0.49
```

La somme vaut :

```text
0.05 + 0.34 + 0.08 + 0.04 + 0.49 = 1
```

Ce sont les **poids d'attention**.

Nous avons donc :

```text
Q_mange
   │
   ├── compare avec K_Le      → score
   ├── compare avec K_chat    → score
   ├── compare avec K_mange   → score
   ├── compare avec K_la      → score
   └── compare avec K_souris  → score
                                  ↓
                               softmax
                                  ↓
                         poids d'attention
```

Mais nous savons seulement **où regarder**.

Il nous manque encore l'information que nous voulons récupérer.

C'est le rôle des **Values**.

---

## Value — V

Chaque position possède également une **Value**.

```text
Le      → V_Le
chat    → V_chat
mange   → V_mange
la      → V_la
souris  → V_souris
```

La Value représente l'information que cette position peut apporter au résultat de l'attention.

On peut donc retenir :

```text
Query + Key
     ↓
déterminent combien
une position est pertinente


Value
  ↓
contient l'information
que cette position apporte
```

Reprenons nos poids :

```text
Le       → 0.05
chat     → 0.34
mange    → 0.08
la       → 0.04
souris   → 0.49
```

Le Transformer utilise maintenant ces poids pour combiner les Values :

```text
0.05 × V_Le
+
0.34 × V_chat
+
0.08 × V_mange
+
0.04 × V_la
+
0.49 × V_souris
```

Le résultat de cette somme est **un nouveau vecteur pour la position `"mange"`**.

```text
Q_mange
   ↓
comparaison avec les Keys
   ↓
poids d'attention
   ↓
pondération des Values
   ↓
nouveau vecteur pour "mange"
```

---

## Pourquoi séparer Key et Value ?

On pourrait se demander :

> Pourquoi ne pas utiliser directement le même vecteur pour déterminer la pertinence et transmettre l'information ?

Parce que ce sont deux fonctions différentes.

La **Key** sert à répondre à :

> « Est-ce que cette position est pertinente pour ma Query ? »

La **Value** sert à répondre à :

> « Si cette position est pertinente, quelle information doit-elle apporter ? »

On sépare donc :

```text
recherche de pertinence
        ↓
     Q ↔ K

récupération d'information
        ↓
        V
```

---

## D'où viennent Q, K et V ?

Nous avions au départ les vecteurs obtenus après l'embedding et la prise en compte de la position.

Pour `"mange"`, appelons son vecteur :

```text
x_mange
```

Le Transformer possède trois matrices de poids :

```text
Wq
Wk
Wv
```

Il calcule alors :

```text
Q_mange = x_mange × Wq

K_mange = x_mange × Wk

V_mange = x_mange × Wv
```

Et il effectue exactement la même opération pour les autres positions :

```text
x_chat
  │
  ├── × Wq → Q_chat
  ├── × Wk → K_chat
  └── × Wv → V_chat
```

Donc **Q, K et V ne sont pas stockés dans le tokenizer ou dans la matrice d'embeddings**.

Ils sont calculés à partir des vecteurs qui entrent dans la couche d'attention.

Les matrices :

```text
Wq
Wk
Wv
```

sont des paramètres appris pendant l'entraînement du Transformer.

---

## Le processus complet pour "mange"

Nous pouvons maintenant suivre tout le calcul.

Au départ :

```text
x_mange
```

On produit :

```text
              ┌── × Wq → Q_mange
x_mange ──────┼── × Wk → K_mange
              └── × Wv → V_mange
```

Même chose pour toutes les positions.

Ensuite, pour construire la nouvelle représentation de `"mange"` :

```text
                     K_Le
                       ↑
                     K_chat
                       ↑
Q_mange ───────────→ K_mange
                       ↓
                      K_la
                       ↓
                    K_souris
```

On calcule les scores :

```text
Q_mange · K_Le
Q_mange · K_chat
Q_mange · K_mange
Q_mange · K_la
Q_mange · K_souris
```

Puis :

```text
scores
   ↓
softmax
   ↓
poids d'attention
```

Puis :

```text
poids_Le      × V_Le
+
poids_chat    × V_chat
+
poids_mange   × V_mange
+
poids_la      × V_la
+
poids_souris  × V_souris
```

Et finalement :

```text
nouveau vecteur de "mange"
```

---

## Et pour les autres positions ?

Exactement la même opération est réalisée pour chaque position.

Pour `"chat"` :

```text
Q_chat
  ↓
comparaison avec toutes les Keys
  ↓
poids
  ↓
combinaison des Values
  ↓
nouveau vecteur_chat
```

Pour `"souris"` :

```text
Q_souris
  ↓
comparaison avec toutes les Keys
  ↓
poids
  ↓
combinaison des Values
  ↓
nouveau vecteur_souris
```

Et ainsi de suite.

Nous obtenons donc finalement :

```text
vecteur_Le      ──attention──→ nouveau_vecteur_Le
vecteur_chat    ──attention──→ nouveau_vecteur_chat
vecteur_mange   ──attention──→ nouveau_vecteur_mange
vecteur_la      ──attention──→ nouveau_vecteur_la
vecteur_souris  ──attention──→ nouveau_vecteur_souris
```

---

## À retenir

Le plus important est de bien distinguer les trois rôles :

```text
QUERY
« Qu'est-ce que je recherche ? »
          │
          │ comparaison
          ↓
KEY
« Est-ce que je corresponds
à ce que tu recherches ? »
          │
          ↓
    score d'attention
          │
          ↓
       softmax
          │
          ↓
        poids
          │
          ↓
VALUE
« Voici l'information
que je peux apporter. »
          │
          ↓
nouvelle représentation
```

On peut résumer le mécanisme en une phrase :

> **Q et K déterminent combien d'attention accorder à chaque position ; V détermine quelle information provenant de ces positions est effectivement combinée dans le résultat.**

La formule mathématique complète de l'attention :

```text
Attention(Q, K, V) =
softmax(QKᵀ / √dₖ)V
```

n'est finalement que la traduction mathématique de ce mécanisme.
