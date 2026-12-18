# Той чакыруу — онлайн-приглашение на свадьбу

Сайт-приглашение по макету Figma Make «Сайт свадебного приглашения»: заставка-конверт с сургучной
печатью, обложка с фото, письмо гостям, календарь, таймер, место проведения, лента пожеланий гостей,
форма ответа (RSVP), музыка и автопрокрутка. Языки: кыргызский (по умолчанию) и русский
(`?lang=ru` в ссылке открывает русскую версию).

## Как поменять данные (без программирования)

Все данные и тексты приглашения лежат в одном файле: [`public/wedding.json`](public/wedding.json).

1. Откройте файл на GitHub: **[public/wedding.json → редактировать](https://github.com/Argen222/Toy-chakyruu/edit/main/public/wedding.json)**.
2. Поменяйте текст между кавычками `"..."`. Сами кавычки, двоеточия и запятые не трогайте.
3. Нажмите **Commit changes**. Через 1–2 минуты сайт обновится сам.

| Поле | Что это | Пример |
| --- | --- | --- |
| `groom`, `bride` | Имена жениха и невесты | `"Медербек"` |
| `initials` | Буквы на сургучной печати конверта | `"М & А"` |
| `hosts` | Хозяева тоя (подпись под письмом). Пусто — подпись не показывается | `"Жеңиш жана Акбуура"` |
| `date` | Дата: год-месяц-день. Календарь, таймер и даты на сайте считаются из неё | `"2026-12-26"` |
| `time` | Время начала (по Бишкеку) | `"17:00"` |
| `venue`, `address` | Название и адрес места | `"Магнат"` |
| `mapUrl` | Ссылка на место в 2GIS или Google Maps | |
| `photo` | Путь к фото пары (обложка и финальный экран) | `"images/wedding-couple.jpg"` |
| `musicUrl` | Музыка: путь к mp3/m4a в папке `public` или ссылка. Пусто — тихая мелодия из браузера | `"music.mp3"` |
| `whatsapp` | Номер WhatsApp, куда приходят ответы гостей, если `rsvpEndpoint` пустой | `"+996 555 123 456"` |
| `rsvpEndpoint` | Куда отправлять ответы. По умолчанию функция Vercel `api/guest-responses`, менять не нужно | |
| `wishesUrl` | Откуда брать одобренные пожелания, тоже `api/guest-responses` | |
| `wishes` | Пожелания, которые вы вписали вручную (см. ниже) | |
| `texts` | Тексты на кыргызском (`ky`) и русском (`ru`): приветствие, приглашение, подписи | |

**Фото.** Откройте папку [`public/images`](public/images), нажмите **Add file → Upload files** и
загрузите новое фото с именем `wedding-couple.jpg`, либо под своим именем и пропишите его в `photo`.

## Ответы гостей и пожелания: GitHub через Vercel

GitHub Pages умеет только показывать страницы. Чтобы сохранять ответы, сайт размещается на
бесплатном [Vercel](https://vercel.com) из этого же репозитория. Функция [`api/guest-responses.ts`](api/guest-responses.ts)
сохраняет каждый ответ гостя задачей (issue) в отдельном приватном репозитории GitHub и отдаёт сайту
одобренные пожелания. Ключ доступа хранится только в Vercel, в коде сайта его нет.

**Настройка (один раз, ~10 минут):**

1. Создайте приватный репозиторий для ответов, например `toy-responses`:
   [github.com/new](https://github.com/new) → имя `toy-responses` → **Private** → Create.
2. Создайте токен: [Settings → Developer settings → Fine-grained tokens → Generate new token](https://github.com/settings/personal-access-tokens/new).
   Repository access: **Only select repositories** → `toy-responses`. Permissions → Repository → **Issues: Read and write**.
   Срок действия — до конца свадьбы. Скопируйте токен.
3. Зайдите на [vercel.com](https://vercel.com) через GitHub → **Add New → Project** → выберите `Toy-chakyruu` → **Deploy**
   (настройки по умолчанию подходят: Vite).
4. В проекте Vercel: **Settings → Environment Variables** добавьте:
   - `GITHUB_TOKEN` — токен из шага 2;
   - `RESPONSES_REPO` — `ваш-логин/toy-responses`.

   Затем **Deployments → … → Redeploy**, чтобы переменные подхватились.
5. Ссылка для гостей — адрес сайта на Vercel (вида `toy-chakyruu.vercel.app`).

**Как это работает:**

- Каждый ответ появляется задачей в `toy-responses` → **Issues**: имя, ответ, кем приходится, пожелание.
  У задачи метка с ответом («Конечно, приду» и т. д.), по меткам удобно считать гостей.
- Чтобы пожелание появилось в ленте «Жылуу сөздөр» на сайте, добавьте задаче метку **показать**
  (метку можно создать в Issues → Labels). Лента обновляется примерно раз в минуту.
- Пожелания можно вписать и вручную в `wishes` в `wedding.json`:

  ```json
  "wishes": [
    { "name": "Айдана", "relationship": "friend", "wish": "Бактылуу болгула!" }
  ]
  ```

  `relationship` — одно из: `kudalar`, `relative`, `friend`, `colleague`, `neighbor`, `family_friend`, `other`.
- Если сайт открыт там, где функции нет (например, на GitHub Pages), ответ гостя откроется готовым
  сообщением в WhatsApp на номер из `whatsapp`.

## Запуск

```bash
npm install
npm run dev      # локально на http://localhost:5173
npm run build    # готовый сайт в папке dist
```

## Публикация

Основной адрес — Vercel (см. выше): он пересобирает сайт при каждом изменении в `main`.
Копия без сохранения ответов также публикуется на GitHub Pages workflow `.github/workflows/deploy.yml`:
https://argen222.github.io/Toy-chakyruu/
