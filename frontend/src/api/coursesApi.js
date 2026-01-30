import api from "./client";

export const getCoursesApi = async (params = {}) => {
  const res = await api.get("/api/courses", { params });
  return res.data;
};

export const getCourseByIdApi = async (id) => {
  const res = await api.get(`/api/courses/${id}`);
  return res.data;
};

export const createCourseApi = async (payload) => {
  const res = await api.post("/api/courses", payload);
  return res.data;
};

export const getQuizzesByCourseApi = async (courseId) => {
  const res = await api.get(`/api/quizzes/course/${courseId}`);
  return res.data;
};

export const enrollInCourse = (courseId) =>
  api.post(`/api/courses/${courseId}/enroll`);

export const deleteCourseApi = async (courseId) => {
  const res = await api.delete(`/api/courses/${courseId}`);
  return res.data;
};

export const updateCourseApi = async (courseId, payload) => {
  const res = await api.put(`/api/courses/${courseId}`, payload);
  return res.data;
};

export const getMyCourseByIdApi = async (courseId) => {
  const res = await api.get(`/api/courses/my`);
  const courses = Array.isArray(res.data) ? res.data : [];
  return courses.find(c => c.id === Number(courseId)) || null;
};
