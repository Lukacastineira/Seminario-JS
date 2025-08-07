function enviar() {
    // Obtener el valor del primer input
    const texto = document.getElementById('texto').value;
    
    // Mostrar el valor en la consola
    console.log(texto);

    // Copiar el valor al segundo input
    document.getElementById('texto2').value = texto;
}