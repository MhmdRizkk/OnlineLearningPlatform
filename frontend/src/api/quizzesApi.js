import api from "./client";

// Adjust endpoint if your Swagger differs.
export const createQuizApi = async (payload) => {
  // Payload expected (typical): { CourseId, Title }
  const res = await api.post("/api/quizzes", payload);
  return res.data;
};

export const getQuizByCourseApi = async (courseId) => {
  const res = await api.get(`/api/quizzes/course/${courseId}`);
  return res.data;
};

export const getQuizByIdApi = async (quizId) => {
  const res = await api.get(`/api/quizzes/${quizId}`);
  return res.data;
};

export const getUpcomingQuizzesApi = async () => {
  const res = await api.get("/api/quizzes/upcoming");
  return res.data;
};
