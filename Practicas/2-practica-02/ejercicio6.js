function  isInteger(x) { 
    
    if ((typeof x !== "number") || isNaN(x)){ // pregunto si no es numero o si es Not a Number
         return false
    }

    return Number.isInteger(x);
}

/*

function isInteger(x) {
    return Number.isInteger(x);
}
    version acortada.
*/


console.log(isInteger(2)); // retorna true

console.log(isInteger(2.0)); // retorna true

console.log(isInteger(2.1)); // retorna false

console.log(isInteger(-10)); // retorna true

console.log(isInteger([1])); // retorna false

console.log(isInteger("2")); // retorna false

console.log(isInteger(true)); // retorna false

console.log(isInteger(null)); // retorna false

 var  num;

 console.log(isInteger(num)); // retorna false