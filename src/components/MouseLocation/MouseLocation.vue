<!--MouseLocation.vue-->
<template>
 <div style="position: relative; width: 100%; height: 100%;">

<div v-show="visible" class="info-panel">
  <div class="info-title">🛰 当前鼠标位置</div>
  <div class="info-line">经度: {{ longitude.toFixed(4) }}</div>
  <div class="info-line">纬度: {{ latitude.toFixed(4) }}</div>
  <div class="info-line">高度: {{ (height / 1000).toFixed(2) }} km</div>
</div>

    <VueUiCursor :config="cursorConfig" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { storeToRefs } from 'pinia';
import usemainStore from "../../stores/mainstore.js";
import * as Cesium from 'cesium';
import Panel from 'primevue/panel';
import { VueUiCursor } from 'vue-data-ui';

const store = usemainStore();
const { viewer_store } = storeToRefs(store);
const longitude = ref(0);
const latitude = ref(0);
const height = ref(0);
const visible = ref(false);
const cursorConfig = ref({
  bubbleEffect: true,
  bubbleEffectColor: '#f0f0f0',
  bubbleEffectOpacity: 0.2,
  centerCircleColor: '#ffffff',
  centerCircleOpacity: 0.1,
  centerCircleDasharray: 0,
  centerCircleRadius: 50,
  centerCircleStroke: '#217cb1',
  centerCircleStrokeWidth: 1,
  coordinatesColor: '#546481',
  coordinatesFontSize: 14,
  coordinatesOffset: 0,
  crosshairDasharray: 0,
  crosshairStroke: 'rgba(203,221,232,0.51)',
  crosshairStrokeWidth: 0.5,
  intersectCirclesFill: '#7d97a6',
  intersectCirclesRadius: 2,
  isLoading: true,
  parentId: '',
  showCenterCircle: true,
  showCoordinates: true,
  showCrosshair: true,
  showIntersectCircles: true,
  useWaveOnClick: true,

  // 自定义经纬度内容
  coordinatesText: () => {
    return `经: ${longitude.value.toFixed(4)}, 纬: ${latitude.value.toFixed(4)}`;
  }
});
let handler = null;
let lastLog = '';

onMounted(() => {
  const viewer = viewer_store.value;
  if (!viewer) {
    console.warn("❌ viewer 未初始化，MouseLocation 无法使用");
    return;
  }

  const scene = viewer.scene;
  const canvas = viewer.canvas;

  handler = new Cesium.ScreenSpaceEventHandler(canvas);
  handler.setInputAction((movement) => {
    const cartesian = viewer.camera.pickEllipsoid(movement.endPosition, scene.globe.ellipsoid);
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      longitude.value = Cesium.Math.toDegrees(cartographic.longitude);
      latitude.value = Cesium.Math.toDegrees(cartographic.latitude);
      height.value = viewer.camera.positionCartographic.height;
      visible.value = true;

    } else {
      visible.value = false;
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
});

onUnmounted(() => {
  handler?.destroy();
});
</script>

<style scoped>
.info-panel {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: rgba(10, 30, 10, 0.85);
  border: 1px solid #28bc68;
  border-radius: 8px;
  padding: 14px 18px;
  color: #d6fbe1;
  font-family: 'Consolas', monospace;
  font-size: 14px;
  box-shadow: 0 0 10px rgba(40, 188, 104, 0.5);
  z-index: 9999;
  min-width: 220px;
}

.info-title {
  font-weight: bold;
  font-size: 16px;
  color: #28bc68;
  margin-bottom: 10px;
  border-bottom: 1px solid #28bc68;
  padding-bottom: 4px;
}

.info-line {
  margin: 4px 0;
  letter-spacing: 0.5px;
}


.position-panel {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 240px;
  z-index: 9999;
  border-radius: 8px;
  overflow: hidden;
}


.position-panel :deep(.p-panel-header),
.position-panel :deep(.p-panel-content) {
  background-color: rgba(0, 0, 0, 0.6) !important;
  color: white !important;
  border: none !important;
}
</style>
