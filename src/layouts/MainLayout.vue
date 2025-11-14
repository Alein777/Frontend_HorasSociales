<template>
  <q-layout view="hHh lpR fFf">
    <!-- Header -->
    <q-header elevated class="bg-primary">
      <q-toolbar>
        <!-- Logo Oficial ULS -->
        <div class="header-logo-container q-mr-md">
          <img 
            src="~assets/logo-uls.png" 
            alt="Logo Universidad Luterana Salvadoreña" 
            class="header-logo-img"
          />
        </div>

        <!-- Título -->
        <q-toolbar-title class="row items-center">
          <div>
            <div class="text-weight-bold header-title">Universidad Luterana Salvadoreña</div>
            <div class="text-caption header-subtitle">Sistema de Horas Sociales</div>
          </div>
        </q-toolbar-title>

        <!-- Tabs de navegación -->
        <q-tabs
          v-model="currentTab"
          inline-label
          class="text-white q-mr-md"
        >
          <q-tab
            name="admin"
            icon="dashboard"
            :label="$q.screen.gt.sm ? 'Administración' : ''"
            @click="$router.push('/proyectos')"
          >
            <q-tooltip v-if="$q.screen.lt.md">Administración</q-tooltip>
          </q-tab>
          <q-tab
            name="grupos"
            icon="groups"
            :label="$q.screen.gt.sm ? 'Grupos de proyectos' : ''"
            @click="$router.push('/grupos')"
          >
            <q-tooltip v-if="$q.screen.lt.md">Grupos de proyectos</q-tooltip>
          </q-tab>
        </q-tabs>

        <!-- Información de usuario -->
        <q-chip 
          v-if="$q.screen.gt.xs"
          color="white" 
          text-color="primary" 
          icon="person"
          class="q-mr-sm"
        >
          {{ currentUser?.nombre || 'Administrador' }}
        </q-chip>

        <!-- Menú de usuario -->
        <q-btn
          flat
          round
          dense
          icon="more_vert"
        >
          <q-menu>
            <q-list style="min-width: 250px">
              <!-- Info del usuario -->
              <q-item>
                <q-item-section avatar>
                  <q-avatar color="primary" text-color="white" icon="person" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-bold">
                    {{ currentUser?.nombre || 'Administrador' }}
                  </q-item-label>
                  <q-item-label caption>
                    {{ currentUser?.email || 'admin@ues.edu.sv' }}
                  </q-item-label>
                  <q-item-label caption class="text-positive">
                    <q-icon name="verified" size="14px" />
                    {{ currentUser?.rol || 'Administrador' }}
                  </q-item-label>
                </q-item-section>
              </q-item>

              <q-separator />

              <!-- Tiempo de sesión -->
              <q-item v-if="sessionTime">
                <q-item-section avatar>
                  <q-icon name="schedule" color="info" />
                </q-item-section>
                <q-item-section>
                  <q-item-label caption>Tiempo de sesión</q-item-label>
                  <q-item-label class="text-weight-medium">
                    {{ sessionTime }}
                  </q-item-label>
                </q-item-section>
              </q-item>

              <q-separator v-if="sessionTime" />

              <!-- Cerrar Sesión -->
              <q-item 
                clickable 
                v-close-popup 
                @click="handleLogout"
                class="text-negative"
              >
                <q-item-section avatar>
                  <q-icon name="logout" color="negative" />
                </q-item-section>
                <q-item-section>
                  <q-item-label class="text-weight-medium">
                    Cerrar Sesión
                  </q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <!-- Page Content -->
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script lang="js">
import { defineComponent, ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import auth from 'src/services/auth';

export default defineComponent({
  name: 'MainLayout',

  setup() {
    const router = useRouter();
    const $q = useQuasar();
    const currentTab = ref('admin');
    const currentUser = ref(null);
    const sessionTime = ref('');
    let intervalId = null;

    // Cargar datos del usuario
    const loadUserData = () => {
      const user = auth.getCurrentUser();
      if (user) {
        currentUser.value = user;
      } else {
        // Si no hay usuario, redirigir al login
        router.push('/login');
      }
    };

    // Actualizar tiempo de sesión
    const updateSessionTime = () => {
      if (auth.getSessionTimeRemaining) {
        const remaining = auth.getSessionTimeRemaining();
        if (remaining > 0) {
          const hours = Math.floor(remaining);
          const minutes = Math.floor((remaining - hours) * 60);
          sessionTime.value = `${hours}h ${minutes}m restantes`;
        } else {
          sessionTime.value = 'Sesión expirada';
          auth.logout();
        }
      }
    };

    const handleLogout = () => {
      $q.dialog({
        title: 'Cerrar Sesión',
        message: '¿Está seguro que desea cerrar sesión?',
        cancel: {
          label: 'Cancelar',
          flat: true,
          color: 'grey-7'
        },
        ok: {
          label: 'Cerrar Sesión',
          color: 'negative',
          icon: 'logout'
        },
        persistent: true
      }).onOk(() => {
        $q.notify({
          type: 'info',
          message: 'Sesión cerrada correctamente',
          icon: 'logout',
          position: 'top'
        });

        // Pequeño delay para que se vea la notificación
        setTimeout(() => {
          auth.logout();
        }, 500);
      });
    };

    onMounted(() => {
      loadUserData();
      updateSessionTime();
      
      // Actualizar tiempo cada minuto
      intervalId = setInterval(() => {
        updateSessionTime();
      }, 60000); // 60 segundos
    });

    onUnmounted(() => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    });

    return {
      currentTab,
      currentUser,
      sessionTime,
      handleLogout
    };
  }
});
</script>

<style scoped lang="scss">
.q-toolbar {
  min-height: 70px;
}

// Contenedor del logo
.header-logo-container {
  display: flex;
  align-items: center;
  height: 50px;
  padding: 4px 10px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-logo-img {
  height: 42px;
  width: auto;
  object-fit: contain;
}

// Títulos
.header-title {
  line-height: 1.2;
}

.header-subtitle {
  line-height: 1.2;
  opacity: 0.9;
}

// Responsive
@media (max-width: 1279px) {
  .header-logo-container {
    height: 44px;
    padding: 3px 8px;
  }
  
  .header-logo-img {
    height: 38px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .header-subtitle {
    font-size: 11px;
  }
}

@media (max-width: 1023px) {
  .q-toolbar {
    min-height: 60px;
  }
  
  .header-logo-container {
    height: 40px;
    padding: 3px 6px;
  }
  
  .header-logo-img {
    height: 34px;
  }
  
  .header-title {
    font-size: 15px;
  }
  
  .header-subtitle {
    font-size: 10px;
  }
}

@media (max-width: 599px) {
  .q-toolbar {
    min-height: 56px;
    padding: 0 8px;
  }
  
  .header-logo-container {
    height: 36px;
    padding: 2px 5px;
    margin-right: 8px;
  }
  
  .header-logo-img {
    height: 32px;
  }
  
  .header-title {
    font-size: 13px;
  }
  
  .header-subtitle {
    font-size: 9px;
  }
}
</style>