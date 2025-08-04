<template>
  <div class="modal">
    <h4>Söksträng: "{{ chip.text }}"</h4>
    <br/>
    <div class="filters flex flex-col text-left">
        <h4>Parti</h4>
      <label v-for="p in parties" :key="p.name">
        <input
          type="checkbox"
          :value="p.code"
          v-model="localFilters.party"
        />
        {{ p.name }} ({{ p.code  }})
      </label>
    </div>
    <button @click="submit">Uppdatera</button>
    
    <button @click="$emit('close')">Avbryt</button>
  </div>
</template>

<script setup>
import { reactive, toRefs, watch } from 'vue'

const props = defineProps(['chip', 'filters'])
const emit = defineEmits(['updateFilters', 'close'])

const localFilters = reactive({
  party: [...(props.filters?.party || [])]
})

watch(() => props.filters, (newVal) => {
  localFilters.party = [...(newVal?.party || [])]
})

const submit = () => {
  emit('updateFilters', { ...localFilters })
  emit('close')
}

const parties = [
  { name: 'Socialdemokraterna', code: 'S' },
  { name: 'Centerpartiet', code: 'C' },
  { name: 'Kristdemokraterna', code: 'KD' },
  { name: 'Miljöpartiet de gröna', code: 'MP' },
  { name: 'Sverigedemokraterna', code: 'SD' },
  { name: 'Ny Demokrati', code: 'NYD' },
  { name: 'Arbetarpartiet kommunisterna', code: 'APK' },
  { name: 'Moderata samlingspartiet', code: 'M' },
  { name: 'Folkpartiet', code: 'FP' },
  { name: 'Vänsterpartiet', code: 'V' },
  { name: 'Vänsterpartiet Kommunisterna', code: 'VPK' },
  { name: 'Kristen demokratisk samling', code: 'KDS' },
  { name: 'Liberalerna', code: 'L' },
  { name: 'Vänsterpartiet', code: 'VP' }
]
</script>

<style scoped>
.modal {
  position: absolute;
  background: white;
  border: 1px solid #ccc;
  padding: 1rem;
  z-index: 10;
  top: 2rem;
  left: 0;
}
</style>
