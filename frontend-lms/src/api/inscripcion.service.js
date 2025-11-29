import api from "./axios";

export async function getMyEnrollments() {
  const res = await api.get("/api/inscripciones/me");
  return res.data;
}

export async function enrollInCourse(courseId) {
  const res = await api.post(`/api/inscripciones/courses/${courseId}/enroll`);
  return res.data;
}

export async function toggleLecture(inscripcionId, lectureId) {
  const res = await api.patch(
    `/api/inscripciones/${inscripcionId}/lectures/${lectureId}/toggle`
  );
  return res.data;
}

export async function toggleAllLectures(inscripcionId, setComplete) {
  const res = await api.patch(
    `/api/inscripciones/${inscripcionId}/complete-all`,
    null,
    { params: { setComplete } }
  );
  return res.data;
}

export default {
  getMyEnrollments,
  enrollInCourse,
  toggleLecture,
  toggleAllLectures
};
