/* mainrouter.js */
import {createRouter, createWebHashHistory} from "vue-router";
import usemainStore from "@stores/mainstore.js";
import {storeToRefs} from "pinia";
import LoginView from "@views/LoginView.vue";
import MainView from "@views/MainView.vue";
import RegisterForm from "@components/RegisterForm/RegisterForm.vue";
import Argoinfo_View from "@views/Argoinfo_View.vue";
/*-----------------route----------------------*/
const loginview = {
    path: '/',
    component: LoginView,
    name: 'loginview',
    meta: {},
};
const mainview = {
    path: '/mainview',
    component: MainView,
    name: 'mainview',
    meta: {},
};
const argoinfoview = {
    path: '/argoinfoview/:pid',
    component: Argoinfo_View,
    name: 'argoinfo',
    meta: {},
};
const registerview = {
    path: '/register',
    component: RegisterForm,
    name: 'registerview',
    meta: {}
};

/*-----------------routes----------------------*/
const routes = [loginview, argoinfoview, mainview, registerview];
/*-----------------history----------------------*/
const history = createWebHashHistory();
/*-----------------options----------------------*/
const options = {
    routes: routes,
    history: history,
};
/*-----------------router----------------------*/
const mainrouter = createRouter(options);

/*-----------------guard----------------------*/
function guard(to, from) {
    const store = usemainStore();
    const {logined} = storeToRefs(store);
    const canlogin = logined.value;

    if (!canlogin && to.name !== 'loginview' && to.name !== 'registerview') {
        return { name: 'loginview' };
    }

    if (canlogin && to.name === 'loginview') {
        return { name: 'mainview' };
    }

    console.log('to.path=', to.path);
    console.log('from.path=', from.path);
    console.log('logined=', logined.value);
}

mainrouter.beforeEach(guard);

export default mainrouter;