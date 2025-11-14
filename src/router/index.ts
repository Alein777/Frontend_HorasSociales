import { route } from 'quasar/wrappers';
import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router';
import routes from './routes';
import auth from 'src/services/auth';

export default route(function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : (process.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory);

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE)
  });

  // ========================================
  // PROTECCIÓN DE RUTAS
  // ========================================
  Router.beforeEach((to, from, next) => {
    const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
    const isAuthenticated = auth.isAuthenticated();

    console.log('Navegación:', {
      to: to.path,
      requiresAuth,
      isAuthenticated
    });

    if (requiresAuth && !isAuthenticated) {
      // Ruta protegida y usuario NO autenticado -> Redirigir a login
      console.log(' Acceso denegado, redirigiendo a login');
      next('/login');
    } else if (to.path === '/login' && isAuthenticated) {
      // Ya está autenticado e intenta ir a login -> Redirigir a proyectos
      console.log(' Ya está autenticado, redirigiendo a proyectos');
      next('/proyectos');
    } else {
      // Permitir navegación
      console.log(' Acceso permitido');
      next();
    }
  });

  return Router;
});
