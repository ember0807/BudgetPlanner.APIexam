import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// 1. Импортируем BrowserRouter
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')).render(
    <StrictMode>
        {/* 2. Оборачиваем App в BrowserRouter  */}
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </StrictMode>,
)
