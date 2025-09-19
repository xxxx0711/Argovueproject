/* vue-untitled / 2025-05-13 / gis@jou.edu.cn */
import vue from '@vitejs/plugin-vue';
import {defineConfig} from 'vite';
import {resolve} from 'path';
import path from 'path';
import cesium from 'vite-plugin-cesium';
import VueMacros from 'unplugin-vue-macros/vite';
// https://vite.dev/config/

// 基础配置
const host = 'localhost';
const root = './';
const base = './';
const file = 'index.html';
const main = `${root}${file}`;

// 别名
const resolvealias = {
  alias: {
    '@': resolve(__dirname, 'public'),
    '@views': resolve(__dirname, 'src/views'),
    '@stores': resolve(__dirname, 'src/stores'),
    '@components': resolve(__dirname, 'src/components'),
  }
};

// 开发服务器配置
const server = {
  host: host,
  port: 5173,
  open: false,
  watch: {
    usePolling: true,
    disableGlobbing: false,
  },
};

// 构建配置
const build = {
  manifest: true,
  emptyOutDir: true,
  reportCompressedSize: false,
  chunkSizeWarningLimit: 4096,
  rollupOptions: {
    input: {
      main: resolve(main),
    },
    output: {
      entryFileNames: '[name]-[hash].js',
      assetFileNames: 'assets/[name]-[hash][extname]',
    },
  },
};

// 预览配置
const preview = {
  host: host,
  port: 4173,
  open: false,
};

// 插件配置
const plugins = [
  VueMacros({
    setupSFC: true, // ✅ 开启 <script setup> 宏支持
  }),
  vue(),
    cesium(),
];
/*------------------------------*/
// 汇总配置对象
const config = {
  root: root,
  base: base,
  resolve: resolvealias,
  server: server,
  build: build,
  preview: preview,
  plugins: plugins
};

console.log('/* vue-untitled / gis@jou.edu.cn */');

const viteConfig = defineConfig(config);
export default viteConfig;