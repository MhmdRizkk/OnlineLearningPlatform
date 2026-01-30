import api from "./client";

export const submitQuizAttempt = async (data) => {
  const res = await api.post("/api/quiz-attempts", data);
  return res.data;
};

export const getMyQuizAttempts = async () => {
  const res = await api.get("/api/quiz-attempts/my");
  return res.data;
};
