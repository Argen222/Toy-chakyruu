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
| `rsvpEndpoint` | Адрес Google Apps Script (см. ниже), куда сохраняются ответы | |
| `wishesUrl` | Адрес, откуда брать одобренные пожелания (тот же Apps Script) | |
| `wishes` | Пожелания, которые вы вписали вручную (см. ниже) | |
| `texts` | Тексты на кыргызском (`ky`) и русском (`ru`): приветствие, приглашение, подписи | |

**Фото.** Откройте папку [`public/images`](public/images), нажмите **Add file → Upload files** и
загрузите новое фото с именем `wedding-couple.jpg`, либо под своим именем и пропишите его в `photo`.

## Ответы гостей и пожелания

У GitHub Pages нет своего сервера, поэтому есть два режима.

**Просто (по умолчанию).** Ответ гостя открывается готовым сообщением в WhatsApp на номер из
`whatsapp`. Понравившиеся пожелания вы сами добавляете в ленту через `wedding.json`:

```json
"wishes": [
  { "name": "Айдана", "relationship": "friend", "wish": "Бактылуу болгула!" }
]
```

`relationship` — одно из: `kudalar`, `relative`, `friend`, `colleague`, `neighbor`, `family_friend`, `other`.

**Автоматически, через Google Таблицу.**

1. Создайте Google Таблицу, откройте **Расширения → Apps Script** и вставьте код:

   ```js
   const sheet = () => SpreadsheetApp.getActive().getSheets()[0]

   function doPost(e) {
     const d = JSON.parse(e.postData.contents)
     if (sheet().getLastRow() === 0)
       sheet().appendRow(['Дата', 'Имя', 'Ответ', 'Кем приходится', 'Пожелание', 'Показать'])
     sheet().appendRow([new Date(), d.name, d.attendance, d.relationship, d.wish, ''])
     return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON)
   }

   function doGet() {
     const rows = sheet().getDataRange().getValues().slice(1)
     const wishes = rows
       .filter((r) => r[4] && String(r[5]).toLowerCase() === 'да')
       .reverse()
       .map((r) => ({ name: r[1], wish: r[4] }))
     return ContentService.createTextOutput(JSON.stringify({ wishes })).setMimeType(
       ContentService.MimeType.JSON,
     )
   }
   ```

2. **Развернуть → Новое развёртывание → Веб-приложение**, доступ: «Все». Скопируйте адрес.
3. Вставьте этот адрес в `rsvpEndpoint` и в `wishesUrl` в `wedding.json`.

Ответы будут появляться в таблице. Чтобы пожелание попало в ленту на сайте, напишите «да» в столбце
«Показать».

## Запуск

```bash
npm install
npm run dev      # локально на http://localhost:5173
npm run build    # готовый сайт в папке dist
```

## Публикация

При пуше в `main` workflow `.github/workflows/deploy.yml` собирает сайт и выкладывает его на
GitHub Pages: https://argen222.github.io/Toy-chakyruu/
