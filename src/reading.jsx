import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import OraclePage from './components/OraclePage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <OraclePage />
  </StrictMode>,
)
