import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../Components/Navbar.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import "./UpdateLecture.css";
import * as courseService from "../../api/course.service";
import { CheckCircle, XCircle, X } from "lucide-react";

export default function UpdateLecture() {
  const { courseId, lectureId } = useParams();
  const navigate = useNavigate();

  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [form, setForm] = useState({ title: "", video: null, isFree: false });
  const [videoName, setVideoName] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const previewIsObjectUrl = useRef(false);
  const [previewKind, setPreviewKind] = useState(null);
  const [previewSupported, setPreviewSupported] = useState(true);
  
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  
  const MAX_VIDEO_MB = 200;
  const FALLBACK_THUMB = "/mnt/data/5d9b0a60-656e-4688-b523-93f019547ce6.png";

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast({ ...toast, show: false }), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
  };

  const populateForm = (data) => {
    setForm({
      title: data.title || "",
      video: null,
      isFree: data.isFree || false,
    });
    setVideoName(data.videoName || "");
    
    const url = data.videoUrl || data.videoPath;
    if (url) {
      setPreviewUrl(url);
      previewIsObjectUrl.current = false;
      setPreviewKind(url.endsWith(".mp3") ? "audio" : "video");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!courseId || !lectureId) return;

      setLoadingData(true);
      try {
        const data = await courseService.getLecture(courseId, lectureId);
        populateForm(data);
      } catch (err) {
        console.error(err);
        showToast("Error al cargar la lección. Verifica que exista.", "error");
      } finally {
        setLoadingData(false);
      }
    };

    fetchData();

    return () => {
      if (previewIsObjectUrl.current && previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [courseId, lectureId]); 

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleFile = (e) => {
    setPreviewSupported(true);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      showToast(`El archivo es muy pesado (> ${MAX_VIDEO_MB}MB)`, "error");
      return;
    }

    setForm((f) => ({ ...f, video: file }));
    setVideoName(file.name);

    if (previewIsObjectUrl.current && previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    previewIsObjectUrl.current = true;
    setPreviewUrl(url);
    
    const isAudio = file.type.startsWith("audio") || file.name.match(/\.(mp3|wav|ogg)$/i);
    setPreviewKind(isAudio ? "audio" : "video");
  };

  const handleRemoveLecture = async () => {
    if (!window.confirm("¿Seguro que quieres eliminar esta lección?")) return;

    setSaving(true);
    try {
      await courseService.deleteLecture(courseId, lectureId);
      showToast("Lección eliminada correctamente", "success");
      setTimeout(() => navigate(`/courses/${courseId}/edit`), 1500);
    } catch (err) {
      console.error(err);
      showToast(err?.response?.data?.message || "Error al eliminar", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
        showToast("El título es obligatorio", "error");
        return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("isFree", form.isFree);
      if (form.video) fd.append("video", form.video);

      const updated = await courseService.updateLecture(courseId, lectureId, fd);
      
      populateForm(updated); 
      showToast("¡Lección actualizada!", "success");
    } catch (err) {
      console.error(err);
      showToast("Error al guardar cambios", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loadingData) {
      return (
        <div className="ul-page">
            <Navbar />
            <div style={{padding: 40, textAlign: "center", marginTop: 50}}>
                <h2>Cargando datos de la lección...</h2>
            </div>
        </div>
      );
  }

  return (
    <div className="ul-page">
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
      <div className="ul-container">
        <button className="ul-back" onClick={() => navigate(-1)}>
          <FontAwesomeIcon icon={faArrowLeft} /> Volver
        </button>

        <h1 className="ul-title">Actualizar la lección</h1>
        
        <div className="ul-card">
          <div className="ul-card-actions">
            <button className="btn-remove" type="button" onClick={handleRemoveLecture} disabled={saving}>
              {saving ? "Procesando..." : "Eliminar lección"}
            </button>
          </div>

          <form className="ul-form" onSubmit={handleUpdate}>
            <label className="ul-field">
              <div className="ul-label">Título</div>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="ul-input"
                required
              />
            </label>

            <label className="ul-field">
              <div className="ul-label">Video / Audio</div>
              <div className="ul-file-row">
                <input type="file" onChange={handleFile} accept="video/*,audio/*" className="input-imageLecture" />
                <div className="ul-file-chosen">{videoName || "Sin cambios"}</div>
              </div>
              
              {previewUrl && (
                  <div className="ul-preview" style={{marginTop: 10}}>
                      {previewKind === 'audio' ? (
                          <audio src={previewUrl} controls style={{width: '100%'}} onError={() => setPreviewSupported(false)} />
                      ) : (
                          <video src={previewUrl} controls style={{maxWidth: '100%'}} onError={() => setPreviewSupported(false)} />
                      )}
                  </div>
              )}
              
              {!previewUrl && (
                  <img src={FALLBACK_THUMB} alt="fallback" style={{ width: 160, height: 90, objectFit: "cover", marginTop:8, borderRadius: 6 }} />
              )}

              {previewUrl && !previewSupported && (
                <div className="ul-preview-fallback" style={{ marginTop: 8 }}>
                  <p>Vista previa no disponible en este navegador.</p>
                </div>
              )}
            </label>

            <label className="ul-checkbox">
              <input 
                type="checkbox" 
                name="isFree" 
                checked={form.isFree} 
                onChange={handleChange} 
              />
              <span>¿Esta lección es GRATIS?</span>
            </label>

            <div className="ul-form-actions">
               <button type="button" className="btn-cancelLecture" onClick={() => navigate(`/courses/${courseId}/edit`)} disabled={saving}>
                 Cancelar
               </button>
               <button type="submit" className="btn-primary" disabled={saving}>
                 {saving ? "Guardando..." : "Actualizar"}
               </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}