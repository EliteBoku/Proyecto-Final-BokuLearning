// src/pages/Login.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  LogIn, Mail, Lock, 
  CheckCircle, XCircle, X // Importamos iconos para el Toast
} from "lucide-react";
import Navbar from "../Components/Navbar";
import { InputField } from "../Components/InputField";
import { useAuth } from "./Context/useAuth";
import "./Login.css";

const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // Mantenemos el error simple 
  const navigate = useNavigate();

  // --- 1. ESTADO PARA EL TOAST ---
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  // Efecto para ocultar el toast automáticamente
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast({ ...toast, show: false });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
  };
    const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const userData = await login(email, password);
      showToast("¡Bienvenido! Iniciando sesión...", "success");
      setTimeout(() => {
        let rawRoles = userData.rol || [];
        console.log("roles", rawRoles)
        const roles = typeof rawRoles === "string" ? [rawRoles] : rawRoles;
        if (roles.includes("ROLE_ADMIN") || roles.includes("ROLE_INSTRUCTOR")) {
          console.log("Rol administrativo detectado -> Redirigiendo a Dashboard");
          navigate("/dashboard");
        } else {
          console.log("Rol estudiante detectado -> Redirigiendo a Cursos");
          navigate("/courses");
        }

      }, 1500);

    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Error al iniciar sesión";
      setError(msg);
    }
  };

  return (
    <div className="login-page">
      <div className={`toast-notification ${toast.show ? "show" : ""} ${toast.type}`}>
        <div className="toast-icon">
            {toast.type === "error" ? <XCircle size={24} /> : <CheckCircle size={24} />}
        </div>
        <div className="toast-message">{toast.message}</div>
        <button className="toast-close" onClick={() => setToast({...toast, show: false})}>
            <X size={18} />
        </button>
      </div>
      <Navbar />
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">
              <LogIn className="icon" />
            </div>
            <h2>¡Bienvenido de nuevo!</h2>
            <p>Inicia sesión para continuar</p>
          </div>

          <div className="login-form-wrapper">
            <form autoComplete="off" className="login-form" onSubmit={handleSubmit}>
              <InputField
                id="email"
                name="email"
                type="email"
                label="Correo electrónico"
                placeholder="Introduce tu correo"
                icon={<Mail className="input-icon" />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <InputField
                id="password"
                name="password"
                type="password"
                label="Contraseña"
                placeholder="Introduce tu contraseña"
                icon={<Lock className="input-icon" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              
              {error && <div className="error-box">{error}</div>}

              <button type="submit" className="btn-login">
                Iniciar sesión
              </button>
            </form>

            <div className="divider">
              <span>¿Nuevo en la plataforma?</span>
            </div>

            <div className="register-text">
              <p>
                ¿No tienes cuenta?{" "}
                <Link to="/register" className="link-register">
                  Crea una aquí
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;