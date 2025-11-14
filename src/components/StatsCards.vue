<template>
  <div class="row q-col-gutter-md q-mb-md">
    <div class="col-12 col-sm-6 col-md-3" v-for="stat in stats" :key="stat.label">
      <q-card class="stat-card">
        <q-card-section class="row items-center">
          <div class="stat-icon" :class="`bg-${stat.color}`">
            <q-icon :name="stat.icon" size="32px" color="white" />
          </div>
          <div class="col q-ml-md">
            <div class="text-caption text-grey-7">{{ stat.label }}</div>
            <div class="text-h5 text-weight-bold">{{ stat.value }}</div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'StatsCards',

  props: {
    stats: {
      type: Array,
      required: true,
      default: () => []
    }
  }
});
</script>

<style scoped lang="scss">
.stat-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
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

.bg-primary {
  background: linear-gradient(135deg, #2B3E50 0%, #4A5F7F 100%);
}

.bg-secondary {
  background: linear-gradient(135deg, #E8734E 0%, #f19374 100%);
}

.bg-positive {
  background: linear-gradient(135deg, #21BA45 0%, #48d46b 100%);
}

.bg-info {
  background: linear-gradient(135deg, #31CCEC 0%, #5dd8f3 100%);
}
</style>
