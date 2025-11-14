<template>
  <q-form @submit="onSubmit" class="q-gutter-md">
    <!-- Información del Proyecto -->
    <div class="text-h6 text-primary q-mb-sm">Información del Proyecto</div>

    <q-input
      v-model="form.nombre_proyecto"
      outlined
      label="Nombre del Proyecto *"
      hint="Ingrese el nombre completo del proyecto"
      :rules="[val => !!val || 'El nombre del proyecto es requerido']"
    />

    <div class="row q-col-gutter-md">
      <div class="col-12 col-sm-6">
        <q-select
          v-model="form.ciclo"
          outlined
          label="Ciclo *"
          :options="cicloOptions"
          :rules="[val => !!val || 'El ciclo es requerido']"
        />
      </div>
      <div class="col-12 col-sm-6">
        <q-input
          v-model="form.fecha_registro"
          outlined
          type="date"
          label="Fecha de Registro *"
          :rules="[val => !!val || 'La fecha es requerida']"
        />
      </div>
    </div>

    <!-- Información de la Institución -->
    <div class="text-h6 text-primary q-mb-sm q-mt-md">Información de la Institución</div>

    <q-input
      v-model="form.institucion"
      outlined
      label="Institución *"
      hint="Nombre de la institución donde se realizará el proyecto"
      :rules="[val => !!val || 'La institución es requerida']"
    />

    <q-select
      v-model="form.tipo_entidad"
      outlined
      label="Tipo de Entidad *"
      :options="tipoEntidadOptions"
      :rules="[val => !!val || 'El tipo de entidad es requerido']"
      hint="Seleccione el tipo de institución"
    />

    <q-input
      v-model="form.direccion"
      outlined
      type="textarea"
      rows="2"
      label="Dirección"
      hint="Dirección completa de la institución"
    />

    <div class="row q-col-gutter-md">
      <div class="col-12 col-sm-6">
        <q-select
          v-model="form.departamento"
          outlined
          label="Departamento *"
          :options="departamentoOptions"
          :rules="[val => !!val || 'El departamento es requerido']"
          @update:model-value="onDepartamentoChange"
        />
      </div>
      <div class="col-12 col-sm-6">
        <q-select
          v-model="form.municipio"
          outlined
          label="Municipio *"
          :options="municipiosDisponibles"
          :rules="[val => !!val || 'El municipio es requerido']"
          :disable="!form.departamento"
          hint="Seleccione primero un departamento"
        />
      </div>
    </div>

    <q-input
      v-model="form.telefono"
      outlined
      label="Teléfono"
      mask="####-####"
      hint="Formato: 2222-3333"
    />

    <!-- Encargado/Catedrático -->
    <div class="text-h6 text-primary q-mb-sm q-mt-md">Encargado del Proyecto</div>

    <q-input
      v-model="form.encargado"
      outlined
      label="Encargado/Catedrático *"
      hint="Nombre del docente o encargado del proyecto"
      :rules="[val => !!val || 'El encargado es requerido']"
    />

<!-- Estudiantes Participantes -->
<div v-for="(estudiante, index) in form.estudiantes" :key="index" class="student-item q-pa-md q-mb-sm bg-grey-2 rounded-borders">
  <div class="row q-col-gutter-md items-center">
    <div class="col-12 col-sm-3">
      <q-input
        v-model="estudiante.carnet"
        outlined
        dense
        label="Carnet *"
        hint="Ej: ABC123456"
        :rules="[val => !!val || 'El carnet es requerido']"
      />
    </div>
    <div class="col-12 col-sm-3">
      <q-input
        v-model="estudiante.nombre_completo"
        outlined
        dense
        label="Nombre Completo *"
        :rules="[val => !!val || 'El nombre es requerido']"
      />
    </div>
    <div class="col-12 col-sm-2">
      <q-select
        v-model="estudiante.genero"
        outlined
        dense
        label="Género *"
        :options="['Masculino', 'Femenino']"
        :rules="[val => !!val || 'El género es requerido']"
      />
    </div>
    <div class="col-12 col-sm-3">
      <q-select
        v-model="estudiante.carrera"
        outlined
        dense
        label="Carrera *"
        :options="carreraOptions"
        :rules="[val => !!val || 'La carrera es requerida']"
      />
    </div>
    <div class="col-12 col-sm-1 text-center">
      <q-btn
        v-if="form.estudiantes.length > 1"
        flat
        round
        dense
        color="negative"
        icon="delete"
        @click="removeEstudiante(index)"
      >
        <q-tooltip>Eliminar estudiante</q-tooltip>
      </q-btn>
    </div>
  </div>
