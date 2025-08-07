const URL_BASE = 'https://swapi-node.vercel.app'; // URL base de la API para no repetirla

let currentPage = 1; // Página actual que se está mostrando

// Referencias a elementos del DOM
const personajesLista = document.getElementById('personajes-lista'); 
const paginaActual   = document.getElementById('pagina-actual'); 
const btnAnterior    = document.getElementById('anterior'); 
const btnSiguiente   = document.getElementById('siguiente'); 

// Carga los personajes de una página específica y muestra automáticamente el primero
function cargarPersonajes(page = 1) {
  fetch(`${URL_BASE}/api/people?page=${page}`)
    .then(res => res.json()) // Archivo json con todos los datos del personaje, algunos campos traen url, como planeta o peliculas. 
    .then(data => {

      // limpio lista de personajes antes de cargar los nuevos
      personajesLista.innerHTML = '';

      data.results.forEach((item, index) => {
        const p = item.fields;

        // Crear botón para cada personaje
        const btn = document.createElement('button');
        btn.textContent = p.name;
        
        btn.addEventListener('click', () => {
              mostrarDetalle(p);
        });
        personajesLista.appendChild(btn);

        // Mostrar detalle del primer personaje por defecto
        if (index === 0) mostrarDetalle(p);
      });

      // Actualizar número de página y estado de los botones
      currentPage = page;
      paginaActual.textContent = page;
      btnAnterior.disabled = !data.previous;
      btnSiguiente.disabled = !data.next;
    });
}

// Evento para cargar la página anterior
btnAnterior.addEventListener('click', () => {
  if (currentPage > 1) {
    cargarPersonajes(currentPage - 1);
  }
});

// Evento para cargar la página siguiente
btnSiguiente.addEventListener('click', () => {
  cargarPersonajes(currentPage + 1);
});

// Muestra los detalles del personaje seleccionado
function mostrarDetalle(p) {
  document.getElementById('nombre').textContent  = p.name;
  document.getElementById('altura').textContent = p.height + ' cm';
  document.getElementById('genero').textContent = p.gender;

  // Hacer otro fetch porque el campo 'homeworld' solo contiene la URL del planeta
  fetch(`${URL_BASE}${p.homeworld}`)
    .then(res => res.json()) // Archivo json que contiene datos del planeta
    .then(data => {
      document.getElementById('planeta').textContent = data.fields.name; // Nos interesa solo el nombre del Planeta
    });
}

// Cargar personajes al inicio
cargarPersonajes();
