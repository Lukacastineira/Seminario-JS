// Función para cambiar el color de fondo de la página
function cambiarColor() {
    // Obtener el valor seleccionado en el <select>
    var colorSeleccionado = document.getElementById("colorSelect").value;

    // Cambiar el color de fondo del body
    document.getElementById("body").style.backgroundColor = colorSeleccionado;
}

// Al cargar la página, aseguramos que el color de fondo sea el seleccionado en el <select>
window.onload = function() {
    // Obtener el color seleccionado inicialmente
    var colorInicial = document.getElementById("colorSelect").value;

    // Establecer el color de fondo en la página al color inicial
    document.getElementById("body").style.backgroundColor = colorInicial;
}

// Agregar un evento de cambio de selección en el <select>
document.getElementById("colorSelect").addEventListener("change", cambiarColor);
