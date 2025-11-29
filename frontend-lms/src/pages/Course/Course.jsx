import React, { useEffect, useState } from "react";
import Navbar from "../../Components/Navbar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlayCircle, faLock} from "@fortawesome/free-solid-svg-icons";
import * as courseService from "../../api/course.service";
import inscripcionService from "../../api/inscripcion.service";
import { useParams, useNavigate } from "react-router-dom";
import "./Course.css";
import PurchaseForm from "../../Components/PurchaseForm";

// fallbacks locales
const HERO_FALLBACK = "/mnt/data/e88c611f-a612-4010-ac6b-561c255e9cf7.jpg";
const THUMB_FALLBACK = "/mnt/data/07851c33-ae4c-4503-b170-0dd6fcdd211d.jpg";

export default function Course() {
  const navigate = useNavigate();
  const { courseId } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [showBuy, setShowBuy] = useState(false);
  const [userRole, setUserRole] = useState(""); 

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    try {
      const raw = localStorage.getItem("currentUser");
      const current = raw ? JSON.parse(raw) : null;
      if (mounted && current) {
        setUserRole(current.role || ""); 
      }
    } catch (e) {
      console.error("Error leyendo usuario local", e);
    }

    courseService.getCourseById(courseId)
      .then(async (data) => {
        if (!mounted) return;

        // Normalizar URLs / paths
        const thumbnailUrl = (data.thumbnailUrl && toPublicUrl(data.thumbnailUrl))
          || (data.thumbnailPath ? toPublicUrl(data.thumbnailPath) : THUMB_FALLBACK);

        // Buscar primer video disponible
        let courseVideoUrl = data.videoUrl ? toPublicUrl(data.videoUrl) : null;
        if (!courseVideoUrl && Array.isArray(data.lectures) && data.lectures.length) {
          const firstWithVideo = data.lectures.find(l => l.videoUrl || l.videoPath);
          if (firstWithVideo) {
            courseVideoUrl = firstWithVideo.videoUrl ? toPublicUrl(firstWithVideo.videoUrl) : toPublicUrl(firstWithVideo.videoPath);
          }
        }

        const students = (typeof data.studentsEnrolled === "number") ? data.studentsEnrolled : (data.enrolledCount ?? 0);

        setCourse({
          ...data,
          thumbnailPublic: thumbnailUrl,
          videoPublic: courseVideoUrl || null,
          studentsEnrolled: students,
        });

        // Comprobar inscripción
        try {
          const raw = localStorage.getItem("currentUser");
          const current = raw ? JSON.parse(raw) : null;
          const userId = current?.id || current?.userId || current?.sub || null;

          if (userId) {
            const ins = await inscripcionService.getMyEnrollments();
            const ids = (ins || []).map(i => Number(i.cursoId ?? (i.curso && i.curso.id))).filter(Boolean);
            if (mounted) setIsEnrolled(ids.includes(Number(data.id)));
          } else {
            if (mounted) setIsEnrolled(false);
          }
        } catch (e) {
          console.debug("No se pudo comprobar inscripción:", e);
          if (mounted) setIsEnrolled(false);
        }
      })
      .catch((err) => {
        console.error("Error cargando curso:", err);
        setError("No se pudo cargar el curso. Revisa el servidor.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => (mounted = false);
  }, [courseId]);

  function toPublicUrl(pathOrUrl) {
    if (!pathOrUrl) return null;
    const p = String(pathOrUrl);
    if (
      p.startsWith("http://") ||
      p.startsWith("https://") ||
      p.startsWith("/mnt/") ||
      p.startsWith("/files/") ||
      p.startsWith("/")
    ) {
      return p;
    }
    return `/files/${p.replace(/^\/+/, "")}`;
  }

  function firstLecture() {
    if (!course || !Array.isArray(course.lectures) || course.lectures.length === 0) return null;
    return course.lectures[0];
  }

  function handlePrimaryButton() {
    const first = firstLecture();
    if (isEnrolled) {
      if (first && first.id) {
        navigate(`/courses/${course.id}/lessons/${first.id}`);
      } else {
        navigate(`/courses/${course.id}/lessons`);
      }
      return;
    }
    setShowBuy(true);
  }

  function handlePurchaseSuccess(result) {
    setShowBuy(false);
    setIsEnrolled(true);
    const first = firstLecture();
    if (first && first.id) {
      navigate(`/courses/${course.id}/lessons/${first.id}`);
    } else {
      navigate(`/courses/${course.id}/lessons`);
    }
  }

  function canAccessResource(lecture) {
    // 1. Admin o Instructor siempre pueden ver
    if (userRole === "ADMIN" || userRole === "INSTRUCTOR") return true;
    // 2. Si compró el curso
    if (isEnrolled) return true;
    // 3. Si la lección es gratis
    if (lecture.isFree) return true;

    return false;
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: 24 }}>Cargando curso...</div>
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

  if (!course) {
    return (
      <div>
        <Navbar />
        <div style={{ padding: 24 }}>Curso no encontrado.</div>
      </div>
    );
  }

  return (
    <div className="course-page">
      <Navbar />

      <header className="course-hero" style={{ backgroundColor: "#f2f2f2" }}>
        <div className="course-hero-inner">
          <div className="hero-left">
            <h1 className="course-title-individual">{course.title || "Título del curso"}</h1>
            {course.subtitle && <p className="course-sub">{course.subtitle}</p>}
            <div className="course-meta">
              <p className="autor">Publicado por <strong>{course.publishedByName || "Autor desconocido"}</strong> </p>
              <p className="update">Última actualización: {course.updatedAt ? course.updatedAt.slice(0, 10) : "—"}</p>
              <p className="students">Estudiantes inscritos: <strong>{course.enrolledCount?? 0}</strong></p>
            </div>
            <p className="course-price-individual">{course.price ? `${course.price}$` : "Gratis / No publicado"}</p>
          </div>

          <div className="hero-right">
            {course.videoPublic ? (
              <div className="video-preview" style={{ marginTop: 12 }}>
                <video
                  src={course.videoPublic}
                  controls
                  preload="metadata"
                  style={{ width: "100%", borderRadius: 8, background: "#000" }}
                >
                  Tu navegador no soporta la etiqueta video.
                </video>

                <div style={{ marginTop: 12, display: "flex", justifyContent: "center" }}>
                  <button
                    className="btn-primary"
                    onClick={handlePrimaryButton}
                  >
                    {isEnrolled ? "Continuar curso" : "Comprar ahora"}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: 12, color: "#666" }}>
                No hay video disponible para este curso.
                <div style={{ marginTop: 12 }}>
                  <button
                    className="btn-primary"
                    onClick={handlePrimaryButton}
                  >
                    {isEnrolled ? "Continuar curso" : "Comprar ahora"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="course-main">
        <section className="course-desc">
          <h2>Descripción</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{course.description || "Sin descripción."}</p>
        </section>

        <aside className="course-lectures">
          <h3>Contenido del curso</h3>
          <div className="lecture-count">{(course.lectures?.length ?? 0)} lecturas</div>
          <ul className="lecture-list">
            {course.lectures && course.lectures.length > 0 ? (
              course.lectures.map((lec) => {
                const lecVideo = lec.videoUrl ? toPublicUrl(lec.videoUrl) : (lec.videoPath ? toPublicUrl(lec.videoPath) : null);
                const hasAccess = canAccessResource(lec);

                return (
                  <li key={lec.id} className="lecture-item">
                    <button
                      className="lecture-play"
                      title={hasAccess ? "Reproducir" : "Requiere compra o permisos"}
                      onClick={() => {
                        if (!hasAccess) {
                            alert("Este contenido es exclusivo. Debes comprar el curso o ser administrador para descargarlo/verlo.");
                            return;
                        }

                        if (lecVideo) {
                          window.open(lecVideo, "_blank");
                        } else {
                          alert("No hay archivo de vídeo asociado a esta lección.");
                        }
                      }}
                      style={{ opacity: hasAccess ? 1 : 0.6, cursor: hasAccess ? 'pointer' : 'not-allowed' }}
                    >
                      <FontAwesomeIcon icon={hasAccess ? faPlayCircle : faLock} size="lg" />
                    </button>

                    <div className="lecture-info">
                      <div className="lecture-title">{lec.title}</div>
                      <div className="lecture-meta">
                        {lec.isFree ? (
                            <span style={{ color: "green", fontWeight: "bold" }}>Gratis</span>
                        ) : (
                            <span style={{ color: "#666" }}>Premium</span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })
            ) : (
              <li style={{ padding: 8, color: "#bbb" }}>No hay lecciones registradas.</li>
            )}
          </ul>
        </aside>
      </main>

      {showBuy && (
        <PurchaseForm
          course={course}
          onSuccess={handlePurchaseSuccess}
          onCancel={() => setShowBuy(false)}
        />
      )}
    </div>
  );
}