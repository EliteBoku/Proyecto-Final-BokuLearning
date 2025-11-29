// src/Components/Navbar.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGraduationCap } from "@fortawesome/free-solid-svg-icons";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../pages/Context/useAuth";
import "./Navbar.css";

export default function Navbar() {
  const location = useLocation();
  const path = location.pathname;
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 768 : false
  );

  // estado para controlar si la imagen de avatar falló
  const [imgError, setImgError] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    if (user) {
      const candidate = user.photoUrl || (user.photoPath && `/files/${user.photoPath}`);
      console.log("Avatar candidate:", candidate);
    }
  }, [user]);

  // Resetear error de imagen cuando cambie la URL del avatar (nuevo user o nueva foto)
  useEffect(() => {
    setImgError(false);
  }, [
    // recalcula avatarUrl abajo con la misma lógica para que el effect dependa
    user?.photoUrl,
    user?.photoPath,
    user?.avatarUrl,
  ]);

  // detecta tamaño de pantalla
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // listener para cerrar el dropdown si clickeas fuera
  useEffect(() => {
    function onDocClick(e) {
      if (menuOpen && menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    function onKey(e) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token"); // remover el token una vez se ha cerrado la sessión 
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    window.dispatchEvent(new Event("authChanged"));
    navigate("/login");
  };

  // ---------------------------------------------------
  // Helper: normaliza/extrae roles desde el objeto user
  function extractRolesFromUser(u) {
    if (!u) return [];

    if (Array.isArray(u.roles) && u.roles.length) {
      return u.roles
        .map((r) => (typeof r === "string" ? r : r?.authority || r?.name || r?.role || ""))
        .filter(Boolean)
        .map((s) => String(s).toUpperCase());
    }

    if (Array.isArray(u.authorities) && u.authorities.length) {
      return u.authorities
        .map((a) => (typeof a === "string" ? a : a?.authority || a?.name || a?.role || ""))
        .filter(Boolean)
        .map((s) => String(s).toUpperCase());
    }

    if (typeof u.role === "string" && u.role) return [u.role.toUpperCase()];
    if (typeof u.rol === "string" && u.rol) return [u.rol.toUpperCase()];

    if (u.principal && Array.isArray(u.principal.authorities)) {
      return u.principal.authorities
        .map((a) => (typeof a === "string" ? a : a?.authority || a?.role || ""))
        .filter(Boolean)
        .map((s) => String(s).toUpperCase());
    }

    return [];
  }

  // muestra Dashboard si el usuario tiene ROLE_ADMIN o ROLE_INSTRUCTOR (acepta variantes)
  const isInstructorOrAdmin = () => {
    if (!user) return false;
    const roles = extractRolesFromUser(user);
    return roles.some((r) => /^(ROLE_)?(ADMIN|INSTRUCTOR|SUPERADMIN)$/.test(r));
  };
  // ---------------------------------------------------

  // FALLBACK local (archivo que subiste) - ruta del archivo en la conversación
  const FALLBACK_AVATAR = "/mnt/data/38569f65-67c4-4b66-831b-5e0f1bfc0f04.png";

  // Construimos avatarUrl
  const avatarUrl =
    user && (
      (user.photoUrl && user.photoUrl) ||
      (user.photoPath && `/files/${user.photoPath}`) ||
      (user.avatarUrl && user.avatarUrl)
    );

  // si no hay avatarUrl o la imagen falló, mostramos iniciales
  const showInitials = !avatarUrl || imgError;

  const initials = user
    ? user.nombreCompleto
      ? user.nombreCompleto
          .split(" ")
          .map((n) => n[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : user.email
      ? user.email[0].toUpperCase()
      : "U"
    : "";

  return (
    <nav className="navbar">
      <div className="navbar__logo">
        <FontAwesomeIcon icon={faGraduationCap} className="icon" />
        <Link to="/" className="brand-link">Boku-Learning</Link>
      </div>

      <button
        className="navbar__toggle"
        aria-label="menu"
        aria-expanded={mobileOpen}
        aria-controls="navbar-links"
        onClick={() => {
          setMobileOpen((v) => !v);
          setMenuOpen(false);
        }}
      >
        <FontAwesomeIcon icon={faBars} />
      </button>

      <ul id="navbar-links" className={`navbar__links ${mobileOpen ? "active" : ""}`}>
        <li>
          <Link to="/" className={path === "/" ? "navlink active" : "navlink"}>Home</Link>
        </li>
        <li>
          <Link to="/courses" className={path === "/courses" ? "navlink active" : "navlink"}>Courses</Link>
        </li>

        {!user ? (
          <li>
            <button className="btn-log" onClick={() => navigate("/login")}>
              Iniciar sesión / Registro
            </button>
          </li>
        ) : (
          <li className="profile-item" ref={menuRef}>
            <button
              className="profile-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-haspopup="true"
              aria-expanded={menuOpen}
              aria-label={
                isMobile
                  ? `Perfil: ${user.nombreCompleto || user.email}, ${user.email}`
                  : "Abrir menú de perfil"
              }
            >
              {showInitials ? (
                <div className="avatar-initials">{initials}</div>
              ) : (
                <img
                  src={avatarUrl}
                  alt={user.nombreCompleto || user.email}
                  className="profile-img"
                  onError={() => {
                    // marca error y opcionalmente podrías intentar cargar el fallback file
                    setImgError(true);
                    // si prefieres intentar cargar el archivo fallback, descomenta:
                    // e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
              )}

              {isMobile && (
                <div className="profile-btn__meta">
                  <div className="profile-btn__name">{user.nombreCompleto || user.email}</div>
                  <div className="profile-btn__email">{user.email}</div>
                </div>
              )}
            </button>

            {menuOpen && (
              <div className={`profile-dropdown ${isMobile ? "mobile" : ""}`} role="menu">
                {!isMobile && (
                  <div className="profile-dropdown__header">
                    {showInitials ? (
                      <div className="profile-dropdown__avatar--initials">{initials}</div>
                    ) : (
                      <img
                        src={avatarUrl}
                        alt="avatar"
                        className="profile-dropdown__avatar"
                        onError={() => setImgError(true)}
                      />
                    )}
                    <div className="profile-dropdown__meta">
                      <div className="profile-name">{user.nombreCompleto || user.email}</div>
                      <div className="profile-email">{user.email}</div>
                    </div>
                  </div>
                )}

                <ul className="profile-dropdown__list">
                  <li><Link to="/account" onClick={() => setMenuOpen(false)}>Mi cuenta</Link></li>
                  <li><Link to="/mylearning" onClick={() => setMenuOpen(false)}>Mis cursos</Link></li>
                  {isInstructorOrAdmin() && (
                    <li>
                      <Link to="/dashboard" className="dashboard-link" onClick={() => setMenuOpen(false)}>
                        Dashboard
                      </Link>
                    </li>
                  )}
                  <li>
                    <button className="logout-btn" onClick={handleLogout}>Cerrar sesión</button>
                  </li>
                </ul>
              </div>
            )}
          </li>
        )}
      </ul>
    </nav>
  );
}
