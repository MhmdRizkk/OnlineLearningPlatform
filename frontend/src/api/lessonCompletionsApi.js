import api from "./client";

export const markLessonCompleted = async (lessonId) => {
  const res = await api.post(`/api/lesson-completions/${lessonId}`);
  return res.data;
};

export const getMyLessonCompletionsApi = async () => {
  const res = await api.get("/api/lesson-completions/my");
  return res.data;
};
