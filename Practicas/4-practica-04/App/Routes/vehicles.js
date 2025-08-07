import { Router } from 'express';
import fs from 'fs';

import{
  distanciaTotal,
  distanciaPromedioPorTipo as distPromTipo,
  getMaxConsumidor,
  getMaxDistancia
 } from  './services.js';

const router = Router();


function getVehiculos() {   // busco el arch json
  const data = fs.readFileSync('./vehicles.json', 'utf-8');
  return JSON.parse(data); // convierte de json a objeto js
}

router.get('/total-distance', (request, response) => {
  try {
       const vehicles = getVehiculos();
       const total = distanciaTotal(vehicles);
       response.json({ totalDistance: total });
  } catch (error){
       console.log(error);
  }
});

router.get('/average-distance', (request, response) => {
  try{
       const vehicles = getVehiculos();
       const averages = distPromTipo(vehicles);
       response.json({ averageDistance: averages });
  } catch(error){
       console.log(error);
  }
});

router.get('/max-fuel-consumer', (request, response) => {
  try {
       const vehicles = getVehiculos();
       const v = getMaxConsumidor(vehicles);
       if (!v) return response.status(404).json({ error: 'No hay vehículos de combustible.' });
       response.json({ maxFuelConsumer: v });
   } catch(error){
       console.log(error);
   }
});

router.get('/max-distance', (request, response) => {
  try{
       const vehicles = getVehiculos();
       const v = getMaxDistancia(vehicles);
       if (!v) return response.status(404).json({ error: 'Lista de vehículos vacía.' });
       response.json({ maxDistanceVehicle: v });
  } catch(error){
       console.log(error);
  }
});

export default router;
