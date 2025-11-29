import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "welcome": "Welcome back!",
      "login": "Login",
      "courses": "Courses",
      "dashboard": "Dashboard",
      "email_placeholder": "Enter your email",
      "password_placeholder": "Enter your password",
      "loading": "Loading...",
      "success_login": "Welcome! Logging in..."
    }
  },
  es: {
    translation: {
      "welcome": "¡Bienvenido de nuevo!",
      "login": "Iniciar Sesión",
      "courses": "Cursos",
      "dashboard": "Panel de Control",
      "email_placeholder": "Introduce tu correo",
      "password_placeholder": "Introduce tu contraseña",
      "loading": "Cargando...",
      "success_login": "¡Bienvenido! Iniciando sesión..."
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next) 
  .init({
    resources,
    fallbackLng: 'es',
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;