import axios from 'axios';

class ApiService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  setAuthToken(token) {
    if (token) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.api.defaults.headers.common['Authorization'];
    }
  }

  async login(username, password) {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    const response = await this.api.post('/api/auth/login', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async register(userData) {
    const response = await this.api.post('/api/auth/register', userData);
    return response.data;
  }

  async getDiagrams() {
    const response = await this.api.get('/api/diagrams/');
    return response.data;
  }

  async createDiagram(diagramData) {
    const response = await this.api.post('/api/diagrams/', diagramData);
    return response.data;
  }

  async cleanDiagram(canvasData) {
    const response = await this.api.post('/api/diagrams/ai-clean', {
      canvas_data: canvasData
    });
    return response.data;
  }

  async analyzeImage(imageData) {
    const response = await this.api.post('/api/diagrams/ai-analyze-image', {
      image: imageData
    });
    return response.data;
  }
}

export const apiService = new ApiService();