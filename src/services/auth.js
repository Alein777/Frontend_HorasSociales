// Servicio de autenticación mejorado
const AUTH_KEY = 'ues_horas_sociales_auth';
const TOKEN_KEY = 'ues_horas_sociales_token';

// Credenciales de administrador (hardcoded para demo)
const ADMIN_CREDENTIALS = {
  usuario: 'admin',
  password: 'admin123',
  nombre: 'Administrador',
  email: 'admin@ues.edu.sv',
  rol: 'administrador'
};

// Generar token simple (en producción usa JWT)
function generateToken(usuario) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  return btoa(`${usuario}-${timestamp}-${random}`);
}

// Validar si el token ha expirado (24 horas)
function isTokenExpired(loginTime) {
  if (!loginTime) return true;
  const now = new Date().getTime();
  const loginTimestamp = new Date(loginTime).getTime();
  const hoursElapsed = (now - loginTimestamp) / (1000 * 60 * 60);
  return hoursElapsed > 24; // Expira después de 24 horas
}

export default {
  // Iniciar sesión
  login(usuario, password) {
    return new Promise((resolve, reject) => {
      // Simular delay de red
      setTimeout(() => {
        if (usuario === ADMIN_CREDENTIALS.usuario && password === ADMIN_CREDENTIALS.password) {
          const token = generateToken(usuario);
          const loginTime = new Date().toISOString();
          
          const userData = {
            usuario: ADMIN_CREDENTIALS.usuario,
            nombre: ADMIN_CREDENTIALS.nombre,
            email: ADMIN_CREDENTIALS.email,
            rol: ADMIN_CREDENTIALS.rol,
            loginTime: loginTime
          };

          // Guardar token y datos del usuario
          localStorage.setItem(TOKEN_KEY, token);
          localStorage.setItem(AUTH_KEY, JSON.stringify(userData));

          console.log('✅ Login exitoso:', userData);
          resolve(userData);
        } else {
          console.log('❌ Login fallido: Credenciales incorrectas');
          reject(new Error('Usuario o contraseña incorrectos'));
        }
      }, 800);
    });
  },

  // Cerrar sesión
  logout() {
    console.log('🚪 Cerrando sesión...');
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(TOKEN_KEY);
    
    // Redirigir al login
    window.location.href = '/#/login';
  },

  // Verificar si está autenticado
  isAuthenticated() {
    const token = localStorage.getItem(TOKEN_KEY);
    const userData = localStorage.getItem(AUTH_KEY);
    
    if (!token || !userData) {
      console.log('❌ No autenticado: Sin token o datos de usuario');
      return false;
    }

    try {
      const user = JSON.parse(userData);
      
      // Verificar si el token ha expirado
      if (isTokenExpired(user.loginTime)) {
        console.log('⏰ Sesión expirada');
        this.logout();
        return false;
      }

      console.log('✅ Usuario autenticado:', user.usuario);
      return true;
    } catch (error) {
      console.error('❌ Error al verificar autenticación:', error);
      this.logout();
      return false;
    }
  },

  // Obtener datos del usuario actual
  getCurrentUser() {
    const userData = localStorage.getItem(AUTH_KEY);
    if (!userData) return null;

    try {
      const user = JSON.parse(userData);
      
      // Verificar si la sesión ha expirado
      if (isTokenExpired(user.loginTime)) {
        this.logout();
        return null;
      }

      return user;
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      return null;
    }
  },

  // Obtener token
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Verificar credenciales (para validaciones adicionales)
  checkCredentials(usuario, password) {
    return usuario === ADMIN_CREDENTIALS.usuario && password === ADMIN_CREDENTIALS.password;
  },

  // Renovar sesión (actualizar loginTime)
  renewSession() {
    const user = this.getCurrentUser();
    if (user) {
      user.loginTime = new Date().toISOString();
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      console.log('🔄 Sesión renovada');
      return true;
    }
    return false;
  },

  // Obtener tiempo restante de sesión (en horas)
  getSessionTimeRemaining() {
    const user = this.getCurrentUser();
    if (!user || !user.loginTime) return 0;

    const now = new Date().getTime();
    const loginTimestamp = new Date(user.loginTime).getTime();
    const hoursElapsed = (now - loginTimestamp) / (1000 * 60 * 60);
    const remaining = 24 - hoursElapsed;

    return Math.max(0, remaining);
  }
};