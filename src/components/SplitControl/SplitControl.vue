<!--SplitControl.vue-->
<template>
  <div
    v-show="store.showSplit"
    @mousedown="onMouseDown"
    :style="{
      position: 'fixed',
      top: 0,
      bottom: 0,
      width: '4px',
      background: 'linear-gradient(to bottom, #00c6ff, #0072ff)',
      boxShadow: '0 0 12px #00c6ff',
      borderRadius: '2px',
      cursor: 'col-resize',
      zIndex: 9999,
      ...store.lineStyle
    }"
  />
</template>

<script setup>
import { ref, toRaw } from 'vue'
import usemainStore from "@stores/mainstore.js";

// 获取 Pinia store
const store = usemainStore()

// 鼠标按下事件
function onMouseDown(e) {
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
  e.preventDefault()
}

// 鼠标移动事件：调整分屏位置
function onMouseMove(e) {
  const viewer = toRaw(store.viewer_store)
  if (!viewer) return

  const split = Math.min(0.95, Math.max(0.05, e.clientX / window.innerWidth))

  // 更新分屏位置
  viewer.scene.splitPosition = split
  store.lineStyle.left = `${split * 100}%`
}

// 鼠标松开事件
function onMouseUp() {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
}
</script>



