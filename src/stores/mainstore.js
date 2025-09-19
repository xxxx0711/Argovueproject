/* mainstore.js */
import {defineStore} from "pinia";
import {ref, toRaw} from "vue";
import * as Cesium from 'cesium'
import {CesiumImageryLayers} from "@components/CesiumViewer/js/CesiumImageryLayers.js";
import axios from 'axios'


// declare a store id
const id = 'mainstore';
// declare refs = pinia state
const viewer_store = ref(null);
const altitude = ref(null);
const longitude = ref(100);
const latitude = ref(null);
const finitude = ref(null);
const magnitude = ref(null);
const logined = ref(false);
const count = ref(0);
const showSplit = ref(false);
const lineStyle = ref({left: '50%'});
const dragging = ref(false);
const limitEnabled = ref(false)
const coffeeBeltRectangle = Cesium.Rectangle.fromDegrees(-160, -23.5, 180, 23.5)
const trajectoryPlatform = ref(null);
const trajectoryPoints = ref([]);
const argometaLoaded = ref(true)
let highlightedPoint = null

// methods = pinia actions
function increment() {
    count.value++;
}

function loadboalayer(layername) {
    //
    count.value++;
    longitude.value = count.value;
    latitude.value = count.value + 1000;
    console.log(layername);
}

function clearlayers() {
    // clear all cesium layers
    const viewer = viewer_store.value;
    viewer.imageryLayers.removeAll();
    console.log('all layers cleared');
}

function getLayers() {
    const viewer = Cesium.defined(viewer_store.value) ? viewer_store.value : null;
    const layers = viewer?.imageryLayers?._layers || [];
    const img = layers.find(l => l.imageryProvider?.layer === 'img');
    const cta = layers.find(l => l.imageryProvider?.layer === 'cta');
    return {img, cta};
}

function enableSplit() {
    const viewer = viewer_store.value;
    if (!viewer) return;
    showSplit.value = true;
    viewer.scene.splitPosition = 0.5;
    const {img, cta} = getLayers();
    if (img) img.splitDirection = Cesium.ImagerySplitDirection.LEFT;
    if (cta) cta.splitDirection = Cesium.ImagerySplitDirection.RIGHT;
    lineStyle.value.left = '50%';
}

function disableSplit() {
    const viewer = viewer_store.value;
    if (!viewer) return;
    showSplit.value = false;
    viewer.scene.splitPosition = 1;
    const {img, cta} = getLayers();
    if (img) img.splitDirection = Cesium.ImagerySplitDirection.NONE;
    if (cta) cta.splitDirection = Cesium.ImagerySplitDirection.NONE;
    lineStyle.value.left = '100%';
}

function toggleSplit() {
    showSplit.value ? disableSplit() : enableSplit();
}

function applyCoffeeBeltLimit() {
    const viewer = viewer_store.value
    if (!viewer) return

    const globe = viewer.scene.globe
    globe.cartographicLimitRectangle = coffeeBeltRectangle
    globe.showSkirts = false
    globe.backFaceCulling = false
    globe.undergroundColor = undefined
    viewer.scene.skyAtmosphere.show = false
}

function toggleLimit() {
    limitEnabled.value = !limitEnabled.value;

    const viewer = viewer_store.value;
    if (!viewer) return;

    if (limitEnabled.value) {
        applyCoffeeBeltLimit(); // ✅ 启用限制
    } else {
        // ✅ 取消限制
        const globe = viewer.scene.globe;
        globe.cartographicLimitRectangle = undefined;
        globe.showSkirts = true;
        globe.backFaceCulling = true;
        globe.undergroundColor = Cesium.Color.BLACK.withAlpha(0.5);
        viewer.scene.skyAtmosphere.show = true;
        console.log("☑️ 已取消咖啡带限制");
    }
}

function flyToHome() {
    const viewer = viewer_store.value;
    if (!viewer) return;

    viewer.camera.flyHome(1.5);
    console.log("✅ 已回到主视角");
}

