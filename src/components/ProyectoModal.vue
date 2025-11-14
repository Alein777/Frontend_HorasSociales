<template>
  <q-card style="min-width: 800px; max-width: 900px">
    <!-- Header -->
    <q-card-section class="bg-primary text-white">
      <div class="row items-center">
        <div class="col">
          <div class="text-h6">Detalles del Proyecto</div>
        </div>
        <div class="col-auto">
          <q-btn icon="close" flat round dense @click="$emit('close')" />
        </div>
      </div>
    </q-card-section>

    <!-- Loading -->
    <q-linear-progress v-if="loading" indeterminate color="secondary" />

    <!-- Contenido -->
    <q-card-section v-if="!loading && proyecto" class="q-pa-lg">

      <!-- Información del Proyecto -->
      <div class="q-mb-lg">
        <div class="text-h6 text-primary q-mb-md">
          <q-icon name="assignment" size="24px" class="q-mr-sm" />
          Información del Proyecto
        </div>
        <q-card flat bordered class="q-pa-md bg-grey-1">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <div class="text-caption text-grey-7">Nombre del Proyecto</div>
              <div class="text-body1 text-weight-medium">{{ proyecto.nombre_proyecto }}</div>
            </div>
            <div class="col-6">
              <div class="text-caption text-grey-7">Ciclo</div>
              <q-badge color="primary" :label="proyecto.ciclo" />
            </div>
            <div class="col-6">
              <div class="text-caption text-grey-7">Fecha de Registro</div>
              <div class="text-body2">{{ formatDate(proyecto.fecha_registro) }}</div>
            </div>
          </div>
        </q-card>
      </div>

      <!-- Información de la Institución -->
      <div class="q-mb-lg">
        <div class="text-h6 text-primary q-mb-md">
          <q-icon name="business" size="24px" class="q-mr-sm" />
          Institución
        </div>
        <q-card flat bordered class="q-pa-md bg-grey-1">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <div class="text-caption text-grey-7">Nombre</div>
              <div class="text-body1 text-weight-medium">{{ proyecto.institucion }}</div>
            </div>
            <div class="col-12" v-if="proyecto.direccion">
              <div class="text-caption text-grey-7">Dirección</div>
              <div class="text-body2">{{ proyecto.direccion }}</div>
            </div>
            <div class="col-6" v-if="proyecto.telefono">
              <div class="text-caption text-grey-7">Teléfono</div>
              <div class="text-body2">
                <q-icon name="phone" size="18px" class="q-mr-xs" />
                {{ proyecto.telefono }}
              </div>
            </div>
            <div class="col-6">
              <div class="text-caption text-grey-7">Departamento</div>
              <div class="text-body2">
                <q-icon name="location_on" size="18px" class="q-mr-xs" />
                {{ proyecto.departamento }}
              </div>
            </div>
          </div>
        </q-card>
      </div>

      <!-- Estudiantes Participantes -->
      <div class="q-mb-lg">
        <div class="text-h6 text-primary q-mb-md">
          <q-icon name="group" size="24px" class="q-mr-sm" />
          Estudiantes Participantes ({{ proyecto.estudiantes?.length || 0 }})
        </div>
        <q-card flat bordered class="q-pa-md bg-grey-1">
          <div v-if="proyecto.estudiantes && proyecto.estudiantes.length > 0" class="q-gutter-sm">
            <q-card
              v-for="(estudiante, index) in proyecto.estudiantes"
              :key="index"
              flat
              bordered
              class="bg-white"
            >
              <q-card-section class="row items-center">
                <div class="col-auto q-mr-md">
                  <q-avatar color="secondary" text-color="white" size="40px">
                    {{ index + 1 }}
                  </q-avatar>
                </div>
                <div class="col">
                  <div class="text-body1 text-weight-medium">
                    {{ estudiante.nombre_completo || 'Sin nombre' }}
                    <q-badge v-if="index === 0" color="orange" label="Responsable" class="q-ml-sm" />
                  </div>
                  <div class="text-caption text-grey-7">
                    Carnet: {{ estudiante.carnet }} | Código: {{ estudiante.codigo_estudiante }}
                  </div>
                </div>
              </q-card-section>
            </q-card>
          </div>
          <div v-else class="text-center text-grey-7 q-pa-md">
            No hay estudiantes registrados
          </div>
        </q-card>
      </div>

      <!-- Documentos Adjuntos -->
      <div class="q-mb-lg">
        <div class="text-h6 text-primary q-mb-md">
          <q-icon name="attach_file" size="24px" class="q-mr-sm" />
          Documentos Adjuntos
        </div>
        <q-card flat bordered class="q-pa-md bg-grey-1">
          <div v-if="proyecto.documentos && proyecto.documentos.length > 0" class="q-gutter-sm">
            <q-item
              v-for="doc in proyecto.documentos"
              :key="doc.id"
              clickable
              class="bg-white rounded-borders"
            >
              <q-item-section avatar>
                <q-icon name="description" color="primary" size="32px" />
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ doc.nombre_archivo }}</q-item-label>
                <q-item-label caption>
                  {{ formatFileSize(doc.tamanio) }} | {{ formatDate(doc.uploaded_at) }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="download"
                  @click="downloadDocumento(doc.id)"
                >
                  <q-tooltip>Descargar</q-tooltip>
                </q-btn>
              </q-item-section>
            </q-item>
          </div>
          <div v-else class="text-center text-grey-7 q-pa-md">
            <q-icon name="folder_open" size="48px" color="grey-5" />
            <div class="q-mt-sm">No hay documentos adjuntos</div>
          </div>
        </q-card>
      </div>

      <!-- Observaciones -->
      <div v-if="proyecto.observaciones" class="q-mb-lg">
        <div class="text-h6 text-primary q-mb-md">
          <q-icon name="notes" size="24px" class="q-mr-sm" />
          Observaciones
        </div>
        <q-card flat bordered class="q-pa-md bg-grey-1">
          <div class="text-body2">{{ proyecto.observaciones }}</div>
        </q-card>
      </div>

    </q-card-section>

    <!-- Sin datos -->
    <q-card-section v-else-if="!loading && !proyecto" class="text-center q-pa-lg">
      <q-icon name="error_outline" size="48px" color="grey-5" />
      <div class="text-grey-7 q-mt-sm">No se pudo cargar la información del proyecto</div>
    </q-card-section>

    <!-- Acciones -->
    <q-card-actions align="right" class="q-pa-md bg-grey-2">
      <q-btn
        flat
        label="Cerrar"
        color="grey-7"
        @click="$emit('close')"
      />
      <q-btn
        unelevated
        label="Editar Proyecto"
        color="secondary"
        icon="edit"
        @click="$emit('edit', proyecto)"
      />
    </q-card-actions>
  </q-card>
</template>

<script>
import { defineComponent, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import api from 'src/services/api';

export default defineComponent({
  name: 'ProyectoModal',

  props: {
    proyectoId: {
      type: Number,
      required: true
    }
  },

  emits: ['close', 'edit'],

  setup(props) {
    const $q = useQuasar();
    const loading = ref(false);
    const proyecto = ref(null);

    const fetchProyecto = async () => {
      if (!props.proyectoId) return;

      loading.value = true;
      try {
        const response = await api.getProyecto(props.proyectoId);
        proyecto.value = response.data.data;
      } catch (error) {
        console.error('Error al cargar proyecto:', error);
        $q.notify({
          type: 'negative',
          message: 'Error al cargar los detalles del proyecto',
          caption: error.message
        });
      } finally {
        loading.value = false;
      }
    };

    const formatDate = (date) => {
      if (!date) return 'N/A';
      return new Date(date).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    };

    const formatFileSize = (bytes) => {
      if (!bytes) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const downloadDocumento = (id) => {
      const url = api.getDocumentoDownloadUrl(id);
      window.open(url, '_blank');
    };

    watch(() => props.proyectoId, () => {
      fetchProyecto();
    }, { immediate: true });

    return {
      loading,
      proyecto,
      formatDate,
      formatFileSize,
      downloadDocumento
    };
  }
});
</script>

<style scoped lang="scss">
.q-item {
  border: 1px solid $grey-4;
  transition: all 0.2s;

  &:hover {
    border-color: $primary;
    transform: translateX(4px);
  }
}
</style>
