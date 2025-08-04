<template>
  <div class="motion-list">
    <div
      v-for="motion in motions"
      :key="motion._source.dokument.dok_id"
      class="motion-item"
      @click="toggleExpanded(motion._source.dokument.dok_id)"
    >
      <div class="summary">
        <strong>{{ motion._source.dokument.titel }}</strong>
        <span>av {{ motion._source.dokument.subtitel }}</span>
        <img
            v-for="party in extractParties(motion._source.dokintressent)"
            :key="party"
            :src="getPartyIcon(party)"
            class="party-icon"
            :alt="party"
            />
        <span class="date">{{ formatDate(motion._source.dokument.datum) }}</span>
      </div>
      <transition name="fade">
        <div
          v-if="expanded === motion._source.dokument.dok_id"
          class="details"
          v-html="motion._source.dokument.html"
        ></div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// Props
const props = defineProps({
  motions: Array
})

// Expanded motion ID
const expanded = ref(null)
const toggleExpanded = (id) => {
  expanded.value = expanded.value === id ? null : id
}

// Format date
const formatDate = (dateStr) => new Date(dateStr).toISOString().split('T')[0]

const extractParties = (dokintressent) => {
  const raw = dokintressent?.intressent;
  if (!raw) return [];

  const list = Array.isArray(raw) ? raw : [raw];

  return Array.from(
    new Set(
      list.map(i => i.partibet?.toLowerCase()).filter(Boolean)
    )
  );
};
// Party icons (adjust paths as needed)
const getPartyIcon = (party) => 
  `https://riksdagsmotioner.dh.gu.se/img/partylogo-${party}.png` 
</script>

<style scoped>
.motion-item {
  border-bottom: 1px solid #ddd;
  padding: 1em 0;
  cursor: pointer;
}
.summary {
  display: flex;
  align-items: center;
  gap: 0.5em;
}
.party-icon {
  width: 20px;
  height: 20px;
  float: right;
  margin-left: auto;
}
.date {
  
  font-size: 0.9em;
  color: #888;
}
.details {
  margin-top: 1em;
  border-left: 4px solid #ccc;
  padding-left: 1em;
  background: #fafafa;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
