export interface City {
  id: string
  name: string
  lon: number
  lat: number
  type: string
  description: string
  neighbors: string[]
}

export const cities: City[] = [
  { id: 'caen', name: 'Caen', lon: -0.37, lat: 49.18, type: 'CRUCE DE CARRETERAS', description: 'Asegura las rutas hacia el interior desde la cabeza de puente de Normandía.', neighbors: ['saint-lo', 'rouen', 'le-mans'] },
  { id: 'saint-lo', name: 'Saint-Lô', lon: -1.09, lat: 49.12, type: 'CIUDAD FORTIFICADA', description: 'Rompe las defensas entre los setos del bocage normando.', neighbors: ['caen', 'cherbourg', 'rennes'] },
  { id: 'cherbourg', name: 'Cherburgo', lon: -1.62, lat: 49.64, type: 'PUERTO', description: 'Un puerto estratégico para sostener el avance aliado.', neighbors: ['saint-lo'] },
  { id: 'rennes', name: 'Rennes', lon: -1.68, lat: 48.11, type: 'CENTRO FERROVIARIO', description: 'Abre el paso a través de Bretaña.', neighbors: ['saint-lo', 'le-mans'] },
  { id: 'le-mans', name: 'Le Mans', lon: 0.20, lat: 48.00, type: 'CENTRO DE SUMINISTROS', description: 'Asegura la ruta sur hacia París.', neighbors: ['rennes', 'caen', 'paris'] },
  { id: 'rouen', name: 'Rouen', lon: 1.10, lat: 49.44, type: 'CRUCE FLUVIAL', description: 'Toma los accesos del Sena.', neighbors: ['caen', 'paris', 'amiens'] },
  { id: 'paris', name: 'París', lon: 2.35, lat: 48.86, type: 'CAPITAL', description: 'Libera la capital y sus rutas de abastecimiento.', neighbors: ['le-mans', 'rouen', 'amiens'] },
  { id: 'amiens', name: 'Amiens', lon: 2.30, lat: 49.89, type: 'CENTRO FERROVIARIO', description: 'Avanza hacia la frontera belga.', neighbors: ['rouen', 'paris', 'lille'] },
  { id: 'lille', name: 'Lille', lon: 3.06, lat: 50.63, type: 'CIUDAD INDUSTRIAL', description: 'Controla las industrias del norte.', neighbors: ['amiens', 'brussels'] },
  { id: 'brussels', name: 'Bruselas', lon: 4.35, lat: 50.85, type: 'CAPITAL', description: 'Asegura el centro de Bélgica.', neighbors: ['lille', 'antwerp', 'aachen'] },
  { id: 'antwerp', name: 'Amberes', lon: 4.40, lat: 51.22, type: 'PUERTO', description: 'Un puerto vital para la logística aliada.', neighbors: ['brussels', 'aachen'] },
  { id: 'aachen', name: 'Aquisgrán', lon: 6.08, lat: 50.78, type: 'FORTIFICACIÓN', description: 'Penetra las defensas fronterizas.', neighbors: ['brussels', 'antwerp', 'cologne'] },
  { id: 'cologne', name: 'Colonia', lon: 6.96, lat: 50.94, type: 'CIUDAD INDUSTRIAL', description: 'Asegura un paso sobre el Rin.', neighbors: ['aachen', 'frankfurt'] },
  { id: 'frankfurt', name: 'Fráncfort', lon: 8.68, lat: 50.11, type: 'CENTRO FERROVIARIO', description: 'Consolida las rutas hacia el este.', neighbors: ['cologne', 'berlin'] },
  { id: 'berlin', name: 'Berlín', lon: 13.40, lat: 52.52, type: 'OBJETIVO FINAL', description: 'Completa el avance de la campaña.', neighbors: ['frankfurt'] },
]

export function isAvailable(city: City, captured: string[]): boolean {
  return !captured.includes(city.id) && (city.id === 'caen' || city.neighbors.some((id) => captured.includes(id)))
}
