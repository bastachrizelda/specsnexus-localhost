// src/services/officerService.js
import axios from 'axios';

// point to the backend prefix you chose (Option A)
const OFFICER_API_BASE = 'http://localhost:8000/auth/officer';

export async function getOfficers() {
  const token = localStorage.getItem('officerAccessToken');
  // GET /auth/officer/
  const response = await axios.get(`${OFFICER_API_BASE}/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

// kept name getUsers for compatibility with your code that might call it.
// this calls the same endpoint but without trailing slash (FastAPI should handle either)
export async function getUsers() {
  const token = localStorage.getItem('officerAccessToken');
  const response = await axios.get(`${OFFICER_API_BASE}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export async function createOfficersBulk(userIds, position) {
  const token = localStorage.getItem('officerAccessToken');
  const formData = new FormData();
  userIds.forEach(id => formData.append('user_ids', id));
  formData.append('position', position);
  // POST /auth/officer/bulk
  const response = await axios.post(`${OFFICER_API_BASE}/bulk`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

export async function createOfficer(formData) {
  const token = localStorage.getItem('officerAccessToken');
  // POST /auth/officer/
  const response = await axios.post(`${OFFICER_API_BASE}/`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

export async function updateOfficer(officerId, formData) {
  const token = localStorage.getItem('officerAccessToken');
  // PUT /auth/officer/{id}
  const response = await axios.put(`${OFFICER_API_BASE}/${officerId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}

export async function deleteOfficer(officerId) {
  const token = localStorage.getItem('officerAccessToken');
  // DELETE /auth/officer/{id}
  const response = await axios.delete(`${OFFICER_API_BASE}/${officerId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}