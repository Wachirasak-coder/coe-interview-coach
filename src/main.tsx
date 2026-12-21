import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { seedTemplatesIfNeeded } from './lib/seed'

async function bootstrap() {
  await seedTemplatesIfNeeded()
  const root = createRoot(document.getElementById('root')!)
  root.render(
    <StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </StrictMode>
  )
}

bootstrap()
