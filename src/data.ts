// Данные свадьбы читаются из public/wedding.json, поэтому их можно менять без кода:
// откройте этот файл на GitHub, нажмите карандаш, поправьте текст и сохраните.

export type Locale = 'ru' | 'kg'
export type IconName =
  | 'arrow'
  | 'calendar'
  | 'cake'
  | 'check'
  | 'glass'
  | 'heart'
  | 'map'
  | 'music'
  | 'phone'
  | 'plate'
  | 'rings'
  | 'star'
  | 'whatsapp'

type Texts = {
  wedding: string
  greeting: string
  invite: string
  dear: string
  defaultGuest: string
  dressText: string
  noWhite: string
  rsvpText: string
  love: string
}

export type WeddingData = {
  groom: string
  bride: string
  initials: string
  date: string // ГГГГ-ММ-ДД
  time: string // ЧЧ:ММ, время Бишкека
  durationHours: number
  restaurant: string
  address: string
  map2gis: string
  googleMaps: string
  planner: string
  phone: string
  whatsapp: string
  photo: string
  musicUrl: string
  rsvpEndpoint: string
  program: { time: string; icon: IconName; ru: string; kg: string }[]
  dressColors: { color: string; name: string }[]
  wishes: { ru: string; kg: string }[]
  texts: Record<Locale, Texts>
}

// Всё, что вычисляется из данных автоматически.
export type Wedding = WeddingData & {
  start: Date
  dateLabel: string // 20 · 06 · 2027
  year: number
  month: number // 1–12
  day: number
  phoneLink: string
  whatsappLink: string
  photoUrl: string
}

const BISHKEK_OFFSET = '+06:00'
const digits = (value: string) => value.replace(/\D/g, '')
const assetUrl = (path: string) =>
  /^(https?:)?\/\//.test(path) || path.startsWith('data:')
    ? path
    : `${import.meta.env.BASE_URL}${path.replace(/^\.?\//, '')}`

export function prepare(data: WeddingData): Wedding {
  const [year, month, day] = data.date.split('-').map(Number)
  const time = /^\d{1,2}:\d{2}$/.test(data.time) ? data.time.padStart(5, '0') : '18:00'
  const start = new Date(`${data.date}T${time}:00${BISHKEK_OFFSET}`)
  const pad = (value: number) => String(value).padStart(2, '0')
  return {
    ...data,
    start,
    dateLabel: `${pad(day)} · ${pad(month)} · ${year}`,
    year,
    month,
    day,
    phoneLink: `+${digits(data.phone)}`,
    whatsappLink: `https://wa.me/${digits(data.whatsapp)}`,
    photoUrl: assetUrl(data.photo),
    musicUrl: data.musicUrl ? assetUrl(data.musicUrl) : '',
  }
}

export async function loadWedding(): Promise<Wedding> {
  const response = await fetch(`${import.meta.env.BASE_URL}wedding.json`, { cache: 'no-cache' })
  if (!response.ok) throw new Error(`wedding.json: ${response.status}`)
  return prepare((await response.json()) as WeddingData)
}
