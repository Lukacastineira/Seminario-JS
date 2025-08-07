//  ESTADO GLOBAL DEL JUGADOR LOCAL 
let miJugadorId = null;             // ID único asignado por el servidor 
let miNombre = null;                // Nombre del jugador ingresado en el formulario
let miColor = null;                 // Color elegido por el jugador
let estadoJuegoGlobal = {};         // Estado completo del juego que viene del backend
let miPartidaId = null;             // ID de la partida actual

//  SOCKET.IO 
const socket = io();                // Conexión WebSocket

const DEFAULT_TOTAL_CASILLAS = 20;  // Cantidad de casillas si no se recibe del backend

//  ELEMENTOS DEL DOM 
const registroContainer = document.getElementById('registro-container');
const juegoContainer = document.getElementById('juego');
const nombreJugadorInput = document.getElementById('nombreJugador');
const colorJugadorSelect = document.getElementById('colorJugador');
const btnRegistrar = document.getElementById('btnRegistrar');
const tirarDadoBtn = document.getElementById('tirarDado');
const jugadorActualSpan = document.getElementById('jugadorActual');
const listaJugadoresUl = document.getElementById('listaJugadores');

function showToast(message) { // "alerta" menos intrusiva que alert
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 10000); // dura 10 segundos
}

let modoReconectando = false;


// Esperar a que el DOM cargue para inicializar la UI
window.addEventListener('DOMContentLoaded', () => {
    crearTableroVisual(DEFAULT_TOTAL_CASILLAS);
    configurarBotonesIniciales();


    // Suscribirse a eventos en tiempo real
    socket.on('estadoJuego', actualizarEstadoJuego);
    socket.on('tirada', ({ jugadorId, numeroDado }) => {

        const jugadorNombre = estadoJuegoGlobal.jugadores[jugadorId]?.nombre || jugadorId;
        showToast(`Jugador ${jugadorNombre} tiró un ${numeroDado}`);
    });
    socket.on('pregunta', mostrarPregunta);

    socket.on('respuestaCorrecta', ({ jugadorId, casilla }) => {

        const jugadorNombre = estadoJuegoGlobal.jugadores[jugadorId]?.nombre || jugadorId;
      showToast(`¡${jugadorNombre} respondió correctamente en la casilla ${casilla}!`);
    });

    socket.on('respuestaIncorrecta', ({ jugadorId, casilla }) => {

        const jugadorNombre = estadoJuegoGlobal.jugadores[jugadorId]?.nombre || jugadorId;
       showToast(`El jugador ${jugadorNombre} respondió mal en la casilla ${casilla}.`);
    });

    socket.on('cambioTurno', ({ nuevoTurno }) => {

        const nuevoTurnoNombre = estadoJuegoGlobal.jugadores?.nombre || nuevoTurno;
        showToast(`Ahora es el turno de ${nuevoTurnoNombre}.`);
    });

    // detecta fin del juego
    socket.on('juegoTerminado', ({ ganadorId }) => {
        const ganadorNombre = estadoJuegoGlobal.jugadores[ganadorId]?.nombre || ganadorId;
        if (miJugadorId === ganadorId) {
            showToast('¡Ganaste la Partida!');
        } else {
           showToast(`El jugador ${ganadorNombre} ganó la partida.`);
        }

        tirarDadoBtn.disabled = true;

        localStorage.removeItem('miJugadorId');
        localStorage.removeItem('miPartidaId');
        miJugadorId = null;
        miPartidaId = null;
        miNombre = null;
        miColor = null;

        // Reset inputs y habilitar botón de registro
        nombreJugadorInput.value = '';
        colorJugadorSelect.value = '';
        btnRegistrar.disabled = false;

        registroContainer.style.display = 'flex';
        juegoContainer.style.display = 'none';

    });

    socket.on('nuevaPartida', (estadoJuego) => {
       showToast('¡Comienza Nueva Partida!');
        tirarDadoBtn.disabled = false;  // Reactiva el botón
        actualizarEstadoJuego(estadoJuego);  // Actualiza el tablero y estado

        miPartidaId = estadoJuego.partidaId;
        localStorage.setItem('miPartidaId', miPartidaId);
    });
        
    // Maneja fallos de reconexión desde el servidor
    socket.on('reconnectFailed', ({ reason }) => {
        if (!modoReconectando) return; // Si no estábamos intentando reconectar, ignorar

        console.warn(`Reconexión fallida: ${reason}. Limpiando datos locales.`);
        showToast(`No se pudo reconectar a la partida. ${reason}. Por favor, regístrate de nuevo.`);
        localStorage.removeItem('miJugadorId');
        localStorage.removeItem('miPartidaId');
        miJugadorId = null;
        miPartidaId = null;
        registroContainer.style.display = 'flex';
        juegoContainer.style.display = 'none';
        btnRegistrar.disabled = false; // Asegurar que el botón de registro esté habilitado
    });

     // Verificar si hay datos guardados para reconectar
    const jugadorGuardado = localStorage.getItem('miJugadorId');
    const partidaGuardada = localStorage.getItem('miPartidaId');

     if (jugadorGuardado && partidaGuardada) {
        miJugadorId = jugadorGuardado;
        miPartidaId = partidaGuardada;

        modoReconectando = true;

        // Ocultar todo y mostrar el mensaje de reconexión
        registroContainer.style.display = 'none';
        juegoContainer.style.display = 'none';
        // Intentar reconectar con el backend
        socket.emit('reconnectJugador', {
            partidaId: miPartidaId,
            jugadorId: miJugadorId
        });
    } else {
        // Si no hay datos guardados, asegurar que el formulario de registro esté visible
        registroContainer.style.display = 'flex';
        juegoContainer.style.display = 'none';
    }

});


