<!--/* vue-untitled / 2025-05-13 / gis@jou.edu.cn */-->
<script setup>
import CesiumViewer from "@components/CesiumViewer/CesiumViewer.vue";
import BoaLayer from "@components/BoaLayer/BoaLayer.vue";
import LoginCom from "@components/LoginCom/LoginCom.vue";
import MouseLocation from "@components/MouseLocation/MouseLocation.vue";
import Argoinfo_View from "@views/Argoinfo_View.vue";
import {useRouter} from "vue-router";
import {ref} from "vue";
// //引入useRouter
// const router = useRouter();//初始化路由器对象
// function login() {
//   console.log('登录了');
//   // router.push({path: '/signin'});
//  const platformnumber = ref(198745);
//   platformnumber.vule++;
//   router.push({
//     name: 'argoinfo',
//     params: {
//       pid: platformnumber.vule,
//     }
//   });
// }


</script>

<template>
  <keep-alive>
      <router-view></router-view>
  </keep-alive>

  <!--      声明式导航 编程式导航-->
  <!--    <section class="fixed-top-left ">-->
  <!--      <router-link :to="{name:'loginview'}" class="fx-3 text-info text-decoration-none">-->
  <!--        登录-->
  <!--      </router-link>-->
  <!--      <router-link :to="{name:'argoinfo',params:{pid:19753}}" class="fx-5 text-info text-decoration-none">-->
  <!--        Argo信息-->
  <!--      </router-link>-->
  <!--      <button @click="login">编程式导航</button>-->
  <!--    </section>-->

  <!--    <section>-->
  <!--      <div class="header-container">-->
  <!--        <BoaLayer></BoaLayer>-->
  <!--      </div>-->
  <!--      <header class="custom-header">-->
  <!--        Argo数据可视化系统 V2025.4-->
  <!--      </header>-->
  <!--    </section>-->

  <!--    <CesiumViewer class="vh-100">-->
  <!--      &lt;!&ndash;      <template #header>&ndash;&gt;-->
  <!--      &lt;!&ndash;        <com-one></com-one>&ndash;&gt;-->
  <!--      &lt;!&ndash;      </template>&ndash;&gt;-->
  <!--      &lt;!&ndash;      <template #footer>&ndash;&gt;-->
  <!--      &lt;!&ndash;        <com-two></com-two>&ndash;&gt;-->
  <!--      &lt;!&ndash;      </template>&ndash;&gt;-->
  <!--    </CesiumViewer>-->
  <!--    <MouseLocation></MouseLocation>-->

  <!--    <section class="fixed-top">-->
  <!--    <Argoinfo_View></Argoinfo_View>-->
  <!--    </section>-->
</template>
<!---->
<style scoped>

</style>
