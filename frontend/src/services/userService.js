import axios from "axios";

const API_URL = "http://localhost:8000";

// Get logged-in user profile
export async function getProfile(token) {
  const response = await axios.get(`${API_URL}/auth/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

// ✅ Update logged-in user profile
export async function updateProfile(token, updateData) {
  const response = await axios.put(`${API_URL}/auth/profile`, updateData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}
