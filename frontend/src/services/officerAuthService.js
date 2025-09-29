import axios from 'axios';

const API_URL = 'http://localhost:8000'; 
// or 'https://specs-nexus-production.up.railway.app' in production

export async function officerLogin({ email, password }) {
  const response = await axios.post(`${API_URL}/auth/officer/login`, {
    email,
    password,
  });
  return response.data; // { access_token, token_type, officer }
}
