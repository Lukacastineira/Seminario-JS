
function  concat(left, right) {
    return  left.concat(right);
}

var  names  = ["John", "Paul", "George", "Ringo"];
    

   if (names.length > 0){ // pregunto por si el vector esta vacio. 
         names.forEach (nom => {
             console.log(nom);  // imprimo cada valor del array 
         });

         // concateno todo el array en un solo string 
         console.log(names.reduce(concat));  
         // reduce hace que se recorra todo el array asi concatenando cada string del vector.                              
  }