//   CONFIGURACIÓN INICIAL 
function configurarBotonesIniciales() {
    btnRegistrar.addEventListener('click', registrarJugador);
    document.getElementById('responder').addEventListener('click', enviarRespuesta);
    document.getElementById('cancelar').addEventListener('click', ocultarPregunta);
    tirarDadoBtn.addEventListener('click', tirarDado);
}

//   REGISTRO DE JUGADOR 
async function registrarJugador() {
    const nombre = nombreJugadorInput.value.trim();
    const color = colorJugadorSelect.value;

    if (!nombre ||!color) {
        showToast('Por favor, ingresa un nombre y selecciona un color.');
        return;
    }

    // Guardar datos localmente
    miNombre = nombre;
    miColor = color;
    btnRegistrar.disabled = true;

    try {
        const response = await fetch('/juego/registrar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                nombre, 
                color, 
                socketId: socket.id,
                partidaId: miPartidaId
             })
        })
        const data = await response.json();

        if (response.ok) {
            miJugadorId = data.jugadorId;
            miPartidaId = data.partidaId;

            // Guardar también en localStorage por si refresca la página
            localStorage.setItem('miJugadorId', miJugadorId);
            localStorage.setItem('miPartidaId', miPartidaId);


            registroContainer.style.display = 'none';   // Oculta el formulario
            juegoContainer.style.display = 'flex';  // Muestra el contenedor del juego

            actualizarEstadoJuego(data.estadoJuego);  // Refresca el estado inicial
            showToast(data.mensaje);   // Muestra el mensaje del backend
        } else {
            showToast(`Error al registrar: ${data.mensaje}`);  // Muestra error del servidor
            btnRegistrar.disabled = false;    // Reactiva el botón
        }
    } catch (error) {
        console.error('Error de conexión:', error);    // Log por si falla fetch
        showToast('No se pudo registrar. Intenta nuevamente.');
        btnRegistrar.disabled = false;
    }
}


//   ACTUALIZA EL ESTADO Y LA INTERFAZ 
function actualizarEstadoJuego(nuevoEstado) {
    estadoJuegoGlobal = nuevoEstado;
    const { jugadores, turnoActualId, juegoIniciado, totalCasillas } = estadoJuegoGlobal;

    // Si se recibe un estado de juego válido, mostrar la interfaz del juego
    registroContainer.style.display = 'none';
    juegoContainer.style.display = 'flex';

    // Crear nuevo tablero si cambió el número de casillas
    const currentBoardSize = document.getElementById('tablero').children.length;
    if (currentBoardSize!== totalCasillas) {
        crearTableroVisual(totalCasillas);
    }

    actualizarTablero(jugadores);
    mostrarTurno(turnoActualId, jugadores);
    actualizarListaJugadores(jugadores);

    if (juegoIniciado) {
        tirarDadoBtn.disabled = (miJugadorId!== turnoActualId);
    } else {
        tirarDadoBtn.disabled = true;
    }
}

//   CREA EL TABLERO DE CASILLAS VISUALMENTE 
function crearTableroVisual(numCasillas) {
    const contenedorTablero = document.getElementById('tablero');
    contenedorTablero.innerHTML = '';

    for (let i = 1; i <= numCasillas; i++) {
        const casilla = document.createElement('div');
        casilla.className = 'casilla';
        casilla.id = `casilla-${i}`;
        contenedorTablero.appendChild(casilla);
    }
}

//    ACCIÓN DE TIRAR EL DADO 
async function tirarDado() {
    if (!estadoJuegoGlobal.juegoIniciado) {
       showToast('El juego aún no ha iniciado.');
        return;
    }
    if (miJugadorId!== estadoJuegoGlobal.turnoActualId) {
       showToast('No es tu turno.');
        return;
    }

    tirarDadoBtn.disabled = true;

    try {
        const response = await fetch('/juego/dado', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                jugadorId: miJugadorId,
                partidaId: miPartidaId
            })
        });

        const data = await response.json();

        if (response.ok) {
            showToast(data.mensaje);
            if (data.pregunta) mostrarPregunta(data.pregunta);
            else ocultarPregunta();
        } else {
            showToast(`Error al tirar dado: ${data.mensaje}`);
        }
    } catch (error) {
        console.error('Error al tirar dado:', error);
        showToast('No se pudo completar la acción.');
    }
}

