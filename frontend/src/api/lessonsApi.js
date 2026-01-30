import api from "./client";

// List lessons for a course
export const getLessonsByCourseApi = async (courseId) => {
  const res = await api.get(`/api/lessons/course/${courseId}`);
  return res.data;
};

// Get one lesson (LessonViewer)
export const getLessonByIdApi = async (lessonId) => {
  const res = await api.get(`/api/lessons/${lessonId}`);
  return res.data;
};

// Instructor: create lesson
export const createLessonApi = async (payload) => {
  const res = await api.post("/api/lessons", payload);
  return res.data;
};

// Student: record lesson access (for "continue where you left off")
export const recordLessonAccessApi = async (lessonId) => {
  const res = await api.post(`/api/lessons/${lessonId}/access`);
  return res.data;
};
