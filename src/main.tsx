import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Dashboard from './App.tsx'
import './style/theme.css';
import { ThemeProvider } from './contexts/ThemeContext'; 

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
    <Dashboard /> 
</ThemeProvider>
  </StrictMode>,
)
