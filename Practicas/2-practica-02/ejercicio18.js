// Función para cambiar el color de fondo de la página
function cambiarColor() {
    // Obtener el valor seleccionado en el <select>
    var colorSeleccionado = document.getElementById("colorSelect").value;

    // Cambiar el color de fondo del body
    document.getElementById("body").style.backgroundColor = colorSeleccionado;
}

// Al cargar la página, aseguramos que el color de fondo sea blanco por defecto
window.onload = function() {
    document.getElementById("body").style.backgroundColor = "white";
}
