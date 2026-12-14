import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/bricolage-grotesque'
import './index.css'
import App from './App.jsx'
import {BrowserRouter} from "react-router-dom"
import StoreProvider from './context/StoreProvider.jsx'
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <StoreProvider>
  <App />
  </StoreProvider>
  </BrowserRouter>
)
