// Use your local FastAPI server
const backendBaseUrl = "http://localhost:8000";


// Function to validate JWT token
const validateToken = (token) => {
  try {
    if (!token) {
      throw new Error('No token provided');
    }
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp * 1000;
    if (Date.now() > expiry) {
      throw new Error('Token expired');
    }
    if (!payload.sub) {
      throw new Error('Invalid token: missing sub claim');
    }
    console.log('Token validated successfully:', { sub: payload.sub, expiry: new Date(expiry).toISOString() });
    return true;
  } catch (error) {
    console.error('Token validation failed:', error.message);
    return false;
  }
};

export const getOfficerEvents = async (token, archived = false) => {
  if (!validateToken(token)) {
    throw new Error('Invalid or expired token');
  }

  try {
    console.log(`Fetching events with token: ${token.substring(0, 10)}...`);
    const response = await fetch(`${backendBaseUrl}/events/officer/list?archived=${archived}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Server response:', errorData);
      throw new Error(`HTTP error! status: ${response.status}, detail: ${errorData.detail || 'Unknown'}`);
    }

    const data = await response.json();
    console.log('Events fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Error fetching officer events:', error.message);
    throw error;
  }
};

export const createOfficerEvent = async (formData, token) => {
  if (!validateToken(token)) {
    throw new Error('Invalid or expired token');
  }

  try {
    console.log('Creating event with token:', token.substring(0, 10) + '...');
    const response = await fetch(`${backendBaseUrl}/events/officer/create`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Server response:', errorData);
      throw new Error(`HTTP error! status: ${response.status}, detail: ${errorData.detail || 'Unknown'}`);
    }

    const data = await response.json();
    console.log('Event created successfully:', data);
    return data;
  } catch (error) {
    console.error('Error creating event:', error.message);
    throw error;
  }
};

export const updateOfficerEvent = async (eventId, formData, token) => {
  if (!validateToken(token)) {
    throw new Error('Invalid or expired token');
  }

  try {
    console.log(`Updating event ${eventId} with token: ${token.substring(0, 10)}...`);
    const response = await fetch(`${backendBaseUrl}/events/officer/update/${eventId}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Server response:', errorData);
      throw new Error(`HTTP error! status: ${response.status}, detail: ${errorData.detail || 'Unknown'}`);
    }

    const data = await response.json();
    console.log('Event updated successfully:', data);
    return data;
  } catch (error) {
    console.error('Error updating event:', error.message);
    throw error;
  }
};

export const deleteOfficerEvent = async (eventId, token) => {
  if (!validateToken(token)) {
    throw new Error('Invalid or expired token');
  }

  try {
    console.log(`Deleting event ${eventId} with token: ${token.substring(0, 10)}...`);
    const response = await fetch(`${backendBaseUrl}/events/officer/delete/${eventId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Server response:', errorData);
      throw new Error(`HTTP error! status: ${response.status}, detail: ${errorData.detail || 'Unknown'}`);
    }

    const data = await response.json();
    console.log('Event deleted successfully:', data);
    return data;
  } catch (error) {
    console.error('Error deleting event:', error.message);
    throw error;
  }
};