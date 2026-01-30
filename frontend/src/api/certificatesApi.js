import api from "./client";

export const getMyCertificates = async () => {
  const res = await api.get("/api/certificates/my");
  return res.data;
};

export const generateCertificateForCourse = async (courseId) => {
  const res = await api.post(`/api/certificates/generate/course/${courseId}`);
  return res.data;
};
