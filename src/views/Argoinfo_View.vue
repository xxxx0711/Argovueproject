<!--Argoinfo_View.vue-->
<template>
  <div class="p-4 w-50 flex" style="margin-top: 80px;">
    <!-- 左侧浮标详情组件 -->
    <div
        @mousedown="startResize"
        v-if="showDetail"
        class="float-detail-panel"
        :style="{
              width: sidebarWidth + 'px',
    height: sidebarHeight + 'px',
    paddingRight: '12px',
    position: 'relative',
    boxSizing: 'border-box',
    overflow: 'auto'
  }"
    >
      <Card class="mb-4">
        <template #header>
          <div class="flex justify-between items-center">
            <h2><span class="text-lg font-semibold">浮标详情</span></h2>
            <Button icon="pi pi-times" @click="showDetail = false" text rounded size="small"/>
          </div>
        </template>
        <template #content>
          <TabView v-model:activeIndex="activeTabIndex">
            <!-- 基本信息页 -->
            <TabPanel header="基本信息">
              <p><b>WMO:</b> {{ selectedFloat?.platformnumber }}</p>
              <p><b>传输系统:</b> {{ selectedFloat?.transmission }}</p>
              <p><b>定位方式:</b> {{ selectedFloat?.positioning }}</p>
              <p><b>平台型号:</b> {{ selectedFloat?.platformodel }}</p>
              <p><b>项目:</b> {{ selectedFloat?.projectname }}</p>
              <p><b>数据中心:</b> {{ selectedFloat?.datacentre }}</p>
              <p><b>负责人:</b> {{ selectedFloat?.piname }}</p>
              <p><b>发射时间:</b> {{ selectedFloat?.startupdate }}</p>
              <p><b>发射日期:</b> {{ selectedFloat?.launchdate }}</p>
              <p><b>发射位置:</b> 纬度 {{ selectedFloat?.launchlat }}，经度 {{ selectedFloat?.launchlng }}</p>
              <p><b>可用周期数:</b> {{ selectedFloat?.cycles?.length || 0 }}</p>
              <h4 class="mt-3 font-bold">观测周期</h4>
              <div class="space-y-1">
                <div v-for="(row, rowIndex) in cycleRows" :key="rowIndex" class="flex flex-wrap gap-2">

      <span
          v-for="cycle in row"
          :key="cycle"
          class="cycle-chip"
          @click="viewCycleDetail(cycle)"
      >
  {{ cycle }}
</span>
                </div>
              </div>
            </TabPanel>
            <TabPanel header="周期详情">
              <div v-if="cycleLoading">加载中...</div>
              <div v-else-if="cycleProfile">
                <p><b>平台号:</b> {{ cycleProfile.platformnumber }}</p>
                <p><b>周期号:</b> {{ cycleProfile.cyclenumber }}</p>

                <div ref="tempChartRef" style="width: 100%; height: 300px; margin-top: 20px;"></div>
                <div ref="saltChartRef" style="width: 100%; height: 300px; margin-top: 20px;"></div>
              </div>
              <div v-else>请点击上方周期查看详情</div>
            </TabPanel>

          </TabView>
        </template>
      </Card>
    </div>
    <!-- 折叠/展开按钮 -->
    <Button
        v-if="!showDetail"
        icon="pi pi-chevron-right"
        @click="toggleDetail"
        text
        rounded
        :style="{
    position: 'fixed',
    top: '50%',
    left: '0',
    transform: 'translateY(-50%)',
    zIndex: 1000,
    backgroundColor: 'white',
    border: '1px solid #ccc',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 4px rgba(0,0,0,0.1)'
  }"
    />
    <Button
        v-if="showDetail"
        icon="pi pi-chevron-left"
        @click="toggleDetail"
        text
        rounded
        :style="{
    position: 'fixed',
    top: '50%',
    left: sidebarWidth + 'px',
    transform: 'translateY(-50%)',
    zIndex: 1000,
    backgroundColor: 'white',
    border: '1px solid #ccc',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 4px rgba(0,0,0,0.1)'
  }"
    />


    <!-- 右侧浮标卡片区域 -->
    <div
        v-if="!showDetail"
        style="position: fixed; top: 100px; right: 32px; width: 400px; z-index: 999;"
    >
      <div class="p-4">
        <div v-if="selectedFloat">
          <Card class="custom-card mb-4">
            <template #header>
              <div class="flex justify-between items-center">
                <span class="text-lg font-semibold">浮标信息</span>
                <Button icon="pi pi-times"
                        @click="selectedFloat = null" text rounded
                        size="small"/>
              </div>
            </template>

            <template #content>
              <p><b>WMO:</b> {{ selectedFloat.platformnumber }}</p>
              <p><b>发射时间:</b> {{ selectedFloat.startupdate }}</p>
              <p><b>发射位置:</b> 经度 {{ selectedFloat.launchlng }}，
                纬度 {{ selectedFloat.launchlat }}</p>
              <p><b>项目:</b> {{ selectedFloat.projectname }}</p>
              <p><b>数据中心:</b> {{ selectedFloat.datacentre }}</p>
              <p><b>负责人:</b> {{ selectedFloat.piname }}</p>
              <p><b>最后观测周期:</b> {{ selectedFloat.lastcycle }}</p>

              <div class="mt-2">
                <a href="#" class="text-blue-500 underline mr-3" @click.prevent="showDetail = true">Show detail</a>
                <a
                    href="#"
                    class="text-blue-500 underline"
                    @click.prevent="showTrajectory(selectedFloat.platformnumber)"
                >
                  Show trajectory
                </a>
              </div>
            </template>
          </Card>
        </div>
      </div>

    </div>
  </div>
