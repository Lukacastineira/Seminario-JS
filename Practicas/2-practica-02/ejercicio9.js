function ordenar (vector){
    vector.sort((a,b) => b.localeCompare(a, 'es'));
}

var  words  = ['perro', 'gato', 'casa',
               'árbol', 'nube', 'día', 'noche',
               'zanahoria', 'babuino']

 var  atoz  = [ "árbol", "babuino", "casa", "día", "gato",
                "noche", "nube", "perro", "zanahoria"]

 var  ztoa  = ["zanahoria", "perro", "nube", "noche", "gato",
               "día", "casa", "babuino", "árbol"];

ordenar(words);
console.log(words);