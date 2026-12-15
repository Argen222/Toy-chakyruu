// Все данные свадьбы в одном месте: поменяйте значения здесь, и они обновятся по всему сайту.
export const CONFIG = {
  groom: 'Аян',
  bride: 'Бегимай',
  initials: 'А & Б',
  // Начало торжества с часовым поясом (Бишкек, UTC+6). Используется для таймера и календаря.
  isoDate: '2027-06-20T18:00:00+06:00',
  // Длительность события в календаре гостя, в часах.
  durationHours: 5.5,
  date: '20 · 06 · 2027',
  restaurant: 'La Maison',
  address: 'Бишкек, ул. Тыныстанова, 110',
  map2gis: 'https://2gis.kg/bishkek',
  googleMaps: 'https://maps.google.com/?q=Bishkek',
  planner: 'Айгуль',
  phone: '+996 555 123 456',
  phoneLink: '+996555123456',
  whatsapp: 'https://wa.me/996555123456',
  // Ссылка на mp3 (можно положить файл в public/music.mp3 и указать './music.mp3').
  // Пусто: играет мягкая мелодия, сгенерированная в браузере.
  musicUrl: '',
  // Куда отправлять ответы RSVP: адрес Formspree, Google Apps Script и т. п. (POST, FormData).
  // Пусто: ответ гостя открывается готовым сообщением в WhatsApp организатора.
  rsvpEndpoint: '',
}
