import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../Components/Navbar";
import Sidebar from "./Sidebar";
import { listCourses } from "../../api/course.service";
import "./CoursesAdmin.css";

const PAGE_SIZE = 8; // tamaño fijo
const FALLBACK_IMAGE = "/images/default-thumb.png";
const API_BASE = "http://localhost:8080";

const getThumbUrl = (thumbnail) => {
  if (!thumbnail) return FALLBACK_IMAGE;
  if (thumbnail.startsWith("http://") || thumbnail.startsWith("https://")) return thumbnail;
  if (thumbnail.startsWith("/")) return API_BASE + thumbnail;
  return `${API_BASE}/files/${thumbnail}`;
};

export default function CoursesAdmin() {
  const navigate = useNavigate();

  const [page, setPage] = useState(0);
  const [size] = useState(PAGE_SIZE);
  const [coursesPage, setCoursesPage] = useState({
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCourses = async (p = 0) => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: p, size };
      const data = await listCourses(params);

      // normalizar forma de la respuesta pageable
      setCoursesPage({
        content: data.content ?? [],
        totalElements: typeof data.totalElements === "number" ? data.totalElements : (data.totalElements ?? (data.totalElements === 0 ? 0 : (data.content ? data.content.length : 0))),
        totalPages: typeof data.totalPages === "number" ? data.totalPages : (data.totalPages ?? (data.totalElements ? Math.max(1, Math.ceil(data.totalElements / size)) : (data.content && data.content.length === size ? p + 2 : p + 1))),
        number: typeof data.number === "number" ? data.number : p,
      });
    } catch (err) {
      console.error("Error loading courses:", err);
      setError("Error loading courses");
      setCoursesPage({ content: [], totalElements: 0, totalPages: 0, number: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const courses = coursesPage.content || [];

  return (
    <div className="courses-root">
      <Navbar />
      <div className="dashboard-body">
        <Sidebar active="courses" />

        <main className="dashboard-main">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Cursos</h1>
            <button className="btn-create" onClick={() => navigate("/create-course")}>Crear nuevo curso</button>
          </div>

          {loading ? (
            <p>Loading courses...</p>
          ) : (
            <section className="dashboard-card">
              <div className="table-header">
                <div className="col-title">Titulo</div>
                <div className="col-price">Precio</div>
                <div className="col-status">Estado</div>
                <div className="col-action">Acción</div>
              </div>

              <div className="table-body">
                {courses.length === 0 ? (
                  <div className="empty-row">No courses found.</div>
                ) : (
                  courses.map((c) => (
                    <div className="table-row" key={c.id}>
                      <div className="col-title">
                        <div
                          className="course-imageCourseAdmin"
                          style={{ backgroundImage: `url(${getThumbUrl(c.thumbnailUrl ?? c.thumbnailPath)})` }}
                        />
                        <div className="course-meta">
                          <div className="course-name">{c.title}</div>
                          <div className="course-sub">{c.subtitle ?? "No subtitle"}</div>
                        </div>
                      </div>

                      <div className="col-price">{c.price != null ? `${c.price}$` : "—"}</div>

                      <div className="col-status">
                        <span className={`tag ${c.status === "PUBLISHED" ? "published-course" : "draft-course"}`}>{c.status}</span>
                      </div>

                      <div className="col-action">
                        <button className="btn-edit" onClick={() => navigate(`/courses/${c.id}/edit`)}>Edit</button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {coursesPage.totalPages > 1 && (
                <div className="pagination">
                  <button
                    disabled={page <= 0}
                    onClick={() => setPage((p) => Math.max(p - 1, 0))}
                    className="btn-previous"
                  >
                    Anterior
                  </button>

                  <span>
                    {coursesPage.number + 1} / {coursesPage.totalPages}
                  </span>

                  <button
                    disabled={page >= coursesPage.totalPages - 1}
                    onClick={() => setPage((p) => Math.min(p + 1, coursesPage.totalPages - 1))}
                    className="btn-next"
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {error && <div className="error">{error}</div>}
    </div>
  );
}
