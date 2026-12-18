import {
  attendanceOptions,
  optionLabel,
  relationshipOptions,
  type Wedding,
  type Wish,
} from './data'

export type RsvpResult = { declined: boolean; wishPending: boolean }
export type RsvpError = 'invalid' | 'unavailable'

const text = (value: FormDataEntryValue | null, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

// Отправка ответа гостя. Если в wedding.json указан rsvpEndpoint (Google Apps Script, Formspree
// и т. п.), ответ уходит туда JSON-ом. Иначе открывается WhatsApp с готовым текстом.
export async function sendRsvp(wedding: Wedding, form: FormData): Promise<RsvpResult> {
  if (text(form.get('website'), 200)) return { declined: false, wishPending: false }
  const name = text(form.get('name'), 100)
  const wish = text(form.get('wish'), 300)
  const attendance = attendanceOptions.find(([value]) => value === form.get('attendance'))?.[0]
  const relationship = relationshipOptions.find(
    ([value]) => value === form.get('relationship'),
  )?.[0]
  if (!name || !attendance || !relationship) throw new Error('invalid' satisfies RsvpError)

  const result = { declined: attendance === 'declined', wishPending: Boolean(wish) }

  if (wedding.rsvpEndpoint) {
    const response = await fetch(wedding.rsvpEndpoint, {
      method: 'POST',
      // text/plain не требует preflight-запроса, поэтому подходит и для Google Apps Script
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        name,
        attendance,
        attendanceLabel: optionLabel(attendanceOptions, attendance, 'ru'),
        relationship,
        relationshipLabel: optionLabel(relationshipOptions, relationship, 'ru'),
        wish,
      }),
    }).catch(() => null)
    if (response?.ok) return result
    if (response?.status === 400) throw new Error('invalid' satisfies RsvpError)
    // Функция недоступна или не настроена (нет на GitHub Pages, нет токена в Vercel и т. п.):
    // если указан WhatsApp, ответ уходит туда, чтобы гость не потерял его.
    if (!wedding.whatsappLink) throw new Error('unavailable' satisfies RsvpError)
  }

  if (!wedding.whatsappLink) throw new Error('unavailable' satisfies RsvpError)
  const lines = [
    `Ответ на приглашение: ${wedding.groom} & ${wedding.bride}`,
    `Имя: ${name}`,
    `Ответ: ${optionLabel(attendanceOptions, attendance, 'ru')}`,
    `Кем приходится: ${optionLabel(relationshipOptions, relationship, 'ru')}`,
    wish ? `Пожелание: ${wish}` : '',
  ].filter(Boolean)
  const url = new URL(wedding.whatsappLink)
  url.searchParams.set('text', lines.join('\n'))
  // Браузеры (особенно Safari на iPhone) блокируют новое окно, открытое не сразу после нажатия.
  // Тогда WhatsApp открывается в этой же вкладке.
  const opened = window.open(url.toString(), '_blank')
  if (opened) opened.opener = null
  else window.location.href = url.toString()
  return result
}

// Пожелания для ленты: из wedding.json и, если указан wishesUrl, из внешнего источника.
export async function loadWishes(wedding: Wedding, signal: AbortSignal): Promise<Wish[]> {
  const local = wedding.wishes.filter((wish) => wish?.name && wish?.wish)
  if (!wedding.wishesUrl) return local
  const response = await fetch(wedding.wishesUrl, { signal, cache: 'no-cache' })
  if (!response.ok) return local
  const data = await response.json()
  const remote: Wish[] = (Array.isArray(data) ? data : (data?.wishes ?? [])).filter(
    (wish: Wish) => typeof wish?.name === 'string' && typeof wish?.wish === 'string' && wish.wish,
  )
  return [...remote, ...local]
}
