//     Importación de módulos necesarios 
import express from 'express'; // Framework para manejar rutas y middleware HTTP
import http from 'http';      // Módulo nativo para crear un servidor HTTP
import { Server } from 'socket.io'; // Librería para comunicación en tiempo real (WebSockets)


//     Importación de rutas personalizadas 
import recursosRouter from './routes/recursos.js'; // Rutas que sirven archivos del frontend (HTML, CSS, JS)
import createJuegoRouter from './routes/juego.js'; // Rutas que manejan la lógica principal del juego

//     Creación de la app y el servidor HTTP 
const app = express(); // Instancia de la app Express
const server = http.createServer(app); // Crear servidor HTTP que usará Express

//     Inicialización de Socket.IO 
const io = new Server(server);
console.log('Socket.IO inicializado');

//     Middleware para aceptar JSON en las solicitudes del frontend 
app.use(express.json());

//    Rutas de la aplicación 
// Sirve los recursos estáticos y el index.html desde rutas definidas en recursosRouter
app.use('/', recursosRouter);

// Expone la API del juego en la ruta /juego
app.use('/juego', createJuegoRouter(io)); 

//     Inicio del servidor 
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});