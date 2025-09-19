<!--LoginCom-->
<script setup>
import InputText from "primevue/inputtext";
import Button from "primevue/button";
import Password from "primevue/password";
import Card from "primevue/card";
import Toast from "primevue/toast";
import {ref} from "vue";
import axios from "axios";
import md5 from "crypto-js/md5";
import {useRouter} from "vue-router";
import usemainStore from "../../stores/mainstore.js";
import {storeToRefs} from "pinia";
import {useToast} from 'primevue/usetoast';

const router = useRouter();
const store = usemainStore();
const {logined} = storeToRefs(store);
const username = ref("");
const password = ref("");
const remember = ref(false);
const toast = useToast();

async function login() {
  if (!username.value || !password.value) {
    toast.add({
      severity: 'warn',
      summary: '提示',
      detail: '请输入用户名和密码',
      life: 2000
    });
    return;
  }

  const hashedPassword = md5(password.value).toString();

  try {
    const res = await axios.post("http://localhost:8000/login", {
      username: username.value,
      password: hashedPassword
    });

    if (res.data.message === 1) {
      logined.value = true;
      toast.add({ severity: 'success', summary: '成功', detail: '登录成功', life: 1500 });
      router.push({ name: "mainview" });
    } else {
      toast.add({ severity: 'error', summary: '登录失败', detail: res.data.error, life: 3000 });
    }

  } catch (error) {
    toast.add({ severity: 'error', summary: '连接失败', detail: error.message, life: 3000 });
  }
}

function goToRegister() {
  router.push({ name: 'registerview' });
}
</script>

<template>
  <div class="login-bg">
    <Toast/>
    <div class="login-card">
      <div class="frosted-inner">
        <h2 class="login-title">登录</h2>
        <div>
          <InputText
              v-model="username"
              placeholder="用户名"
              class="w-full mb-3"
              style="width: 220px;"
          />

          <Password
              v-model="password"
              placeholder="密码"
              toggle-mask
              feedback="false"
              class="w-full"
              style="width: 220px;"
          />
        </div>


        <div class="mt-4" style="text-align: right; width: 220px;">
          <a @click.prevent="goToRegister" class="text-blue-300 underline cursor-pointer">我要注册</a>
        </div>

        <div class="mt-3" style="text-align: center;">
          <Button
              label="登录"
              class="border-none text-white"
              @click="login"
              :style="{
              backgroundColor: '#5b9f3e',
              fontWeight: 'bold',
              width: '220px'
              }"
          />
        </div>
      </div>
    </div>
  </div>

</template>


<style scoped>
.login-bg {
  background: url('/1.jpg') no-repeat center center fixed;
  background-size: cover;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  padding: 2rem;
  border-radius: 1rem;
  backdrop-filter: blur(12px);
  background-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.frosted-inner {
  padding: 2rem;
  border-radius: 1rem;
  backdrop-filter: blur(15px);
  background-color: rgba(255, 255, 255, 0.25);
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.1);
  width: 300px;
}

.login-title {
  font-size: 24px;
  font-weight: bold;
  text-align: center;
  color: #fff;
  margin-bottom: 1.5rem;
}
</style>
