import express from 'express';
import fs from 'fs'; // Necesario para leer el archivo JSON
import path from 'path'; // Necesario para construir la ruta del archivo JSON
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';


const TOTAL_CASILLAS = 20;
const CASILLA_FINAL = TOTAL_CASILLAS + 1;

// Obtener __dirname en ESModules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const partidas = {};

function obtenerOPartidaDisponible() {
    for (const id in partidas) {
        const partida = partidas[id];
        const activos = Object.values(partida.jugadores || {}).filter(j => j.activo);
        if (!partida.juegoIniciado && activos.length < 2) return id;
    }

    // Crear nueva partida
    const nuevaId = 'P-' + uuidv4();
    partidas[nuevaId] = {
        jugadores: {},
        preguntasOriginales:[], 
        preguntasAsociadas:[], 
        jugadoresOrdenadosPorTurno:[], 
        turnoActualIndice: 0,
        juegoIniciado: false
    };
    return nuevaId;
}

// Carga preguntas desde el archivo JSON
function cargarPreguntas(partida) {
    try {
        // La ruta al archivo preguntas.json
        const data = fs.readFileSync(path.join(__dirname, '../../data/preguntas.json'), 'utf-8'); // guardo contenido del json(preguntas)
        partida.preguntasOriginales = JSON.parse(data);
        console.log(`[Juego] Preguntas cargadas en partida: ${partida.preguntasOriginales.length}`);
    } catch (error) {
        console.error('[Juego] Error al cargar preguntas:', error);
        partida.preguntasOriginales =[];
    }
}

// Asigna preguntas a casillas
function asignarPreguntasACasillasLocal(preguntasDisponibles) {
    const disponibles =[...preguntasDisponibles]; // Copiar el array para no modificar el original.
    const asociadas =[];

    for (let i = 1; i <= CASILLA_FINAL && disponibles.length > 0; i++) {
            const numAlea = Math.floor(Math.random() * disponibles.length); // num entre 0 y cantidad preguntas tomando parte entera del numero 
            const [seleccionada] = disponibles.splice(numAlea, 1); // Elimino esa pregunta del array .
            asociadas.push({...seleccionada, casilla: i }); // agrego en asociadas la pregunta y su casilla correspondiente.
    }

    return asociadas; // preguntas por casillas. 
}



// Estado para enviar a clientes
function obtenerEstadoJuegoParaCliente(partida) {
    if (!partida) return {}; // si no hay partida retorno vacio 

    const jugadoresParaCliente = {}; 

    const jugadoresActivos = Object.values(partida.jugadores || {}).filter(j => j.activo); // filtro activos

    for (const jugador of jugadoresActivos) {
        jugadoresParaCliente[jugador.id] = { // id clave 
            id: jugador.id,
            nombre: jugador.nombre,
            color: jugador.color,
            posicion: jugador.posicion
        };
    }
    return {
        partidaId:partida.id,
        jugadores: jugadoresParaCliente,
        turnoActualId: partida.jugadoresOrdenadosPorTurno[partida.turnoActualIndice] || null,
        juegoIniciado: partida.juegoIniciado,
        totalCasillas: TOTAL_CASILLAS
    };
}

