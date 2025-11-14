import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

// Configurar axios
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para manejar errores globalmente
apiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('Error en la petición:', error);
    return Promise.reject(error);
  }
);

export default {
  // ============================================
  // PROYECTOS
  // ============================================

  getProyectos(params = {}) {
    return apiClient.get('/proyectos', { params });
  },

  getProyecto(id) {
    return apiClient.get(`/proyectos/${id}`);
  },

  getStats() {
    return apiClient.get('/proyectos/stats');
  },

  createProyecto(data) {
    return apiClient.post('/proyectos', data);
  },

  updateProyecto(id, data) {
    return apiClient.put(`/proyectos/${id}`, data);
  },

  deleteProyecto(id) {
    return apiClient.delete(`/proyectos/${id}`);
  },

  // Actualizar solo el estado del proyecto
  updateEstadoProyecto(id, data) {
    return apiClient.patch(`/proyectos/${id}/estado`, data);
  },

  // ============================================
  // OBSERVACIONES
  // ============================================

  // Obtener observaciones de un proyecto
  getObservaciones(proyectoId) {
    return apiClient.get(`/observaciones/${proyectoId}`);
  },

  // Crear nueva observación
  createObservacion(proyectoId, data) {
    return apiClient.post('/observaciones', {
      proyecto_id: proyectoId,
      ...data
    });
  },

  // ============================================
  // DOCUMENTOS
  // ============================================

  uploadDocumento(formData) {
    return apiClient.post('/documentos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  getDocumentoDownloadUrl(id) {
    return `${API_URL}/documentos/${id}/download`;
  },

  deleteDocumento(id) {
    return apiClient.delete(`/documentos/${id}`);
  }
};
