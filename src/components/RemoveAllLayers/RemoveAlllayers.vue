<template>
  <div class="remove-all-layers">
    <Button
      label="移除所有图层"
      icon="pi pi-ban"
      severity="danger"
      @click="resetImageryLayers"
    />
  </div>
</template>

<script setup>
import Button from 'primevue/button'
import { storeToRefs } from 'pinia'
import usemainStore from "@stores/mainstore.js";

const store = usemainStore()
const { viewer_store, loadedLayers } = storeToRefs(store)

function resetImageryLayers() {
  const viewer = viewer_store.value
  if (!viewer) {
    console.warn("💥 Viewer 未初始化，无法重置图层")
    return
  }

  const imageryLayers = viewer.imageryLayers
  const baseLayer = imageryLayers.get(0)

  if (!baseLayer) {
    console.warn("⚠️ 未检测到底图，终止操作")
    return
  }

  imageryLayers.removeAll(false) // 仅移除非底图图层
  imageryLayers.add(baseLayer)   // 重新加回默认底图

  store.loadedLayers = [];

  console.log("✅ 所有图层移除完毕，干净利落，欢迎继续操作")
}
</script>

<style scoped>
.remove-all-layers {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 9999;
}
</style>
