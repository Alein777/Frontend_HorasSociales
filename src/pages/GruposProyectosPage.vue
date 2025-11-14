<template>
  <q-page class="q-pa-md">
    <!-- Header -->
    <div class="page-header q-mb-lg">
      <div>
        <h4 class="text-h4 text-weight-bold q-my-none text-primary">
          Grupos de Proyectos
        </h4>
        <p class="text-grey-7 q-mt-sm q-mb-none">
          Seguimiento y bitácora de proyectos de servicio social
        </p>
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-md">
      <q-card-section>
        <div class="row q-col-gutter-md items-center">
          <div class="col-12 col-md-3">
            <q-select
              v-model="filtroEstado"
              outlined
              dense
              label="Estado del Proyecto"
              :options="['Todos', 'En proceso', 'Finalizado', 'Rechazado']"
              @update:model-value="fetchProyectos"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-select
              v-model="filtroCiclo"
              outlined
              dense
              label="Ciclo"
              :options="ciclosOptions"
              clearable
              @update:model-value="fetchProyectos"
            />
          </div>
          <div class="col-12 col-md">
            <q-input
              v-model="search"
              outlined
              dense
              placeholder="Buscar proyecto o estudiante..."
              @update:model-value="fetchProyectos"
            >
              <template v-slot:prepend>
                <q-icon name="search" />
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-auto">
            <q-btn
              color="positive"
              icon="download"
              label="Exportar"
              unelevated
              @click="showExportDialog"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Tabla de proyectos -->
    <q-card>
      <q-table
        :rows="proyectos"
        :columns="columns"
        row-key="id"
        :loading="loading"
        :pagination="pagination"
        binary-state-sort
        flat
      >
        <!-- Columna de Estado -->
        <template v-slot:body-cell-estado="props">
          <q-td :props="props">
            <q-badge
              :color="getEstadoColor(props.row.estado)"
              :label="props.row.estado"
            />
          </q-td>
        </template>

        <!-- Columna de Acciones -->
        <template v-slot:body-cell-acciones="props">
          <q-td :props="props">
            <q-btn
              flat
              dense
              round
              color="primary"
              icon="visibility"
              @click="verDetalles(props.row)"
            >
              <q-tooltip>Ver detalles y bitácora</q-tooltip>
            </q-btn>
            <q-btn
              flat
              dense
              round
              color="secondary"
              icon="edit_note"
              @click="cambiarEstado(props.row)"
            >
              <q-tooltip>Cambiar estado</q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Dialog de Exportar -->
    <q-dialog v-model="showExportDialogVisible" persistent>
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6">Exportar datos</div>
        </q-card-section>

        <q-card-section>
          <div class="text-subtitle2 q-mb-md">¿Qué desea exportar?</div>
          
          <q-option-group
            v-model="exportOption"
            :options="[
              { label: 'Solo proyectos visibles en la tabla actual', value: 'filtered' },
              { label: 'Todos los proyectos de la base de datos', value: 'all' }
            ]"
            color="primary"
            type="radio"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn 
            flat 
            label="Cancelar" 
            color="grey-7" 
            v-close-popup 
          />
          <q-btn
            unelevated
            label="Exportar"
            color="positive"
            icon="download"
            @click="executeExport"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Dialog de Detalles y Bitácora -->
    <q-dialog v-model="showDetailDialog" persistent maximized>
      <q-card>
        <q-card-section class="row items-center bg-primary text-white">
          <div class="text-h6">Detalles del Proyecto y Bitácora</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pa-lg" style="max-height: calc(100vh - 100px); overflow-y: auto;">
          <div v-if="selectedProyecto" class="row q-col-gutter-lg">
            <!-- Columna Izquierda: Información del Proyecto -->
            <div class="col-12 col-md-6">
              <!-- Información básica -->
              <q-card flat bordered class="q-mb-md">
                <q-card-section class="bg-grey-2">
                  <div class="text-h6 text-primary">Información del Proyecto</div>
                </q-card-section>
                <q-card-section>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="label">Nombre:</span>
                      <span class="value">{{ selectedProyecto.nombre_proyecto }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">Estado:</span>
                      <q-badge :color="getEstadoColor(selectedProyecto.estado)" :label="selectedProyecto.estado" />
                    </div>
                    <div class="info-item">
                      <span class="label">Ciclo:</span>
                      <span class="value">{{ selectedProyecto.ciclo }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">Fecha de Registro:</span>
                      <span class="value">{{ formatDate(selectedProyecto.fecha_registro) }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">Encargado:</span>
                      <span class="value">{{ selectedProyecto.encargado }}</span>
                    </div>
                  </div>
                </q-card-section>
              </q-card>

              <!-- Institución -->
              <q-card flat bordered class="q-mb-md">
                <q-card-section class="bg-grey-2">
                  <div class="text-h6 text-primary">Institución</div>
                </q-card-section>
                <q-card-section>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="label">Nombre:</span>
                      <span class="value">{{ selectedProyecto.institucion }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">Tipo:</span>
                      <span class="value">{{ selectedProyecto.tipo_entidad }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">Ubicación:</span>
                      <span class="value">{{ selectedProyecto.municipio }}, {{ selectedProyecto.departamento }}</span>
                    </div>
                    <div class="info-item" v-if="selectedProyecto.telefono">
                      <span class="label">Teléfono:</span>
                      <span class="value">{{ selectedProyecto.telefono }}</span>
                    </div>
                  </div>
                </q-card-section>
              </q-card>

              <!-- Estudiantes -->
              <q-card flat bordered>
                <q-card-section class="bg-grey-2">
                  <div class="text-h6 text-primary"> Estudiantes Participantes</div>
                </q-card-section>
                <q-card-section>
                  <q-list bordered separator>
                    <q-item v-for="(estudiante, idx) in selectedProyecto.estudiantes" :key="idx">
                      <q-item-section avatar>
                        <q-avatar :color="estudiante.genero === 'Masculino' ? 'blue' : 'pink'" text-color="white">
                          {{ idx + 1 }}
                        </q-avatar>
                      </q-item-section>
                      <q-item-section>
                        <q-item-label>{{ estudiante.nombre_completo }}</q-item-label>
                        <q-item-label caption>
                          Carnet: {{ estudiante.carnet }} | {{ estudiante.carrera }} | {{ estudiante.genero }}
                        </q-item-label>
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-card-section>
              </q-card>
            </div>

            <!-- Columna Derecha: Bitácora -->
            <div class="col-12 col-md-6">
              <q-card flat bordered>
                <q-card-section class="bg-grey-2">
                  <div class="text-h6 text-primary"> Bitácora de Observaciones</div>
                </q-card-section>

                <!-- Formulario para nueva observación -->
                <q-card-section class="bg-blue-1">
                  <div class="text-subtitle2 q-mb-sm">Agregar nueva observación:</div>
                  <q-input
                    v-model="nuevaObservacion"
                    outlined
                    type="textarea"
                    rows="3"
                    placeholder="Escriba su observación aquí..."
                    bg-color="white"
                  />
                  <q-btn
                    color="primary"
                    label="Guardar Observación"
                    icon="add"
                    unelevated
                    class="q-mt-sm full-width"
                    :loading="savingObservacion"
                    :disable="!nuevaObservacion"
                    @click="guardarObservacion"
                  />
                </q-card-section>

                <!-- Lista de observaciones -->
                <q-card-section>
                  <q-timeline color="primary" v-if="observaciones.length > 0">
                    <q-timeline-entry
                      v-for="obs in observaciones"
                      :key="obs.id"
                      :subtitle="formatDateTime(obs.created_at)"
                      :body="obs.observacion"
                    >
                      <template v-slot:title>
                        <div class="text-weight-medium">{{ obs.usuario }}</div>
                      </template>
                    </q-timeline-entry>
                  </q-timeline>

                  <div v-else class="text-center text-grey-6 q-py-xl">
                    <q-icon name="speaker_notes_off" size="48px" />
                    <div class="q-mt-sm">No hay observaciones registradas</div>
                  </div>
                </q-card-section>
              </q-card>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Dialog para cambiar estado -->
    <q-dialog v-model="showEstadoDialog" persistent>
      <q-card style="min-width: 400px">
        <q-card-section class="row items-center bg-primary text-white">
          <div class="text-h6">Cambiar Estado del Proyecto</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section>
          <div class="text-subtitle2 q-mb-md">
            Proyecto: <strong>{{ selectedProyecto?.nombre_proyecto }}</strong>
          </div>

          <q-select
            v-model="nuevoEstado"
            outlined
            label="Nuevo Estado *"
            :options="['En proceso', 'Finalizado', 'Rechazado']"
            :rules="[val => !!val || 'Seleccione un estado']"
          >
            <template v-slot:prepend>
              <q-icon name="flag" />
            </template>
          </q-select>

          <q-input
            v-model="motivoCambio"
            outlined
            type="textarea"
            rows="3"
            label="Motivo del cambio"
            hint="Esta observación se agregará automáticamente a la bitácora"
            class="q-mt-md"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            label="Guardar Cambio"
            color="primary"
            :loading="savingEstado"
            :disable="!nuevoEstado"
            @click="guardarCambioEstado"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import api from 'src/services/api';

export default defineComponent({
  name: 'GruposProyectosPage',

  setup() {
    const $q = useQuasar();

    const proyectos = ref([]);
    const loading = ref(false);
    const search = ref('');
    const filtroEstado = ref('Todos');
    const filtroCiclo = ref(null);

    const showDetailDialog = ref(false);
    const showEstadoDialog = ref(false);
    const showExportDialogVisible = ref(false);
    const exportOption = ref('filtered');
    
    const selectedProyecto = ref(null);
    const observaciones = ref([]);
    const nuevaObservacion = ref('');
    const savingObservacion = ref(false);

    const nuevoEstado = ref(null);
    const motivoCambio = ref('');
    const savingEstado = ref(false);

    const pagination = ref({
      page: 1,
      rowsPerPage: 10,
      rowsNumber: 0
    });

    const ciclosOptions = ['I-2025', 'II-2024', 'I-2024', 'II-2023'];

    const columns = [
      {
        name: 'nombre_proyecto',
        label: 'Proyecto',
        align: 'left',
        field: 'nombre_proyecto',
        sortable: true
      },
      {
        name: 'institucion',
        label: 'Institución',
        align: 'left',
        field: 'institucion',
        sortable: true
      },
      {
        name: 'ciclo',
        label: 'Ciclo',
        align: 'center',
        field: 'ciclo',
        sortable: true
      },
      {
        name: 'estado',
        label: 'Estado',
        align: 'center',
        field: 'estado',
        sortable: true
      },
      {
        name: 'total_estudiantes',
        label: 'Estudiantes',
        align: 'center',
        field: 'total_estudiantes'
      },
      {
        name: 'acciones',
        label: 'Acciones',
        align: 'center'
      }
    ];

    const getEstadoColor = (estado) => {
      const colors = {
        'En proceso': 'orange',
        'Finalizado': 'green',
        'Rechazado': 'red'
      };
      return colors[estado] || 'grey';
    };

    const fetchProyectos = async () => {
      loading.value = true;
      try {
        const params = {
          search: search.value,
          ciclo: filtroCiclo.value
        };

        if (filtroEstado.value !== 'Todos') {
          params.estado = filtroEstado.value;
        }

        const response = await api.getProyectos(params);
        proyectos.value = response.data.data;
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Error al cargar proyectos',
          caption: error.message
        });
      } finally {
        loading.value = false;
      }
    };

    const fetchObservaciones = async (proyectoId) => {
      try {
        const response = await api.getObservaciones(proyectoId);
        observaciones.value = response.data.data;
      } catch (error) {
        console.error('Error al cargar observaciones:', error);
      }
    };

    const verDetalles = async (proyecto) => {
      try {
        const response = await api.getProyecto(proyecto.id);
        selectedProyecto.value = response.data.data;
        await fetchObservaciones(proyecto.id);
        showDetailDialog.value = true;
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Error al cargar detalles',
          caption: error.message
        });
      }
    };

    const guardarObservacion = async () => {
      if (!nuevaObservacion.value.trim()) return;

      savingObservacion.value = true;
      try {
        await api.createObservacion(selectedProyecto.value.id, {
          observacion: nuevaObservacion.value
        });

        $q.notify({
          type: 'positive',
          message: 'Observación guardada exitosamente'
        });

        nuevaObservacion.value = '';
        await fetchObservaciones(selectedProyecto.value.id);
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Error al guardar observación',
          caption: error.message
        });
      } finally {
        savingObservacion.value = false;
      }
    };

    const cambiarEstado = (proyecto) => {
      selectedProyecto.value = proyecto;
      nuevoEstado.value = proyecto.estado;
      motivoCambio.value = '';
      showEstadoDialog.value = true;
    };

    const guardarCambioEstado = async () => {
      savingEstado.value = true;
      try {
        await api.updateEstadoProyecto(selectedProyecto.value.id, {
          estado: nuevoEstado.value,
          observacion: motivoCambio.value || `Estado cambiado a: ${nuevoEstado.value}`
        });

        $q.notify({
          type: 'positive',
          message: 'Estado actualizado exitosamente'
        });

        showEstadoDialog.value = false;
        await fetchProyectos();
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Error al actualizar estado',
          caption: error.message
        });
      } finally {
        savingEstado.value = false;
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

    const formatDateTime = (datetime) => {
      if (!datetime) return '';
      const date = new Date(datetime);
      return date.toLocaleString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    // Mostrar diálogo de exportar
    const showExportDialog = () => {
      exportOption.value = 'filtered';
      showExportDialogVisible.value = true;
    };

    // Ejecutar exportación
    const executeExport = async () => {
      showExportDialogVisible.value = false;
      
      try {
        let datosParaExportar = [];

        // Si elige "all", hacer petición al API sin filtros
        if (exportOption.value === 'all') {
          loading.value = true;
          const response = await api.getProyectos({});
          datosParaExportar = response.data.data;
          loading.value = false;
        } else {
          // Usar los proyectos actuales en la tabla
          datosParaExportar = proyectos.value;
        }

        if (datosParaExportar.length === 0) {
          $q.notify({
            type: 'warning',
            message: 'No hay proyectos para exportar',
            icon: 'warning'
          });
          return;
        }

        // Importar librería XLSX dinámicamente
        import('xlsx').then(XLSX => {
          // Preparar datos para exportar
          const dataFormateada = datosParaExportar.map((proyecto, index) => ({
            'No.': index + 1,
            'Nombre del Proyecto': proyecto.nombre_proyecto,
            'Institución': proyecto.institucion,
            'Departamento': proyecto.departamento,
            'Ciclo': proyecto.ciclo,
            'Estado': proyecto.estado,
            'Fecha de Registro': formatDate(proyecto.fecha_registro),
            'Total Estudiantes': proyecto.total_estudiantes || 0,
            'Encargado': proyecto.encargado || 'N/A',
            'Teléfono': proyecto.telefono || 'N/A'
          }));

          // Crear libro de Excel
          const worksheet = XLSX.utils.json_to_sheet(dataFormateada);
          const workbook = XLSX.utils.book_new();

          // Configurar estilos de columna
          const columnWidths = [
            { wch: 5 },  // No.
            { wch: 45 }, // Nombre del Proyecto
            { wch: 35 }, // Institución
            { wch: 18 }, // Departamento
            { wch: 12 }, // Ciclo
            { wch: 15 }, // Estado
            { wch: 18 }, // Fecha
            { wch: 15 }, // Estudiantes
            { wch: 30 }, // Encargado
            { wch: 12 }  // Teléfono
          ];
          worksheet['!cols'] = columnWidths;

          // Agregar la hoja al libro
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Grupos de Proyectos');

          // Generar nombre de archivo con fecha y hora
          const ahora = new Date();
          const fecha = ahora.toISOString().split('T')[0];
          const hora = ahora.toTimeString().split(' ')[0].replace(/:/g, '-');
          const tipoExport = exportOption.value === 'all' ? 'Completo' : 'Filtrado';
          const nombreArchivo = `GruposProyectos_${tipoExport}_${fecha}_${hora}.xlsx`;

          // Descargar archivo
          XLSX.writeFile(workbook, nombreArchivo);

          $q.notify({
            type: 'positive',
            message: `✅ ${datosParaExportar.length} proyectos exportados exitosamente`,
            caption: nombreArchivo,
            icon: 'download',
            timeout: 3000
          });
        }).catch(error => {
          console.error('Error al cargar librería XLSX:', error);
          $q.notify({
            type: 'negative',
            message: 'Error al cargar módulo de exportación',
            caption: 'Intente nuevamente'
          });
        });

      } catch (error) {
        console.error('Error al exportar:', error);
        loading.value = false;
        $q.notify({
          type: 'negative',
          message: 'Error al exportar datos',
          caption: error.message,
          icon: 'error'
        });
      }
    };

    onMounted(() => {
      fetchProyectos();
    });

    return {
      proyectos,
      loading,
      search,
      filtroEstado,
      filtroCiclo,
      showDetailDialog,
      showEstadoDialog,
      showExportDialogVisible,
      exportOption,
      selectedProyecto,
      observaciones,
      nuevaObservacion,
      savingObservacion,
      nuevoEstado,
      motivoCambio,
      savingEstado,
      pagination,
      columns,
      ciclosOptions,
      getEstadoColor,
      fetchProyectos,
      verDetalles,
      guardarObservacion,
      cambiarEstado,
      guardarCambioEstado,
      formatDate,
      formatDateTime,
      showExportDialog,
      executeExport
    };
  }
});
</script>

<style scoped lang="scss">
.page-header {
  border-bottom: 2px solid $grey-3;
  padding-bottom: 16px;
}

.info-grid {
  display: grid;
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;

  .label {
    font-size: 12px;
    color: $grey-7;
    font-weight: 500;
  }

  .value {
    font-size: 14px;
    color: $grey-9;
  }
}
</style>