export default function createJuegoRouter(io) { 
    const router = express.Router();

    // Middleware para parsear JSON en las peticiones POST
    router.use(express.json());

    // Emitir estado a todos 
    function emitirEstado(partidaId) {
        const partida = partidas[partidaId];
        if (!partida) return;
        io.to(partidaId).emit('estadoJuego', obtenerEstadoJuegoParaCliente(partida));
    }

    //     Socket.IO handlers 
    io.on('connection', socket => { // se deja socket "escuchando por conexiones y desconexiones"
        console.log('Jugador conectado:', socket.id);

        socket.on('reconnectJugador', ({ partidaId, jugadorId }) => {
            if (!partidaId || !jugadorId) {
                return;
            }
            const partida = partidas[partidaId];
            if (!partida) {
                console.log(`[Juego] Reconnect fallido: Partida ${partidaId} no encontrada para jugador ${jugadorId}.`);
                socket.emit('reconnectFailed', { reason: 'Partida no encontrada' }); 
                return;
            }
            const jugador = partida.jugadores[jugadorId];
            if (!jugador) {
                console.log(`[Juego] Reconnect fallido: Jugador ${jugadorId} no encontrado en partida ${partidaId}.`);
                socket.emit('reconnectFailed', { reason: 'Jugador no encontrado en la partida' }); 
                return;
            }
            jugador.socketId = socket.id;
            jugador.activo = true;
            socket.join(partidaId); // lo agrego a la sala con el metodo de socket.io "join"
            console.log(`Jugador ${jugador.nombre} (${jugadorId}) reconectado en partida ${partidaId}`);
            emitirEstado(partidaId); 
             // 2) Si existe una pregunta activa para este jugador, reenviarla
            const pq = jugador.preguntaActiva;               // donde se guarda pregunta actual
            if (pq && pq.jugadorId === jugadorId) {
                 socket.emit('pregunta', {
                     casilla:  pq.casilla,
                     texto:    pq.texto,
                     opciones: pq.opciones
                });
            }
        });

        socket.on('disconnect', () => {
            console.log('Jugador desconectado:', socket.id);
            for (const pid in partidas) { // pid = Partida ID
                const p = partidas[pid]; // p = Partida
                for (const jid in p.jugadores) { // jid = Jugador ID
                    if (p.jugadores[jid].socketId === socket.id) {
                        p.jugadores[jid].activo = false;
                        console.log(`Jugador ${p.jugadores[jid].nombre} (${jid}) marcado inactivo en ${pid}`);
                        emitirEstado(pid); 
                    }
                }
            }
        });
    });

    //     Rutas HTTP 

    // Registrar jugador
    router.post('/registrar', (req, res) => {
        const { nombre, color, socketId, jugadorId } = req.body;
        let { partidaId } = req.body;

        if (!nombre ||!color ||!socketId) {
            return res.status(400).json({ mensaje: 'Debes proporcionar un nombre y un color.' }); // 400 = peticion mal formada o con datos invalidos
        }

        // Si no se envía partidaId, se asigna una disponible o se crea una nueva
        if (!partidaId) {
            partidaId = obtenerOPartidaDisponible();
        }

        const partida = partidas[partidaId];
        if (!partida) return res.status(404).json({ mensaje: 'Partida inválida.' }); // 404 = lo que se pidio no se encontro o no existe

        const jugadores = partida.jugadores;

        // Limitar a 2 jugadores por partida
        const activos = Object.values(jugadores).filter(j => j.activo);
        if (activos.length >= 2 &&!jugadores[jugadorId]) {
            return res.status(409).json({ mensaje: 'La partida ya tiene 2 jugadores activos.' });    // 409 = genera conflicto 
        }

        const colorEnUso = Object.values(jugadores).some(j => j.activo && j.color === color);
        if (colorEnUso) {
            return res.status(409).json({ mensaje: `El color '${color}' ya está en uso.` });  // 409 = genera conflicto 
        }

        const nuevoId = jugadorId || 'J-' + uuidv4();

        jugadores[nuevoId] = {
            id: nuevoId, 
            nombre,
            color,
            posicion: 0,
            activo: true,
            esperandoRespuesta: false,
            socketId
        };

        const sock = io.sockets.sockets.get(socketId);
        if (sock) sock.join(partidaId);

        // Si hay 2 jugadores, iniciar juego
        if (Object.values(jugadores).filter(j => j.activo).length === 2) {
            partida.jugadoresOrdenadosPorTurno = Object.keys(jugadores).filter(id => jugadores[id].activo);
            partida.turnoActualIndice = 0;
            partida.juegoIniciado = true;

            cargarPreguntas(partida); // Carga las preguntas para la partida
            partida.preguntasAsociadas = asignarPreguntasACasillasLocal(partida.preguntasOriginales);
            emitirEstado(partidaId); // Emite el estado actualizado
        }

        console.log(`[Juego] Jugador ${nombre} (${nuevoId}) registrado con color ${color}.`);

        res.json({
            mensaje: 'Registro exitoso.',
            jugadorId: nuevoId,
            partidaId,
            estadoJuego: obtenerEstadoJuegoParaCliente(partidas[partidaId])
        });
    });

    // Obtener estado
    router.get('/estado', (req, res) => {
        const { partidaId } = req.query; // viene como query String, extraigo "PartidaId"
        if (!partidaId) {
            return res.status(400).json({ mensaje: 'Debes enviar partidaId en la query.' });  // 400 = peticion mal formada o con datos invalidos
        }

        const partida = partidas[partidaId];
        if (!partida) {
            return res.status(404).json({ mensaje: 'Partida no encontrada.' });  // 404 = lo que se pidio no se encontro o no existe
        }
        return res.json(obtenerEstadoJuegoParaCliente(partida));
    });

    // Iniciar juego
    router.post('/iniciar', (req, res) => {
        const { partidaId } = req.body;

        if (!partidaId ||!partidas[partidaId]) {
            return res.status(404).json({ mensaje: 'Partida no encontrada.' });  // 404 = lo que se pidio no se encontro o no existe
        }
        const partida = partidas[partidaId];
        const activos = Object.keys(partida.jugadores).filter(id => partida.jugadores[id].activo);
        
        if (activos.length < 2) {
             return res.status(400).json({  // 400 = peticion mal formada o con datos invalidos
                 mensaje: 'Se requieren al menos 2 jugadores para iniciar la partida.'
             });
        }

        if (partida.juegoIniciado) {
            return res.status(400).json({ mensaje: 'El juego ya está en curso.' });  // 400 = peticion mal formada o con datos invalidos
        }
        partida.juegoIniciado = true;

        res.json({
            mensaje: 'Juego iniciado.',
            estadoJuego: obtenerEstadoJuegoParaCliente(partida)
        });
        emitirEstado(partidaId);
    });

    // Tirar dado
    router.post('/dado', (req, res) => {
        const { jugadorId, partidaId } = req.body;

        const partida = partidas[partidaId];
        if (!partida) return res.status(404).json({ mensaje: 'Partida no encontrada.' }); // 404 = lo que se pidio no se encontro o no existe

        const jugadores = partida.jugadores;
        const jugador = jugadores[jugadorId];

        if (!partida.juegoIniciado) return res.status(400).json({ mensaje: 'El juego no ha iniciado.' });  // 400 = peticion mal formada o con datos invalidos
        if (!jugador ||!jugador.activo) return res.status(404).json({ mensaje: 'Jugador inválido o inactivo.' }); // 404 = lo que se pidio no se encontro o no existe
        if (jugadorId!== partida.jugadoresOrdenadosPorTurno[partida.turnoActualIndice]) return res.status(403).json({ mensaje: 'No es tu turno.' }); // servidor no permite ya que no es su turno

        if (jugador.esperandoRespuesta) {
            return res.status(400).json({ mensaje: 'Debes responder la pregunta antes de tirar el dado otra vez.' });  // 400 = peticion mal formada o con datos invalidos
        }

        const numeroDado = Math.floor(Math.random() * 6) + 1;
        let nuevaPosicion = jugador.posicion + numeroDado;

        // si el jugador llega a casilla final
        if (nuevaPosicion === CASILLA_FINAL) {
            nuevaPosicion = CASILLA_FINAL;
        }

        // si el jugador se pasa de la casilla final
        if (nuevaPosicion > CASILLA_FINAL) {
            let restoDado = (jugador.posicion + numeroDado) - CASILLA_FINAL;
            nuevaPosicion = (CASILLA_FINAL) - restoDado; // si el jugador se pasa rebota y vuelve la cantidad de casillas que se paso. 
        }                                               // agrega un poco mas de dificultad. 

        jugador.posicionAnterior = jugador.posicion;
        jugador.posicion = nuevaPosicion;

        const preguntaEnCasilla = partida.preguntasAsociadas.find(p => p.casilla === nuevaPosicion);
        let preguntaParaCliente = null;

        if (preguntaEnCasilla) {
            preguntaParaCliente = {
                id: preguntaEnCasilla.id,
                texto: preguntaEnCasilla.texto,
                casilla: preguntaEnCasilla.casilla,
                opciones: preguntaEnCasilla.opciones.map(({ correcta,...resto }) => resto)
            };
            jugador.esperandoRespuesta = true; // Bloquea dado hasta responder

            jugador.preguntaActiva = {
                jugadorId,
                casilla:    preguntaParaCliente.casilla,
                texto:      preguntaParaCliente.texto,
                opciones:   preguntaParaCliente.opciones,
                respondida: false
            };

        } else {
            partida.preguntaActiva = null;
        }
        
        io.to(partidaId).emit('tirada', { jugadorId, playerName: jugador.nombre, numeroDado, nuevaPosicion });

        if (preguntaParaCliente) {
            io.to(jugador.socketId).emit('pregunta', preguntaParaCliente);
        }

        res.json({
            mensaje: `Tiraste un ${numeroDado}!`,
            numeroDado,
            nuevaPosicion,
            pregunta: preguntaParaCliente,
            estadoJuego: obtenerEstadoJuegoParaCliente(partida)
        });
        emitirEstado(partidaId);
    });

    // Validar respuesta
    router.post('/validar-respuesta', (req, res) => {
        const { jugadorId, partidaId, casilla, opcionElegida } = req.body;

        const partida = partidas[partidaId];
        if (!partida) return res.status(404).json({ mensaje: 'Partida no encontrada.' });  // 404 = lo que se pidio no se encontro o no existe

        const jugadores = partida.jugadores;
        const jugador = jugadores[jugadorId];

        if (!jugador ||!jugador.activo) {
            return res.status(404).json({ mensaje: 'Jugador inválido o inactivo.' });  // 404 = lo que se pidio no se encontro o no existe
        }

        const pregunta = partida.preguntasAsociadas.find(p => p.casilla === casilla);
        if (!pregunta) {
            return res.status(404).json({ mensaje: 'Pregunta no encontrada.' });  // 404 = lo que se pidio no se encontro o no existe
        }

        const esCorrecta = pregunta.opciones[opcionElegida]?.correcta === true;
        const preguntaActivaDelJugador = jugador.preguntaActiva;

        if (esCorrecta) { // si pregunta es correcta..
            jugador.esperandoRespuesta = false;
            
            if (preguntaActivaDelJugador) {
                 preguntaActivaDelJugador.respondida = true; 
            }
            jugador.preguntaActiva = null;

            // SI RESPONDIÓ CORRECTAMENTE EN LA CASILLA FINAL, GANA
            if (jugador.posicion === CASILLA_FINAL) {
                io.to(partidaId).emit('respuestaCorrecta', { jugadorId, playerName: jugador.nombre, casilla });
                io.to(partidaId).emit('juegoTerminado', { ganadorId: jugadorId, ganadorNombre: jugador.nombre }); // Incluye nombre del ganador

                // Elimina juego terminado, para permitir nuevos registros
                delete partidas[partidaId];
                console.log(`Partida ${partidaId} eliminada tras finalizar el juego.`);

                return res.json({
                    mensaje: '¡Respuesta correcta! Ganaste!!'
                });
            }

            // SI NO ESTABA EN LA FINAL, SIGUE NORMAL
            io.to(partidaId).emit('respuestaCorrecta', { jugadorId, playerName: jugador.nombre, casilla });
            res.json({
                mensaje: 'Respuesta correcta, sigue jugando!',
                estadoJuego: obtenerEstadoJuegoParaCliente(partida)
            });
            emitirEstado(partidaId); 

        } else { // si la respuesta es incorrecta...

            jugador.esperandoRespuesta = false;

            if (preguntaActivaDelJugador) {
                preguntaActivaDelJugador.respondida = true; 
            }
            jugador.preguntaActiva = null;

            // Volver a la posición anterior si existe
            if (typeof jugador.posicionAnterior === 'number') {
                jugador.posicion = jugador.posicionAnterior;
                delete jugador.posicionAnterior;
            }

            io.to(partidaId).emit('respuestaIncorrecta', { jugadorId, playerName: jugador.nombre, casilla });

            // Cambiar turno
            partida.turnoActualIndice = (partida.turnoActualIndice + 1) % partida.jugadoresOrdenadosPorTurno.length;
            const nuevoTurnoId = partida.jugadoresOrdenadosPorTurno[partida.turnoActualIndice];

            const nuevoTurnoNombre = partida.jugadores?.nombre || 'Desconocido';
            io.to(partidaId).emit('cambioTurno', { nuevoTurno: nuevoTurnoId, nuevoTurnoNombre: nuevoTurnoNombre });

            res.json({
                mensaje: 'Respuesta incorrecta, turno del siguiente jugador.',
                estadoJuego: obtenerEstadoJuegoParaCliente(partida)
            });
            emitirEstado(partidaId); 
        }
    });

    return router;
}