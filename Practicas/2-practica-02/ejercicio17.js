function mostrarImagen(imagenId) {
    // Ocultamos todas las imágenes
    document.getElementById("imagen-1").style.display = "none";
    document.getElementById("imagen-2").style.display = "none";
    document.getElementById("imagen-3").style.display = "none";
    
    // Mostramos la imagen seleccionada
    document.getElementById("imagen-" + imagenId).style.display = "block";
}
