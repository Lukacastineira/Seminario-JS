function ordenarSize (vector){
    vector.sort((a,b) => b.length - a.length);
}

var  words  = ['perro', 'gato', 'casa',
               'árbol', 'nube', 'día', 'noche',
               'zanahoria', 'babuino']

 var  atoz  = [ "árbol", "babuino", "casa", "día", "gato",
                "noche", "nube", "perro", "zanahoria"]

 var  ztoa  = ["zanahoria", "perro", "nube", "noche", "gato",
               "día", "casa", "babuino", "árbol"];

ordenarSize(words);
console.log(words);