import axios from 'axios';

const API_URL = 'http://localhost:8000'; // FastAPI backend, not PHPMyAdmin

export const login = async ({ email_or_student_number, password }) => {
  const response = await axios.post(`${API_URL}/auth/login`, { 
    email_or_student_number,  // ✅ correct field name
    password 
  });
  return response.data;
};

