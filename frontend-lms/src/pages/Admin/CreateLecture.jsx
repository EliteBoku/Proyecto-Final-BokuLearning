// src/pages/admin/CreateLecture.jsx
import React, { useState, useEffect, useCallback } from "react";
import Navbar from "../../Components/Navbar";
import { useNavigate, useParams } from "react-router-dom";
import "./CreateLecture.css";
import * as courseService from "../../api/course.service";
import { CheckCircle, XCircle, X } from "lucide-react";

export const CreateLecture = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const parsedCourseId = Number(id);
  const isValidCourseId =
    id !== undefined &&
    id !== null &&
    id !== "" &&
    id !== "undefined" &&
    !Number.isNaN(parsedCourseId);

  const [title, setTitle] = useState("");
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // --- 2. ESTADO Y LÓGICA DEL TOAST ---
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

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
  // ------------------------------------

  const fetchLectures = useCallback(async () => {
    if (!isValidCourseId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await courseService.listLectures(parsedCourseId);
      const normalized = (data || []).map((l, idx) => ({
        ...l,
        number: l.number ?? idx + 1,
        displayTitle: l.displayTitle ?? `Lectura ${idx + 1} - ${l.title}`,
      }));
      setLectures(normalized);
    } catch (err) {
      console.error("fetchLectures error:", err);
      // Usamos setError para mantener el mensaje en la UI si falla la carga inicial
      setError("No se pudieron cargar las lecturas."); 
      showToast("Error al cargar las lecturas", "error");
      setLectures([]);
    } finally {
      setLoading(false);
    }
  }, [isValidCourseId, parsedCourseId]);

  useEffect(() => {
    if (!isValidCourseId) {
      console.warn("CreateLecture: id inválido:", id);
      const msg = "ID de curso inválido. Verifica la ruta o vuelve atrás.";
      setError(msg);
      showToast(msg, "error");
      setLectures([]);
      return;
    }
    fetchLectures();
  }, [id, isValidCourseId, fetchLectures]);

  async function handleCreate(e) {
    e.preventDefault();

    // --- 3. VALIDACIÓN REGEX: SOLO LETRAS Y ESPACIOS ---
    const onlyLettersRegex = /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s]+$/;

    if (!title || title.trim() === "") {
        showToast("El título es obligatorio", "error");
        return;
    }

    if (!onlyLettersRegex.test(title)) {
        showToast("El título solo puede contener letras y espacios", "error");
        return;
    }
    // ---------------------------------------------------

    if (!isValidCourseId) {
      showToast("ID de curso inválido. No se puede crear la clase.", "error");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = { title: title.trim() };
      await courseService.createLecture(parsedCourseId, payload);

      // ÉXITO
      showToast("Clase creada exitosamente", "success");

      // refrescar la lista desde backend para asegurar consistencia
      await fetchLectures();

      setTitle("");
    } catch (err) {
      console.error("createLecture error:", err);
      const msg = "No se pudo crear la lectura.";
      setError(msg); 
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  function handleEditLecture(lectureId) {
    navigate(`/courses/${parsedCourseId}/lessons/${lectureId}/edit`);
  }

  return (
    <div className="create-lecture-page">
      <div className={`toast-card-notification ${toast.show ? "show-message" : ""} ${toast.type}`}>
        <div className="toast-icon">
          {toast.type === "error" ? <XCircle size={24} /> : <CheckCircle size={24} />}
        </div>
        <div className="toast-message-txt">{toast.message}</div>
        <button className="toast-close" onClick={() => setToast({ ...toast, show: false })}>
          <X size={18} />
        </button>
      </div>
      <Navbar />
      <main className="lecture-container">
        <h1 className="lecture-title">
          Añadamos clases, completa algunos datos básicos para tu nueva clase
        </h1>

        <p className="lecture-sub">
          Proporciona información inicial para crear una nueva clase dentro de tu curso.
        </p>

        {!isValidCourseId ? (
          <div className="lecture-invalid">
            <p className="lecture-error">
              ID de curso inválido o no especificado. Revisa la URL o vuelve a la página del curso.
            </p>
            <div className="lecture-actions">
              <button className="btn-primary" onClick={() => navigate("/course")}>
                Volver a cursos
              </button>
            </div>
          </div>
        ) : (
          <>
            <form className="lecture-form" onSubmit={handleCreate}>
              <label className="lecture-field">
                <div className="lecture-label">Título</div>
                <input
                  placeholder="Nombre del título de la clase"
                  className="lecture-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>

              <div className="lecture-actions">
                <button
                  type="button"
                  className="btn-muted"
                  onClick={() => navigate("/course")}
                >
                  Volver al curso
                </button>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving}
                >
                  {saving ? "Creando..." : "Crear clase"}
                </button>
              </div>
            </form>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "1rem 0" }}>
              {error && <p className="lecture-error" style={{ margin: 0 }}>{error}</p>}
              <div>
                <button className="btn-muted" onClick={fetchLectures} disabled={loading}>
                  {loading ? "Cargando..." : "Refrescar"}
                </button>
              </div>
            </div>

            <section className="lectures-list">
              {loading ? (
                <p className="lecture-empty">Cargando lecturas...</p>
              ) : lectures.length === 0 ? (
                <p className="lecture-empty">No hay clases disponibles.</p>
              ) : (
                lectures.map((lec) => (
                  <div
                    key={lec.id ?? `${lec.number}-${lec.title}`}
                    className="lecture-card"
                  >
                    <div className="lecture-card-left">
                      <div className="lecture-card-title">{lec.displayTitle}</div>
                    </div>

                    <div className="lecture-card-right">
                      {lec.thumbnailPath ? (
                        <img
                          src={lec.thumbnailPath}
                          alt={lec.title}
                          className="lecture-thumb"
                        />
                      ) : null}

                      <div style={{ marginTop: 8 }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => handleEditLecture(lec.id)}
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};