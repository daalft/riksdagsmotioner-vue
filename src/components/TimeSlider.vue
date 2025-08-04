<template>
  <div class="w-full max-w-3xl mx-auto py-10">
    <div class="flex justify-between text-sm font-medium text-gray-600 mb-2">
      <span>{{ startYear }}</span>
      <span>{{ endYear }}</span>
    </div>
    <div
      ref="slider"
      class="relative h-4 bg-gray-200 rounded-full"
      @mousedown="onMouseDown"
      @touchstart="onTouchStart"
    >
      <div
        class="absolute h-full bg-blue-400 rounded-full"
        :style="rangeStyle"
      ></div>

      <!-- Left (start) handle -->
      <div
        class="absolute top-1/2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full -translate-x-1/2 -translate-y-1/2 cursor-ew-resize z-10"
        :style="{ left: startPercent + '%' }"
        @mousedown.prevent="startDrag('start', $event)"
        @touchstart.prevent="startDrag('start', $event)"
      ></div>

      <!-- Right (end) handle -->
      <div
        class="absolute top-1/2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full -translate-x-1/2 -translate-y-1/2 cursor-ew-resize z-10"
        :style="{ left: endPercent + '%' }"
        @mousedown.prevent="startDrag('end', $event)"
        @touchstart.prevent="startDrag('end', $event)"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const minYear = 1971
const maxYear = 2025

const startYear = ref(1971)
const endYear = ref(2025)

const slider = ref(null)
let dragging = null

const startPercent = computed(() =>
  ((startYear.value - minYear) / (maxYear - minYear)) * 100
)
const endPercent = computed(() =>
  ((endYear.value - minYear) / (maxYear - minYear)) * 100
)

const rangeStyle = computed(() => ({
  left: startPercent.value + '%',
  width: endPercent.value - startPercent.value + '%',
}))

function getYearFromPosition(event) {
  const rect = slider.value.getBoundingClientRect()
  const clientX = event.touches ? event.touches[0].clientX : event.clientX
  const x = clientX - rect.left
  const percent = Math.min(Math.max(x / rect.width, 0), 1)
  return Math.round(minYear + percent * (maxYear - minYear))
}

function onMouseMove(event) {
  if (!dragging) return
  const year = getYearFromPosition(event)
  if (dragging === 'start') {
    startYear.value = Math.min(year, endYear.value)
  } else {
    endYear.value = Math.max(year, startYear.value)
  }
}

function onMouseUp() {
  dragging = null
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
  window.removeEventListener('touchmove', onMouseMove)
  window.removeEventListener('touchend', onMouseUp)
}

function startDrag(which, event) {
  dragging = which
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
  window.addEventListener('touchmove', onMouseMove)
  window.addEventListener('touchend', onMouseUp)
}

function onMouseDown(event) {
  event.preventDefault()
}

function onTouchStart(event) {
  event.preventDefault()
}
</script>

<style scoped>
/* Optional: prettier transitions */
div[style*="width"] {
  transition: width 0.1s ease, left 0.1s ease;
}
</style>
