<script setup lang="ts">
import { ref, onMounted } from 'vue';
import MotionList from './MotionList.vue';

const props = defineProps({
  motionHitData: Array
});

const hitCount = ref(0);
const currentOffset = ref(0);
const loadMore = () => {
  currentOffset.value += 10; // Adjust the offset for pagination
  // Logic to fetch more data can be added here if needed
};

onMounted(() => {
  
  console.log('Mounted TabbedMotionList with motionHitData:', props.motionHitData);
});
</script>

<template>
  
  <div v-for="motionHits in props.motionHitData" :key="motionHits.search_query">
    
  <MotionList :motions="motionHits.hits" />
      <div v-if="motionHits.total_hit_count > 0">
        <p>{{ motionHits.hits.length }} av {{ motionHits.total_hit_count }}</p>
        <button @click="loadMore" :disabled="currentOffset + motionHits.hits.length >= motionHits.total_hit_count">Se fler resultat</button>
      </div>
      <div v-if="!motionHits.hits.length">Inga motioner hittades.</div>
      
    </div>
</template>

<style scoped>

</style>
