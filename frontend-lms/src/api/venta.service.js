import api from "./axios";

export async function purchaseCourse(courseId) {
  const res = await api.post(`/api/ventas/purchase-course/${courseId}`);
  return res.data;
}
export async function getAnalyticsSummary() {
  const res = await api.get("/api/ventas/analytics/summary");
  return res.data;
}

export async function getAnalyticsDaily(days = 14) {
  const res = await api.get("/api/ventas/analytics/daily", {
    params: { days },
  });
  return res.data;
}
export async function getTopCourses(days = 30, limit = 6) {
  const res = await api.get("/api/ventas/analytics/top-courses", { params: { days, limit } });
  return res.data;
}

export default {
  purchaseCourse,
  getAnalyticsSummary,
  getAnalyticsDaily,
  getTopCourses,
};
