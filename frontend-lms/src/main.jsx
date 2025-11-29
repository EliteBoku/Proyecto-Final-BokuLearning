import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import  AuthProvider  from './pages/Context/AuthProvider.jsx';
import './index.css'
import App from './App.jsx'
import "./Config/i18n.js"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
      {console.log("AuthProvider imported:", AuthProvider)}
    </AuthProvider>
  </StrictMode>,
)
