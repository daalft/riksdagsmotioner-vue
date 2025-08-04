<script setup lang="ts">
import { ref, watch } from 'vue';
import { fetchRegeringData } from '../services/api';
import { fetchMotionData } from '../services/api';
import { searchMotions } from '../services/api';
import { searchParty } from '../services/api';
import { fetchHits } from '../services/api';
import MotionList from './MotionList.vue';
import Government from './Government.vue';
import TimeSlider from './TimeSlider.vue';
import TabbedMotionList from './TabbedMotionList.vue';
import FilterModal from './FilterModal.vue'

const chartOptionsRelative = ref({});
const chartOptionsAbsolute = ref({});
const barChartOptions = ref([]);

const motionHits = ref<any[]>([]);

const hitCount = ref(0);
const currentOffset = ref(0);

const searchTerm = ref('');
const queryMode = ref('exact'); // Default to exact match
const startDate = ref('1971');
const endDate = ref('2020');
const selectedParties = ref<string[]>([]); // Array of selected party codes

const totalDocsByYear = ref<Record<string, number>>({});

const regeringenData = ref([]);

const graphShowRelative = ref(true);

const partyColors = {
  s: '#e31a1c',    // Socialdemokraterna
  m: '#6baed6',    // Moderaterna
  c: '#006d2c',    // Centerpartiet
  fp: '#4d4d4d',   // Folkpartiet/Liberalerna
  kd: '#08306b',   // Kristdemokraterna
  v: '#de2d26',    // Vänsterpartiet
  mp: '#31a354',   // Miljöpartiet
  sd: '#ffcc00',   // Sverigedemokraterna
  vpk: '#4d4d4d',  // VPK (historical, same as FP)
  l: '#08519c'     // Liberal
}

const input = ref('')
const chips = ref([])
const filters = ref({}) // maps chip.text => {party: [...]}

const activeChip = ref(null)

function addChip(text) {
  
  text = text.trim()
  if (!text) return
  const id = crypto.randomUUID() // or use a counter
  const chip = { id, text }
  chips.value.push(chip)
  filters.value[id] = { party: [] }

}

function onKeyDown(e) {
  if (['Enter', 'Comma', 'Tab'].includes(e.key)) {
    e.preventDefault()
    addChip(input.value)
    input.value = ''
  }
}

function openFilter(chip) {
  activeChip.value = chip
}

function updateFilters(chipText, newFilters) {
  filters.value[chipText] = newFilters
}
function removeChip(chip) {
  chips.value = chips.value.filter(c => c !== chip)
  delete filters.value[chip.id]
}
const doSearch = () => {
  // Build the search query based on input from chips + filters
  const searchQueries = chips.value.map(chip => {
    const filter = filters.value[chip.id] || {}
    const partyFilter = filter.party.length > 0 ? ` parti:(${filter.party.join(',')})` : ''
    return `${chip.text}${partyFilter}`
  }).join(',')
  console.log('Search queries:', searchQueries);
  searchTerm.value = searchQueries;
  console.log('Searching for:', searchTerm.value);
  // TODO: Should probably be stored locally
  // Always fetch regering.json
  // Only fetch if not already fetched
  if (regeringenData.value.length === 0) {
    fetchRegeringData().then(data => {
        console.log('Regeringen data:', data);
        regeringenData.value = data;
    });
  }
  if (!totalDocsByYear.value['total']) {
   
  fetchMotionData().then(data => {
    console.log('Motion data:', data);
    totalDocsByYear.value['total'] = data.doc_count;
    data.buckets.forEach((bucket: any) => {
      const year = bucket.key_as_string;
      totalDocsByYear.value[year] = bucket.doc_count;
    });
    startDate.value = '1971';
    endDate.value = '2025';

  });
}
  searchMotions(searchTerm.value, queryMode.value).then(data => {
    
    console.log('Search results:', data);
    chartOptionsRelative.value = buildEChartsOption(data, totalDocsByYear.value, true);
    chartOptionsAbsolute.value = buildEChartsOption(data, totalDocsByYear.value, false);
  });
  searchParty(searchTerm.value, queryMode.value, startDate.value, endDate.value).then(data => {
    console.log('Party search results:', data);
    for (const d in data.data) {
      
      barChartOptions.value.push(buildBarChartOption(data.data[d]));
    }
    //barChartOptions = buildBarChartOption(data);
});
  fetchHits(searchTerm.value, queryMode.value, startDate.value, endDate.value, selectedParties.value, currentOffset.value).then(data => {
    console.log('Hits:', data);
    /*motionHits.value = data[0].hits.map((hit: { _source: any; }) => hit._source);
    hitCount.value = data[0].total_hit_count;
    currentOffset.value = data[0].from_index;
    */
   motionHits.value = data;
    console.log('Total hits:', hitCount.value, 'from index:', currentOffset.value);
  });
};

