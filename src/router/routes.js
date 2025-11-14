import auth from 'src/services/auth';

const routes = [
  // ==========================================
  // RUTA PÚBLICA - Login
  // ==========================================
  {
    path: '/login',
    component: () => import('pages/LoginPage.vue'),
    meta: {
      requiresAuth: false  // ← Ruta pública
    }
  },

  // ==========================================
  // RUTAS PROTEGIDAS
  // ==========================================
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: {
      requiresAuth: true  // ← Protegida
    },
    children: [
      {
        path: '',
        redirect: '/proyectos'
      },
      {
        path: 'proyectos',
        name: 'proyectos',
        component: () => import('pages/ProyectosPage.vue'),
        meta: {
          title: 'Gestión de Proyectos',
          requiresAuth: true  // ← Protegida
        }
      },
      {
        path: 'grupos',
        name: 'grupos',
        component: () => import('pages/GruposProyectosPage.vue'),
        meta: {
          title: 'Grupos de Proyectos',
          requiresAuth: true  // ← Protegida
        }
      }
    ]
  },

  // ==========================================
  // RUTA 404 - Catch all
  // ==========================================
  {
    path: '/:catchAll(.*)*',
    redirect: () => {
      // Si está autenticado, redirige a proyectos, sino a login
      return auth.isAuthenticated() ? '/proyectos' : '/login';
    }
  }
];

export default routes;
