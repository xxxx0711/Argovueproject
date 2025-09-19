/* CesiumBegin.js */
import * as Cesium from "cesium";

class CesiumBegin {
    static ning(container, baseurl = '/assets/cesium', extend = false) {
        if (!Cesium) {
            console.error('Missing API');
            return undefined;
        }
        window.CESIUM_BASE_URL = baseurl;
        Cesium.Ion.defaultAccessToken =
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhNzc5YmU3Yi04NDAyLTQyNmQtOTA1Mi04ZDAwYzVhMGM2' +
            'NzYiLCJpZCI6MTAzMDI4LCJpYXQiOjE2NTkxMTMyMjR9.q30BoB9iW8a1qWjHu2yBN22vsVvcGts372osJNTuBDc';

        const options = {
            infoBox: false,
            vrButton: false,
            geocoder: false,
            timeline: false,
            baseLayer: false
            //     Cesium.ImageryLayer.fromProviderAsync(
            //     Cesium.ArcGisMapServerImageryProvider.fromUrl(
            //         "https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer"
            //     )
            // ),
            ,
            animation: false,
            homeButton: false,
            scene3DOnly: false,
            shouldAnimate: true,
            baseLayerPicker: false,
            sceneModePicker: false,
            imageryProvider: false,
            fullscreenButton: false,
            projectionPicker: false,
            selectionIndicator: true,
            navigationHelpButton: false,
            sceneMode: Cesium.SceneMode.SCENE3D,
            navigationInstructionsInitiallyVisible: false,
            // terrain: Cesium.Terrain.fromWorldTerrain(),
            // requestRenderMode: true,
            // maximumRenderTimeChange: Infinity,
        };

        const viewer = new Cesium.Viewer(container, options);
        viewer.cesiumWidget.creditContainer.style.display = 'none';

        const scene = viewer.scene;
        scene.sun.show = false;
        scene.skyBox.show = false;

        const globe = scene.globe;
        globe.show = true;
        globe.translucency.enabled = false;
        globe.baseColor = Cesium.Color.GAINSBORO;
        globe.depthTestAgainstTerrain = false;

        if (extend) {
            viewer.extend(Cesium.viewerDragDropMixin);
            viewer.extend(Cesium.viewerPerformanceWatchdogMixin);
            viewer.extend(Cesium.viewerCesiumInspectorMixin);
        }

        return viewer;
    }
}

export default CesiumBegin;
