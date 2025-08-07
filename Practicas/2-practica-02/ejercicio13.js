// funcion calcular el imc de una persona(objeto)
function calcularIMC (persona){
        const alturaEnMetros = persona.height / 100 ; 

        const imc = persona.weight / Math.pow(alturaEnMetros,2);

        return imc;
}

/*
1. Implemente una función que devuelva un arreglo con los nombres de las personas con un 
a 25.
*/

function obtenerNombresIMC25 (personas){
    let personasImc = [];

    personas.forEach(element => {
        const imc = calcularIMC(element);
        if (imc > 25){
            personasImc.push(element.name);
        }
    });

    return personasImc;

}

//edad

function calcularEdad(persona) {
    const hoy = new Date();
    return hoy.getFullYear() - persona.dob.getFullYear();
}

function vectorEdades(personas){
    let edades = {};

    personas.forEach(persona => {
          edades[persona.name] = calcularEdad(persona);
    });

    return edades;
}

function vectorMayoresA(personas){
    let personasMayor = [];
    personas.forEach( persona =>  {
            if (calcularEdad(persona) > 40){
                  personasMayor.push(calcularIMC(persona));
            }
    });
    return personasMayor;
}

function imcProm(personas){
    let imcpromedio = 0;
    personas.forEach (persona => {
        imcpromedio += calcularIMC(persona);
    });
    return imcpromedio/personas.length;
}

function masChico(personas){
    return personas.reduce((menor,persona) => { // aca retorna al final el mas joven 
        return calcularEdad(persona) < calcularEdad(menor) ? persona : menor; // itera y va retornando el mas joven 
    });
}

function ordenarAltura (personas){
    return personas.sort((a,b) => a.height - b.height);
}

var  alice  = {
    name : "Alice",
    dob : new  Date(2001, 3, 4),
    height : 165,
    weight : 68
    };


    var  bob  = {
    name : "Robert",
    dob : new  Date(1997, 0, 31),
    height : 170,
    weight : 88
     };


     var  charly  = {
     name : "Charles",
     dob : new  Date(1978, 9, 15),
     height : 188,
     weight : 102
     };


     var  lucy  = {
     name : "Lucía",
     dob : new  Date(1955, 7, 7),
     height : 155,
     weight : 61
     };


     var  peter  = {
     name : "Peter",
     dob : new  Date(1988, 2, 9),
     height : 165,
     weight : 99
     };


     var  luke  = {
     name : "Lucas",
     dob : new  Date(1910, 11, 4),
     height : 172,
     weight : 75
 };

 var personas = [alice, bob, charly, lucy, peter, luke];

 console.log(obtenerNombresIMC25(personas));
 console.log(vectorEdades(personas));
 console.log(vectorMayoresA(personas));
 console.log(imcProm(personas));
 console.log(masChico(personas));
 console.log(ordenarAltura (personas));