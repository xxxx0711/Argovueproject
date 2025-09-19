<!--BoaLayer.vue-->
<script setup>
import {onMounted, ref} from 'vue';
import {storeToRefs} from "pinia";
import Select from "primevue/select";
import FloatLabel from "primevue/floatlabel";
import Button from "primevue/button";
import usemainStore from "@stores/mainstore.js";
import * as Cesium from 'cesium';
import {CesiumImageryLayers} from "@components/CesiumViewer/js/CesiumImageryLayers.js";


// 控制 label 和 button 的显示隐藏
const isVisible = ref(false);
// 切换显示状态
const handleClick = () => {
  isVisible.value = !isVisible.value;
};
const store = usemainStore();
const {viewer_store} = storeToRefs(store); // 获取 viewer

// 下拉框的数据
const years = ref([2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]);
const months = ref([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
const pres = ref([0, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 200, 220, 240, 260, 280, 300, 320, 340, 360, 380, 400, 420, 440, 460, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000, 1050, 1100, 1150, 1200, 1250, 1300, 1400, 1500, 1600, 1700, 1800, 1900, 1975]);
const year = ref(null);
const month = ref(null);
const pre = ref(null);
const types = ref([
  { name: '温度', code: 'temp' },
  { name: '盐度', code: 'salt' }
]);
const type = ref(null);
// 已加载的图层列表，用于检查是否加载过相同图层
const loadedLayers = ref([]);

// 构建图层名
const buildLayerName = () => {
  if (!year.value || !month.value || !pre.value || !type.value) return null;
  return `argo_boa_${type.value}_${year.value}_${month.value}_${pre.value}`;
};

// 加载图层的函数
const loadboalayer = () => {
  const viewer = viewer_store.value;  // 从 Pinia 获取 viewer
  const layerName = buildLayerName();

  if (!viewer || !layerName) {
    console.warn('Viewer 未初始化或图层名不完整');
    return;
  }

  // 检查图层是否已经加载过
  if (loadedLayers.value.includes(layerName)) {
    console.log(`图层 ${layerName} 已经加载过，无需重复加载.`);
    return;
  }

  // 构造 WMS URL
  const url = 'http://localhost:8080/geoserver/argoproject/wms?service=WMS';
  const layers = `argoproject:${layerName}`;

  // 调用封装的方法加载 WMS 图层
  CesiumImageryLayers.addArgometaLayer(viewer, url, layers);

  // 添加到已加载的图层列表
  loadedLayers.value.push(layerName);

  console.log(`✅ 加载图层: argoproject:${layerName}`);
};
</script>

<template>

 <div class="boa-control-wrapper">
    <!-- 控制展开的按钮 -->
    <Button
      icon="pi pi-play"
      class="toggle-button"
      @click="handleClick"
    />

    <!-- 可滑出的面板 -->
    <transition name="slide">
      <div v-if="isVisible" class="boa-panel">
        <FloatLabel variant="over" class="select-item">
          <Select v-model="year" :options="years" checkmark />
          <label>年份</label>
        </FloatLabel>
        <FloatLabel variant="over" class="select-item">
          <Select v-model="month" :options="months" checkmark />
          <label>月份</label>
        </FloatLabel>
        <FloatLabel variant="over" class="select-item">
          <Select v-model="pre" :options="pres" checkmark />
          <label>压力</label>
        </FloatLabel>
        <FloatLabel variant="over" class="select-item">
          <Select v-model="type" :options="types" option-label="name" option-value="code" checkmark />
          <label>类型</label>
        </FloatLabel>
        <Button label="加载" icon="pi pi-refresh" @click="loadboalayer" severity="success" />
      </div>
    </transition>
  </div>


</template>

<style scoped>
.boa-control-wrapper {
  position: fixed;
  top: 10px;
  left: 180px;
  z-index: 9999;
  display: flex;
  align-items: center;
}

.toggle-button {
  width: 36px;
  height: 36px;
  background-color: transparent;
  color: #28bc68;
  border: none;
  font-size: 1.5rem;
   max-width: calc(100vw - 100px);
  overflow-x: auto;
}

.boa-panel {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 12px;
}

.select-item {
  width: 70px;
}

/* 动画 */
.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
}
.slide-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
.slide-enter-to {
  opacity: 1;
  transform: translateX(0);
}
.slide-leave-from {
  opacity: 1;
  transform: translateX(0);
}
.slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

</style>

