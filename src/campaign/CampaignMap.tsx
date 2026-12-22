import { useEffect, useState } from 'react'
import { cities, isAvailable, type City } from './cities'

interface MapFeature {
  properties: { name: string }
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: number[][][] | number[][][][] }
}

interface MapData { features: MapFeature[] }

const project = ([lon, lat]: number[]) => [(lon + 7) * 58, (55 - lat) * 76]
const shape = (rings: number[][][]) => rings.map((ring) => ring.map((point, index) => {
  const [x, y] = project(point)
  return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
}).join(' ') + 'Z').join(' ')

function countryPath(feature: MapFeature): string {
  const geometry = feature.geometry
  if (geometry.type === 'Polygon') return shape(geometry.coordinates as number[][][])
  return (geometry.coordinates as number[][][][]).map(shape).join(' ')
}

interface Props {
  captured: string[]
  onDeploy: (city: City) => void
  message: string | null
}

export function CampaignMap({ captured, onDeploy, message }: Props) {
  const [selected, setSelected] = useState('caen')
  const [map, setMap] = useState<MapData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const city = cities.find((item) => item.id === selected)!
  const available = isAvailable(city, captured)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${import.meta.env.BASE_URL}assets/maps/natural-earth-countries-110m.geojson`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<MapData>
      })
      .then(setMap)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(`No se pudo cargar la cartografía: ${String(cause)}`)
      })
    return () => controller.abort()
  }, [])

  return (
    <main className="campaign">
      <header className="campaign-header">
        <div><span className="eyebrow">1944 / TEATRO DE OPERACIONES EUROPEO</span><strong>WORLD AT WAR <i>FRONTLINES</i></strong></div>
        <div className="campaign-header-right"><span>CAMPAÑA ALIADA</span><b>OPERACIÓN OVERLORD</b></div>
      </header>
      <section className="map-layout">
        <div className="map-container">
          <div className="map-title"><span className="eyebrow">MAPA ESTRATÉGICO / 01</span><h1>El camino a Berlín</h1><p>Selecciona un objetivo conectado para desplegar tu compañía.</p></div>
          {error && <p className="map-error" role="alert">{error}</p>}
          <svg className="strategic-map" viewBox="0 0 1450 835" aria-label="Mapa estratégico de Europa occidental">
            <defs>
              <pattern id="grid" width="58" height="76" patternUnits="userSpaceOnUse"><path d="M58 0H0V76" fill="none" stroke="#718178" strokeOpacity=".17" /></pattern>
            </defs>
            <rect width="1450" height="835" fill="#b9c9c1" />
            <rect width="1450" height="835" fill="url(#grid)" />
            {map?.features.map((feature) => <path key={feature.properties.name} d={countryPath(feature)} fill={['Germany', 'Austria'].includes(feature.properties.name) ? '#c7b9a2' : '#d8d1b6'} stroke="#a9a793" strokeWidth="1.5" fillRule="evenodd" />)}
            <text x="114" y="350" className="sea-label">CANAL DE LA MANCHA</text>
            <text x="800" y="186" className="country-label">ALEMANIA</text>
            <text x="380" y="668" className="country-label">FRANCIA</text>
            {cities.flatMap((from) => from.neighbors.filter((id) => from.id < id).map((id) => {
              const to = cities.find((item) => item.id === id)!
              const [x1, y1] = project([from.lon, from.lat])
              const [x2, y2] = project([to.lon, to.lat])
              return <line key={`${from.id}-${id}`} x1={x1} y1={y1} x2={x2} y2={y2} className={captured.includes(from.id) && captured.includes(id) ? 'route captured-route' : 'route'} />
            }))}
            {cities.map((item) => {
              const [x, y] = project([item.lon, item.lat])
              const status = captured.includes(item.id) ? 'captured' : isAvailable(item, captured) ? 'available' : 'locked'
              return <g key={item.id} className={`city ${status} ${selected === item.id ? 'selected' : ''}`} role="button" tabIndex={0} aria-label={`${item.name}: ${status === 'captured' ? 'conquistada' : status === 'available' ? 'disponible' : 'bloqueada'}`} onClick={() => setSelected(item.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSelected(item.id) }}>
                <circle cx={x} cy={y} r="18" className="city-halo" />
                <circle cx={x} cy={y} r="8" className="city-dot" />
                <text x={x + 13} y={y - 11} className="city-name">{item.name}</text>
              </g>
            })}
          </svg>
          <div className="map-legend"><span><i className="legend-dot allied" /> ALIADA</span><span><i className="legend-dot objective" /> OBJETIVO DISPONIBLE</span><span><i className="legend-dot enemy" /> TERRITORIO ENEMIGO</span></div>
        </div>
        <aside className="mission-panel">
          <span className="eyebrow">EXPEDIENTE DE MISIÓN / EUROPA</span>
          <div className="mission-number">HQ <span>★</span> 01</div>
          <p className="mission-label">{city.type}</p>
          <h2>{city.name}</h2>
          <p className="mission-description">{city.description}</p>
          <div className="mission-divider" />
          <div className="mission-detail"><span>OPERACIÓN</span><b>Despejar el sector</b></div>
          <div className="mission-detail"><span>FUERZAS</span><b>Compañía estadounidense</b></div>
          <div className="mission-detail"><span>TERRENO</span><b>Bocage normando</b></div>
          {message && <p className="campaign-message" role="status">{message}</p>}
          <button className="deploy-button" disabled={!available} onClick={() => onDeploy(city)}>{captured.includes(city.id) ? 'TERRITORIO ASEGURADO' : available ? 'DESPLEGAR COMPAÑÍA  →' : 'SIN RUTA DE ACCESO'}</button>
          <p className="mission-footnote">POSICIONES Y RUTAS ADAPTADAS PARA EL JUEGO</p>
        </aside>
      </section>
    </main>
  )
}
