<!--TiandituBaseMap.vue-->
<template>
  <SplitButton style="position: fixed; right: 50px; top: 10px; z-index: 9999"label="底图切换"
      :model="items"
      @click="resetBasemap"
      severity="success"
      class="custom-split-button">底图切换</SplitButton>
  <div class="basemap-switcher">

  </div>
</template>

<script setup>
import {useToast} from 'primevue/usetoast'
import SplitButton from 'primevue/splitbutton'
import {storeToRefs} from 'pinia'
import usemainStore from "@stores/mainstore.js";
import {toRaw} from 'vue'
import {CesiumImageryLayers} from '@components/CesiumViewer/js/CesiumImageryLayers.js'

const toast = useToast()
const store = usemainStore()
const {viewer_store} = storeToRefs(store)

const resetBasemap = () => {
  applyBasemap('img')
}

const items = [
  {
    label: '天地图影像',
    command: () => applyBasemap('img')
  },
  {
    label: '天地图矢量',
    command: () => applyBasemap(' ter')
  },
  {
    label: '无底图',
    command: () => applyBasemap('none')
  }
]

function applyBasemap(type) {
  const viewer = toRaw(viewer_store.value)
  if (!viewer) return

  viewer.imageryLayers.removeAll()

  if (type === 'none') {
    toast.add({severity: 'info', summary: '底图移除', detail: '已关闭底图', life: 2500})
    return
  }

  CesiumImageryLayers.addTiandituLayers(viewer, type)
  CesiumImageryLayers.addTiandituLayers(viewer, 'cta', 'null') // 注记图层

  toast.add({severity: 'success', summary: '切换成功', detail: `已切换到底图：${type}`, life: 2500})
}
</script>

<style scoped>
/* 移除白色背景，设置统一宽度 */
.custom-split-button {
  background-color: transparent !important;
  border-radius: 4px;
  color: #409eff;
  width: 140px;
}

/* 下拉面板背景透明 + 同步宽度 */
.p-splitbutton .p-menu {
  background-color: white !important;
  width: 140px !important;
}
</style>
