import express from 'express';  

import vehiclesRouter from './vehicles.js';  
// Importa el router definido en el archivo 'vehicles.js' para manejar las rutas relacionadas a 'vehículos'

const app = express();  

const port = 3000;  


// Middleware para parsear JSON  
app.use(express.json());  
// Le dice a Express que todas las peticiones que reciban con contenido JSON deben ser convertidas a objetos JS automáticamente

// Rutas  
app.use('/vehicles', vehiclesRouter);  
// Define que todas las rutas que empiecen con "/vehicles" serán manejadas por el 'vehiclesRouter'

// Iniciar servidor  
app.listen(port, () => {  
  // Inicia el servidor escuchando en el puerto definido
  console.log(`API corriendo en http://localhost:${port}`);  
  // Imprime en consola que el servidor está activo y en qué URL se puede acceder
});
