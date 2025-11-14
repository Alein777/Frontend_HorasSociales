<template>
  <div class="login-page">
    <!-- Círculos decorativos de fondo -->
    <div class="background-circles">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
    </div>

    <!-- Contenedor principal -->
    <div class="main-container">
      <q-card class="login-main-card">
        <div class="row no-wrap login-layout">

          <!-- Lado izquierdo - Branding -->
          <div class="col-12 col-md-6 branding-section">
            <div class="branding-content">
              <div class="branding-circles">
                <div class="brand-circle bc-1"></div>
                <div class="brand-circle bc-2"></div>
                <div class="brand-circle bc-3"></div>
              </div>

              <div class="branding-text">
                <div class="logo-container">
                  <img src="~assets/logo-uls.png" alt="Logo ULS" class="logo-uls" />
                </div>

                <div class="welcome-text">
                  <p class="text-bold">Bienvenido al campus virtual de registro</p>
                  <p class="text-bold">de proyectos de Horas Sociales de la</p>
                  <p class="text-bold">Universidad Luterana Salvadoreña</p>
                </div>

                <div class="progress-bar-container">
                  <div class="progress-bar-bg">
                    <div class="progress-bar-fill"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Lado derecho - Formulario -->
          <div class="col-12 col-md-6 form-section">
            <div class="form-content">
              <div class="form-header">
                <h2 class="header-title">Universidad Luterana Salvadoreña</h2>
                <p class="header-subtitle">Sistema de Horas Sociales</p>
              </div>

              <h3 class="form-title">Iniciar Sesión</h3>

              <q-form @submit="onSubmit" class="login-form">
                <div class="form-title">
                  <label class="input-label">Usuario</label>
                  <q-input
                    v-model="form.usuario"
                    outlined
                    placeholder="Ingrese su usuario"
                    :rules="[val => !!val || 'El usuario es requerido']"
                    autocomplete="username"
                    class="custom-input"
                  >
                    <template v-slot:prepend>
                      <q-icon name="person" color="grey-5" />
                    </template>
                  </q-input>
                </div>

                <div class="form-title">
                  <label class="input-label">Contraseña</label>
                  <q-input
                    v-model="form.password"
                    outlined
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="Ingrese su contraseña"
                    :rules="[val => !!val || 'La contraseña es requerida']"
                    autocomplete="current-password"
                    class="custom-input"
                  >
                    <template v-slot:prepend>
                      <q-icon name="lock" color="grey-5" />
                    </template>
                    <template v-slot:append>
                      <q-icon
                        :name="showPassword ? 'visibility_off' : 'visibility'"
                        class="cursor-pointer"
                        color="grey-5"
                        @click="showPassword = !showPassword"
                      />
                    </template>
                  </q-input>
                </div>

                <div class="q-mb-lg">
                  <q-checkbox
                    v-model="rememberMe"
                    label="Recordar sesión"
                    color="primary"
                    class="custom-checkbox"
                  />
                </div>

                <q-btn
                  type="submit"
                  unelevated
                  label="Ingresar"
                  class="login-button full-width"
                  size="lg"
                  :loading="loading"
                  no-caps
                />
              </q-form>

              <div class="credentials-box q-mt-lg">
                <p class="credentials-title">🔐 Credenciales de prueba:</p>
                <p class="credentials-text">
                  <span class="text-weight-bold">Usuario:</span> admin |
                  <span class="text-weight-bold">Contraseña:</span> admin123
                </p>
              </div>

              <div class="form-footer q-mt-lg">
                <p class="footer-text">© 2025 Universidad LUTERANA</p>
                <p class="footer-text">Sistema de Gestión de Horas Sociales</p>
              </div>
            </div>
          </div>

        </div>
      </q-card>
    </div>
  </div>
</template>

