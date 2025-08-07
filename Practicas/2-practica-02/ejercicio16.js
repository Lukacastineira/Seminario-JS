function imagenes() {
    var imagen = document.getElementById("texto").value; // Asignamos el valor del input a la variable imagen.

    // Ocultamos todas las imágenes
    document.getElementById("imagen-1").style.display = "none";
    document.getElementById("imagen-2").style.display = "none";
    document.getElementById("imagen-3").style.display = "none";

    // Verificamos que el valor ingresado no esté vacío
    if (imagen === "") {
        alert("Por favor, ingresa un número.");
        return; // Detenemos la ejecución si no se ha ingresado nada
    }

    // Mostrar la imagen correspondiente según el número ingresado usando switch
    switch(imagen) {
        case "1":
            document.getElementById("imagen-1").style.display = "block";
            break;
        case "2":
            document.getElementById("imagen-2").style.display = "block";
            break;
        case "3":
            document.getElementById("imagen-3").style.display = "block";
            break;
        default:
            alert("Número de imagen inválido. Ingresa un número entre 1 y 3.");
            break;
    }
}

