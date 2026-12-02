import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CatalogApp from './CatalogApp'
import QuizApp from './App'

const Root = location.pathname.startsWith('/quiz') ? QuizApp : CatalogApp
if (Root === QuizApp) {
  document.title = 'QuizLab | Exámenes'
  void import('./lab.css')
}

createRoot(document.getElementById('root')).render(<StrictMode><Root /></StrictMode>)