</div>

    <q-btn
      flat
      color="secondary"
      icon="add"
      label="Agregar Estudiante"
      @click="addEstudiante"
      class="q-mb-md"
    />

    <!-- Documentos del Proyecto -->
    <div class="text-h6 text-primary q-mb-sm q-mt-md">Documentos del Proyecto</div>

    <q-card flat bordered class="q-pa-md bg-grey-1">
      <!-- Documentos existentes (solo en modo edición) -->
      <div v-if="mode === 'edit' && documentosExistentes.length > 0" class="q-mb-md">
        <div class="text-caption text-grey-7 q-mb-sm">Documentos actuales:</div>
        <q-list dense bordered separator class="rounded-borders bg-white q-mb-md">
          <q-item v-for="doc in documentosExistentes" :key="doc.id">
            <q-item-section avatar>
              <q-icon name="description" color="primary" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ doc.nombre_archivo }}</q-item-label>
              <q-item-label caption>{{ formatFileSize(doc.tamanio) }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <div class="row q-gutter-xs">
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  color="primary"
                  icon="download"
                  @click="downloadDocumento(doc.id)"
                >
                  <q-tooltip>Descargar</q-tooltip>
                </q-btn>
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  color="negative"
                  icon="delete"
                  @click="deleteDocumento(doc.id)"
                >
                  <q-tooltip>Eliminar</q-tooltip>
                </q-btn>
              </div>
            </q-item-section>
          </q-item>
        </q-list>
      </div>

      <!-- Subir nuevos documentos -->
      <div class="text-caption text-grey-7 q-mb-sm">
        {{ mode === 'edit' ? 'Agregar nuevos documentos:' : 'Seleccionar documentos:' }}
      </div>

      <q-file
        v-model="archivos"
        outlined
        multiple
        counter
        max-files="5"
        label="Seleccionar archivos"
        hint="Máximo 5 archivos - PDF, Word, Excel, Imágenes (Max 10MB c/u)"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
        @update:model-value="onFileSelect"
      >
        <template v-slot:prepend>
          <q-icon name="attach_file" />
        </template>
        <template v-slot:append>
          <q-icon name="cloud_upload" />
        </template>
      </q-file>

      <!-- Lista de archivos nuevos seleccionados -->
      <div v-if="archivos && archivos.length > 0" class="q-mt-md">
        <div class="text-caption text-grey-7 q-mb-sm">Archivos nuevos a subir:</div>
        <q-list dense bordered separator class="rounded-borders bg-white">
          <q-item v-for="(file, index) in archivos" :key="index">
            <q-item-section avatar>
              <q-icon name="description" color="secondary" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ file.name }}</q-item-label>
              <q-item-label caption>{{ formatFileSize(file.size) }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-btn
                flat
                round
                dense
                size="sm"
                color="negative"
                icon="close"
                @click="removeFile(index)"
              />
            </q-item-section>
          </q-item>
        </q-list>
      </div>

      <div v-else-if="mode === 'create' || documentosExistentes.length === 0" class="text-center text-grey-6 q-py-md">
        <q-icon name="cloud_upload" size="48px" />
        <div class="q-mt-sm text-caption">
          Arrastra archivos aquí o haz clic para seleccionar
        </div>
      </div>
    </q-card>

    <!-- Botones de acción -->
    <div class="row q-gutter-sm q-mt-lg justify-end">
      <q-btn
        flat
        label="Cancelar"
        color="grey-7"
        @click="$emit('cancel')"
      />
      <q-btn
        unelevated
        type="submit"
        label="Guardar Proyecto"
        color="secondary"
        icon="save"
        :loading="loading"
      />
    </div>
  </q-form>
</template>

<script>
import { defineComponent, ref, watch, computed } from 'vue';
import { useQuasar } from 'quasar';
import api from 'src/services/api';

export default defineComponent({
  name: 'ProyectoForm',

  props: {
    proyecto: {
      type: Object,
      default: null
    },
    mode: {
      type: String,
      default: 'create',
      validator: (value) => ['create', 'edit'].includes(value)
    }
  },

  emits: ['save', 'cancel'],

  setup(props, { emit }) {
    const $q = useQuasar();
    const loading = ref(false);
    const archivos = ref([]);
    const documentosExistentes = ref([]);

    // Opciones de selects
    const cicloOptions = ['I-2025', 'II-2024', 'I-2024', 'II-2023', 'I-2023'];

    const tipoEntidadOptions = [
      'Institución Educativa',
      'ONG',
      'Alcaldía',
      'Empresa Privada',
      'Institución Gubernamental',
      'Fundación',
      'Asociación Comunal',
      'Centro de Salud',
      'Iglesia',
      'Otro'
    ];

    const carreraOptions = [
      'Ciencias computación',
      'Tecnico ciencias computación',
      'Administración de Empresas',
      'Contaduría Pública',
      'ciencias juridicas',
      'Psicología',
      'Enfermería',
      'Trabajo social',
      'Teología y humanidades',
      'Trabajo social',
      'Ingenieria en agroecología',
      'Licenciatura en idioma inglés'
    ];

    const departamentoOptions = [
      'San Salvador',
      'Santa Ana',
      'San Miguel',
      'La Libertad',
      'Sonsonate',
      'Usulután',
      'La Unión',
      'Morazán',
      'Chalatenango',
      'Cabañas',
      'La Paz',
      'Cuscatlán',
      'Ahuachapán',
      'San Vicente'
    ];

    // Municipios por departamento
    const municipiosPorDepartamento = {
      'San Salvador': ['San Salvador', 'Mejicanos', 'Soyapango', 'Apopa', 'Ilopango', 'Delgado', 'San Marcos', 'Ayutuxtepeque', 'Cuscatancingo', 'Nejapa'],
      'Santa Ana': ['Santa Ana', 'Metapán', 'Chalchuapa', 'Coatepeque', 'El Congo', 'Texistepeque', 'Candelaria de la Frontera'],
      'San Miguel': ['San Miguel', 'Chinameca', 'Moncagua', 'Quelepa', 'San Rafael Oriente', 'Sesori', 'Uluazapa'],
      'La Libertad': ['Santa Tecla', 'Antiguo Cuscatlán', 'Colón', 'Comasagua', 'Huizúcar', 'Jayaque', 'La Libertad', 'Nuevo Cuscatlán', 'Quezaltepeque', 'San Juan Opico'],
      'Sonsonate': ['Sonsonate', 'Acajutla', 'Armenia', 'Caluco', 'Izalco', 'Juayúa', 'Nahuizalco', 'Nahulingo', 'Salcoatitán', 'San Antonio del Monte'],
      'Usulután': ['Usulután', 'Alegría', 'Berlín', 'California', 'Concepción Batres', 'El Triunfo', 'Ereguayquín', 'Estanzuelas', 'Jiquilisco', 'Jucuapa'],
      'La Unión': ['La Unión', 'Conchagua', 'El Carmen', 'Intipucá', 'San Alejo', 'Yayantique', 'Yucuaiquín'],
      'Morazán': ['San Francisco Gotera', 'Cacaopera', 'Corinto', 'Delicias de Concepción', 'El Divisadero', 'Gualococti', 'Guatajiagua', 'Joateca', 'Jocoaitique'],
      'Chalatenango': ['Chalatenango', 'Agua Caliente', 'Arcatao', 'Azacualpa', 'Cancasque', 'Citalá', 'Comalapa', 'Concepción Quezaltepeque', 'Dulce Nombre de María'],
      'Cabañas': ['Sensuntepeque', 'Cinquera', 'Dolores', 'Guacotecti', 'Ilobasco', 'Jutiapa', 'San Isidro', 'Tejutepeque', 'Victoria'],
      'La Paz': ['Zacatecoluca', 'Cuyultitán', 'El Rosario', 'Jerusalén', 'Mercedes La Ceiba', 'Olocuilta', 'Paraíso de Osorio', 'San Antonio Masahuat', 'San Emigdio'],
      'Cuscatlán': ['Cojutepeque', 'Candelaria', 'El Carmen', 'El Rosario', 'Monte San Juan', 'Oratorio de Concepción', 'San Bartolomé Perulapía', 'San Cristóbal'],
      'Ahuachapán': ['Ahuachapán', 'Apaneca', 'Atiquizaya', 'Concepción de Ataco', 'El Refugio', 'Guaymango', 'Jujutla', 'San Francisco Menéndez', 'San Lorenzo', 'San Pedro Puxtla', 'Tacuba', 'Turín'],
      'San Vicente': ['San Vicente', 'Apastepeque', 'Guadalupe', 'San Cayetano Istepeque', 'San Esteban Catarina', 'San Ildefonso', 'San Lorenzo', 'San Sebastián', 'Santa Clara', 'Santo Domingo', 'Tecoluca', 'Tepetitán', 'Verapaz']
    };

    // Municipios disponibles según departamento seleccionado
    const municipiosDisponibles = computed(() => {
      if (!form.value.departamento) return [];
      return municipiosPorDepartamento[form.value.departamento] || [];
    });

    // Formulario
    const form = ref({
      nombre_proyecto: '',
      institucion: '',
      tipo_entidad: null,
      direccion: '',
      telefono: '',
      departamento: null,
      municipio: null,
      ciclo: null,
      fecha_registro: '',
      encargado: '',
      estudiantes: [
        {
          carnet: '',
          nombre_completo: '',
          genero: null,
          carrera: null
        }
      ]
    });

    // Cargar datos si es modo edición
    watch(() => props.proyecto, (newVal) => {
      if (newVal && props.mode === 'edit') {
        form.value = {
          nombre_proyecto: newVal.nombre_proyecto || '',
          institucion: newVal.institucion || '',
          tipo_entidad: newVal.tipo_entidad || null,
          direccion: newVal.direccion || '',
          telefono: newVal.telefono || '',
          departamento: newVal.departamento || null,
          municipio: newVal.municipio || null,
          ciclo: newVal.ciclo || null,
          fecha_registro: newVal.fecha_registro ? newVal.fecha_registro.split('T')[0] : '',
          encargado: newVal.encargado || '',
          estudiantes: newVal.estudiantes && newVal.estudiantes.length > 0
            ? newVal.estudiantes.map(e => ({
                carnet: e.carnet,
                nombre_completo: e.nombre_completo,
                genero: e.genero || null,
                carrera: e.carrera || null
              }))
            : [{
                carnet: '',
                nombre_completo: '',
                genero:null,
                carrera: null
              }]
        };
        documentosExistentes.value = newVal.documentos || [];
        archivos.value = [];
      } else if (props.mode === 'create') {
        archivos.value = [];
        documentosExistentes.value = [];
      }
    }, { immediate: true });

    // Métodos
    const onDepartamentoChange = () => {
      // Resetear municipio cuando cambia el departamento
      form.value.municipio = null;
    };

    const addEstudiante = () => {
      form.value.estudiantes.push({
        carnet: '',
        nombre_completo: '',
        genero: null,
        carrera: null
      });
    };

    const removeEstudiante = (index) => {
      if (form.value.estudiantes.length > 1) {
        form.value.estudiantes.splice(index, 1);
      }
    };

    const onFileSelect = (files) => {
      if (files) {
        const maxSize = 10 * 1024 * 1024;
        const invalidFiles = files.filter(file => file.size > maxSize);

        if (invalidFiles.length > 0) {
          $q.notify({
            type: 'warning',
            message: 'Algunos archivos superan el límite de 10MB',
            caption: 'Por favor selecciona archivos más pequeños'
          });
        }
      }
    };

    const removeFile = (index) => {
      archivos.value.splice(index, 1);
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

    const deleteDocumento = async (id) => {
      $q.dialog({
        title: 'Confirmar eliminación',
        message: '¿Está seguro que desea eliminar este documento?',
        cancel: true,
        persistent: true
      }).onOk(async () => {
        try {
          await api.deleteDocumento(id);
          documentosExistentes.value = documentosExistentes.value.filter(doc => doc.id !== id);
          $q.notify({
            type: 'positive',
            message: 'Documento eliminado exitosamente'
          });
        } catch (error) {
          $q.notify({
            type: 'negative',
            message: 'Error al eliminar documento',
            caption: error.message
          });
        }
      });
    };

    const onSubmit = async () => {
      loading.value = true;

      try {
        const estudiantesValidos = form.value.estudiantes.filter(
          e => e.carnet && e.nombre_completo && e.genero && e.carrera
        );

        if (estudiantesValidos.length === 0) {
          $q.notify({
            type: 'warning',
            message: 'Debe agregar al menos un estudiante con carnet, nombre, genero y carrera',
            icon: 'warning'
          });
          loading.value = false;
          return;
        }

        const data = {
          ...form.value,
          estudiantes: estudiantesValidos
        };

        let proyectoId;

        if (props.mode === 'create') {
          const response = await api.createProyecto(data);
          proyectoId = response.data.data.id;
        } else {
          await api.updateProyecto(props.proyecto.id, data);
          proyectoId = props.proyecto.id;
        }

        // Subir archivos si hay
        if (archivos.value && archivos.value.length > 0) {
          for (const file of archivos.value) {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('proyecto_id', proyectoId);

            try {
              await api.uploadDocumento(formData);
            } catch (error) {
              console.error('Error al subir archivo:', file.name, error);
              $q.notify({
                type: 'warning',
                message: `No se pudo subir el archivo: ${file.name}`,
                caption: 'El proyecto se guardó correctamente'
              });
            }
          }
        }

        emit('save');
      } catch (error) {
        console.error('Error al guardar proyecto:', error);
        $q.notify({
          type: 'negative',
          message: 'Error al guardar el proyecto',
          caption: error.response?.data?.message || error.message,
          icon: 'error'
        });
      } finally {
        loading.value = false;
      }
    };

    return {
      form,
      loading,
      archivos,
      documentosExistentes,
      cicloOptions,
      tipoEntidadOptions,
      carreraOptions,
      departamentoOptions,
      municipiosDisponibles,
      onDepartamentoChange,
      addEstudiante,
      removeEstudiante,
      onFileSelect,
      removeFile,
      formatFileSize,
      downloadDocumento,
      deleteDocumento,
      onSubmit
    };
  }
});
</script>

<style scoped lang="scss">
.student-item {
  border-left: 3px solid $secondary;
  transition: all 0.3s;

  &:hover {
    background-color: $grey-3 !important;
  }
}
</style>
