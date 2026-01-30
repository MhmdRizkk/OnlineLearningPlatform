import api from "./client";

export const getMyProgress = async () => {
  const res = await api.get("/api/progress/my");
  return res.data;
};

export const getCourseProgress = async (courseId) => {
  const res = await api.get(`/api/progress/course/${courseId}`);
  return res.data;
};
