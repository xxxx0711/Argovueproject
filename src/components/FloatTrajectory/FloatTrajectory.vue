<!--FloatTrajectory.vue-->
<template>
  <div
      ref="floatingGroup"
      @mousedown="startDrag"
      :style="{
    position: 'fixed',
    left: position.left + 'px',
    top: position.top + 'px',
    zIndex: 1000,
    cursor: 'grab'
  }"
  >
    <!-- 悬浮球按钮等内容 -->
    <!-- 悬浮球按钮 -->
    <Button
        ref="floatingGroup"
        class="floating-animate"
        icon="pi pi-search"
        @click="toggleSearch"
        style="
        width: 30px;
        height: 50px;
        border-radius: 100%;
        background-color: #fafafa;
        color: green;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      "
    />

    <!-- 展开搜索框 -->
    <div
        v-if="showSearch"
        style="
        margin-top: 12px;

        background-color: rgba(255,255,255,0.95);
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 2px 12px rgba(0,0,0,0.2);
        width: 320px;
      "
    >
      <div style="display: flex; flex-direction: column; gap: 12px">
        <Dropdown
            v-model="queryType"
            :options="queryOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="选择方式"
        />

        <AutoComplete
            v-if="queryType === 'trajectory'"
            v-model="selectedPlatform"
            :suggestions="filtered"
            optionLabel="platformnumber"
            placeholder="浮标编号"
            @complete="search"
        />

        <Dropdown
            v-else-if="queryType === 'datacentre'"
            v-model="selectedDatacentre"
            :options="datacentres"
            placeholder="选择数据中心"
        />

        <Button
            label="加载"
            icon="pi pi-send"
            @click="loadData"
            size="small"
            severity="success"
        />
        <Button
            label="清除轨迹"
            icon="pi pi-times"
            severity="danger"
            size="small"
            @click="store.clearTrajectory()"
        />

      </div>
    </div>
  </div>
</template>

<script setup>
import {ref, onMounted, watch, toRaw} from 'vue'
import AutoComplete from 'primevue/autocomplete'
import Dropdown from 'primevue/dropdown'
import Button from 'primevue/button'
import axios from 'axios'
import usemainStore from "@stores/mainstore.js"


// Pinia store
const store = usemainStore()

// 查询选项状态
const queryType = ref('trajectory')
const queryOptions = [
  {label: '历史轨迹', value: 'trajectory'},
  {label: '数据中心图层', value: 'datacentre'}
]
const position = ref({left: 1100, top: window.innerHeight - 200}) // 初始 left + 计算 top

const showSearch = ref(false)
const toggleSearch = () => {
  showSearch.value = !showSearch.value
}
// 浮标和数据中心相关状态
const selectedPlatform = ref(null)
const filtered = ref([])
const allFloats = ref([])

const selectedDatacentre = ref(null)
const datacentres = ref([])

const loading = ref(false)
// 拖动逻辑
const floatingGroup = ref(null)
let offset = {x: 0, y: 0}
let dragging = false

function startDrag(e) {
  dragging = true
  const el = floatingGroup.value
  const rect = el.getBoundingClientRect()
  offset.x = e.clientX - rect.left
  offset.y = e.clientY - rect.top

  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)
}

function onDrag(e) {
  if (!dragging) return
  position.value.left = e.clientX - offset.x
  position.value.top = e.clientY - offset.y
}

function stopDrag() {
  dragging = false
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
  // 获取窗口宽度与球宽度，计算吸边
  const screenWidth = window.innerWidth
  const ballWidth = floatingGroup.value.offsetWidth
  const centerX = position.value.left + ballWidth / 2

  // 距离中心靠左则吸附左边，否则吸附右边（留 20px 边距）
  if (centerX < screenWidth / 2) {
    position.value.left = 20
  } else {
    position.value.left = screenWidth - ballWidth - 20
  }
}


// 清空切换选项
watch(queryType, () => {
  selectedPlatform.value = null
  selectedDatacentre.value = null
})

// 通用提示
function toast(severity, detail) {
  window.$toast?.add({
    severity,
    summary: '提示',
    detail,
    life: 2500
  })
}

watch(
    () => store.trajectoryPlatform,
    (newPlatform) => {
      if (newPlatform && store.trajectoryPoints.length > 0) {
        console.log('🎯 来自 FloatTrajectory 的轨迹触发:', newPlatform)
        showTrajectory(newPlatform)
      }
    }
)

// 主加载逻辑
async function loadData() {
  if (queryType.value === 'trajectory') {
    const platform = selectedPlatform.value?.platformnumber || selectedPlatform.value
    if (!platform) {
      toast('warn', '请选择或输入编号')
      return
    }
    await loadTrajectory(platform)
  } else if (queryType.value === 'datacentre') {
    if (!selectedDatacentre.value) {
      toast('warn', '请选择数据中心')
      return
    }
    await loadDatacentrePoints(selectedDatacentre.value)
  }
}

async function loadTrajectory(platform) {
  loading.value = true
  try {
    const res = await axios.get(`http://localhost:8000/api/argotrail/${platform}`)
    const points = res.data.points || []

    if (points.length === 0) {
      toast('info', `编号 ${platform} 没有轨迹数据`)
      return
    }

    await store.showTrajectory(platform)          // ✅ 主动执行绘图逻辑
  } catch (err) {
    console.error('❌ 加载轨迹失败:', err)
    toast('error', '轨迹加载失败')
  } finally {
    loading.value = false
  }
}

async function loadDatacentrePoints(dc) {
  try {
    store.toggleResetLayers();  // ✅ 先清除 Argometa 图层
    await new Promise(resolve => setTimeout(resolve, 300)); // 可选延迟

    const res = await axios.get('http://localhost:8000/argofloats/datacentre', {
      params: {dc}  // ✅ 添加查询参数
    });

    const points = res.data.points || [];
    store.applyFloatPoints(points, dc);
  } catch (err) {
    console.error('❌ 加载浮标点失败:', err);
    toast('error', '浮标点加载失败');
  }
}


// 搜索自动补全
function search(event) {
  const query = event.query.toString()
  filtered.value = allFloats.value.filter(f =>
      f.platformnumber?.toString().includes(query)
  )
}

// 初始化数据
onMounted(async () => {
  try {
    const floatRes = await axios.get('http://localhost:8000/api/argometa');
    allFloats.value = floatRes.data || [];

    const dcRes = await axios.get('http://localhost:8000/argofloats/datacentre');  // ✅ 不带参数
    datacentres.value = dcRes.data.datacentres || [];
  } catch (err) {
    console.error('❌ 初始化失败:', err);
  }
});

</script>


<style scoped>
.p-button {
  min-width: 80px;
}

:deep(.floating-animate) {
  transition: left 0.3s ease;
}

:deep(.p-inputtext),
:deep(.p-dropdown),
:deep(.p-autocomplete-input) {
  color: black !important; /* 白色背景，改黑字 */
  background-color: white !important;
  border: 1px solid #ccc;
}


:deep(.p-dropdown-panel),
:deep(.p-autocomplete-panel) {
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
}

:deep(.p-dropdown-item),
:deep(.p-autocomplete-item) {
  color: white;
}

:deep(.p-dropdown-item:hover),
:deep(.p-autocomplete-item:hover) {
  background-color: rgba(255, 255, 255, 0.1);
}
</style>
