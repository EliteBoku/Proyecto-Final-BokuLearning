// src/pages/EditCourse.jsx
import React, { useEffect, useState } from "react";
import Navbar from "../../Components/Navbar";
import { Link, useNavigate, useParams } from "react-router-dom";
import courseService from "../../api/course.service";
import "./EditCourse.css";
import {CheckCircle, XCircle, X} from "lucide-react"

export default function EditCourse() {
  const { id } = useParams(); // id del curso: /courses/:id/edit
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    category: "",
    level: "", // se mapeará a courseLevel
    price: "",
    thumbnail: null, // File o null (nuevo archivo seleccionado)
    thumbnailPath: null, // string que viene del backend (filename o URL)
    status: null,
  });

  const [preview, setPreview] = useState(null); // url para mostrar preview (objectURL o /files/...)
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState({show:false, message:"", type:""})
  const MAX_FILE_MB = 5;
  useEffect(()=>{
    if(toast.show){
      const timer = setTimeout(()=>{
        setToast({...toast, show:false});
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);
  const showToast = (message, type) =>{
    setToast({show:true, message, type});
  }

  // --- Cargar curso al montar ---
  useEffect(() => {
    if (!id) return;
    let mounted = true;
    (async () => {
      try {
        const data = await courseService.getCourseById(id);
        if (!mounted) return;

        setForm({
          title: data.title || "",
          subtitle: data.subtitle || "",
          description: data.description || "",
          category: data.category || "",
          level: data.courseLevel || "",
          price: data.price == null ? "" : String(data.price),
          thumbnail: null,
          thumbnailPath: data.thumbnailPath || null,
          status: data.status || null,
        });

        // convertimos thumbnailPath a URL válida para preview
        if (data.thumbnailPath) {
          const tp = data.thumbnailPath;
          const url =
            tp.startsWith("http://") ||
            tp.startsWith("https://") ||
            tp.startsWith("/")
              ? tp
              : `/files/${tp}`;
          setPreview(url);
        } else {
          setPreview(null);
        }
      } catch (err) {
        console.error("Error cargando curso:", err);
        setError("No se pudo cargar el curso.");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  // --- Cuando el usuario selecciona un archivo, mostrar objectURL como preview ---
  useEffect(() => {
    if (!form.thumbnail) return;
    const objectUrl = URL.createObjectURL(form.thumbnail);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [form.thumbnail]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleFile = (e) => {
    setError(null);
    const file = e.target.files?.[0] || null;
    if (!file) {
      setForm((f) => ({ ...f, thumbnail: null }));
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Por favor selecciona un archivo de imagen.");
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`La imagen debe ser menor a ${MAX_FILE_MB} MB.`);
      return;
    }
    // Nuevo archivo seleccionado: guardamos File en form.thumbnail
    setForm((f) => ({ ...f, thumbnail: file }));
  };

  const handleRemoveThumbnail = () => {
    // El usuario quiere eliminar la imagen actual (o el file seleccionado)
    setForm((f) => ({ ...f, thumbnail: null, thumbnailPath: null }));
    setPreview(null);
    setError(null);
  };

  const handleDeleteCourse = async () => {
    // Confirmación simple del usuario
    const ok = window.confirm(
      "¿Estás seguro que deseas eliminar este curso? Esta acción no se puede deshacer."
    );
    if (!ok) return;

    setError(null);
    setLoading(true);
    try {
      // Llamada al service que acabamos de agregar
      await courseService.deleteCourse(id);
      showToast("Curso eliminado correctamente", "success");
      // Redirigir al listado admin tras eliminar
      navigate("/courses-admin");
    } catch (err) {
      console.error("Error eliminando curso:", err);

      // Extrae mensaje si viene de axios
      let msg = "No se pudo eliminar el curso.";
      if (err?.response) {
        // backend puede devolver mensaje en err.response.data
        msg =
          err.response.data?.message ||
          JSON.stringify(err.response.data) ||
          msg;
      } else if (err?.message) {
        msg = err.message;
      }
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDescChange = (e) => {
    setForm((f) => ({ ...f, description: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // Validaciones básicas
      if (!form.title?.trim()) {
        showToast("El título es obligatorio.", "error");
        setLoading(false);
        return;
      }
      if (!form.category?.trim()) {
        showToast("La categoría es obligatoria.", "error");
        setLoading(false);
        return;
      }

      // Construir payload para service
      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle ? form.subtitle.trim() : null,
        description: form.description ? form.description.trim() : null,
        category: form.category.trim(),
        level: form.level ? form.level.trim() : null,
        price: form.price === "" ? null : Number(form.price),
        thumbnail: form.thumbnail, // File o null -> service sube si existe
        thumbnailPath: form.thumbnail ? null : form.thumbnailPath, // si hay file, dejamos null para que backend reemplace
        status: form.status || null,
      };

      // Llamada al servicio (este se encarga de subir la imagen si payload.thumbnail es File)
      const updated = await courseService.updateCourse(id, payload);

      // Actualizar estado local con lo devuelto por el backend (si viene CursoDTO)
      if (updated) {
        setForm((f) => ({
          ...f,
          thumbnail: null,
          thumbnailPath:
            updated.thumbnailPath ?? updated.thumbnail ?? f.thumbnailPath,
        }));

        // Ajustar preview según lo que devuelva el servidor
        const tp = updated.thumbnailPath ?? updated.thumbnail ?? null;
        if (tp) {
          const url =
            tp.startsWith("http://") ||
            tp.startsWith("https://") ||
            tp.startsWith("/")
              ? tp
              : `/files/${tp}`;
          setPreview(url);
        } else {
          setPreview(null);
        }
      }
      showToast("Curso actualizado correctamente", "success");
      setTimeout(()=>{
         // Navegar o mostrar mensaje de éxito
        navigate("/courses-admin");
      }, 2000)
    } catch (err) {
      console.error("Error actualizando curso:", err);
      // err.response puede no existir; manejar con seguridad
      const msg =
        (err &&
          err.response &&
          (err.response.data?.message || err.response.data)) ||
        err.message ||
        "Error al actualizar el curso";
      showToast(String(msg), "error");
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    // confirmación
    const ok = window.confirm(
      "¿Publicar este curso? Una vez publicado será visible para los alumnos."
    );
    if (!ok) return;

    setError(null);
    setPublishing(true);
    try {
      // Llamada al service (ya la tienes)
      const published = await courseService.publishCourse(id);

      // Actualizar estado local con lo que devuelva el backend (CourseDTO)
      if (published) {
        setForm((f) => ({
          ...f,
          status: published.status ?? "PUBLISHED",
          // si el backend devuelve thumbnailPath/otros campos, los puedes actualizar también
          thumbnailPath: published.thumbnailPath ?? f.thumbnailPath,
        }));

        // Actualiza preview por si cambió
        const tp = published.thumbnailPath ?? published.thumbnail ?? null;
        if (tp) {
          const url =
            tp.startsWith("http://") ||
            tp.startsWith("https://") ||
            tp.startsWith("/")
              ? tp
              : `/files/${tp}`;
          setPreview(url);
        }

        // Mensaje de éxito (puedes cambiar por toast)
        showToast("Curso publicado correctamente!", "success")
        
        setTimeout(()=>{
          navigate("/courses-admin");
        }, 2000);
        
      }
    } catch (err) {
      console.error("Error publicando curso:", err);
      // Extraer mensaje del backend si existe
      let msg = "No se pudo publicar el curso.";
      if (err?.response) {
        msg =
          err.response.data?.message ||
          JSON.stringify(err.response.data) ||
          msg;
      } else if (err?.message) {
        msg = err.message;
      }
      showToast(String(msg), "error");
    } finally {
      setPublishing(false);
    }
  };
  const handleCancel = () => {
    navigate("/courses-admin");
  };

  return (
    <div className="create-root">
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
      <main className="create-main">
        <div className="create-topbar">
          <h2 className="create-topbar-title">Editar curso</h2>
          <Link to={`/courses/${id}/lessons`} className="create-topbar-link">
            Crear lecciones
          </Link>
        </div>

        <div className="create-header">
          <div>
            <h2 className="create-title">Información básica</h2>
            <p className="create-sub">
              Realiza cambios en tu curso aquí. Haz clic en "Guardar" cuando
              termines.
            </p>
          </div>

          <div className="create-actions">
            <button
              type="button"
              className="btn-outline"
              onClick={handlePublish}
              disabled={publishing || loading}
            >
              {publishing ? "Publicando..." : "Publicar"}
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDeleteCourse}
              disabled={loading}
            >
              {loading ? "Eliminando..." : "Eliminar Curso"}
            </button>
          </div>
        </div>

        <form className="create-card" onSubmit={handleSave}>
          {/* Title */}
          <label className="field">
            <div className="field-label">Título</div>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Título del curso"
              className="input"
              required
            />
          </label>

          {/* Subtitle */}
          <label className="field">
            <div className="field-label">Subtítulo</div>
            <input
              name="subtitle"
              value={form.subtitle}
              onChange={handleChange}
              placeholder="Ej. Conviértete en un desarrollador MERN de cero a experto"
              className="input"
            />
          </label>

          {/* Description */}
          <label className="field">
            <div className="field-label">Descripción</div>
            <div className="editor">
              <textarea
                name="description"
                value={form.description}
                onChange={handleDescChange}
                className="editor-area"
                placeholder="Escribe una descripción detallada del curso..."
                rows={8}
              />
            </div>
          </label>

          {/* Grid: category / level / price */}
          <div className="grid-3">
            <label className="field small">
              <div className="field-label">Categoría</div>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="select"
                required
              >
                <option value="">Seleccione una categoría</option>
                <option value="Programación">Programación</option>
                <option value="Diseño">Diseño</option>
                <option value="Marketing">Marketing</option>
              </select>
            </label>

            <label className="field small">
              <div className="field-label">Nivel del curso</div>
              <select
                name="level"
                value={form.level}
                onChange={handleChange}
                className="select"
              >
                <option value="">Seleccione un nivel</option>
                <option value="Principiante">Principiante</option>
                <option value="Intermedio">Intermedio</option>
                <option value="Avanzado">Avanzado</option>
              </select>
            </label>

            <label className="field small">
              <div className="field-label">Precio</div>
              <input
                name="price"
                value={form.price}
                onChange={handleChange}
                className="input"
                placeholder="499"
                type="number"
                min="0"
              />
            </label>
          </div>

          {/* Thumbnail */}
          <label className="field">
            <div className="field-label">Imagen del curso</div>
            <div className="file-row">
              <input type="file" className="imageCourse" onChange={handleFile} accept="image/*" />
              <div className="file-chosen">
                {preview ? (
                  <div
                    style={{ display: "flex", gap: 12, alignItems: "center" }}
                  >
                    <img
                      src={preview}
                      alt="Preview"
                      style={{
                        width: 140,
                        height: 90,
                        objectFit: "cover",
                        borderRadius: 6,
                        boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
                      }}
                    />
                    <div>
                      <div style={{ marginBottom: 6 }}>
                        {form.thumbnail?.name || form.thumbnailPath}
                      </div>
                      <button
                        type="button"
                        className="btn-muted"
                        onClick={handleRemoveThumbnail}
                      >
                        Eliminar imagen
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="file-chosen">
                    {form.thumbnail
                      ? form.thumbnail.name
                      : form.thumbnailPath
                      ? form.thumbnailPath
                      : "Ningún archivo seleccionado"}
                  </div>
                )}
              </div>
            </div>
            {error && (
              <div style={{ color: "crimson", marginTop: 8 }}>{error}</div>
            )}
          </label>

          {/* Buttons */}
          <div className="form-actions">
            <button type="button" className="btn-muted" onClick={handleCancel}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
