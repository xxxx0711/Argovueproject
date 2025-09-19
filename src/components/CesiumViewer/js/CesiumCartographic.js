/* CesiumCartographic.js */
import * as Cesium from 'cesium'
import { storeToRefs } from 'pinia'
import usemainStore from "@stores/mainstore.js";

const coffeeBeltRectangle = Cesium.Rectangle.fromDegrees(
  -160.0,
  -23.43687,
  180.0,
  23.43687
)

export function applyCoffeeBeltLimit(viewer) {
  const globe = viewer.scene.globe
  globe.cartographicLimitRectangle = coffeeBeltRectangle
  globe.showSkirts = false
  globe.backFaceCulling = false
  globe.undergroundColor = undefined
  viewer.scene.skyAtmosphere.show = false
}

export function toggleCoffeeBeltLimit(enabled) {
  const store = usemainStore()
  const { viewer_store } = storeToRefs(store)
  const viewer = viewer_store.value
  if (!viewer) return

  const globe = viewer.scene.globe
  globe.cartographicLimitRectangle = enabled ? undefined : coffeeBeltRectangle
}
