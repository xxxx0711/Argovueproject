/* vue-untitled / 2025-05-13 / gis@jou.edu.cn */
import {createApp} from 'vue';
import {createPinia} from "pinia";
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';
import mainrouter from "./router/mainrouter.js";
import './style.css';
import App from './App.vue';
import Panel from "primevue/panel";
import ToastService from 'primevue/toastservice';
import 'vue-data-ui/style.css';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import SpeedDial from 'primevue/speeddial'


window.CESIUM_BASE_URL = '/assets/cesium';
const app = createApp(App);
/*-----------------------*/
const pinia = createPinia();
app.use(pinia);
/*-----------------------*/
const options = {
    theme: {
        preset: Aura,
        options: {
            prefix: 'p',
            darkModeSelector: 'system',
            cssLayer: false
        }
    }
};
pinia.use(piniaPluginPersistedstate);//
app.use(PrimeVue, options);
app.use(ToastService);
/*-----------------------*/
app.use(mainrouter);

/*-----------------------*/
app.mount('#app');
/*-----------------------*/
app.component('Panel', Panel);
app.component('SpeedDial', SpeedDial)