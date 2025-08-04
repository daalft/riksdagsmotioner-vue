<template>
  <div>
    <!-- Ruler Bar -->
    <svg :width="svgWidth" :height="30">
      <g v-for="(segment, index) in segments" :key="index">
        <rect
          :x="segment.x"
          y="0"
          :width="segment.width"
          height="30"
          :fill="partyColors[segment.code] || '#ccc'"
        >
          <title>
            {{ partyNames[segment.code] }}:
            {{ formatDate(segment.from) }} → {{ formatDate(segment.to) }}
          </title>
        </rect>
        <text
          :x="segment.x + segment.width / 2"
          y="20"
          text-anchor="middle"
          font-size="14"
          fill="black"
          font-family="sans-serif"
        >
          {{ segment.code }}
        </text>
      </g>
    </svg>

    <!-- Legend -->
    <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px">
      <div
        v-for="(label, code) in partyNames"
        :key="code"
        style="display: flex; align-items: center; gap: 6px"
      >
        <span
          :style="{ backgroundColor: partyColors[code], width: '16px', height: '16px', display: 'inline-block' }"
        ></span>
        <span>{{ label }}</span>
      </div>
      <a
        href="https://sv.wikipedia.org/wiki/Sveriges_regering"
        target="_blank"
        rel="noopener noreferrer"
        style="margin-left: auto; font-size: 14px"
      >Wikipedia: Sveriges regering</a>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  periods: {
    type: Array,
    required: true
  },
  fromYear: {
    type: Number,
    default: 1970
  },
  toYear: {
    type: Number,
    default: 2025
  },
  svgWidth: {
    type: Number,
    default: 800
  }
})

// Color and label mappings
const partyColors = {
  S: '#fbc970', // Socialdemokratisk
  C: '#c8ff6e', // Center
  L: '#a4d3ff', // Liberal
  M: '#f5a6f9'  // Moderat
}

const partyNames = {
  S: 'Socialdemokratisk',
  C: 'Center',
  L: 'Liberal',
  M: 'Moderat'
}

// Map date → pixel
const timeScale = (dateStr) => {
  const base = new Date(`${props.fromYear}-01-01`).getTime()
  const max = new Date(`${props.toYear}-01-01`).getTime()
  const current = new Date(dateStr).getTime()
  const ratio = (current - base) / (max - base)
  return ratio * props.svgWidth
}

// Generate position/width for each period
const segments = computed(() => {
  return props.periods.map(p => ({
    code: p.code,
    from: p.from,
    to: p.to,
    x: timeScale(p.from),
    width: timeScale(p.to) - timeScale(p.from)
  }))
})

const formatDate = (d) => new Date(d).toISOString().split('T')[0]
</script>