</template>
<script setup>
import {nextTick, watch, ref, onMounted, onBeforeUnmount, toRaw} from 'vue';
import axios from 'axios';
import Button from 'primevue/button';
import Card from 'primevue/card';
import {storeToRefs} from 'pinia';
import usemainStore from "@stores/mainstore.js";
import * as Cesium from 'cesium';
import {computed} from 'vue';
import TabView from "primevue/tabview";
import TabPanel from "primevue/tabpanel";
import * as echarts from 'echarts';
import AutoComplete from 'primevue/autocomplete'


const store = usemainStore();
const {viewer_store} = storeToRefs(store);
const loading = ref(false);
const cycleProfile = ref(null);
const tempChartRef = ref(null);
const saltChartRef = ref(null);
let tempChartInstance = null;
let saltChartInstance = null;
const floatList = ref([]);
const selectedFloat = ref(null);
const cycleLoading = ref(false); // 加载状态
const showDetail = ref(false);
const cyclesPerRow = 10;
const sidebarWidth = ref(360); // 默认宽度
let isResizing = false;
let handler = null;
const cycleDetail = ref({});
const cycleDialogVisible = ref(false);
const activeTabIndex = ref(0);
const selectedPlatform = ref(null)
const filteredOptions = ref([])
const allFloats = ref([])
let highlightEntity = null;
let highlightedPoint = null;
const {trajectoryPlatform, trajectoryPoints} = storeToRefs(store)

const cycleRows = computed(() => {
  const cycles = selectedFloat.value?.cycles || [];
  const rows = [];
  for (let i = 0; i < cycles.length; i += cyclesPerRow) {
    rows.push(cycles.slice(i, i + cyclesPerRow));
  }
  return rows;
});
const sidebarHeight = ref(window.innerHeight - 100); // 初始高度，避免撑满整个屏幕

window.addEventListener('resize', () => {
  sidebarHeight.value = window.innerHeight - 100; // 自动适应窗口
});


function startResize() {
  isResizing = true;
  document.addEventListener('mousemove', resizeSidebar);
  document.addEventListener('mouseup', stopResize);
}

function resizeSidebar(e) {
  if (!isResizing) return;
  const newWidth = e.clientX;
  if (newWidth >= 260 && newWidth <= 800) {
    sidebarWidth.value = newWidth;

    if (tempChartInstance) {
      tempChartInstance.resize();
    }
    if (saltChartInstance) {
      saltChartInstance.resize();
    }
  }
}

function stopResize() {
  isResizing = false;
  document.removeEventListener('mousemove', resizeSidebar);
  document.removeEventListener('mouseup', stopResize);
}

async function fetchWFS() {
  loading.value = true;
  try {
    const res = await axios.get("http://localhost:8000/api/argometa");
    const data = res.data;

    if (!Array.isArray(data) || data.length === 0) {
      console.warn("⚠️ 后端数据为空或格式异常");
      floatList.value = [];
      return;
    }

    // 打印字段名确认结构
    console.log("✅ 接口响应字段：", Object.keys(data[0]));

    // 数据赋值，附加 cycles 字段
    floatList.value = data.map(item => ({
      ...item,
      cycles: []
    }));

    console.log("✅ 成功解析浮标数量：", floatList.value.length);
  } catch (err) {
    console.error("❌ 请求浮标元数据失败:", err);
  } finally {
    loading.value = false;
  }
}

// 初始化浮标列表（用于搜索建议）
onMounted(async () => {
  const res = await axios.get("http://localhost:8000/api/argometa")
  allFloats.value = res.data || []
})


