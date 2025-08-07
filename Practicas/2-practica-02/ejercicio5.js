function  arrayEquals(a, b) { 
    if ((a != null) && (b != null)) {
         if(a.length !== b.length) { // si no coinciden en tamano
             return false;
         }

         for (let i = 0 ; i < a.length ; i++){
             if (a[i] !== b[i]){ // comparo posicion por posicion 
                 return false; // si uno es distinto ya devuelve false
         }

         }

         return true;
    }else {
         return false; // si alguno de los vectores esta vacio devuelve false 
    }

}


var  a  = [1,2,3,4];

var  b  = [1,2,3,4];

var  c  = [1,2,3,4,5];

var  d  =  "Hola";

var  e  =  null;


console.log(arrayEquals(a, a));

console.log(arrayEquals(a, b));

console.log(arrayEquals(b, c));

console.log(arrayEquals(e, c));

console.log(arrayEquals(c, d));

console.log(arrayEquals(e, e));