import axios from "axios";
import { API_BASE_URL } from "../../config";



const api = axios.create({
  baseURL: `${API_BASE_URL}/api` ,
  headers: {
    "Content-Type": "application/json",
  },
});

// 🔑 Attach auth token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 📌 Orders
export const getOrderDetails = async (orderId) => {
  const response = await api.get(`/order/${orderId}`);
  return response.data;
};

// 📌 Reviews
export const addReview = async (reviewData) => {
  const formData = new FormData();
  Object.keys(reviewData).forEach((key) => {
    if (key === "images") {
      reviewData.images.forEach((image) => formData.append("images", image));
    } else {
      formData.append(key, reviewData[key]);
    }
  });

  const response = await api.post("/reviews/add", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const updateReview = async (reviewId, reviewData) => {
  const response = await api.put(`/reviews/${reviewId}`, reviewData);
  return response.data;
};

export const deleteReview = async (reviewId) => {
  const response = await api.delete(`/reviews/${reviewId}`);
  return response.data;
};

export const getReviewsByOrder = async (orderId) => {
  const response = await api.get(`/reviews/order/${orderId}`);
  return response.data;
};

// 📌 Returns
export const createReturn = async (returnData) => {
  const response = await api.post("/returns", returnData);
  return response.data;
};

export default api;