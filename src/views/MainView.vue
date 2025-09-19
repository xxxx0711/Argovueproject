<!--MainView-->
<script setup>
import {ref, onMounted, nextTick} from 'vue'
import CesiumViewer from "@components/CesiumViewer/CesiumViewer.vue";
import Argoinfo_View from "@views/Argoinfo_View.vue";
import SplitControl from "@components/SplitControl/SplitControl.vue";
import MouseLocation from "@components/MouseLocation/MouseLocation.vue";
import test from '@components/SpeedDialTools/test.vue'
import CesiumCartographic from "@components/CesiumCartographic/CesiumCartographic.vue";
import BoaLayer from "@components/BoaLayer/BoaLayer.vue";
import FloatTrajectory from "@components/FloatTrajectory/FloatTrajectory.vue";
import TiandituBaseMap from "@components/TiandituBaseMap/TiandituBaseMap.vue";
import VideoGlobePlayer from "@components/VideoGlobePlayer/VideoGlobePlayer.vue";
</script>

<template>
  <main>
        <VideoGlobePlayer class="fixed-top"></VideoGlobePlayer>
        <BoaLayer class="fixed-top right:10px" ></BoaLayer>
    <test class="fixed-top"></test>
        <cesium-viewer class="vh-100"></cesium-viewer>
        <Argoinfo_View class="fixed-top"></Argoinfo_View>
        <SplitControl></SplitControl>
    <TiandituBaseMap class="fixed-top"></TiandituBaseMap>
        <FloatTrajectory class="fixed-top"></FloatTrajectory>
    <MouseLocation class="fixed-top"></MouseLocation>
  </main>

</template>

<style scoped>

</style>