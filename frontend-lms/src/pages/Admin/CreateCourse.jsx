import React, { useEffect, useState } from "react";
import Navbar from "../../Components/Navbar";
import { useNavigate } from "react-router-dom";
import "./CreateCourse.css";
import { createCourse } from "../../api/course.service";
import {CheckCircle, XCircle, X} from "lucide-react"

export default function CreateCourse() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", category: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // ESTADO Y LÓGICA DEL TOAST  
  const [toast, setToast] = useState({show: false, message:"", type:""})
  // VALIDACIÓN: SOLO LETRAS Y ESPACIOS
  useEffect(()=>{
    if(toast.show){
      const timer = setTimeout(()=>{
        setToast({...toast, show: false})
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);
  
  const showToast = (message, type) =>{
    setToast({show:true, message, type})
  }
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };


  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    // -- 3. VALIDACIÓN: SOLO LETRAS Y ESPACIOS ---
    const onlyLettersRegex = /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/;

  if(!form.title.trim()){
    showToast("El titulo es obligatorio", "error");
    return;
  }
  if(!onlyLettersRegex.test(form.title)){
    showToast("El titulo solo puede contener letras y espacios", "error")
    return;
  }
  if(!form.category){
    showToast("Debes seleccionar una categoria", "error");
    return;
  }
    setLoading(true);
    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
      };

      await createCourse(payload);
      // Mensaje de Éxito
      showToast("Curso creado exitosamente!", "success");

      setTimeout(()=>{
        navigate(`/courses-admin`);
      }, 2000)
    } catch (err) {
      console.error("Error creando curso:", err);
      // intenta leer mensaje de validación desde backend
      const msg =
        err?.response?.data?.message ||
        (err?.response?.data ? JSON.stringify(err.response.data) : null) ||
        err.message ||
        "Error al crear curso";
      showToast(msg, "error");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/courses-admin");
  };

  return (
    <div className="create-root">
      <div className={`toast-card-notification ${toast.show ? "show-message" : ""} ${toast.type}`}>
      <div className="toast-icon">
        {toast.type=="error" ? <XCircle size={24}/> : <CheckCircle size={24}/>}
      </div>
      <div className="toast-message-txt">{toast.message}</div>
      <button className="toast-close" onClick ={()=> setToast({...toast, show:true})}>
        <X size={18}/>
      </button>
      </div>
      <Navbar />
      <main className="create-constructor">
        <header className="create-header">
          <div>
            <h1 className="create-title">
              Añadamos un curso — completa algunos datos básicos
            </h1>
            <p className="create-sub">
              Proporciona la información inicial para crear tu nuevo curso.
            </p>
          </div>

          <nav className="create-nav">
            <a className="create-link" href="/courses">
              Ir a mis cursos
            </a>
          </nav>
        </header>

        <form
          className="create-card"
          onSubmit={handleSave}
          aria-label="Formulario crear curso"
        >
          <label className="field">
            <span className="field-label">Título</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Nombre de tu curso"
              className="input"
              required
              aria-required="true"
              disabled={loading}
            />
          </label>

          <label className="field">
            <span className="field-label">Categoría</span>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="select"
              disabled={loading}
            >
              <option value="">Selecciona una categoría</option>
              <option value="programacion">Programación</option>
              <option value="diseno">Diseño</option>
              <option value="marketing">Marketing</option>
              <option value="idiomas">Idiomas</option>
            </select>
          </label>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancelar
            </button>
            <button type="submit" className="botttom-create" disabled={loading}>
              {loading ? "Creando..." : "Crear"}
            </button>
          </div>

          <p className="notice">No hay contenido adicional por el momento.</p>
        </form>
      </main>
    </div>
  );
}
