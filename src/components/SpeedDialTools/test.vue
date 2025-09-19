<!--SpeedDialTools.vue-->
<script setup>
import { ref } from 'vue'
import { useToast } from 'primevue/usetoast'
import usemainStore from "@stores/mainstore.js";

const toast = useToast()
const store = usemainStore()
const items = ref([
  {
    label: '分屏切换',
    icon: 'pi pi-star-half',
    command: () => {
      store.toggleSplit()
      toast.add({ severity: 'info', summary: '分屏切换', detail: store.showSplit ? '分屏已启用' : '分屏已禁用', life: 3000 })
    }
  },
  {
    label: '咖啡带限制',
    icon: 'pi pi-refresh',
    command: () => {
      store.toggleLimit()
      toast.add({ severity: 'success', summary: '操作提示', detail: store.limitEnabled ? '已启用咖啡带限制' : '已禁用咖啡带限制', life: 3000 })
    }
  },
  {
    label: '回到主视角',
    icon: 'pi pi-home',
    command: () => {
  store.flyToHome()
toast.add({
  severity: 'info',
  summary: '视图切换',
  detail: '已回到主视角',
  life: 3000
})

}

  },
  {
    label: '刷新 argometa 图层',
    icon: 'pi pi-refresh',
      command: () => {
    store.toggleResetLayers()
    toast.add({
      severity: 'success',
      summary: '操作提示',
      detail: store.argometaLoaded ? '已加载 argometa 图层' : '已清除非天地图图层',
      life: 3000
    })
  }
  }
])
</script>

<template>
  <Toast />
  <SpeedDial
    :model="items"
    type="quarter-circle"
    direction="down-right"
    :radius="120"
    :style="{ position: 'absolute', left: 0, top: 0 }"
  />
</template>
