function  isNumeric(str) { 
    if (typeof str === "string"){
        for (let i=0; i < str.length ; i++) {
             if (isNaN(str[i])){
                 return false
             }
        }
        return true;
    }else{
        return false;
    }
}

console.log(isNumeric("2")) // retorna true

console.log(isNumeric("2a")) // retorna false

console.log(isNumeric(2)) // retorna false
