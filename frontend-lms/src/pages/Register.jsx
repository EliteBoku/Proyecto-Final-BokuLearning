// src/pages/Register.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  UserPlus, User, Mail, Phone, Lock, Calendar, 
  XCircle, CheckCircle, X 
} from "lucide-react"; 
import { InputField } from '../Components/InputField';
import Navbar from '../Components/Navbar';
import authService from "../api/auth.service.js";
import "./Register.css";

const Register = () => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    mobileNumber: "",
    password: "",
    dob: "",
    gender: ""
  });
  
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const navigate = useNavigate();

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast({ ...toast, show: false });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // --- 1. VALIDACIONES (Mensajes en Español) ---
  const validateForm = () => {
    // 1. Validar campos vacíos
    if (!form.username || !form.email || !form.password || !form.mobileNumber) {
      return "Por favor completa todos los campos obligatorios.";
    }

    // 2. Validar Nombre
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!nameRegex.test(form.username)) {
      console.log("pasa");
      return "El nombre no puede contener números ni símbolos especiales.";
    }

    // 3. Validar longitud del nombre
    if (form.username.trim().length < 3) {
      return "El nombre completo es muy corto.";
    }

    // 4. Validar formato Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      return "El formato del correo electrónico no es válido.";
    }

    // 5. Validar Teléfono
    const phoneRegex = /^[0-9]+$/;
    if (!phoneRegex.test(form.mobileNumber)) {
      console.log("pasa")
      return "El teléfono debe contener solo números.";
    }
    if (form.mobileNumber.length < 7 || form.mobileNumber.length > 15) {
      return "El teléfono debe tener entre 7 y 15 dígitos.";
    }

    // 6. Validar Contraseña
    if (form.password.length < 6) {
      return "La contraseña debe tener al menos 6 caracteres.";
    }
    
    return null; 
  };

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      showToast(validationError, "error");
      return; 
    }

    try {
      const payload = {
        nombreCompleto: form.username,
        email: form.email,
        numeroDeTelefono: form.mobileNumber,
        password: form.password,
        diaDeNacimiento: form.dob,
        genero: form.gender
      };

      const res = await authService.register(payload);
      
      showToast("¡Usuario registrado correctamente!", "success");
      console.log("Respuesta backend:", res.data);
      
      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      const msg = err.response?.data?.message || "Error en el registro. Intenta nuevamente.";
      showToast(msg, "error");
    }
  };

  const today = new Date().toISOString().split("T")[0]; // Bloquear las fechas posteriores al dia actual

  return (
    <div className="register-page">
      <Navbar />

      {/* Notificación Flotante */}
      <div className={`toast-notification ${toast.show ? "show" : ""} toast-${toast.type}`}>
        <div className="toast-icon">
            {toast.type === "error" ? <XCircle size={24} /> : <CheckCircle size={24} />}
        </div>
        <div className="toast-message">{toast.message}</div>
        <button className="toast-close" onClick={() => setToast({...toast, show: false})}>
            <X size={18} />
        </button>
      </div>

      <div className="register-wrapper">
        <div className="register-card">
          <div className="register-header">
            <div className="avatar">
              <UserPlus />
            </div>
            <h2 className="title">Crea tu cuenta</h2>
            <p className="subtitle">Únete a nuestra comunidad y comienza tu viaje</p>
          </div>

          <div className="card-body">
            <form className="form-vertical" onSubmit={handleSubmit}>
              <section className="section">
                <h3 className="section-title">Información Básica</h3>
                <div className="grid-2">
                  <InputField 
                    id="username" 
                    name="username" 
                    value={form.username} 
                    onChange={handleChange} 
                    icon={<User />} 
                    label="Nombre Completo" 
                    placeholder="Ingresa tu nombre completo" 
                  />
                  <InputField 
                    id="email" 
                    name="email" 
                    type="email" 
                    value={form.email} 
                    onChange={handleChange} 
                    icon={<Mail />} 
                    label="Correo Electrónico" 
                    placeholder="Ingresa tu correo" 
                  />
                  <InputField 
                    id="mobileNumber" 
                    name="mobileNumber" 
                    type="tel" 
                    value={form.mobileNumber} 
                    onChange={handleChange} 
                    icon={<Phone />} 
                    label="Teléfono" 
                    placeholder="Ingresa tu número de teléfono" 
                  />
                  <InputField 
                    id="password" 
                    name="password" 
                    type="password" 
                    value={form.password} 
                    onChange={handleChange} 
                    icon={<Lock />} 
                    label="Contraseña" 
                    placeholder="Crea una contraseña segura" 
                  />
                </div>
              </section>

              <section className="section">
                <h3 className="section-title">Detalles Personales</h3>
                <div className="grid-2">
                  <InputField 
                    id="dob" 
                    name="dob" 
                    type="date" 
                    value={form.dob} 
                    onChange={handleChange} 
                    icon={<Calendar />} 
                    label="Fecha de Nacimiento" 
                    max={today}
                  />
                  <div className="field-gender">
                    <label htmlFor="gender" className="input-label gradient-text">Género</label>
                    <div className="input-gender-wrapper">
                      <span className="input-icon"><User /></span>
                      <select id="gender" name="gender" className="input-control" value={form.gender} onChange={handleChange}>
                        <option value="">Selecciona tu género</option>
                        <option value="Male">Masculino</option>
                        <option value="Female">Femenino</option>
                        <option value="Other">Otro</option>
                        <option value="Prefer not to say">Prefiero no decirlo</option>
                      </select>
                    </div>
                  </div>
                </div>
              </section>
              
              <button type="submit" className="primary-btn">Crear Cuenta</button>
            </form>

            <div className="divider"><span>¿Ya tienes una cuenta?</span></div>
            <div className="signin-link"><Link to="/login">Inicia sesión aquí</Link></div>
          </div>

          <div className="terms">
            <p>Al crear una cuenta, aceptas nuestros <a href="#">Términos</a> y <a href="#">Política de Privacidad</a></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;