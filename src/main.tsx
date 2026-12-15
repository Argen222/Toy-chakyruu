import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import WeddingInvitation from './WeddingInvitation'
import { loadWedding } from './data'
import './styles.css'

const root = createRoot(document.getElementById('root')!)

loadWedding()
  .then((wedding) => {
    document.title = `${wedding.groom} & ${wedding.bride} — приглашение на свадьбу`
    root.render(
      <StrictMode>
        <WeddingInvitation wedding={wedding} />
      </StrictMode>,
    )
  })
  .catch((error) => {
    console.error(error)
    root.render(
      <p style={{ padding: 40, textAlign: 'center' }}>
        Не удалось загрузить данные приглашения. Проверьте файл wedding.json.
      </p>,
    )
  })
