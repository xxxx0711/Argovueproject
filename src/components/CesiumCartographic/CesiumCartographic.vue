<!--CesiumCartographic.vue-->
<script setup>
import usemainStore from "@stores/mainstore.js";
import { onMounted, toRaw, nextTick } from 'vue';

const store = usemainStore()


function toggleCoffeeLimit() {
  console.log('切换咖啡带限制')
  store.toggleLimit()


  nextTick(() => {
    const viewer = toRaw(store.viewer_store)
    if (viewer) {
      store.applyCoffeeBeltLimit()
    }
  })
}

onMounted(() => {
  const viewer = toRaw(store.viewer_store)

  if (viewer) {
    store.applyCoffeeBeltLimit()
  }
})
</script>
