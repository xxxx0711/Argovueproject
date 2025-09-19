<!--VideoGlobePlayer.vue-->
<script setup>
import { ref, watch,toRaw } from 'vue'
import { storeToRefs } from 'pinia'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import * as Cesium from 'cesium'
import usemainStore from '@stores/mainstore.js'

const store = usemainStore()
const { viewer_store } = storeToRefs(store)

const playing = ref(false)
const speed = ref(1.0)
const videoRef = ref(null)
let videoEntity = null
let videoSync = null

const speedOptions = [
  { label: '0.5x', value: 0.5 },
  { label: '1x 正常', value: 1.0 },
  { label: '1.5x', value: 1.5 },
  { label: '2x', value: 2.0 }
]

// 抓取当前帧作为静止图像
function captureFrameImage(video) {
  const canvas = document.createElement('canvas')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

// 控制播放或暂停
function togglePlayPause() {
  const viewer = viewer_store.value
  const video = videoRef.value
  if (!viewer || !video) return

  if (!videoEntity) {
    // 创建球体
    videoEntity = viewer.entities.add({
      position: Cesium.Cartesian3.fromDegrees(-79, 39, 1000),
      ellipsoid: {
        radii: new Cesium.Cartesian3(1000, 1000, 1000),
        material: video
      }
    })

    viewer.trackedEntity = videoEntity
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(-79, 39, 5000000),
      duration: 2
    })
  }

  const rawEntity = toRaw(videoEntity)

  if (playing.value) {
    console.log('⏸️ 暂停视频')
    video.pause()

    // 抓帧图像设置为静态贴图
    const imageData = captureFrameImage(video)
    rawEntity.ellipsoid.material = new Cesium.ImageMaterialProperty({
      image: imageData
    })

    // 销毁同步器
    videoSync?.destroy?.()
    videoSync = null

    playing.value = false
  } else {
    console.log('▶️ 播放视频')

    // 恢复视频材质并播放
    rawEntity.ellipsoid.material = video

    video.playbackRate = parseFloat(speed.value || 1.0)
    video.play().then(() => {
      videoSync = new Cesium.VideoSynchronizer({
        clock: viewer.clock,
        element: video
      })
      playing.value = true
    }).catch(err => {
      console.error('❌ 播放失败:', err)
    })
  }
}


// 实时调整速度
watch(speed, (val) => {
  if (videoRef.value && isFinite(val)) {
    videoRef.value.playbackRate = val
  }
})
</script>

<template>
  <div class="video-player-control">
    <Button
        class="noborder-button"
        :label="playing ? '暂停视频' : '播放视频'"
        :icon="playing ? 'pi pi-pause' : 'pi pi-play'"
        :severity="playing ? 'secondary' : 'success'"
        @click="togglePlayPause"
    />

    <Dropdown
        v-model="speed"
        :options="speedOptions"
        optionLabel="label"
        placeholder="播放速度"
        class="speed-dropdown"
    />

    <video
        ref="videoRef"
        muted
        loop
        crossorigin
        playsinline
        style="width: 1px; height: 1px; opacity: 0;"
    >
      <source src="/video/Argo_ucsd.mp4" type="video/mp4"/>
    </video>
  </div>
</template>

<style scoped>
.noborder-button :deep(.p-button) {
  border: none !important;
  box-shadow: none !important;
}
.video-player-control {
  position: fixed;
  top: 10px;
  left: 1200px;
  z-index: 9999;
  display: flex;
  gap: 10px;
  align-items: center;

  background: none;
  padding: 0;
  border-radius: 0;
  box-shadow: none;

  width: fit-content;
}

.speed-dropdown {
  width: 100px;
}
</style>
