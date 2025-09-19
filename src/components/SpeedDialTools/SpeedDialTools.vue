<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'primevue/usetoast'
import usemainStore from '@stores/mainstore'
const store = usemainStore()
const cartographicRef = ref()
const splitControlRef = ref()
const toast = useToast()

const items = computed(() => getItems(toast))

defineExpose({ cartographicRef, splitControlRef })

function getItems(toast) {
  return [
    {
      label: '区域限制',
      icon: 'pi pi-lock',
      command: () => {
        setTimeout(() => {
          toast.add({
            severity: 'info',
            summary: '操作提示',
            detail: '已切换区域限制',
            life: 3000
          })
          cartographicRef.value?.toggleLimit?.()
        }, 100)
      }
    },
    {
      label: '回到主视角',
      icon: 'pi pi-home',
      command: () => {
        setTimeout(() => {
          toast.add({
            severity: 'info',
            summary: '操作提示',
            detail: '已回到主视角',
            life: 3000
          })
          const viewer = store.viewer_store
          if (viewer) {
            viewer.camera.flyHome(1.5)
          }
        }, 100)
      }
    },
    {
      label: '图层分屏',
      icon: 'pi pi-columns',
      command: () => {
        setTimeout(() => {
          toast.add({
            severity: 'success',
            summary: '操作提示',
            detail: '图层分屏已切换',
            life: 3000
          })
          splitControlRef.value?.toggleSplit?.()
        }, 100)
      }
    }
  ]
}
</script>

<template>
  <SpeedDial
      :model="items"
      type="quarter-circle"
      direction="down-right"
      :radius="30"
      showIcon="pi pi-plus"
      hideIcon="pi pi-times"
      :style="{ position: 'absolute', left: '0', top: '0', zIndex: 9999 }"
  />
</template>
