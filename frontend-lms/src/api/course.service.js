import api from "./axios";

/**
 * Crea un curso (JSON)
 */
export async function createCourse(payload) {
  const res = await api.post("/api/courses", payload);
  return res.data;
}
/**
 * Listado público de cursos con filtros/paginación
 * params: { page, size, search, category, sort }
 */
export async function listPublicCourses(params) {
  const res = await api.get('/api/courses', { params });
  return res.data; // Page<CursoDTO>
}

/**
 * Listar cursos (admin)
 */
export async function listCourses(params) {
  const res = await api.get("/api/courses/list-admin", { params });
  return res.data;
}

/**
 * Obtener curso por id
 */
export async function getCourseById(id) {
  const res = await api.get(`/api/courses/${id}`);
  return res.data;
}

/**
 * Eliminar curso
 * DELETE /api/courses/{id}
 */
export async function deleteCourse(id) {
  const res = await api.delete(`/api/courses/${id}`);
  // puede devolver 204 No Content, así que devolver res.data sólo si existe
  return res.data;
}

/**
 * Subir thumbnail a endpoint separado
 * POST /api/courses/{id}/thumbnail
 * Retorna el CursoDTO (o al menos thumbnailPath dentro de res.data)
 */
export async function uploadThumbnail(courseId, file) {
  const fd = new FormData();
  fd.append("file", file);
  // NO fijes Content-Type: el navegador lo añade con boundary
  const res = await api.post(`/api/courses/${courseId}/thumbnail`, fd);
  return res.data; // espera CursoDTO (o { thumbnailPath, ... })
}

/**
 * Actualizar curso
 * - Si payload.thumbnail es un File -> sube primero y luego hace PUT con JSON.
 * - Si no hay file -> PUT JSON directo.
 *
 * payload esperado:
 * {
 *   title, subtitle, description, category, level/courseLevel, price,
 *   thumbnail: File|null,
 *   thumbnailPath: string|null,
 *   status: string|null
 * }
 */
export async function updateCourse(id, payload) {
  // normalizar price
  const price = payload.price === "" || payload.price == null ? null : Number(payload.price);

  // Si hay file, primero subimos y usamos el thumbnailPath devuelto por el servidor
  let thumbnailPathFromUpload = payload.thumbnailPath || null;
  if (payload.thumbnail && payload.thumbnail instanceof File) {
    const uploadResponse = await uploadThumbnail(id, payload.thumbnail);
    // uploadResponse podría ser CursoDTO; tratar de tomar thumbnailPath
    thumbnailPathFromUpload = uploadResponse?.thumbnailPath ?? uploadResponse?.thumbnail ?? null;
    // Si el backend devuelve la entidad completa, thumbnailPath estará en uploadResponse.thumbnailPath
  }

  // Construimos el body JSON para PUT
  const body = {
    title: payload.title || "",
    subtitle: payload.subtitle || null,
    description: payload.description || null,
    category: payload.category || "",
    courseLevel: payload.level || payload.courseLevel || null,
    price: price,
    // mantenemos la ruta devuelta por el upload (o la que envió el usuario si no hizo upload)
    thumbnailPath: payload.thumbnail ? thumbnailPathFromUpload : (payload.thumbnailPath || null),
    status: payload.status || null,
  };

  const res = await api.put(`/api/courses/${id}`, body);
  return res.data;
}

/**
 * Publicar
 */
export async function publishCourse(id) {
  const res = await api.post(`/api/courses/${id}/publish`);
  return res.data;
}

/**
 * Crear una lecture para un curso
 * POST /api/courses/{courseId}/lectures
 * body: { title }
 */
export async function createLecture(courseId, payload) {
  const res = await api.post(`/api/courses/${courseId}/lectures`, payload);
  return res.data;
}
/**
 * Obtener una lecture específica por ID
 * GET /api/courses/{courseId}/lectures/{lectureId}
 */
export async function getLecture(courseId, lectureId) {
  const res = await api.get(`/api/courses/${courseId}/lectures/${lectureId}`);
  return res.data;
}

/**
 * Listar lecturas de un curso
 * GET /api/courses/{courseId}/lectures
 */
export async function listLectures(courseId) {
  const res = await api.get(`/api/courses/${courseId}/lectures`);
  return res.data;
}

/**
 * Actualizar una lecture (multipart/form-data)
 * PUT /api/courses/{courseId}/lectures/{lectureId}
 * body: FormData { title, isFree, video (file) }
 */
export async function updateLecture(courseId, lectureId, formData) {
  // formData debe ser una instancia de FormData
  const res = await api.put(`/api/courses/${courseId}/lectures/${lectureId}`, formData);
  return res.data;
}

/**
 * Eliminar una lecture
 * DELETE /api/courses/{courseId}/lectures/{lectureId}
 */
export async function deleteLecture(courseId, lectureId) {
  const res = await api.delete(`/api/courses/${courseId}/lectures/${lectureId}`);
  return res.data;
}

/**
 * Marcar una lecture como completada
 * POST /api/courses/{courseId}/lectures/{lectureId}/complete
 */
export async function markLectureComplete(courseId, lectureId) {
  const res = await api.post(`/api/courses/${courseId}/lectures/${lectureId}/complete`);
  return res.data;
}

/**
 * Desmarcar una lecture como completada
 * DELETE /api/courses/{courseId}/lectures/{lectureId}/complete
 */
export async function unmarkLectureComplete(courseId, lectureId) {
  const res = await api.delete(`/api/courses/${courseId}/lectures/${lectureId}/complete`);
  return res.data;
}

/**
 * Marcar TODAS las lectures del curso como completadas
 * POST /api/courses/{courseId}/lectures/complete-all
 */
export async function markAllLectures(courseId) {
  const res = await api.post(`/api/courses/${courseId}/lectures/complete-all`);
  return res.data;
}

/**
 * Desmarcar TODAS las lectures del curso
 * DELETE /api/courses/{courseId}/lectures/complete-all
 */
export async function unmarkAllLectures(courseId) {
  const res = await api.delete(`/api/courses/${courseId}/lectures/complete-all`);
  return res.data;
}


export default {
  createCourse,
  listCourses,
  getCourseById,
  uploadThumbnail,
  updateCourse,
  publishCourse,
  createLecture,
  listLectures,
  deleteCourse,
  listPublicCourses,
  updateLecture,
  deleteLecture,
  markLectureComplete,
  unmarkLectureComplete,
  markAllLectures,
  unmarkAllLectures,
  getLecture,
};
