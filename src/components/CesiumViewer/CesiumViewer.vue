<!--CesiumViewer.vue-->
<template>
  <main ref="container">
    <section class="fixed-top w-75 m-auto text-center">
      <slot name="header"></slot>
    </section>

    <section class="fixed-bottom w-75  m-auto text-center">
      <slot name="footer"></slot>
    </section>
  </main>
</template>

<script setup>
import {ref, useTemplateRef, onMounted} from "vue";
import usemainStore from "@stores/mainstore.js";
import {storeToRefs} from "pinia";
import * as Cesium from 'cesium'
import CesiumBegin from "./js/CesiumBegin.js";
import "@/assets/cesium/Widgets/widgets.css";
import {CesiumImageryLayers} from "@components/CesiumViewer/js/CesiumImageryLayers.js";
/**/
const props = defineProps(['visible', 'message']);
const store = usemainStore();
const {viewer_store, longitude, latitude, altitude} = storeToRefs(store);
const container = useTemplateRef('container');

/**/
onMounted(() => {
  const viewer = CesiumBegin.ning(container.value);
  viewer_store.value = viewer;
  viewer.scene.skyAtmosphere.show = false;

//   const videoElement = document.getElementById("trailer");
//
// const sphere = viewer.entities.add({
//   position: Cesium.Cartesian3.fromDegrees(-79, 39, 1000),
//   ellipsoid: {
//     radii: new Cesium.Cartesian3(1000, 1000, 1000),
//     material: videoElement,
//   },
// });
//
// viewer.trackedEntity = sphere;
// new Cesium.VideoSynchronizer({
//     clock: viewer.clock,
//     element: videoElement,
//   });
  CesiumImageryLayers.addTiandituLayers(viewer, 'img');
  CesiumImageryLayers.addTiandituLayers(viewer, 'cta', 'null');
  viewer.scene.splitPosition = 1
  CesiumImageryLayers.addTiandituLayers(viewer, 'ter');
  const argometaLayer = CesiumImageryLayers.addArgometaLayer(
      viewer,
      'http://localhost:8080/geoserver/argoproject/wms?service=WMS',
      'argoproject:argometa'
  );
  if (Cesium.ImagerySplitDirection && argometaLayer) {
    argometaLayer.splitDirection = Cesium.ImagerySplitDirection.NONE;
    viewer.imageryLayers.raiseToTop(argometaLayer);
  }

});
</script>

<style scoped>
.cesium-widget-credits {
  display: none !important;
}
</style>