// src/pages/Mylearning/Mylearning.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import * as courseService from "../../api/course.service";
import inscripcionService from "../../api/inscripcion.service";
import "./Mylearning.css";

export default function Mylearning() {
  const navigate = useNavigate();

  const [enrollments, setEnrollments] = useState([]); // array InscripcionDTO
  const [courses, setCourses] = useState([]); // array CursoDTO
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ruta local fallback (imagen subida en dev)
  const LOCAL_FALLBACK = "/mnt/data/07851c33-ae4c-4503-b170-0dd6fcdd211d.jpg";

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    inscripcionService.getMyEnrollments()
      .then((ins) => {
        if (!mounted) return;
        setEnrollments(ins || []);

        // Si InscripcionDTO trae el curso embebido (ins.curso), preferirlo.
        const promises = (ins || []).map(i => {
          if (i.curso) return Promise.resolve(i.curso); // ya viene embebido
          // si el DTO viene con cursoId, hacemos la petición al curso
          if (i.cursoId) return courseService.getCourseById(i.cursoId).catch(() => null);
          return Promise.resolve(null);
        });

        return Promise.all(promises);
      })
      .then(courseDtos => {
        if (!mounted) return;
        const valid = (courseDtos || []).filter(Boolean);
        setCourses(valid);
      })
      .catch((err) => {
        console.error("Error cargando mis cursos:", err);
        setError("No se pudieron cargar tus cursos. Intenta de nuevo.");
      })
      .finally(() => mounted && setLoading(false));

    return () => mounted = false;
  }, []);

  function toPublicUrl(pathOrUrl) {
    if (!pathOrUrl) return null;
    const p = String(pathOrUrl);
    if (p.startsWith("http://") || p.startsWith("https://") || p.startsWith("/")) return p;
    return `/files/${p.replace(/^\/+/, "")}`;
  }

  // Obtiene la mejor URL para la miniatura usando lo que venga del DTO
  function getThumbUrlFromCourse(c) {
    if (!c) return LOCAL_FALLBACK;

    // varias claves posibles que podrías tener en la respuesta
    const candidates = [
      c.thumbnailUrl,
      c.thumbnailPath,
      c.thumbnail,
      c.photoUrl,
      c.photoPath,
      c.avatarUrl,
      // si inscripcion trae el curso anidado en otra propiedad
      (c.curso && c.curso.thumbnailUrl) || null,
      (c.curso && c.curso.thumbnailPath) || null
    ];

    for (let cand of candidates) {
      if (cand && typeof cand === "string" && cand.trim() !== "") {
        const trimmed = cand.trim();
        return toPublicUrl(trimmed);
      }
    }
    return LOCAL_FALLBACK;
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: 24 }}>Cargando tus cursos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: 24, color: "crimson" }}>{error}</div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <main style={{ padding: 20 }}>
        <h2>Cursos a los que te encuentras inscrito</h2>

        {courses.length === 0 ? (
          <div style={{ marginTop: 24, color: "#666" }}>
            No estás inscrito en ningún curso todavía.
          </div>
        ) : (
          <div className="mycourses-grid">
            {courses.map((c) => {
              const thumbUrl = getThumbUrlFromCourse(c);
              return (
                <div key={c.id} className="mycourse-card">
                  <div
                    className="mycourse-image"
                    style={{ backgroundImage: `url(${thumbUrl})` }}
                    role="img"
                    aria-label={c.title}
                  />
                  <div className="mycard-body">
                    <h3 className="mycard-title">{c.title}</h3>
                    <p className="mycard-subtitle">{c.subtitle}</p>
                    <div className="mycard-meta">
                      <span className="mycard-instructor">{c.publishedByName ?? c.publishedBy?.nombreCompleto ?? "—"}</span>
                      <span className="mycard-level">{c.courseLevel ?? "N/A"}</span>
                    </div>
                  </div>
                  <div className="mycard-footer">
                    <div className="mycard-price">{c.price != null ? `$${c.price}` : "Gratis"}</div>
                    <button
                      className="btn-primary"
                      onClick={() => navigate(`/courses/${c.id}`)}
                    >
                      Ver curso
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
