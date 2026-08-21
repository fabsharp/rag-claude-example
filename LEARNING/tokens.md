# Un jeton, c'est quoi ?

Un jeton est une unité de texte que le modèle manipule.

Prenons :

Je mange une pomme.

On pourrait imaginer une tokenisation très simple :

["Je", "mange", "une", "pomme", "."]

Ici, il y a 5 jetons.

Mais attention : dans les modèles modernes, un jeton n'est pas forcément un mot. Un mot peut être découpé :

malheureusement

pourrait devenir quelque chose comme :

["mal", "heureuse", "ment"]

Le découpage exact dépend du tokenizer utilisé.

## Pourquoi ne pas simplement utiliser des mots ?

Parce qu'un vocabulaire contenant tous les mots possibles deviendrait gigantesque.

Imagine :

manger
mange
mangeais
mangera
mangerons
mangeaient
etc.

Et il faut aussi gérer les noms propres, les fautes, les mots techniques, les différentes langues...

Les modèles utilisent donc souvent des morceaux de mots fréquents, appelés sous-mots (subwords).

Par exemple, de façon simplifiée :

anticonstitutionnellement

pourrait être découpé en :

["anti", "constitution", "nelle", "ment"]

Avec quelques dizaines de milliers de jetons possibles, on peut ainsi représenter une quantité quasiment illimitée de textes.

L'étape suivante est de comprendre que le modèle ne travaille pas directement avec le texte "mange". Il fait essentiellement ceci :

"mange" → ID du token → vecteur

voir [Matrice d'embeddings](./embeddings.md)