function buildEChartsOption(result: { data: any[]; }, total_docs_by_year: Record<string, number>, displayRelative: boolean = true) {
  const xLabelsSet = new Set();
  const allSeries: { name: any; type: string; smooth: boolean; showSymbol: boolean; data: any[]; }[] = [];
  let maxYValue = 0;

  result.data.forEach(termData => {
    const seriesData: { value: any; count: any; total: number; percentage: string; }[] = [];

    termData.buckets.forEach((bucket: { key_as_string: any; doc_count: any; }) => {
      const year = bucket.key_as_string;
      const count = bucket.doc_count;
      const total = total_docs_by_year[year] || 1;
      const proportion = count / total || 0;
      const value = displayRelative ? proportion : count;

      xLabelsSet.add(year);
      seriesData.push({
        value,
        count,
        total,
        percentage: (proportion * 100).toFixed(4)
      });

      if (value > maxYValue) maxYValue = value;
    });

    allSeries.push({
      name: termData.key,
      type: 'line',
      smooth: true,
      showSymbol: false,
      data: seriesData
    });
  });

  const xLabels = Array.from(xLabelsSet).sort();

  return {
    title: {
      text: displayRelative ? 'Relative Term Trends (%)' : 'Absolute Term Trends',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any[]) => {
        const year = params[0].axisValue;
        const total = params[0].data.total;

        const lines = params.map((p: { data: { count: any; percentage: any; }; color: any; seriesName: any; }) => {
          const { count, percentage } = p.data;
          return `<span style="color:${p.color}">●</span> ${p.seriesName}: ${
            displayRelative ? `${percentage}%` : count
          }`;
        });

        return `<strong>${year}</strong><br/>Total antal dokument: ${total}<br/>${lines.join('<br/>')}`;
      }
    },
    legend: {
      top: 30
    },
    xAxis: {
      type: 'category',
      data: xLabels
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: displayRelative
        ? Math.ceil(maxYValue * 1000) / 1000
        : Math.ceil(maxYValue * 1.1), // add some breathing room
      axisLabel: {
        formatter: (val: number) => displayRelative ? (val * 100).toFixed(0) + '%' : val
      }
    },
    series: allSeries
  };
}

function buildBarChartOption(data: { buckets: any; key: any; doc_count: number; }) {
    console.log('Building bar chart option for:', data.key);
  const buckets = data.buckets;
  console.log('Buckets:', buckets);
  const categories = buckets.map((b: { key: string; }) => b.key.toUpperCase());
  console.log('Categories:', categories);
  const counts = buckets.map((b: { doc_count: any; }) => b.doc_count);
  console.log('Counts:', counts);
  const colors = buckets.map((b: { key: string | number; }) => partyColors[b.key] || '#aaa');
  console.log('Colors:', colors);
  return {
    title: {
      text: `Total mentions of "${data.key}" by party`,
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: { name: any; value: number; }) =>
        `${params.name}: ${params.value.toLocaleString()} (${(
          (params.value / data.doc_count) *
          100
        ).toFixed(2)}%)`
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: { fontWeight: 'bold' }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        type: 'bar',
        data: buckets.map((b: { doc_count: any; key: string | number; }) => ({
          value: b.doc_count,
          itemStyle: {
            color: partyColors[b.key] || '#aaa'
          }
        }))
      }
    ]
  }
}

function loadMore() {
  console.log('Loading more motions...');
  currentOffset.value += motionHits.value.length;
  fetchHits(searchTerm.value, queryMode.value, startDate.value, endDate.value, selectedParties.value, currentOffset.value).then(data => {
    console.log('More search results:', data);
    const newHits = data[0].hits.map((hit: { _source: any; }) => hit._source);
    motionHits.value.push(...newHits);
    hitCount.value = data[0].total_hit_count;
  });
}

watch([startDate, endDate], ([start, end]) => {
  console.log('Date range updated:', start, end);
  searchParty(start, end)
  fetchHits(start, end)
})
</script>

<template>
  <!--
  <input type="text" placeholder="Search..." v-model="searchTerm" @keypress.enter="doSearch"/>
-->
<div class="chip-input">
  <h4>Sökbegrepp:</h4>
    <div class="chip-list">
      <span
  class="chip"
  v-for="(chip, index) in chips"
  :key="chip.id"
>
  <span @click="openFilter(chip)">
    {{ chip.text }}
    <span v-if="filters[chip.id]?.party?.length > 0">
      ({{ filters[chip.id].party.join(', ') }})
    </span>
  </span>
  <button class="chip-remove" @click.stop="removeChip(chip)">×</button>
</span>
    </div>

    <input
      v-model="input"
      @keydown="onKeyDown"
      placeholder="Skriv och tryck på Enter"
    />

    <FilterModal
      v-if="activeChip"
      :chip="activeChip"
      :filters="filters[activeChip.id]"
      @close="activeChip = null"
      @updateFilters="updateFilters(activeChip.id, $event)"
    />
  </div>
  <select v-model="queryMode">
    <option value="exact">Exakt match</option>
    <option value="spanNear">Orden nära varandra</option>
    <option value="spanNearOrdinal">Orden nära och i ordning</option>
    <option value="anywhere">Orden var som helst i dokumentet</option>
  </select>
    <button @click="doSearch">Sök</button>

    <br/><br/>
    <button @click="graphShowRelative = !graphShowRelative">
      {{ graphShowRelative ? 'Visa absoluta värden' : 'Visa relativa värden' }}
    </button>
    <v-chart :option="chartOptionsRelative" style="height: 500px" autoresize v-show="graphShowRelative" />
    <v-chart :option="chartOptionsAbsolute" style="height: 500px" autoresize v-show="!graphShowRelative" />

    <br/><br/>

    <Government :periods="regeringenData" fromYear="1971" toYear="2025" svgWidth="700" />


    <br/><br/>

  <TimeSlider
    :startYear="startDate"
    :endYear="endDate"
    @update:startYear="startDate = $event"
    @update:endYear="endDate = $event"
    
  />

    <br/><br/>

    <div v-for="barChartOption in barChartOptions" :key="barChartOption.title.text">
      <v-chart :option="barChartOption" style="height: 400px; width: 800px" autoresize />
    </div>

    <br/><br/>

    <TabbedMotionList
      :motionHitData="motionHits"
      />
</template>

<style scoped>
.chip-list { margin-bottom: 0.5rem; }
.chip {
  display: inline-block;
  margin: 0.25rem;
  padding: 0.4rem 0.8rem;
  background-color: #e0e0e0;
  border-radius: 1rem;
  cursor: pointer;
}
</style>
