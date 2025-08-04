import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import VueECharts from 'vue-echarts'
import { use } from 'echarts/core'
import {
    CanvasRenderer
} from 'echarts/renderers'
import {
    LineChart,
    BarChart,
    /* PieChart,
    GaugeChart,
    RadarChart,
    FunnelChart,
    ScatterChart,
    MapChart,
    TreeChart,
    TreemapChart,
    SunburstChart,
    ParallelChart,
    SankeyChart,
    GraphChart,
    PictorialBarChart,
    ThemeRiverChart,
    BoxplotChart,
    HeatmapChart,
    LinesChart,
    CandlestickChart,
    EffectScatterChart,
    CustomChart,
    LiquidChart */
} from 'echarts/charts'
import {
    TitleComponent,
    LegendComponent,
    TooltipComponent,
    GridComponent,
    DatasetComponent,
    MarkLineComponent,
    MarkPointComponent,
    MarkAreaComponent,
    DataZoomComponent,
    VisualMapComponent,
    ToolboxComponent,
    TimelineComponent,
    LegendScrollComponent
} from 'echarts/components'

use([
    CanvasRenderer,
    LineChart,
    BarChart,
    TitleComponent,
    LegendComponent,
    TooltipComponent,
    GridComponent,
    DatasetComponent,
    MarkLineComponent,
    MarkPointComponent,
    MarkAreaComponent,
    DataZoomComponent,
    VisualMapComponent,
    ToolboxComponent,
    TimelineComponent,
    LegendScrollComponent
])

const app = createApp(App)
app.component('v-chart', VueECharts)
app.mount('#app')
