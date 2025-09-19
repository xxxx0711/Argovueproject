<!--RegisterForm-->
<template>
  <div class="login-bg">
    <Toast/>
    <div class="login-card">
      <div class="frosted-inner">
        <h2 class="login-title">注册</h2>
        <InputText v-model="username" placeholder="用户名" class="w-full mb-3" style="width: 220px;"/>
        <Password v-model="password" placeholder="密码" toggle-mask feedback="false" class="w-full"
                  style="width: 220px;"/>
        <div class="mt-3" style="text-align: center;">
          <Button label="注册" class="border-none text-white"
                  :style="{ backgroundColor: '#2980b9', fontWeight: 'bold', width: '220px' }"
                  @click="register"/>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import {ref} from 'vue';
import {useRouter} from 'vue-router';
import {useToast} from 'primevue/usetoast';
import InputText from 'primevue/inputtext';
import Password from 'primevue/password';
import Button from 'primevue/button';
import Toast from 'primevue/toast';
import axios from 'axios';
import md5 from 'crypto-js/md5';


const username = ref('');
const password = ref('');
const toast = useToast();
const router = useRouter();
const hashedPassword = md5(password.value).toString();
const url = `http://localhost:8000/register/${username.value}/${hashedPassword}`;


async function register() {
  if (!username.value || !password.value) {
    toast.add({severity: 'warn', summary: '提示', detail: '请输入用户名和密码', life: 2000});
    return;
  }

  const hashedPassword = md5(password.value).toString();
  const url = `http://localhost:8000/register/${username.value}/${hashedPassword}`;

  try {
    const res = await axios.get(url);
    if (res.data.message === 1) {
      toast.add({severity: 'success', summary: '注册成功', detail: '请登录', life: 3000});
      router.push({name: 'loginview'});
    } else {
      toast.add({
        severity: 'warn',
        summary: '注册失败',
        detail: res.data.error || '请检查用户名是否重复',
        life: 3000
      });
    }
  } catch (err) {
    toast.add({
      severity: 'error',
      summary: '请求失败',
      detail: err.message || '服务器错误',
      life: 3000
    });
  }
}
</script>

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