function toggleResetLayers() {
    const viewer = viewer_store.value
    if (!viewer) return

    if (argometaLoaded.value) {
        // 第一次点击：只保留天地图图层
        const layers = viewer.imageryLayers._layers
        for (let i = layers.length - 1; i >= 0; i--) {
            const layer = layers[i]
            const provider = layer.imageryProvider
            const layerName = provider?.layer
            const url = provider?.url || ''

            const isTianditu =
                url.includes('tianditu') ||
                ['img', 'cta'].includes(layerName) ||
                (provider?.credit?.text && provider.credit.text.includes('tianditu'))

            if (!isTianditu) {
                try {
                    viewer.imageryLayers.remove(layer, false)  // false 表示不要 destroy，以防渲染报错
                } catch (err) {
                    console.warn('❌ 图层移除失败:', err)
                }
            }
        }

        console.log('✅ 清除非天地图图层完成')
        argometaLoaded.value = false
    } else {
        // 第二次点击：重新加载 argometa 图层
        const layer = CesiumImageryLayers.addArgometaLayer(
            viewer,
            'http://localhost:8080/geoserver/argoproject/wms?service=WMS',
            'argoproject:argometa'
        )

        if (layer) {
            if (Cesium.ImagerySplitDirection) {
                layer.splitDirection = Cesium.ImagerySplitDirection.NONE
            }
            viewer.imageryLayers.raiseToTop(layer)
            console.log('✅ 重新加载 argometa 图层')
        } else {
            console.warn('❌ 添加 argometa 图层失败')
        }

        argometaLoaded.value = true
    }
}

function applyFloatPoints(points, datacentre) {
    const viewer = viewer_store.value;
    if (!viewer || !Array.isArray(points)) return;

    // 清除该数据中心的旧点（通过 ID 过滤）
    const oldEntities = viewer.entities.values.filter(e =>
        e.id && e.id.startsWith(`dc-${datacentre}-`)
    );
    oldEntities.forEach(e => viewer.entities.remove(e));

    // 添加新浮标点
    points.forEach(p => {
        if (p.lat != null && p.lng != null) {
            viewer.entities.add({
                id: `dc-${datacentre}-${p.platformnumber}`,
                position: Cesium.Cartesian3.fromDegrees(p.lng, p.lat),
                point: {
                    pixelSize: 6,
                    color: Cesium.Color.CYAN,
                    outlineColor: Cesium.Color.BLUE,
                    outlineWidth: 1
                },
                label: {
                    font: '12px sans-serif',
                    verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                    pixelOffset: new Cesium.Cartesian2(0, -10)
                }
            });
        }
    });

    console.log(`✅ 加载数据中心 ${datacentre} 的浮标点，共 ${points.length} 个`);
}

