// Vercel Function: принимает ответы гостей и хранит их как задачи (issues) в GitHub-репозитории.
//
// Переменные окружения в Vercel (Project → Settings → Environment Variables):
//   GITHUB_TOKEN     — fine-grained токен с доступом Issues: Read and write к репозиторию ответов
//   RESPONSES_REPO   — репозиторий для ответов, например "Argen222/toy-responses" (лучше приватный)
//
// POST /api/guest-responses — сохранить ответ (создаёт issue)
// GET  /api/guest-responses — пожелания, одобренные меткой «показать»

const SHOW_LABEL = 'показать'
const WISH_LABEL = 'пожелание'

const attendance: Record<string, string> = {
  alone: 'Конечно, приду',
  spouse: 'Приду с супругом / супругой',
  declined: 'Не смогу прийти',
}
const relationship: Record<string, string> = {
  kudalar: 'Со стороны кудалар',
  relative: 'Родственник / родственница',
  friend: 'Друг / подруга',
  colleague: 'Коллега',
  neighbor: 'Сосед / соседка',
  family_friend: 'Друг семьи',
  other: 'Другое',
}

type Wish = { name: string; relationship: string; wish: string }

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...extra } })

function github(path: string, init: RequestInit = {}) {
  const token = process.env.GITHUB_TOKEN
  const repo = process.env.RESPONSES_REPO
  if (!token || !repo) throw new Error('not configured')
  return fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'toy-chakyruu',
    },
  })
}

// Данные ответа лежат в теле issue в скрытом комментарии, чтобы их можно было прочитать обратно.
const DATA_START = '<!-- guest:'
const DATA_END = ' -->'

function parseWish(body: string | null): Wish | null {
  if (!body) return null
  const start = body.indexOf(DATA_START)
  if (start < 0) return null
  const end = body.indexOf(DATA_END, start)
  try {
    const data = JSON.parse(body.slice(start + DATA_START.length, end))
    if (typeof data?.name !== 'string' || typeof data?.wish !== 'string' || !data.wish) return null
    return { name: data.name, relationship: String(data.relationship ?? ''), wish: data.wish }
  } catch {
    return null
  }
}

export async function GET() {
  try {
    const response = await github(
      `/issues?state=all&labels=${encodeURIComponent(SHOW_LABEL)}&per_page=30&sort=created&direction=desc`,
    )
    if (!response.ok) throw new Error(String(response.status))
    const issues = (await response.json()) as { body: string | null }[]
    const wishes = issues.map((issue) => parseWish(issue.body)).filter(Boolean)
    return json({ wishes }, 200, {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    })
  } catch {
    return json({ error: 'unavailable' }, 503)
  }
}

const clean = (value: unknown, max: number) =>
  typeof value === 'string'
    ? value
        .replace(/[\u0000-\u001f]/g, ' ')
        .trim()
        .slice(0, max)
    : ''
const escapeMd = (value: string) => value.replace(/[<>`*_[\]#|\\]/g, (c) => `\\${c}`)

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return json({ error: 'invalid' }, 403)
  const text = await request.text()
  if (text.length > 8192) return json({ error: 'invalid' }, 413)
  let input: Record<string, unknown>
  try {
    input = JSON.parse(text)
  } catch {
    return json({ error: 'invalid' }, 400)
  }
  if (input.website) return json({ ok: true }, 201)

  const name = clean(input.name, 100)
  const wish = typeof input.wish === 'string' ? input.wish.trim().slice(0, 300) : ''
  const answer = clean(input.attendance, 20)
  const relation = clean(input.relationship, 20)
  if (!name || !attendance[answer] || !relationship[relation])
    return json({ error: 'invalid' }, 400)

  const data: Wish & { attendance: string } = {
    name,
    attendance: answer,
    relationship: relation,
    wish,
  }
  const body = [
    `**Имя:** ${escapeMd(name)}`,
    `**Ответ:** ${attendance[answer]}`,
    `**Кем приходится:** ${relationship[relation]}`,
    wish ? `\n**Пожелание:**\n> ${escapeMd(wish).replace(/\n/g, '\n> ')}` : '',
    wish ? `\n_Чтобы показать пожелание на сайте, добавьте метку «${SHOW_LABEL}»._` : '',
    '',
    `${DATA_START}${JSON.stringify(data).replace(/-->/g, '--\\u003e')}${DATA_END}`,
  ].join('\n')

  try {
    const response = await github('/issues', {
      method: 'POST',
      body: JSON.stringify({
        title: `${name} — ${attendance[answer]}`,
        body,
        labels: [attendance[answer], ...(wish ? [WISH_LABEL] : [])],
      }),
    })
    if (!response.ok) throw new Error(String(response.status))
    return json({ ok: true, wishPending: Boolean(wish), declined: answer === 'declined' }, 201)
  } catch {
    return json({ error: 'unavailable' }, 503)
  }
}
