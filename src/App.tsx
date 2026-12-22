import { useState } from 'react'
import { BattleView } from './battle/BattleView'
import { CampaignMap } from './campaign/CampaignMap'
import type { City } from './campaign/cities'

export default function App() {
  const [city, setCity] = useState<City | null>(null)
  const [captured, setCaptured] = useState<string[]>([])
  const [message, setMessage] = useState<string | null>(null)

  if (city) return <BattleView city={city} onComplete={(victory) => {
    if (victory) setCaptured((previous) => [...previous, city.id])
    setMessage(victory ? `${city.name} asegurada. Se han abierto nuevas rutas.` : `La operación en ${city.name} ha fracasado. Puedes intentarlo de nuevo.`)
    setCity(null)
  }} />

  return <CampaignMap captured={captured} message={message} onDeploy={(target) => { setMessage(null); setCity(target) }} />
}
