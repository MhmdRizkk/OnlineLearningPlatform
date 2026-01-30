import api from "./client";

export const getMyProfileApi = async () => {
  const res = await api.get("/api/users/me");
  return res.data;
};

export const updateMyProfileApi = async (data) => {
  const res = await api.put("/api/users/me", data);
  return res.data;
};

export const changePasswordApi = async (data) => {
  const res = await api.post("/api/auth/change-password", data);
  return res.data;
};