function search(event) {
  const query = event.query
  filteredOptions.value = allFloats.value.filter(item =>
      item.platformnumber?.toString().includes(query)
  )
}

watch(
    () => trajectoryPlatform.value,
    (newPlatform) => {
      if (newPlatform && trajectoryPoints.value.length > 0) {
        console.log('🎯 来自 FloatTrajectory 的轨迹触发:', newPlatform)
        store.showTrajectory(newPlatform);
      }
    })

// 当选中浮标编号后居中定位
async function onSelectFloat(event) {
  const selected = event.value
  const viewer = toRaw(store.viewer_store)
  if (!viewer || !selected) return

  const {launchlng, launchlat, platformnumber} = selected
  const position = Cesium.Cartesian3.fromDegrees(launchlng, launchlat, 1000000)

  viewer.camera.flyTo({
    destination: position,
    duration: 1.2
  })
  selectedFloat.value = selected
  // 清除旧的高亮点
  if (highlightEntity) {
    viewer.entities.remove(highlightEntity)
    highlightEntity = null
  }

  // 创建闪烁颜色（黄色+alpha变化）
  const blinkingColor = new Cesium.CallbackProperty((time) => {
    const alpha = 0.5 + 0.5 * Math.sin(Cesium.JulianDate.toDate(time).getTime() / 300)
    return Cesium.Color.BLUE.withAlpha(alpha)
  }, false)

  // 添加高亮实体
  highlightEntity = viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(launchlng, launchlat),
    point: {
      pixelSize: 14,
      color: blinkingColor,
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 3,
      heightReference: Cesium.HeightReference.NONE
    }
  })
  await store.showTrajectory(platformnumber)
}

function registerClickHandler() {
  const viewer = toRaw(viewer_store.value);
  if (!viewer) return;

  if (handler) {
    handler.destroy();
    handler = null;
  }

  handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas);

  handler.setInputAction(async (movement) => {
    const pickedPosition = viewer.scene.pickPosition(movement.position);
    if (!pickedPosition) return;

    const carto = Cesium.Cartographic.fromCartesian(pickedPosition);
    const lon = Cesium.Math.toDegrees(carto.longitude);
    const lat = Cesium.Math.toDegrees(carto.latitude);

    const matched = floatList.value.find(f => {
      const dlon = Math.abs(f.launchlng - lon);
      const dlat = Math.abs(f.launchlat - lat);
      return dlon < 0.5 && dlat < 0.5;
    });

    selectedFloat.value = matched || null;


    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(lon, lat, 1500000),
      duration: 1.2
    });

    if (matched?.platformnumber) {
      await fetchCyclesForFloat(matched.platformnumber);
    }
  }, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
}


function toggleDetail() {
  showDetail.value = !showDetail.value;
}


async function viewCycleDetail(cycle) {
  console.log('点击周期:', cycle);
  cycleLoading.value = true;
  cycleProfile.value = null;
  activeTabIndex.value = 1;

  const platformNumber = selectedFloat.value?.platformnumber;
  if (!platformNumber) {
    console.warn('没有选中浮标');
    return;
  }

  try {
    const res = await axios.get(`http://localhost:8000/api/argocycledatalite/${platformNumber}/${cycle}`);
    cycleProfile.value = {
      cyclenumber: cycle,
      platformnumber: platformNumber,
      pressure: res.data.pressure,
      temp: res.data.temp,
      salt: res.data.salt,
      label: res.data.label || []
    };
    console.log('✅ 获取到周期详情数据:', cycleProfile.value);
  } catch (error) {
    console.error("❌ 周期详情加载失败", error);
    cycleProfile.value = null;
  } finally {
    cycleLoading.value = false;
  }
}


async function fetchCyclesForFloat(platformNumber) {
  try {
    const res = await axios.get('http://localhost:8080/geoserver/argoproject/ows', {
      params: {
        service: 'WFS',
        version: '1.0.0',
        request: 'GetFeature',
        typeName: 'argoproject:pargocore',
        outputFormat: 'application/json',
        CQL_FILTER: `platformnumber='${platformNumber}'`


      }
    });
    console.log('周期数据:', res.data.features);

    // 提取并去重 cycle_number，排序
    const allCycles = res.data.features
        .map(f => f.properties.cyclenumber)
        .filter(c => typeof c === 'number')
        .sort((a, b) => a - b);

    // 去重
    const uniqueCycles = [...new Set(allCycles)];
    selectedFloat.value.cycles = uniqueCycles;


  } catch (err) {
    console.error('❌ 加载周期列表失败:', err);
    selectedFloat.value.cycles = [];
    console.log('✅ 最终周期列表:', selectedFloat.value.cycles);

  }
}

