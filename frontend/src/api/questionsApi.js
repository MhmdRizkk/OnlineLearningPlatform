import api from "./client";

export const createQuestionApi = async (data) => {
  const res = await api.post("/api/questions", {
    quizId: data.quizId,
    questionText: data.questionText,
    questionType: data.questionType,
    answers: data.answers,
  });
  return res.data;
};

export const getQuestionsByQuizApi = async (quizId) => {
  const res = await api.get(`/api/questions/quiz/${quizId}`);
  return res.data;
};

export const updateQuestionApi = async (questionId, data) => {
  const res = await api.put(`/api/questions/${questionId}`, data);
  return res.data;
};

export const deleteQuestionApi = async (questionId) => {
  const res = await api.delete(`/api/questions/${questionId}`);
  return res.data;
};

// Answer-related APIs
export const createAnswerApi = async (data) => {
  const res = await api.post("/api/answers", data);
  return res.data;
};

export const getAnswersByQuestionApi = async (questionId) => {
  const res = await api.get(`/api/answers/question/${questionId}`);
  return res.data;
};

export const updateAnswerApi = async (answerId, data) => {
  const res = await api.put(`/api/answers/${answerId}`, data);
  return res.data;
};

export const deleteAnswerApi = async (answerId) => {
  const res = await api.delete(`/api/answers/${answerId}`);
  return res.data;
};
