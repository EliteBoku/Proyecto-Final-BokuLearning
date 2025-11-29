// src/pages/Account/Account.jsx
import React, { useEffect, useState, useContext } from "react";
import Navbar from '../../Components/Navbar';
import * as userService from "../../api/user.service";
import inscripcionService from "../../api/inscripcion.service";
import * as courseService from "../../api/course.service";
import AuthContext from "../Context/AuthContext"; 
import "./Account.css";

export default function Account() {
  const { user, setUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // modal state (tu código existía)
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // enrollments/courses state
  const [enrollments, setEnrollments] = useState([]); // [{inscripcion, course}]
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [animated, setAnimated] = useState(false); // para animar barras

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    userService.getMe()
      .then(data => {
        if (!mounted) return;
        setProfile(data);
        setName(data?.nombreCompleto || "");
      })
      .catch(err => console.error("Error fetching profile", err))
      .finally(() => mounted && setLoading(false));
    return () => mounted = false;
  }, []);

  // cargar inscripciones y cursos vinculados
  useEffect(() => {
    let mounted = true;
    setCoursesLoading(true);
    inscripcionService.getMyEnrollments()
      .then(async (insList) => {
        if (!mounted) return;
        // si no hay inscripciones -> vacio
        if (!insList || insList.length === 0) {
          setEnrollments([]);
          return;
        }
        // Pedimos cada curso (podrías optimizar con endpoint batch)
        const promises = insList.map(async (ins) => {
          try {
            const course = await courseService.getCourseById(ins.cursoId);
            return { inscripcion: ins, course };
          } catch (e) {
            // si falla una, devolvemos null para filtrar despues
            console.warn("Fallo cargando curso", ins.cursoId, e);
            return null;
          }
        });
        const combined = (await Promise.all(promises)).filter(Boolean);
        if (mounted) {
          setEnrollments(combined);
          // activar animación con un pequeño delay para que la transición muestre "llenado"
          setTimeout(() => mounted && setAnimated(true), 100);
        }
      })
      .catch(e => {
        console.error("Error cargando inscripciones:", e);
        setEnrollments([]);
      })
      .finally(() => mounted && setCoursesLoading(false));

    return () => mounted = false;
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function onFileChange(e) {
    const f = e.target.files?.[0];
    setFile(f || null);
    if (f) setPreviewUrl(URL.createObjectURL(f));
    else setPreviewUrl(null);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append("nombreCompleto", name);
      if (file) fd.append("photo", file);
      const updated = await userService.updateMe(fd); // UsuarioDTO
      setProfile(updated);

      setUser && setUser(prev => {
        const next = { ...(prev || {}), nombreCompleto: updated.nombreCompleto, photoPath: updated.photoPath, photoUrl: updated.photoUrl };
        localStorage.setItem("currentUser", JSON.stringify(next));
        return next;
      });

      setModalOpen(false);
      setFile(null);
      setPreviewUrl(null);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Fallo al actualizar perfil");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: 24 }}>Cargando perfil...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: 24, color: "crimson" }}>No se encontró el perfil.</div>
      </div>
    );
  }

  const photoSrc = profile.photoUrl || profile.photoPath ?
    (profile.photoUrl || (profile.photoPath && `/files/${profile.photoPath}`)) :
    "/mnt/data/default-profile.png";

  return (
    <div>
      <Navbar />
      <div className="account-page">
        <div className="account-card">
          <h2>PERFIL</h2>
          <div className="account-row">
            <img className="account-avatar" src={photoSrc} alt="avatar" />
            <div className="account-data">
              <div className="name-user"><strong>Nombre:</strong> {profile.nombreCompleto}</div>
              <div className="email-user"><strong>Email:</strong> {profile.email}</div>
              <div className="profile-user"><strong>Rol:</strong> {profile.rol?.replace("ROLE_", "") || "—"}</div>
              <div style={{ marginTop: 12 }}>
                <button className="btn-primary" onClick={() => { setName(profile.nombreCompleto || ""); setModalOpen(true); }}>
                  Edit Perfil
                </button>
              </div>
            </div>
          </div>
          <div className="acount-row">
            <h3>Mis cursos <small style={{ color: "#666", marginLeft: 8 }}>({enrollments.length})</small></h3>

          {coursesLoading ? (
            <div style={{ padding: 12 }}>Cargando tus cursos...</div>
          ) : enrollments.length === 0 ? (
            <div style={{ padding: 12, color: "#666" }}>No estás inscrito en ningún curso.</div>
          ) : (
            <div className="enrollments-list">
              {enrollments.map(({ inscripcion, course }) => {
                const progress = inscripcion.progreso ?? 0;
                const thumb = course.thumbnailUrl || (course.thumbnailPath ? `/files/${course.thumbnailPath}` : "/mnt/data/07851c33-ae4c-4503-b170-0dd6fcdd211d.jpg");
                return (
                  <div key={inscripcion.id} className="enrollment-item">
                    <div className="enrollment-thumb" style={{ backgroundImage: `url(${thumb})` }} />
                    <div className="enrollment-meta">
                      <div className="enrollment-title">{course.title}</div>
                      <div className="enrollment-sub">{course.subtitle}</div>

                      <div className="progress-wrapper" aria-label={`Progreso ${progress}%`}>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: animated ? `${progress}%` : "0%" }}
                          />
                        </div>
                        <div className="progress-label">{progress}%</div>
                      </div>
                    </div>
                    <div className="enrollment-actions">
                      <button className="btn-primary" onClick={() => window.location.href = `/courses/${course.id}`}>Ver curso</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </div>
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Editar perfil </h3>
            <form onSubmit={handleSave}>
              <label className="field">
                <div className="field-label">Nombre </div>
                <input className="input-name" value={name} onChange={(e) => setName(e.target.value)} required />
              </label>

              <label className="field">
                <div className="field-label">Foto</div>
                <input type="file" accept="image/*" className="input-image" onChange={onFileChange} />
              </label>

              {previewUrl ? (
                <div style={{ marginTop: 8 }}>
                  <img src={previewUrl} alt="preview" style={{ width: 120, height: 120, objectFit: "cover", borderRadius: "50%" }} />
                </div>
              ) : (
                <div style={{ marginTop: 8 }}>
                  <img src={photoSrc} alt="current" style={{ width: 120, height: 120, objectFit: "cover", borderRadius: "50%" }} />
                </div>
              )}

              {error && <div className="form-error">{error}</div>}

              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <button type="button" className="btn-cancel-modal" onClick={() => setModalOpen(false)} disabled={saving}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Guardar cambios"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
