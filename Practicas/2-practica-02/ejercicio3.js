/* ¿Cómo puede manejar el caso en que el arreglo no tenga ningún elemento?
*    yo lo que hice es que si esta vacio devuelve undefined.
*/

/* ¿Cómo puede manejar el caso en que el arreglo contenga un elemento que no sea numérico?
*    para evitar esto me guardo solo los datos que son numeros y sean distintos de NaN (Not A Number).
*/

function  max(values) { 
    
    let justNumbers = values.filter(valores => typeof valores === 'number' && !isNaN(valores));

    if (justNumbers.length === 0) return undefined;

    let max= justNumbers[0];


    for(let i=1; i<justNumbers.length; i++){
         if (max < justNumbers[i]) {
             max = justNumbers[i];
         }
    }
    return max;
}



function  min(values) {

    let justNumbers = values.filter(valores => typeof valores === 'number' && !isNaN(valores));

    if (justNumbers.length === 0) return undefined;

    let min= justNumbers[0];
    
    for(let i=1; i<justNumbers.length; i++){
         let valor = justNumbers[i];
         if (min > justNumbers[i]){
             min = justNumbers[i];
         }
    }
    return min;
}



function  avg(values) {
     
    let justNumbers = values.filter(valores => typeof valores === 'number' && !isNaN(valores));

    if (justNumbers.length === 0 ) return undefined;

    let total = 0;
    let valores = 0;

    for(let i=0; i<justNumbers.length; i++){
             let valor = justNumbers[i];
             total = total + justNumbers[i];
             valores = valores + 1;
    }
    if (valores >  0)
        total = total / valores;
    return total;
    
}



function  sum(values) { 
    
    let justNumbers = values.filter(valores => typeof valores === 'number' && !isNaN(valores));

    if (justNumbers.length === 0 ) return undefined;

    let total = 0;

    for(let i=0; i<justNumbers.length; i++){
         let valor = justNumbers[i];
         total += valor;
    }

    return total;
}

/*
function sum(values) {
    const justNumbers = values.filter(val => typeof val === 'number' && !isNaN(val));
    if (justNumbers.length === 0) return undefined;

    return justNumbers.reduce((acumulador, actual) => acumulador + actual, 0);
}

    Sumatoria pero con reduce puede utlizarse tambien en max,min y avg. 

*/   

var  prices  = [1.2, 2, 22, -33, 12, 0.0, "13", Math.PI];

var  names  = ["John", "Paul", "George", "Ringo"];

console.log(max(prices)); // devuelve el maximo de prices

console.log(min(prices)); // devuelve minimo de prices 

console.log(avg(prices)); // devuevle promedio de prices

console.log(sum(prices)); // sumatoria de prices 

console.log(max(names)); // no hay valores numericos asi que da undefined

console.log(min(names)); // no hay valores numericos asi que da undefined

console.log(avg(names)); // no hay valores numericos asi que da undefined

console.log(sum(names)); // no hay valores numericos asi que da undefined

console.log(max([])); // da undefined ya que esta vaccio el arreglo

console.log(min([])); // da undefined ya que esta vaccio el arreglo

console.log(avg([])); // da undefined ya que esta vaccio el arreglo

console.log(sum([])); // da undefined ya que esta vaccio el arreglo
