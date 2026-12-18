// Данные свадьбы читаются из public/wedding.json, поэтому их можно менять без кода:
// откройте этот файл на GitHub, нажмите карандаш, поправьте текст и сохраните.

export type Language = 'ky' | 'ru'

type Texts = {
  kicker: string
  greeting: string
  invite: string
  hostsLabel: string
  closing: string
  closingNote: string
}

export type Wish = {
  name: string
  relationship?: string
  wish: string
}

export type WeddingData = {
  groom: string
  bride: string
  initials: string
  hosts: string
  date: string // ГГГГ-ММ-ДД
  time: string // ЧЧ:ММ, время Бишкека
  durationHours: number
  venue: string
  address: string
  mapUrl: string
  photo: string
  musicUrl: string
  whatsapp: string
  rsvpEndpoint: string
  wishesUrl: string
  wishes: Wish[]
  texts: Record<Language, Texts>
}

// Всё, что вычисляется из данных автоматически.
export type Wedding = WeddingData & {
  start: Date
  dateLabel: string // 26.12.2026
  year: number
  month: number // 1–12
  day: number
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
  const time = /^\d{1,2}:\d{2}$/.test(data.time) ? data.time.padStart(5, '0') : '17:00'
  const pad = (value: number) => String(value).padStart(2, '0')
  return {
    ...data,
    time,
    wishes: Array.isArray(data.wishes) ? data.wishes : [],
    start: new Date(`${data.date}T${time}:00${BISHKEK_OFFSET}`),
    dateLabel: `${pad(day)}.${pad(month)}.${year}`,
    year,
    month,
    day,
    whatsappLink: data.whatsapp ? `https://wa.me/${digits(data.whatsapp)}` : '',
    photoUrl: assetUrl(data.photo),
    musicUrl: data.musicUrl ? assetUrl(data.musicUrl) : '',
    rsvpEndpoint: endpointUrl(data.rsvpEndpoint),
    wishesUrl: endpointUrl(data.wishesUrl),
  }
}

const endpointUrl = (path: string) =>
  !path || /^(https?:)?\/\//.test(path)
    ? path
    : `${import.meta.env.BASE_URL}${path.replace(/^\.?\//, '')}`

export async function loadWedding(): Promise<Wedding> {
  const response = await fetch(`${import.meta.env.BASE_URL}wedding.json`, { cache: 'no-cache' })
  if (!response.ok) throw new Error(`wedding.json: ${response.status}`)
  return prepare((await response.json()) as WeddingData)
}

export const relationshipOptions = [
  ['kudalar', 'Кудалар тарап', 'Со стороны кудалар'],
  ['relative', 'Тууган', 'Родственник / родственница'],
  ['friend', 'Дос / курбу', 'Друг / подруга'],
  ['colleague', 'Кесиптеш', 'Коллега'],
  ['neighbor', 'Коңшу', 'Сосед / соседка'],
  ['family_friend', 'Үй-бүлөнүн досу', 'Друг семьи'],
  ['other', 'Башка', 'Другое'],
] as const

export const attendanceOptions = [
  ['alone', 'Албетте, келем', 'Конечно, приду'],
  ['spouse', 'Жубайым менен келем', 'Приду с супругом / супругой'],
  ['declined', 'Келе албайм', 'Не смогу прийти'],
] as const

export const optionLabel = (
  options: readonly (readonly [string, string, string])[],
  value: string | undefined,
  lang: Language,
) => options.find(([key]) => key === value)?.[lang === 'ky' ? 1 : 2] ?? value ?? ''
