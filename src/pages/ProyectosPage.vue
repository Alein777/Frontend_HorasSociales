<template>
  <q-page class="q-pa-md">
    <!-- Header -->
    <div class="page-header q-mb-lg">
      <div>
        <h4 :class="$q.screen.lt.md ? 'text-h5' : 'text-h4'" class="text-weight-bold q-my-none text-primary">
          Sistema de Gestión de Horas Sociales
        </h4>
        <p class="text-grey-7 q-mt-sm q-mb-none">
          Administración y seguimiento de proyectos de servicio social
        </p>
      </div>
    </div>

    <!-- Estadísticas -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card">
          <q-card-section class="row items-center">
            <div class="stat-icon bg-positive">
              <q-icon name="check_circle" size="32px" color="white" />
            </div>
            <div class="col q-ml-md">
              <div class="text-caption text-grey-7">Proyectos Finalizados</div>
              <div class="text-h5 text-weight-bold">{{ stats.proyectos_finalizados }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card">
          <q-card-section class="row items-center">
            <div class="stat-icon bg-orange">
              <q-icon name="pending" size="32px" color="white" />
            </div>
            <div class="col q-ml-md">
              <div class="text-caption text-grey-7">Proyectos en Curso</div>
              <div class="text-h5 text-weight-bold">{{ stats.proyectos_en_curso }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card">
          <q-card-section class="row items-center">
            <div class="stat-icon bg-secondary">
              <q-icon name="group" size="32px" color="white" />
            </div>
            <div class="col q-ml-md">
              <div class="text-caption text-grey-7">Estudiantes Activos</div>
              <div class="text-h5 text-weight-bold">{{ stats.estudiantes_activos }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="col-12 col-sm-6 col-md-3">
        <q-card class="stat-card">
          <q-card-section class="row items-center">
            <div class="stat-icon bg-primary">
              <q-icon name="location_on" size="32px" color="white" />
            </div>
            <div class="col q-ml-md">
              <div class="text-caption text-grey-7">Departamentos</div>
              <div class="text-h5 text-weight-bold">{{ stats.total_departamentos }}</div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Barra de acciones y filtros -->
    <q-card class="q-mb-md">
      <q-card-section>
        <div class="row q-col-gutter-md items-center">
          <!-- Botones de acción -->
          <div class="col-12 col-md-auto">
            <q-btn
              color="secondary"
              icon="add"
              :label="$q.screen.gt.xs ? 'Nuevo Proyecto' : ''"
              unelevated
              @click="openFormDialog()"
            >
              <q-tooltip v-if="$q.screen.xs">Nuevo Proyecto</q-tooltip>
            </q-btn>
            <q-btn
              color="positive"
              icon="download"
              :label="$q.screen.gt.xs ? 'Exportar' : ''"
              unelevated
              class="q-ml-sm"
              @click="exportData"
            >
              <q-tooltip v-if="$q.screen.xs">Exportar</q-tooltip>
            </q-btn>
          </div>

          <!-- Búsqueda -->
          <div class="col-12 col-md">
            <q-input
              v-model="search"
              outlined
              dense
              placeholder="Buscar proyectos, estudiantes, instituciones..."
              @update:model-value="fetchProyectos"
            >
              <template v-slot:prepend>
                <q-icon name="search" />
              </template>
              <template v-slot:append v-if="search">
                <q-icon
                  name="close"
                  class="cursor-pointer"
                  @click="search = ''; fetchProyectos()"
                />
              </template>
            </q-input>
          </div>

          <!-- Botón de filtros -->
          <div class="col-12 col-md-auto">
            <q-btn
              outline
              color="primary"
              icon="filter_list"
              :label="$q.screen.gt.xs ? 'Filtros' : ''"
              @click="showFilters = !showFilters"
            >
              <q-tooltip v-if="$q.screen.xs">Filtros</q-tooltip>
            </q-btn>
          </div>
        </div>

        <!-- Panel de filtros -->
        <q-slide-transition>
          <div v-show="showFilters" class="q-mt-md q-pt-md" style="border-top: 1px solid #eee">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-4">
                <q-select
                  v-model="filters.ciclo"
                  outlined
                  dense
                  label="Ciclo"
                  :options="ciclosOptions"
                  clearable
                  @update:model-value="fetchProyectos"
                />
              </div>
              <div class="col-12 col-sm-4">
                <q-select
                  v-model="filters.departamento"
                  outlined
                  dense
                  label="Departamento"
                  :options="departamentosOptions"
                  clearable
                  @update:model-value="fetchProyectos"
                />
              </div>
              <div class="col-12 col-sm-4">
                <q-btn
                  flat
                  color="grey-7"
                  label="Limpiar filtros"
                  @click="clearFilters"
                />
              </div>
            </div>
          </div>
        </q-slide-transition>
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
        @request="onRequest"
        binary-state-sort
        :grid="$q.screen.lt.md"
      >
        <!-- Columna de Proyecto -->
        <template v-slot:body-cell-nombre_proyecto="props">
          <q-td :props="props">
            <div class="text-weight-medium">{{ props.row.nombre_proyecto }}</div>
            <div class="text-caption text-grey-7">{{ formatDate(props.row.fecha_registro) }}</div>
          </q-td>
        </template>

        <!-- Columna de Institución -->
        <template v-slot:body-cell-institucion="props">
          <q-td :props="props">
            <div>{{ props.row.institucion }}</div>
            <div class="text-caption text-grey-7">{{ props.row.telefono }}</div>
          </q-td>
        </template>

        <!-- Columna de Ciclo -->
        <template v-slot:body-cell-ciclo="props">
          <q-td :props="props">
            <q-badge color="primary" :label="props.row.ciclo" />
          </q-td>
        </template>

        <!-- Columna de Estudiantes -->
        <template v-slot:body-cell-total_estudiantes="props">
          <q-td :props="props">
            <q-chip color="grey-3" text-color="grey-8" size="sm">
              <q-icon name="group" size="18px" class="q-mr-xs" />
              {{ props.row.total_estudiantes || 0 }}
            </q-chip>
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
              @click="viewProyecto(props.row.id)"
            >
              <q-tooltip>Ver detalles</q-tooltip>
            </q-btn>
            <q-btn
              flat
              dense
              round
              color="positive"
              icon="edit"
              @click="openFormDialog(props.row)"
            >
              <q-tooltip>Editar</q-tooltip>
            </q-btn>
            <q-btn
              flat
              dense
              round
              color="negative"
              icon="delete"
              @click="confirmDelete(props.row)"
            >
              <q-tooltip>Eliminar</q-tooltip>
            </q-btn>
          </q-td>
        </template>

        <!-- Vista de tarjetas para móvil -->
        <template v-slot:item="props">
          <div class="q-pa-xs col-xs-12 col-sm-6">
            <q-card class="proyecto-card">
              <q-card-section>
                <!-- Nombre del proyecto -->
                <div class="text-weight-bold text-h6 q-mb-sm">
                  {{ props.row.nombre_proyecto }}
                </div>
                
                <!-- Información básica -->
                <div class="text-grey-7 q-mb-xs">
                  <q-icon name="business" size="16px" class="q-mr-xs" />
                  {{ props.row.institucion }}
                </div>
                
                <div class="text-grey-7 q-mb-xs">
                  <q-icon name="location_on" size="16px" class="q-mr-xs" />
                  {{ props.row.departamento }}
                </div>
                
                <div class="text-grey-7 q-mb-sm">
                  <q-icon name="phone" size="16px" class="q-mr-xs" />
                  {{ props.row.telefono }}
                </div>

                <!-- Badges -->
                <div class="row q-gutter-xs q-mb-md">
                  <q-badge color="primary" :label="props.row.ciclo" />
                  <q-chip color="grey-3" text-color="grey-8" size="sm">
                    <q-icon name="group" size="16px" class="q-mr-xs" />
                    {{ props.row.total_estudiantes || 0 }}
                  </q-chip>
                </div>

                <!-- Fecha -->
                <div class="text-caption text-grey-6 q-mb-md">
                  Registrado: {{ formatDate(props.row.fecha_registro) }}
                </div>
              </q-card-section>

              <q-separator />

              <!-- Acciones -->
              <q-card-actions align="center">
                <q-btn
                  flat
                  dense
                  color="primary"
                  icon="visibility"
                  label="Ver"
                  size="sm"
                  @click="viewProyecto(props.row.id)"
                />
                <q-btn
                  flat
                  dense
                  color="positive"
                  icon="edit"
                  label="Editar"
                  size="sm"
                  @click="openFormDialog(props.row)"
                />
                <q-btn
                  flat
                  dense
                  color="negative"
                  icon="delete"
                  label="Eliminar"
                  size="sm"
                  @click="confirmDelete(props.row)"
                />
              </q-card-actions>
            </q-card>
          </div>
        </template>

        <!-- Sin datos -->
        <template v-slot:no-data>
          <div class="full-width row flex-center q-gutter-sm q-pa-lg">
            <q-icon name="warning" size="2em" color="grey-5" />
            <span class="text-grey-7">No se encontraron proyectos</span>
          </div>
        </template>
      </q-table>
    </q-card>

    <!-- Dialog para formulario -->
    <q-dialog v-model="showFormDialog" persistent :maximized="$q.screen.lt.md">
      <q-card :style="$q.screen.gt.sm ? 'min-width: 700px; max-width: 900px' : 'width: 100%'">
        <q-card-section class="row items-center bg-primary text-white">
          <div class="text-h6">{{ formMode === 'create' ? 'Nuevo Proyecto' : 'Editar Proyecto' }}</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pt-md">
          <proyecto-form
            :proyecto="selectedProyecto"
            :mode="formMode"
            @save="onSaveProyecto"
            @cancel="showFormDialog = false"
          />
        </q-card-section>
      </q-card>
    </q-dialog>

    <!-- Dialog para ver detalles -->
    <q-dialog v-model="showDetailDialog" :maximized="$q.screen.lt.md">
      <proyecto-modal
        :proyecto-id="selectedProyectoId"
        @close="showDetailDialog = false"
        @edit="editFromModal"
      />
    </q-dialog>
  </q-page>
</template>

<script>
import { defineComponent, ref, onMounted, computed } from 'vue';
import { useQuasar } from 'quasar';
import api from 'src/services/api';
import StatsCards from 'components/StatsCards.vue';
import ProyectoForm from 'components/ProyectoForm.vue';
import ProyectoModal from 'components/ProyectoModal.vue';

export default defineComponent({
  name: 'ProyectosPage',

  components: {
    StatsCards,
    ProyectoForm,
    ProyectoModal
  },

  setup() {
    const $q = useQuasar();

    // Estados
    const proyectos = ref([]);
    const loading = ref(false);
    const search = ref('');
    const showFilters = ref(false);
    const showFormDialog = ref(false);
    const showDetailDialog = ref(false);
    const selectedProyecto = ref(null);
    const selectedProyectoId = ref(null);
    const formMode = ref('create');

    const filters = ref({
      ciclo: null,
      departamento: null
    });

    const stats = ref({
      proyectos_finalizados: 0,
      proyectos_en_curso: 0,
      estudiantes_activos: 0,
      total_departamentos: 0
    });

    const pagination = ref({
      page: 1,
      rowsPerPage: 10,
      rowsNumber: 0
    });

    // Opciones para filtros
    const ciclosOptions = ['I-2025', 'II-2024', 'I-2024', 'II-2023'];
    const departamentosOptions = [
      'San Salvador',
      'Santa Ana',
      'San Miguel',
      'La Libertad',
      'Sonsonate',
      'Usulután'
    ];

    // Columnas de la tabla
    const columns = [
      {
        name: 'nombre_proyecto',
        required: true,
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
        name: 'departamento',
        label: 'Departamento',
        align: 'left',
        field: 'departamento',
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
        name: 'total_estudiantes',
        label: 'Estudiantes',
        align: 'center',
        field: 'total_estudiantes',
        sortable: true
      },
      {
        name: 'acciones',
        label: 'Acciones',
        align: 'center',
        field: 'acciones'
      }
    ];

    // Estadísticas computadas
    const statistics = computed(() => [
      {
        label: 'Proyectos Finalizados',
        value: stats.value.proyectos_finalizados || 0,
        icon: 'check_circle',
        color: 'positive'
      },
      {
        label: 'Proyectos en Curso',
        value: stats.value.proyectos_en_curso || 0,
        icon: 'pending',
        color: 'orange'
      },
      {
        label: 'Estudiantes Activos',
        value: stats.value.estudiantes_activos || 0,
        icon: 'group',
        color: 'secondary'
      },
      {
        label: 'Departamentos',
        value: stats.value.total_departamentos || 0,
        icon: 'location_on',
        color: 'primary'
      }
    ]);

    // Métodos
    const fetchProyectos = async () => {
      loading.value = true;
      try {
        const params = {
          search: search.value,
          ciclo: filters.value.ciclo,
          departamento: filters.value.departamento
        };

        const response = await api.getProyectos(params);
        proyectos.value = response.data.data;
        pagination.value.rowsNumber = response.data.total;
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

    const fetchStats = async () => {
      try {
        const response = await api.getStats();
        stats.value = response.data.data;
      } catch (error) {
        console.error('Error al cargar estadísticas:', error);
      }
    };

    const onRequest = (props) => {
      pagination.value = props.pagination;
      fetchProyectos();
    };

    const openFormDialog = async (proyecto = null) => {
      if (proyecto) {
        // Cargar proyecto completo con documentos
        try {
          const response = await api.getProyecto(proyecto.id);
          selectedProyecto.value = response.data.data;
          formMode.value = 'edit';
        } catch (error) {
          $q.notify({
            type: 'negative',
            message: 'Error al cargar proyecto',
            caption: error.message
          });
          return;
        }
      } else {
        selectedProyecto.value = null;
        formMode.value = 'create';
      }
      showFormDialog.value = true;
    };

    const viewProyecto = (id) => {
      selectedProyectoId.value = id;
      showDetailDialog.value = true;
    };

    const editFromModal = (proyecto) => {
      showDetailDialog.value = false;
      openFormDialog(proyecto);
    };

    const onSaveProyecto = async () => {
      showFormDialog.value = false;
      await fetchProyectos();
      await fetchStats();

      $q.notify({
        type: 'positive',
        message: formMode.value === 'create' ? 'Proyecto creado exitosamente' : 'Proyecto actualizado exitosamente',
        icon: 'check_circle'
      });
    };

    const confirmDelete = (proyecto) => {
      $q.dialog({
        title: 'Confirmar eliminación',
        message: `¿Está seguro que desea eliminar el proyecto "${proyecto.nombre_proyecto}"?`,
        cancel: {
          label: 'Cancelar',
          flat: true
        },
        ok: {
          label: 'Eliminar',
          color: 'negative'
        },
        persistent: true
      }).onOk(async () => {
        await deleteProyecto(proyecto.id);
      });
    };

    const deleteProyecto = async (id) => {
      try {
        await api.deleteProyecto(id);
        await fetchProyectos();
        await fetchStats();

        $q.notify({
          type: 'positive',
          message: 'Proyecto eliminado exitosamente',
          icon: 'check_circle'
        });
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Error al eliminar proyecto',
          caption: error.message
        });
      }
    };

    const clearFilters = () => {
      filters.value.ciclo = null;
      filters.value.departamento = null;
      search.value = '';
      fetchProyectos();
    };

    const formatDate = (date) => {
      if (!date) return '';
      return new Date(date).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    };

    const exportData = () => {
      $q.dialog({
        title: 'Exportar datos',
        message: '¿Qué desea exportar?',
        options: {
          type: 'radio',
          model: 'filtered',
          items: [
            { label: 'Solo proyectos visibles en la tabla actual', value: 'filtered', color: 'primary' },
            { label: 'Todos los proyectos de la base de datos', value: 'all', color: 'secondary' }
          ]
        },
        cancel: {
          label: 'Cancelar',
          color: 'grey-7',
          flat: true
        },
        ok: {
          label: 'Exportar',
          color: 'positive'
        },
        persistent: true
      }).onOk(async (tipo) => {
        try {
          let datosParaExportar = [];

          // Si elige "all", hacer petición al API sin filtros
          if (tipo === 'all') {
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
              'Teléfono': proyecto.telefono || 'N/A',
              'Dirección': proyecto.direccion || 'N/A',
              'Ciclo': proyecto.ciclo,
              'Fecha de Registro': formatDate(proyecto.fecha_registro),
              'Total Estudiantes': proyecto.total_estudiantes || 0,
              'Total Documentos': proyecto.total_documentos || 0,
              'Observaciones': proyecto.observaciones || 'N/A'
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
              { wch: 12 }, // Teléfono
              { wch: 35 }, // Dirección
              { wch: 10 }, // Ciclo
              { wch: 18 }, // Fecha
              { wch: 15 }, // Estudiantes
              { wch: 15 }, // Documentos
              { wch: 50 }  // Observaciones
            ];
            worksheet['!cols'] = columnWidths;

            // Agregar la hoja al libro
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Proyectos');

            // Generar nombre de archivo con fecha y hora
            const ahora = new Date();
            const fecha = ahora.toISOString().split('T')[0];
            const hora = ahora.toTimeString().split(' ')[0].replace(/:/g, '-');
            const tipoExport = tipo === 'all' ? 'Completo' : 'Filtrado';
            const nombreArchivo = `Proyectos_${tipoExport}_${fecha}_${hora}.xlsx`;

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
      });
    };

    // Lifecycle
    onMounted(() => {
      fetchProyectos();
      fetchStats();
    });

    return {
      proyectos,
      loading,
      search,
      showFilters,
      showFormDialog,
      showDetailDialog,
      selectedProyecto,
      selectedProyectoId,
      formMode,
      filters,
      stats,
      statistics,
      pagination,
      columns,
      ciclosOptions,
      departamentosOptions,
      fetchProyectos,
      onRequest,
      openFormDialog,
      viewProyecto,
      editFromModal,
      onSaveProyecto,
      confirmDelete,
      clearFilters,
      formatDate,
      exportData
    };
  }
});
</script>

<style scoped lang="scss">
.page-header {
  border-bottom: 2px solid $grey-3;
  padding-bottom: 16px;
}

.stat-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-4px);
  }
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bg-positive {
  background: linear-gradient(135deg, #21BA45 0%, #48d46b 100%);
}

.bg-orange {
  background: linear-gradient(135deg, #F2711C 0%, #ff9147 100%);
}

.bg-secondary {
  background: linear-gradient(135deg, #E8734E 0%, #f19374 100%);
}

.bg-primary {
  background: linear-gradient(135deg, #2B3E50 0%, #4A5F7F 100%);
}

.proyecto-card {
  border-radius: 12px;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
}

// Ajustes responsive para móvil
@media (max-width: 599px) {
  .q-page {
    padding: 12px;
  }
  
  .stat-card {
    .stat-icon {
      width: 48px;
      height: 48px;
      
      .q-icon {
        font-size: 28px;
      }
    }
    
    .text-h5 {
      font-size: 1.5rem;
    }
  }
}
</style>