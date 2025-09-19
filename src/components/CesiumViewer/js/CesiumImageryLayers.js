/* CesiumImageryLayers.js */
import *as Cesium from "cesium";
import {provide} from "vue";

class CesiumImageryLayers {
    static addWMTSLayer(url, viewer) {
        const WMTSLayer = new Cesium.WebMapTileServiceImageryProvider({
            url: url,
            layer: "img",
            style: 'default',
            format: 'image/png',
            tileMatrixSetID: "GoogleMapsCompatible",
            maximumLevel: 19,
        });

        const layer = new Cesium.ImageryLayer(WMTSLayer, {
            alpha: 1.0,
        });

        viewer.imageryLayers.add(layer);
    }
static addTiandituLayers(viewer, layers = 'cta',split = 'left', showcredit = false) {
        const s = 'img,ibo,cva,vec,ter,cta,cia';
        const token = '0ac8f55461eaaae05f506349b4e441e6';
        // '85c9d12d5d691d168ba5cb6ecaa749eb';
        // '2333883c92ce5d09d171e5553996889c';
        const lyrs = layers.trim().split(',');
        for (const lyr of lyrs) {
            if (s.includes(lyr)) {
                const url = `http://{s}.tianditu.gov.cn/${lyr}_w/wmts?tk=${token}`;
                const options = {
                    "url": url,
                    "layer": lyr,
                    "style": 'default',
                    "tileMatrixSetID": 'w',
                    "format": 'tiles',
                    "maximumLevel": 18,
                    "subdomains": ['t0', 't1', 't2', 't3', 't4', 't5', 't6', 't7',],
                    "credit": new Cesium.Credit('TDT-' + lyr, showcredit),
                };
                const provider = new Cesium.WebMapTileServiceImageryProvider(options);
                const layer = Cesium.ImageryLayer.fromProviderAsync(provider);
                if(split==='left')
                {
                    layer.splitDirection = Cesium.SplitDirection.LEFT;
                }else {
                    layer.splitDirection = Cesium.SplitDirection.RIGHT;
                }

                viewer.imageryLayers.add(layer);
            } else {
                console.log('TDT', 'invalid layer name');
            }
        }

        return viewer.imageryLayers.length;
    }

    static addWMSLayer(viewer, url, layers) {
        const options = {
            url: url,
            layers: layers,
            parameters: {
                transparent: true,
                format: "image/png",
            },
        };

        try {
            const imageryProvider = new Cesium.WebMapServiceImageryProvider(options);
            const imageryLayer = new Cesium.ImageryLayer(imageryProvider);
            viewer.imageryLayers.add(imageryLayer);
        } catch (error) {
            console.error('加载 WMS 图层失败:', error);
        }
    }
     static addArgometaLayer(viewer, url, layers) {
    const options = {
      url: url,
      layers: layers,
      parameters: {
        transparent: true,
        format: "image/png"
      }
    };

    try {
      const imageryProvider = new Cesium.WebMapServiceImageryProvider(options);
            const imageryLayer = new Cesium.ImageryLayer(imageryProvider, {
        alpha: 1.0
      });
      viewer.imageryLayers.add(imageryLayer);
      console.log("✅ Argometa 图层已添加");
       return imageryLayer;
    } catch (error) {
      console.error("❌ 加载 Argometa 图层失败:", error);
    }
  }
static addWMSsvectorlayer(viewer, url, layers, styles = '', where = '1=1', showcredit = false) {
        const options = {
            "url": url,
            "layers": layers,
            "parameters": {
                "service": 'WMS',
                "version": '1.3.0',
                "format": 'image/png',
                "transparent": true,
                "styles": styles,
                "cql_filter": where,
            },
            "credit": new Cesium.Credit(url, showcredit),
        };
        const provider = new Cesium.WebMapServiceImageryProvider(options);
        const layer = Cesium.ImageryLayer.fromProviderAsync(provider);
        layer.splitDirection = Cesium.SplitDirection.RIGHT;
        viewer.imageryLayers.add(layer);
        //viewer.imageryLayers.addImageryProvider(provider);
        return viewer.imageryLayers.length;
    }
}
export {CesiumImageryLayers};



