import React, { useEffect, useState } from "react";
import Navbar from "../Components/Navbar";
import courseService from "../api/course.service";
import "./Courses.css";
import { useNavigate } from "react-router-dom";

// Ruta local de fallback (archivo que tienes en el contenedor)
const FALLBACK_IMAGE = "/mnt/data/5cfda81d-1cbe-4ef9-93c0-101b25f46958.png";
const API_BASE = "http://localhost:8080";

// hook debounce corregido
function useDebounce(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function Courses() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("createdAt,desc");
  const [page, setPage] = useState(0);
  const [size] = useState(12);

  const debouncedSearch = useDebounce(search, 400);

  const [coursesPage, setCoursesPage] = useState({
    content: [],
    totalElements: 0,
    totalPages: 0,
    number: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(()=>{
    const token = localStorage.getItem("token");
    console.log(token)
    if (!token) {
      // Si no hay token, redirigimos inmediatamente al login
      navigate("/login");
    }
  }, [navigate])
  const getThumbUrl = (thumbnailPath) => {
  if (!thumbnailPath) return FALLBACK_IMAGE;

  // Si el backend ya devuelve URL absoluta
  if (thumbnailPath.startsWith("http://") || thumbnailPath.startsWith("https://")) {
    return thumbnailPath;
  }

  // Si el backend devuelve ruta tipo "/files/xyz.jpg"
  if (thumbnailPath.startsWith("/")) {
    return API_BASE + thumbnailPath;
  }

  // Si backend devuelve solo el nombre del archivo (caso más común)
  return `${API_BASE}/files/${thumbnailPath}`;
};

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        size,
        search: debouncedSearch || undefined,
        category: category || undefined,
        sort,
      };
      const data = await courseService.listPublicCourses(params);
      setCoursesPage(data);
    } catch (err) {
      console.error("Error cargando cursos:", err);
      setError("Error cargando cursos");
      setCoursesPage({ content: [], totalElements: 0, totalPages: 0, number: 0 });
    } finally {
      setLoading(false);
    }
  };

  // reset page a 0 cuando cambian filtros/orden/búsqueda
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, category, sort]);

  useEffect(() => {
    fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, category, sort, page]);

  const courses = coursesPage.content || [];
  const getLevel = (level) => {
    if(!level) return "level-default";

    const text = level.toLowerCase();
    if(text.includes("principiante")) return "level-beginner";
    if(text.includes("intermedio")) return "level-intermediate";
    if(text.includes("avanzado")) return "level-advanced"

    return "level-default";
  }
  return (
    <div className="courses-page">
      <Navbar />
      <div className="courses-container">
        <div className="search-section">
          <div className="search-row">
            <div className="search-input">
              <input
                type="text"
                placeholder="Buscar cursos o instructores..."
                className="input-text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="filters">
              <select
                className="select-filter"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="title,asc">Nombre (A–Z)</option>
                <option value="title,desc">Nombre (Z–A)</option>
                <option value="price,asc">Precio (menor)</option>
                <option value="price,desc">Precio (mayor)</option>
                <option value="createdAt,desc">Recientes</option>
              </select>

              <select
                className="select-filter"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Todas las categorías</option>
                <option value="Programación">Programación</option>
                <option value="Diseño">Diseño</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>
          </div>

          <div className="results-info">
            <span>Mostrando {coursesPage.totalElements ?? 0} cursos</span>
            <button
              className="clear-btn"
              onClick={() => {
                setSearch("");
                setCategory("");
                setSort("createdAt,desc");
              }}
            >
              Limpiar búsqueda
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading">Cargando cursos...</div>
        ) : courses.length === 0 ? (
          <div className="no-courses">
            <svg
              className="no-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <p className="no-text">No se encontraron cursos</p>
            <p className="no-subtext">Prueba ajustando tu búsqueda o los filtros</p>
          </div>
        ) : (
          <>
            <div className="courses-grid">
              {courses.map((c) => {
                const thumbUrl = getThumbUrl(c.thumbnailPath);
                return (
                  <div key={c.id} className="course-card">
                    {c.status !== "PUBLISHED" && (
                      <span className="badge-not-published">No Publicado</span>
                    )}
                    <div
                      className="course-image"
                      style={{ backgroundImage: `url(${thumbUrl})` }}
                      role="img"
                      aria-label={c.title}
                    />
                    <div className="card-body">
                      <h3 className="card-title">{c.title}</h3>
                      <p className="card-subtitle">{c.subtitle}</p>
                      <div className="card-meta">
                        <span className="name-instructor">{c.publishedByName ?? "—"}</span>
                        <span className={`card-level ${getLevel(c.courseLevel)}`}>{c.courseLevel ?? "N/A"}</span>
                      </div>
                    </div>
                    <div className="card-footer">
                      <div className="card-price">{c.price != null ? `$${c.price}` : "Gratis"}</div>
                      <button className="btn-primary" onClick={() => window.location.href = `/courses/${c.id}`}>
                        Ver curso
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {coursesPage.totalPages > 1 && (
              <div className="pagination">
                <button disabled={page <= 0} onClick={() => setPage((p) => Math.max(p - 1, 0))} className="btn-previous">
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
          </>
        )}
      </div>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
