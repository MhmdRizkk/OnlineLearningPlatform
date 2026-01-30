import api from "./client";
export const refreshTokenApi = async (refreshToken) => {
  // adjust route if your backend uses a different one
  const res = await api.post("/api/auth/refresh", { refreshToken });
  return res.data;
};
export const loginApi = async (email, password) => {
  const res = await api.post("/api/auth/login", { email, password });
  return res.data;
};

export const registerApi = async ({ fullName, email, password, role }) => {
  const res = await api.post("/api/auth/register", { fullName, email, password, role });
  return res.data;
};

export const createCourse = (data) =>
  api.post("/api/courses", data);

export const getInstructorCourses = () =>
  api.get("/api/courses/my");

export const forgotPasswordApi = async (email) => {
  const res = await api.post("/api/auth/forgot-password", { email });
  return res.data;
};

export const resetPasswordApi = async ({ email, token, newPassword }) => {
  const res = await api.post("/api/auth/reset-password", { email, token, newPassword });
  return res.data;
};
