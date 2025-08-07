import express from 'express';

import path from 'path';      // Módulo para manejar rutas de archivos
import { fileURLToPath } from 'url'; // Utilidad para trabajar con ESModules

const router = express.Router();

//     Utilidades para obtener __dirname con ESModules 
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir archivos estáticos desde /public
router.use('/public', express.static(path.join(__dirname, '../../public')));


// Ruta para mostrar el index.html desde /views
router.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../views/index.html'));
});

export default router;