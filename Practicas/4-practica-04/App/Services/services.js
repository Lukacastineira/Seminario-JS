/**
 * @typedef Vehicle
 * @type {object}
 * @property {number} id
 * @property {string} type
 * @property {string} brand
 * @property {number} distance
 * @property {number} [fuelConsumption] // [] campo opcional (no todos tienen consumo)
 */

/**
 * Suma la distancia de todos los vehículos.
 * @param {Vehicle[]} vehicles
 * @returns {number}
 */
function distanciaTotal(vehicles) {
  // sumo todas las distancias si es <> 0 si es == 0 sumo 0 
  return vehicles.reduce((total, v) => total + (v.distance || 0), 0); 
}



/**
 * Calcula la distancia promedio agrupada por tipo.
 * @param {Vehicle[]} vehicles
 * @returns {{[type: string]: number}}
 */
function distanciaPromedioPorTipo(vehicles) {
  // Uso reduce para calcular, por cada tipo, la suma total de distancias y la cantidad de vehículos
  const totales = vehicles.reduce((prom, v) => {
    if (!prom[v.type]) prom[v.type] = { sumaTotalTipo: 0, totaTipo: 0 };
    prom[v.type].sumaTotalTipo += v.distance || 0;
    prom[v.type].totaTipo += 1;
    return prom;
  }, {});

  // Convierto el objeto acumulado en un nuevo objeto con el promedio de distancia por tipo
  const promedios = Object.fromEntries(
    Object.entries(totales).map(
      ([type, { sumaTotalTipo, totaTipo }]) => [type, sumaTotalTipo / totaTipo]
    )
  );

  // Retorno el objeto con los promedios calculados
  return promedios;
}




/**
 * Retorna el vehículo de combustible con mayor consumo total.
 * @param {Vehicle[]} vehicles
 * @returns {Vehicle|null}
 */
function getMaxConsumidor(vehicles) {
  // si tiene campo fuelConsumption y es de tipo numero me lo guardo 
  const utilizanCombustible = vehicles.filter(v => typeof v.fuelConsumption === 'number');
  // vector vacio retorno null
  if (utilizanCombustible.length === 0) return null;
  return utilizanCombustible.reduce((vMax, vActual) => {
    const totalConsumidoActual = vActual.distance * vActual.fuelConsumption;
    const totalConsumidoMax = vMax.distance * vMax.fuelConsumption;
    return totalConsumidoActual > totalConsumidoMax ? vActual : vMax;
  }, utilizanCombustible[0]);
}



/**
 * Retorna el vehículo que recorrió la mayor distancia.
 * @param {Vehicle[]} vehicles
 * @returns {Vehicle|null}
 */
function getMaxDistancia(vehicles) {
  if (vehicles.length === 0) return null;
  return vehicles.reduce((max, v) => (v.distance || 0) > (max.distance || 0) ? v : max, vehicles[0]);
}

export {
  distanciaTotal,
  distanciaPromedioPorTipo,
  getMaxConsumidor,
  getMaxDistancia
};