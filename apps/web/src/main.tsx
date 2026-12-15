import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './settings/useSettings'
import App from './App.tsx'
import { useAuth } from '@/auth/useAuth'

// Subpath builds (including GitHub Pages) are static: never probe another
// project's /api on the same origin. Solo play does not wait on this request.
if (import.meta.env.BASE_URL === '/') void useAuth.getState().bootstrap()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
