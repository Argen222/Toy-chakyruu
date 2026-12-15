import type { Wedding } from './data'

export type RsvpState = {
  ok: boolean
  message: string
}

const attendanceValues = ['yes', 'plus-one', 'no'] as const
const drinkValues = ['wine', 'champagne', 'spirits', 'soft'] as const

const attendanceLabels: Record<(typeof attendanceValues)[number], string> = {
  yes: 'С радостью приду',
  'plus-one': 'Приду с парой',
  no: 'К сожалению, не смогу',
}

const drinkLabels: Record<(typeof drinkValues)[number], string> = {
  wine: 'Вино',
  champagne: 'Шампанское',
  spirits: 'Крепкие напитки',
  soft: 'Безалкогольные',
}

const text = (value: FormDataEntryValue | null, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : ''

export const createSubmitRsvp = (wedding: Wedding) =>
  async function submitRsvp(_previousState: RsvpState, formData: FormData): Promise<RsvpState> {
    const honeypot = text(formData.get('website'), 200)
    if (honeypot) return { ok: true, message: 'Спасибо! Ответ получен.' }

    const name = text(formData.get('name'), 120)
    const attendance = text(formData.get('attendance'), 20) as (typeof attendanceValues)[number]
    const guestCount = Number(formData.get('guestCount'))
    const drinks = formData
      .getAll('drinks')
      .filter(
        (item): item is (typeof drinkValues)[number] =>
          typeof item === 'string' && drinkValues.includes(item as (typeof drinkValues)[number]),
      )
    const message = text(formData.get('message'), 1000)
    const locale = formData.get('locale') === 'kg' ? 'kg' : 'ru'

    if (!name || !attendanceValues.includes(attendance)) {
      return { ok: false, message: 'Заполните имя и выберите вариант ответа.' }
    }

    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 5) {
      return { ok: false, message: 'Укажите количество гостей от 1 до 5.' }
    }

    if (wedding.rsvpEndpoint) {
      try {
        const body = new FormData()
        body.set('name', name)
        body.set('attendance', attendanceLabels[attendance])
        body.set('guestCount', String(guestCount))
        body.set('drinks', drinks.map((drink) => drinkLabels[drink]).join(', '))
        body.set('message', message)
        body.set('locale', locale)
        const response = await fetch(wedding.rsvpEndpoint, {
          method: 'POST',
          body,
          headers: { Accept: 'application/json' },
        })
        if (!response.ok) throw new Error(String(response.status))
        return { ok: true, message: 'Спасибо! Мы вас ждём.' }
      } catch {
        return {
          ok: false,
          message: 'Не удалось отправить ответ. Пожалуйста, попробуйте ещё раз.',
        }
      }
    }

    // Без сервера: открываем WhatsApp организатора с готовым текстом ответа.
    const lines = [
      `RSVP: свадьба ${wedding.groom} и ${wedding.bride}`,
      `Имя: ${name}`,
      `Ответ: ${attendanceLabels[attendance]}`,
      `Гостей: ${guestCount}`,
      drinks.length ? `Напитки: ${drinks.map((drink) => drinkLabels[drink]).join(', ')}` : '',
      message ? `Пожелание: ${message}` : '',
    ].filter(Boolean)
    const url = new URL(wedding.whatsappLink)
    url.searchParams.set('text', lines.join('\n'))
    window.open(url.toString(), '_blank', 'noopener')
    return { ok: true, message: 'Спасибо! Мы вас ждём.' }
  }
