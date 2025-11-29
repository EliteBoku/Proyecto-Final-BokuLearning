import React from 'react';
import "./Footer.css";
// Puedes usar FontAwesome Icons aquí si ya los tienes instalados en tu Home.jsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebook, faTwitter, faInstagram, faLinkedin } from "@fortawesome/free-brands-svg-icons";


export const Footer = () => {
  // Nota: Asumiendo que has instalado las FontAwesome Icons de 'brands'
  return (
    <footer className="footer">
      <div className="footer-container">
        
        {/* === FILA PRINCIPAL DE ENLACES === */}
        <div className="footer-content-grid">
          
          {/* COLUMNA 1: Marca y Misión (Usando el nombre de tu Home.jsx) */}
          <div className="footer-section footer-brand">
            <h2 className="footer-logo">Boku <span>Learning</span></h2>
            <p className="brand-description">
              Impulsa tu carrera. La mejor plataforma de aprendizaje en línea para adquirir nuevas habilidades.
            </p>
            <div className="social-links">
              <a href="#" className="social-icon"><FontAwesomeIcon icon={faFacebook} /></a>
              <a href="#" className="social-icon"><FontAwesomeIcon icon={faTwitter} /></a>
              <a href="#" className="social-icon"><FontAwesomeIcon icon={faInstagram} /></a>
              <a href="#" className="social-icon"><FontAwesomeIcon icon={faLinkedin} /></a>
            </div>
          </div>

          <div className="footer-section">
            <h3>Cursos</h3>
            <ul>
              <li>Programación</li>
              <li>Diseño Web</li>
              <li>Marketing</li>
              <li>Explorar Todos</li>
            </ul>
          </div>

    
          <div className="footer-section">
            <h3>Compañía</h3>
            <ul>
              <li><a href="/teach">Enseña con Boku</a></li>
              <li><a href="/about">Acerca de nosotros</a></li>
              <li><a href="/support">Soporte y Ayuda</a></li>
              <li><a href="/contact">Contacto</a></li>
            </ul>
          </div>
          
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Boku Learning. Todos los derechos reservados.</p>
          <div className="legal-links">
            <a href="/privacy">Política de Privacidad</a>
            <a href="/terms">Términos</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
