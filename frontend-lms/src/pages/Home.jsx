import React from "react";
import Navbar from "../Components/Navbar";
import { Footer } from "../Components/Footer";
import bannerImg from "../assets/images/banner-image.jpg";
import {
  faGraduationCap,
  faAward,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import javascript from "../assets/images/javascript.jpg";
import html from "../assets/images/html.jpg";
import sql from "../assets/images/sql.jpg";
import python from "../assets/images/python.png";
import java from "../assets/images/java.png";
import css from "../assets/images/css.jpg";
import react from "../assets/images/react.jpg"
import aws from "../assets/images/aws.jpg"
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();
  const courses = [
    {
      id: 1,
      title: "Curso de JavaScript para Principiantes",
      img: javascript,
      price: 299,
      description:
        "Aprende los fundamentos de JavaScript y empieza a crear tus propias aplicaciones web.",
    },
    {
      id: 2,
      title: "Curso Completo de HTML",
      img: html,
      price: 299,
      description:
        "Domina la estructura del código HTML y construye páginas web profesionales desde cero.",
    },
    {
      id: 3,
      title: "Curso de SQL desde Cero",
      img: sql,
      price: 299,
      description:
        "Conoce cómo gestionar y consultar bases de datos con SQL de forma sencilla y práctica.",
    },
    {
      id: 4,
      title: "Curso de Python Avanzado",
      img: python,
      price: 399,
      description:
        "Lleva tus habilidades de Python al siguiente nivel con proyectos y automatización.",
    },
    {
      id: 5,
      title: "Fundamentos de Java",
      img: java,
      price: 299,
      description:
        "Aprende los conceptos esenciales de Java y prepárate para desarrollar aplicaciones robustas.",
    },
    {
      id: 6,
      title: "Curso Completo de CSS",
      img: css,
      price: 299,
      description:
        "Crea sitios web atractivos y modernos dominando estilos, animaciones y responsive design.",
    },
    {
      id: 7,
      title: "Fundamentos en React",
      img: react, 
      price: 399,
      description:
        "Aprende a construir interfaces de usuario modernas y dinámicas usando React Hooks y la estructura de componentes.",
    },
    {
      id: 8,
      title: "Fundamentos de Cloud Computing con AWS",
      img: aws,
      price: 499,
      description:
        "Conoce los servicios esenciales de Amazon Web Services (AWS) para desplegar y escalar aplicaciones en la nube.",
    },
  ];
  const featureData = [
    {
      icon: faGraduationCap,
      title: "Programas con Becas",
      description:
        "Fomentamos el talento brindando acceso a oportunidades académicas reales.",
      color: "primary",
    },
    {
      icon: faStar,
      title: "Cursos de Alto Valor",
      description:
        "Aprende con contenidos actualizados y docentes expertos en su área.",
      color: "warning",
    },
    {
      icon: faAward,
      title: "Certificación Internacional",
      description:
        "Obtén reconocimiento global por tus logros y habilidades profesionales.",
      color: "accent",
    },
  ];

  return (
    <div className="container">
      <Navbar></Navbar>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero__background">
          <img src={bannerImg} alt="EduVerse Banner" className="hero__image" />
          <div className="hero__overlay"></div>
        </div>

        {/* Content */}
        <div className="hero__content">
          <h2 className="hero__title">
            Estudia con nosotros en <br />
            <span>Boku Academy</span>
          </h2>
          <p className="hero__subtitle">
            La mejor plataforma de aprendizaje en línea para impulsar tu carrera
            y adquirir nuevas habilidades.
          </p>
          <div className="hero__buttons">
            <button
              className="btn btn-warning"
              onClick={() => navigate("/courses")}
            >
              Explorar Cursos
            </button>
            <a href="#features" className="btn btn-light">
              Leer mas
            </a>
          </div>
        </div>
      </section>
      {/* Features Section */}
      <section id="features" className="features">
        <h1 className="features__title">Funciones Increíbles</h1>
        <p className="features__subtitle">
          Tu oportunidad para crecer y destacar
        </p>

        <div className="features__grid">
          {featureData.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-card__inner">
                <FontAwesomeIcon
                  icon={feature.icon}
                  className={`feature-card__icon feature-card__icon--${feature.color}`}
                />
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__desc">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      {/* Courses Section */}
      <section id="course" className="course-section">
        <h1 className="course-title-main">Nuestros cursos mas comprados</h1>
        <p className="course-subtitle">10,000+ estudiantes inscritos</p>

        <div className="courses-grid">
          {courses.map((course) => (
            <article key={course.id} className="course-card">
              <img src={course.img} alt={course.title} className="course-img" />
              <div className="course-body">
                <h6 className="course-title">{course.title}</h6>

                <div className="rating-row">
                  <div className="rating-stars" aria-hidden>
                    {[...Array(5)].map((_, i) => (
                      <FontAwesomeIcon key={i} icon={faStar} className="star" />
                    ))}
                  </div>
                  <span className="rating-count">(269 valoraciones)</span>
                </div>
                <p className="description-course">{course.description}</p>
                <div className="course-price">${course.price.toFixed(2)}</div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Home;