async function showTrajectory(platformNumber) {
    const viewer = toRaw(store.viewer_store.value);
    try {
        const res = await axios.get(`http://localhost:8000/api/argotrail/${platformNumber}`);
        const points = res.data.points || [];

        // 清除所有旧实体
        viewer.entities.removeAll();

        if (highlightedPoint) {
            viewer.entities.remove(highlightedPoint);
            highlightedPoint = null;
        }

        const validPoints = points.filter(p =>
            typeof p.lng === 'number' &&
            typeof p.lat === 'number' &&
            !isNaN(p.lng) &&
            !isNaN(p.lat)
        );

        const positions = validPoints.map(p =>
            Cesium.Cartesian3.fromDegrees(p.lng, p.lat)
        );

        // 添加轨迹线
        viewer.entities.add({
             id: `traj-line-${platformNumber}`,
            name: `轨迹-${platformNumber}`,
            polyline: {
                positions,
                width: 2,
                material: Cesium.Color.RED
            }
        });

        // 添加编号标签
        validPoints.forEach((p, idx) => {
            viewer.entities.add({
                id: `traj-point-${platformNumber}-${idx}`,
                position: Cesium.Cartesian3.fromDegrees(p.lng, p.lat),
                point: {pixelSize: 6, color: Cesium.Color.RED},
                label: {
                    text: String(idx + 1),
                    font: '12px sans-serif',
                    fillColor: Cesium.Color.GRAY,
                    verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                    pixelOffset: new Cesium.Cartesian2(0, -15),
                    disableDepthTestDistance: Number.POSITIVE_INFINITY
                }
            });
        });

        // 添加闪烁高亮点
        const last = validPoints[validPoints.length - 1];
        const blinkingColor = new Cesium.CallbackProperty((time) => {
            const alpha = 0.5 + 0.5 * Math.sin(Cesium.JulianDate.toDate(time).getTime() / 300);
            return Cesium.Color.YELLOW.withAlpha(alpha);
        }, false);

        highlightedPoint = viewer.entities.add({
            id: `traj-highlight-${platformNumber}`,
            position: Cesium.Cartesian3.fromDegrees(last.lng, last.lat),
            point: {
                pixelSize: 14,
                color: blinkingColor,
                outlineColor: Cesium.Color.WHITE,
                outlineWidth: 3,
                heightReference: Cesium.HeightReference.NONE
            }
        });

        // 动态轨迹播放
        const start = Cesium.JulianDate.now();
        const sampledPosition = new Cesium.SampledPositionProperty();
        validPoints.forEach((p, i) => {
            const time = Cesium.JulianDate.addSeconds(start, i * 2, new Cesium.JulianDate());
            sampledPosition.addSample(time, Cesium.Cartesian3.fromDegrees(p.lng, p.lat));
        });

        viewer.entities.add({
            id: `traj-float-${platformNumber}`,
            position: sampledPosition,
            billboard: {
                image: '/icon/float.png',
                scale: 0.3,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                heightReference: Cesium.HeightReference.NONE
            },
            path: {
                resolution: 1,
                material: Cesium.Color.PINK,
                width: 2,
                trailTime: 60,
                leadTime: 0
            }
        });

        const totalTime = validPoints.length * 2;
        const stop = Cesium.JulianDate.addSeconds(start, totalTime, new Cesium.JulianDate());
        viewer.clock.startTime = start.clone();
        viewer.clock.stopTime = stop.clone();
        viewer.clock.currentTime = start.clone();
        viewer.clock.clockRange = Cesium.ClockRange.CLAMPED;
        viewer.clock.multiplier = 1;
        viewer.clock.shouldAnimate = true;
        viewer.trackedEntity = undefined;

        // 相机缩放至轨迹
        if (positions.length > 0) {
            const boundingSphere = Cesium.BoundingSphere.fromPoints(positions);
            viewer.camera.flyToBoundingSphere(boundingSphere, {
                duration: 2.5,
                offset: new Cesium.HeadingPitchRange(0, -0.8, boundingSphere.radius * 3.5)
            });
        }

        console.log(`✅ 绘制轨迹: ${platformNumber}`);
    } catch (err) {
        console.error('❌ showTrajectory 加载失败:', err);
    }
}

function clearTrajectory() {
  const viewer = toRaw(store.viewer_store.value);

  if (!viewer) return;

  const allEntities = viewer.entities.values;
  const toRemove = [];

  for (let i = 0; i < allEntities.length; i++) {
    const e = allEntities[i];
    if (typeof e.id === 'string' && e.id.startsWith('traj-')) {
      toRemove.push(e);
    }
  }

  toRemove.forEach(e => viewer.entities.remove(e));
  trajectoryPoints.value = [];
  trajectoryPlatform.value = null;

  console.log('✅ 轨迹已清除，共删除:', toRemove.length);
}

// construct a store
const store = {
    viewer_store, longitude, latitude, altitude,
    finitude, magnitude, count, logined,
    increment, loadboalayer, clearlayers,
    showSplit, lineStyle, dragging,
    enableSplit, disableSplit, toggleSplit,
    applyCoffeeBeltLimit, limitEnabled, toggleLimit,
    applyFloatPoints, clearTrajectory,
    trajectoryPlatform, trajectoryPoints, flyToHome,
    toggleResetLayers, showTrajectory,
}
// pinia store setup
function storeSetup() {
    return store;
}
const options = {
    persist: {
        storage: sessionStorage,
    }
}
// define a pinia store
const usemainStore = defineStore(id, storeSetup, options);
export default usemainStore;