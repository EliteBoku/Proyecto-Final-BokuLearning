// src/pages/ViewCourseLessons/ViewCourseLessons.jsx
import React, { useEffect, useState, useRef } from "react";
import Navbar from "../../Components/Navbar";
import * as courseService from "../../api/course.service";
import inscripcionService from "../../api/inscripcion.service";
import { useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlayCircle, faCheckCircle } from "@fortawesome/free-solid-svg-icons";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import "./ViewCourseLessons.css";

export default function ViewCourseLessons() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [inscripcion, setInscripcion] = useState(null); // InscripcionDTO
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [processingMarkAll, setProcessingMarkAll] = useState(false);
  const [processingLecture, setProcessingLecture] = useState(new Set()); // ids procesando
  const videoRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    Promise.all([
      courseService.getCourseById(courseId),
      inscripcionService.getMyEnrollments().catch(() => []) // si falla auth u otro, devolvemos []
    ])
      .then(([courseData, myEnrollments]) => {
        if (!mounted) return;
        // normalizar lectures: añadir completed por default false
        const lectures = (Array.isArray(courseData.lectures) ? courseData.lectures : [])
          .map(l => ({ ...l, completed: false }));

        // buscar inscripción del curso entre mis inscripciones
        const my = (Array.isArray(myEnrollments) ? myEnrollments.find(i => Number(i.cursoId) === Number(courseId)) : null);

        // si hay inscripcion y completedLectureIds, marcamos completed en las lectures
        if (my && Array.isArray(my.completedLectureIds)) {
          const setCompleted = new Set(my.completedLectureIds.map(n => Number(n)));
          lectures.forEach(l => { l.completed = setCompleted.has(Number(l.id)); });
        }

        const baseVideo = courseData.videoUrl || (lectures.length ? (lectures[0].videoUrl || null) : null);

        setCourse({ ...courseData, lectures });
        setInscripcion(my || null);
        // seleccionar la primera lecture por defecto (si existe)
        if (lectures.length) setSelectedLecture(lectures[0]);
      })
      .catch((err) => {
        console.error("Error cargando curso/inscripcion:", err);
        setError("No se pudo cargar el curso.");
      })
      .finally(() => mounted && setLoading(false));

    return () => (mounted = false);
  }, [courseId]);

  function toPublicUrl(pathOrUrl) {
    if (!pathOrUrl) return null;
    const p = String(pathOrUrl);
    if (p.startsWith("http://") || p.startsWith("https://") || p.startsWith("/")) return p;
    return `/files/${p.replace(/^\/+/, "")}`;
  }

  // helper para actualizar lecture.completed en el state del course
  function setLectureCompletedLocal(lectureId, completed) {
    setCourse(prev => {
      if (!prev) return prev;
      const next = { ...prev };
      next.lectures = next.lectures.map(l => l.id === lectureId ? { ...l, completed } : l);
      return next;
    });
  }

  // cuando el usuario reproduce una lección -> si no está inscrito intenta inscribirlo (auto-enroll),
  // luego togglea el completado via inscripcionService.toggleLecture
  const playLecture = async (lec) => {
    const url = lec.videoUrl || (lec.videoPath ? toPublicUrl(lec.videoPath) : null);
    if (!url) {
      alert("No hay video para esta lección");
      return;
    }

    setSelectedLecture(lec);

    // si no hay inscripción, intentar enroll (opcional)
    let ins = inscripcion;
    try {
      if (!ins) {
        const created = await inscripcionService.enrollInCourse(Number(courseId));
        setInscripcion(created);
        ins = created;
        // aplicar completedLectureIds si vinieron
        if (Array.isArray(created.completedLectureIds)) {
          const setIds = new Set(created.completedLectureIds.map(n => Number(n)));
          setCourse(prev => {
            if (!prev) return prev;
            const next = { ...prev };
            next.lectures = next.lectures.map(l => ({ ...l, completed: setIds.has(Number(l.id)) }));
            return next;
          });
        }
      }

      // marcar/desmarcar la lección (toggle)
      // bloqueamos la lecture en UI mientras se procesa
      setProcessingLecture(prev => new Set(prev).add(lec.id));
      await inscripcionService.toggleLecture(ins.id, lec.id);
      // toggle localmente (si estaba completed -> quedará false, sino true)
      setLectureCompletedLocal(lec.id, !Boolean(lec.completed));
    } catch (err) {
      console.error("Error toggling lecture:", err);
      alert("Ocurrió un error al actualizar la lección.");
    } finally {
      setProcessingLecture(prev => {
        const s = new Set(prev);
        s.delete(lec.id);
        return s;
      });
    }

    // actualizar el video player para reproducir
    if (videoRef.current) {
      videoRef.current.src = url;
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMarkAllToggle = async () => {
    if (!inscripcion) {
      // intentar enroll antes de marcar todas
      try {
        const created = await inscripcionService.enrollInCourse(Number(courseId));
        setInscripcion(created);
      } catch (e) {
        console.error("No se pudo inscribir antes de marcar todas:", e);
        alert("Debes inscribirte para marcar el progreso.");
        return;
      }
    }

    setProcessingMarkAll(true);
    try {
      const allCompleted = course.lectures.every(l => l.completed);
      const setComplete = !allCompleted;
      await inscripcionService.toggleAllLectures(inscripcion.id, setComplete);
      setCourse(prev => {
        if (!prev) return prev;
        const next = { ...prev };
        next.lectures = next.lectures.map(l => ({ ...l, completed: setComplete }));
        return next;
      });
    } catch (err) {
      console.error("Error marking all:", err);
      alert("Ocurrió un error al marcar todas las lecciones.");
    } finally {
      setProcessingMarkAll(false);
    }
  };

  if (loading) return (<div><Navbar/><div style={{padding:24}}>Cargando...</div></div>);
  if (error) return (<div><Navbar/><div style={{padding:24,color:'crimson'}}>{error}</div></div>);
  if (!course) return (<div><Navbar/><div style={{padding:24}}>Curso no encontrado</div></div>);

  return (
    <div className="vc-page">
      <Navbar />
      <div className="vc-container" style={{ background: "#fff", color: "#000" }}>
        <div className="vc-left">
          <button 
              onClick={() => navigate(-1)}
              className="vc-left-bottom"
            >
              <FontAwesomeIcon icon={faArrowLeft} style={{ marginRight: "8px" }} />
              Volver
            </button>
          <h2 className="vc-title">{course.title}</h2>

          <div className="vc-video-wrap">
            <video
              ref={videoRef}
              controls
              className="vc-video"
              src={ selectedLecture?.videoUrl || (selectedLecture?.videoPath ? toPublicUrl(selectedLecture.videoPath) : course.videoPublic) }
            />
            <div className="vc-lecture-caption" style={{marginTop:8}}>
              { selectedLecture ? `Lecture ${selectedLecture.id}: ${selectedLecture.title}` : "Selecciona una lección" }
            </div>
            <div className="vc-mark-actions" style={{marginTop:12}}>
              <button className="btn-primary" onClick={handleMarkAllToggle} disabled={processingMarkAll}>
                { course.lectures.every(l => l.completed) ? "Desmarcar todas" : "Marcar todas" }
              </button>
            </div>
          </div>
        </div>

        <aside className="vc-right">
          <h3>Lecturas del curso</h3>
          <ul className="vc-lecture-list">
            {course.lectures.map((lec) => {
              const active = selectedLecture && selectedLecture.id === lec.id;
              const isProcessing = processingLecture.has(lec.id);
              return (
                <li
                  key={lec.id}
                  className={`vc-lecture-item ${active ? "active" : ""} ${lec.completed ? "completed" : ""}`}
                  onClick={() => setSelectedLecture(lec)}
                >
                  <button
                    className="vc-play-btn"
                    onClick={(e) => { e.stopPropagation(); playLecture(lec); }}
                    aria-label={`Play ${lec.title}`}
                    disabled={isProcessing}
                  >
                    <FontAwesomeIcon icon={faPlayCircle} />
                  </button>

                  <div className="vc-lecture-content" onClick={() => playLecture(lec)} style={{cursor:'pointer'}}>
                    <div className="vc-lecture-title">{lec.title}</div>
                    <div className="vc-lecture-meta">{lec.isFree ? "Gratis" : "Premium"} • {lec.duration || "—"}</div>
                  </div>

                  <div className="vc-check" style={{width:36, textAlign:'center'}}>
                    {lec.completed ? <FontAwesomeIcon icon={faCheckCircle} /> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