//    MUESTRA UNA PREGUNTA EN PANTALLA 
function mostrarPregunta(pregunta) {
    const panelPregunta = document.getElementById('pregunta');
    panelPregunta.style.display = 'block';
    panelPregunta.dataset.casilla = pregunta.casilla;

    document.getElementById('textoPregunta').textContent = pregunta.texto;

    const opcionesDiv = document.getElementById('opciones');
    opcionesDiv.innerHTML = '';

    pregunta.opciones.forEach((opcion, index) => {
        const label = document.createElement('label');
        label.className = 'opcion';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'opcion';
        input.value = index;
        label.appendChild(input);

        label.appendChild(document.createTextNode(opcion.texto));
        opcionesDiv.appendChild(label);
    });
}

//    ENVÍA LA RESPUESTA ELEGIDA AL SERVIDOR 
async function enviarRespuesta() {
    const seleccion = document.querySelector('input[name="opcion"]:checked');

    if (!seleccion) {
        showToast('Selecciona una opción.');
        return;
    }

    const numeroCasilla = parseInt(document.getElementById('pregunta').dataset.casilla);
    const indiceOpcion = parseInt(seleccion.value);

    try {
        const response = await fetch('/juego/validar-respuesta', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                jugadorId: miJugadorId, 
                partidaId: miPartidaId,
                casilla: numeroCasilla, 
                opcionElegida: indiceOpcion
            })
        });
        const data = await response.json();

        if (response.ok) {
            showToast(data.mensaje);
            ocultarPregunta();
        } else {
            showToast(`Error al validar respuesta: ${data.mensaje}`);
        }
    } catch (error) {
        console.error('Error al enviar respuesta:', error);
        showToast('No se pudo validar la respuesta.');
    }
}

//    OCULTA LA PREGUNTA ACTUAL DE LA PANTALLA 
function ocultarPregunta() {
    document.getElementById('pregunta').style.display = 'none';
}

//    ACTUALIZA VISUALMENTE LAS FICHAS EN EL TABLERO 
function actualizarTablero(jugadoresData) {
    for (let i = 1; i <= estadoJuegoGlobal.totalCasillas; i++) {
        const casilla = document.getElementById(`casilla-${i}`);
        if (casilla) casilla.innerHTML = i;
    }

    const casillaEntrada = document.getElementById('entrada');
    if (casillaEntrada) casillaEntrada.innerHTML = 'INICIO'; // casilla Inicio

    const casillaSalida = document.getElementById('salida');
    if (casillaSalida) casillaSalida.innerHTML = 'FIN DEL JUEGO'; // casilla Fin del Juego

    for (const jugadorId in jugadoresData) {
        const jugador = jugadoresData[jugadorId];
        let casillaTarget;

        if (jugador.posicion === 0) {
            casillaTarget = document.getElementById('entrada');
        }else if (jugador.posicion == estadoJuegoGlobal.totalCasillas+1) {
            // Si llegó a la última casilla, poner la ficha en 'salida'
            casillaTarget = casillaSalida;
        }else {
            casillaTarget = document.getElementById(`casilla-${jugador.posicion}`);
        }

        if (casillaTarget) {
            const ficha = document.createElement('div');
            ficha.className = `ficha ficha-${jugador.color}`;
            ficha.textContent = jugador.nombre; // En la ficha se muestra nombre del jugador
            casillaTarget.appendChild(ficha);
        }
    }
}


//   INDICA DE QUIÉN ES EL TURNO ACTUAL 
function mostrarTurno(turnoActualId, jugadoresData) {
    if (turnoActualId && jugadoresData[turnoActualId]) {
        // Muestra nombre del jugador
        jugadorActualSpan.textContent = jugadoresData[turnoActualId].nombre; 
        jugadorActualSpan.style.color = jugadoresData[turnoActualId].color;
    } else {
        jugadorActualSpan.textContent = 'Esperando...';
        jugadorActualSpan.style.color = '';
    }
}

//    ACTUALIZA LA LISTA DE JUGADORES EN LA INTERFAZ 
function actualizarListaJugadores(jugadoresData) {
    listaJugadoresUl.innerHTML = '';
    Object.keys(jugadoresData).sort().forEach(jugadorId => {
        const jugador = jugadoresData[jugadorId];
        const li = document.createElement('li');
        // Mostrar solo el nombre del jugador en la lista
        li.textContent = `${jugador.nombre} (Pos: ${jugador.posicion})`; 
        li.style.color = jugador.color;
        if (jugador.id === miJugadorId) li.style.fontWeight = 'bold';
        listaJugadoresUl.appendChild(li);
    });
}
