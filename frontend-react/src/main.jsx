import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import RoutageApp from './router/RoutageApp.jsx'
import './styles.css'
import '@livekit/components-styles'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <RoutageApp />
  </BrowserRouter>,
)
