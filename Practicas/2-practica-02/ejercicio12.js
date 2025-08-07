function  reduce(array, binaryOperation, initialValue){
    let res = initialValue;
    array.forEach(elemento => {
        res = binaryOperation(res,elemento);
    });
    return res;
}

var  numbers  = [ 1, 3, 4, 6, 23, 56, 56, 67, 3, 567, 98, 45, 480, 324, 546, 56 ];
var  sum  = (x, y) =>  x  +  y;
console.log(numbers.reduce(sum, 0)); // usando reduce 
console.log(reduce(numbers, sum, 0)); // mi function reduce 