watch(cycleProfile, async (profile) => {
  if (!profile || profile.pressure == null) return;

  const safeProfile = {
    cyclenumber: profile.cyclenumber,
    pressure: Array.isArray(profile.pressure) ? profile.pressure : [profile.pressure],
    temp: Array.isArray(profile.temp) ? profile.temp : [profile.temp],
    salt: Array.isArray(profile.salt) ? profile.salt : [profile.salt]
  };

  await nextTick();

  setTimeout(() => {
    renderEcharts(safeProfile);

    // 🔁 强制图表自适应容器（有时候是隐藏导致宽高=0）
    tempChartInstance?.resize();
    saltChartInstance?.resize();
  }, 200);
});


function ensureArray(value) {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value : [];
}

watch(activeTabIndex, (newVal) => {
  if (newVal === 1 && cycleProfile.value) {
    setTimeout(() => {
      renderEcharts(cycleProfile.value);
      tempChartInstance?.resize();
      saltChartInstance?.resize();
    }, 200);
  }
});


function renderEcharts(profile) {
  const pressure = profile.pressure || [];
  const temp = profile.temp || [];
  const salt = profile.salt || [];

  // 图表容器准备好了吗？
  if (!tempChartRef.value || !saltChartRef.value) {
    console.warn('图表容器未就绪');
    return;
  }

  // 如果已存在，销毁后再创建（防止初始化失败）
  if (tempChartInstance) {
    tempChartInstance.dispose();
    tempChartInstance = null;
  }
  if (saltChartInstance) {
    saltChartInstance.dispose();
    saltChartInstance = null;
  }

  // 重新初始化
  tempChartInstance = echarts.init(tempChartRef.value);
  saltChartInstance = echarts.init(saltChartRef.value);

  // 计算横轴范围和间距
  const minSalt = Math.min(...salt);
  const maxSalt = Math.max(...salt);
  const intervalSalt = parseFloat(((maxSalt - minSalt) / 10).toFixed(3));

  const minTemp = Math.min(...temp);
  const maxTemp = Math.max(...temp);
  const intervalTemp = parseFloat(((maxTemp - minTemp) / 10).toFixed(2));

  // 设置盐度图
  saltChartInstance.setOption({
    title: {text: `盐度散点图 - 周期 ${profile.cyclenumber}`},
    tooltip: {trigger: 'item'},
    xAxis: {
      type: 'value',
      name: '盐度 (PSU)',
      min: minSalt,
      max: maxSalt,
      interval: intervalSalt
    },
    yAxis: {
      type: 'value',
      name: '气压 (dbar)',
      inverse: true
    },
    series: [{
      type: 'scatter',
      symbolSize: 8,
      data: pressure.map((p, i) => [salt[i], p])
    }]
  });

  // 设置温度图
  tempChartInstance.setOption({
    title: {text: `温度散点图 - 周期 ${profile.cyclenumber}`},
    tooltip: {trigger: 'item'},
    xAxis: {
      type: 'value',
      name: '温度 (°C)',
      min: minTemp,
      max: maxTemp,
      interval: intervalTemp
    },
    yAxis: {
      type: 'value',
      name: '气压 (dbar)',
      inverse: true
    },
    series: [{
      type: 'scatter',
      symbolSize: 8,
      data: pressure.map((p, i) => [temp[i], p])
    }]
  });

  // 确保渲染完后刷新尺寸
  setTimeout(() => {
    tempChartInstance.resize();
    saltChartInstance.resize();
  }, 200);
}


onMounted(() => {
  fetchWFS();
  registerClickHandler();
});
onBeforeUnmount(() => {
  stopResize();
});
</script>

<style scoped>
.float-detail-panel {
  font-size: 13px;
  line-height: 1.4;
}

.cycle-chip {
  padding: 3px 6px;
  font-size: 12px;
  border-radius: 3px;
}

.cycle-chip {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  background-color: #f0f0f0;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.cycle-chip:hover {
  background: linear-gradient(to right, #3bcf11, #1c710a);
  color: white;
}

.text-gray-500 {
  color: #6b7280;
}

.custom-card {
  background: white;
}

.toggle-btn {
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 0 4px 4px 0;
}

.float-detail-panel {
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #888 transparent;
}

.float-detail-panel::-webkit-scrollbar {
  width: 6px;
}

.float-detail-panel::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 3px;
}

.float-detail-panel::-webkit-scrollbar-track {
  background: transparent;
}

</style>