<script lang="js">
import { defineComponent, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import auth from 'src/services/auth';

export default defineComponent({
  name: 'LoginPage',
  setup() {
    const router = useRouter();
    const $q = useQuasar();

    const form = ref({
      usuario: '',
      password: ''
    });

    const showPassword = ref(false);
    const rememberMe = ref(false);
    const loading = ref(false);

    const onSubmit = async () => {
      loading.value = true;
      try {
        await auth.login(form.value.usuario, form.value.password);
        $q.notify({
          type: 'positive',
          message: '¡Bienvenido!',
          caption: 'Inicio de sesión exitoso',
          icon: 'check_circle',
          position: 'top'
        });
        router.push('/proyectos');
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Error de autenticación',
          caption: error.message,
          icon: 'error',
          position: 'top'
        });
      } finally {
        loading.value = false;
      }
    };

    return { form, showPassword, rememberMe, loading, onSubmit };
  }
});
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #1e3a8a, #1e40af, #0891b2);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.background-circles {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.2;
  animation: pulse 4s ease-in-out infinite;
}

.circle-1 {
  top: 0;
  left: 0;
  width: 400px;
  height: 400px;
  background: #60a5fa;
}

.circle-2 {
  bottom: 0;
  right: 0;
  width: 400px;
  height: 400px;
  background: #22d3ee;
  animation-delay: 1s;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.2; }
  50% { transform: scale(1.1); opacity: 0.3; }
}

.main-container {
  width: 100%;
  max-width: 1200px;
  z-index: 1;
}

.login-main-card {
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  min-height: 650px;
  animation: fadeInUp 0.6s ease-out;
}

/* --- LADO IZQUIERDO --- */
.branding-section {
  background: linear-gradient(135deg, #f97316, #ea580c, #dc2626);
  padding: 60px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.branding-circles {
  position: absolute;
  inset: 0;
  opacity: 0.1;
}

.brand-circle {
  position: absolute;
  border: 4px solid white;
  border-radius: 50%;
}

.bc-1 { top: 40px; left: 40px; width: 130px; height: 130px; }
.bc-2 { bottom: 80px; right: 40px; width: 190px; height: 190px; }
.bc-3 { top: 50%; left: 25%; width: 100px; height: 100px; }

.branding-text {
  text-align: center;
  color: white;
}

.logo-container {
  background: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 24px;
  margin-bottom: 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.logo-uls {
  max-width: 280px;
  width: 100%;
  height: auto;
}

.welcome-text {
  margin: 32px 0;
  font-size: 18px;
  line-height: 1.6;
  font-weight: 600;
}

.progress-bar-container {
  margin-top: 48px;
  max-width: 300px;
  margin-inline: auto;
}

.progress-bar-bg {
  height: 4px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
}

.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #60a5fa, #34d399, #fbbf24, #f97316);
  border-radius: 4px;
  animation: progressPulse 2s ease-in-out infinite;
}

/* --- FORMULARIO --- */
.form-section {
  padding: 40px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-content {
  width: 100%;
  max-width: 450px;
}

.header-title {
  font-size: 30px;
  font-weight: 800;
  background: linear-gradient(135deg, #1e3a8a, #2563eb, #3b82f6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-transform: uppercase;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
}

.input-label {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
  margin-bottom: 6px;
}

.custom-input :deep(.q-field__control) {
  border-radius: 12px;
  border-width: 2px;
}

.login-button {
  background: linear-gradient(135deg, #2563eb, #1e40af);
  border-radius: 12px;
  padding: 12px 0;
  font-weight: 600;
  font-size: 16px;
  transition: all 0.3s;
}

.credentials-box {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 12px;
  padding: 16px;
}

.footer-text {
  font-size: 14px;
  color: #6b7280;
  margin: 4px 0;
}

/* --- RESPONSIVE --- */
@media (max-width: 1023px) {
  .login-layout {
    flex-direction: column-reverse !important;
  }

  .branding-section {
    min-height: 320px;
    padding: 40px 20px;
  }

  .form-section {
    padding: 40px 20px;
  }

  .logo-uls {
    max-width: 200px;
  }

  .welcome-text {
    font-size: 16px;
  }
}

@media (max-width: 599px) {
  .login-page {
    padding: 10px;
  }

  .logo-uls {
    max-width: 160px;
  }

  .header-title {
    font-size: 22px;
  }

  .form-title {
    font-size: 20px;
  }

  .branding-section {
    min-height: 280px;
  }
}
</style>
