import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const BASE_URL = "https://aapsuj.accevate.co/flutter-api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const login = async (userid: string, password: string) => {
  const response = await api.post("/login.php", { userid, password });
  return response.data;
};

export const verifyOtp = async (userid: string, otp: string) => {
  const response = await api.post("/verify_otp.php", { userid, otp });
  if (response.data.status && response.data.token) {
    await AsyncStorage.setItem("authToken", response.data.token);
  }
  return response.data;
};

export const getDashboard = async () => {
  const token = await AsyncStorage.getItem("authToken");
  const response = await api.get("/dashboard.php", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getToken = async () => {
  return await AsyncStorage.getItem("authToken");
};

export const clearToken = async () => {
  await AsyncStorage.removeItem("authToken");
};
