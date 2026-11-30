<template>
  <section v-if="tabs.length" class="w-full min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100" aria-label="Comparaison des stratégies d'inférence">
    <div class="p-4 sm:p-5">
      <h3 class="font-cabinet-grotesk text-lg font-bold text-gray-900">Comparaison des stratégies d'inférence</h3>
      <p class="mt-1 text-sm text-gray-600">Capacité de traitement et coût selon la charge</p>

      <div class="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-indigo-50 p-1" role="tablist" aria-label="Type de comparaison">
        <button v-for="mode in chartModes" :key="mode.id" type="button" role="tab" class="rounded-lg px-3 py-2 text-sm font-semibold transition-colors" :class="chartMode === mode.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-indigo-900 hover:bg-white'" :aria-selected="chartMode === mode.id" @click="chartMode = mode.id">{{ mode.label }}</button>
      </div>
      <div v-if="tabs.length > 1" class="mt-3 flex gap-1 rounded-lg bg-gray-50 p-1" role="tablist" aria-label="Composant comparé">
        <button v-for="tab in tabs" :key="tab.id" type="button" role="tab" class="min-w-0 flex-1 rounded-md px-3 py-1.5 text-xs font-semibold" :class="activeTab === tab.id ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-600'" :aria-selected="activeTab === tab.id" @click="activeTab = tab.id">{{ tab.label }}</button>
      </div>

      <p v-if="activeTab === 'index_embedding'" class="mt-3 text-xs text-gray-600">Indexation RAG : alternative de modèle, distincte du coût du LLM.</p>
      <p v-if="alignment.inconsistent && activeTab === 'generation'" class="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Données incohérentes : la configuration du comparatif ne correspond pas au scénario retenu. Les courbes serveur sont masquées.</p>
      <template v-if="hasChartData">
        <div class="mt-4 h-[220px] w-full min-w-0 max-w-full" role="img" :aria-label="chartDescription"><canvas ref="canvasRef"></canvas></div>
        <p class="mt-1 text-center text-[11px] text-gray-500">{{ activeTab === 'generation' ? 'Tokens totaux traités (entrée + sortie)' : 'Tokens d’entrée traités' }} · Limites de référence, non mesurées en saturation</p>
        <div class="mt-3 grid grid-cols-1 gap-2 text-xs text-gray-700 sm:grid-cols-3" aria-label="Légende du graphique">
          <div v-for="item in legend" :key="item.label" class="min-w-0 rounded-xl border border-gray-100 bg-gray-50 p-2.5">
            <div class="flex items-center gap-2 font-semibold text-gray-900"><span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ backgroundColor: item.color }"></span>{{ item.label }}</div>
            <p class="mt-1 text-gray-600">{{ item.key === 'api_cost' ? 'Quota API' : 'Capacité maximale de référence' }} : {{ capacityLabel(item.key) }}</p>
            <p class="mt-1 text-gray-600">{{ monthlyCostLabel(item.key) }}</p>
            <p v-if="insufficient(item.key)" class="mt-1 font-semibold text-amber-800">Capacité insuffisante pour votre besoin</p>
          </div>
        </div>
      </template>
      <p v-else class="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">{{ chartMode === 'capacity' && hasBenchmarkPoints(comparison) ? 'Données de capacité indisponibles pour cette estimation.' : benchmarkNoPoints(comparison.status) }}</p>

      <p v-if="configurationLine" class="mt-3 break-words text-xs text-gray-700">{{ configurationLine }}</p>
      <p v-if="benchmarkNumber(comparison.api?.quota_tpm) !== null && comparison.axis?.quota_in_range !== true && !legend.some((item) => item.key === 'api_cost')" class="mt-2 text-xs text-gray-600">Quota API hors champ : {{ number(benchmarkRate(comparison.api.quota_tpm)) }} tok/s.</p>
      <p v-if="activeTab === 'generation' && assessmentResult?.api_version === '0.8.3' && comparison.requested_model_override_status === 'not_supported_by_unified_memory_profile'" class="mt-2 text-xs text-amber-800">Modèle alternatif demandé non utilisé ; modèle retenu : {{ text(selectedConfiguration?.model_id) }}.</p>
      <p v-if="activeTab === 'generation' && comparison.hosting_override_status === 'not_applied_unscoped_to_sku'" class="mt-2 text-xs text-amber-800">Votre prix personnalisé n’a pas été appliqué à cette instance.</p>
      <p v-if="contextMessage" class="mt-3 rounded-xl bg-indigo-50 px-3 py-2 text-xs text-indigo-950">{{ contextMessage }}</p>

      <details class="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-600">
        <summary class="cursor-pointer font-semibold text-indigo-600">Hypothèses de calcul</summary>
        <div class="mt-3 space-y-3 break-words">
          <p class="text-amber-800">Résultats issus d’une simulation, à valider : les coûts et capacités peuvent comporter des écarts.</p>
          <p v-if="hasChartData">{{ chartMode === 'capacity' ? 'Plateaux et limites : points de référence transmis par le moteur, sans prédiction de latence.' : 'Pointillés : coût API théorique au-delà du quota ou coût de capacité serveur estimée. Points terminaux : capacité maximale de référence.' }}</p>
          <p v-if="comparison.current?.peak_tpm != null">Votre besoin : {{ number(benchmarkRate(comparison.current.peak_tpm)) }} tok/s.</p>
          <p>Quota API : {{ comparison.api?.quota_tpm == null ? 'Non disponible' : `${number(benchmarkRate(comparison.api.quota_tpm))} tok/s (limite équivalente, non garantie)` }}.</p>
          <p v-if="comparison.api?.quota_status === 'exceeded'" class="text-amber-800">Le prix API théorique porte sur la totalité du volume demandé, sans garantie que ce volume soit servi au-delà du quota.</p>
          <p v-if="comparison.pricing?.scope === 'known_subtotal'">Les coûts serveur sont des sous-totaux estimés ; exploitation, licence ou autres postes peuvent manquer.</p>
          <p v-if="activeTab === 'generation' && assessmentResult?.api_version === '0.8.3' && includeServers && comparison.current?.selected_server_monthly_compute != null">Compute du scénario retenu : {{ money(comparison.current.selected_server_monthly_compute) }} (distinct du sous-total estimé si des coûts annexes sont renseignés).</p>
          <p v-if="comparison.pricing?.status">Tarif hébergé : {{ comparison.pricing.status }}<span v-if="comparison.pricing?.hosting?.region"> · région {{ comparison.pricing.hosting.region }}</span><span v-if="comparison.pricing?.hosting?.source"> · source {{ comparison.pricing.hosting.source }}</span>. <span v-if="comparison.pricing?.api?.price_status">Tarif API : {{ comparison.pricing.api.price_status }}<span v-if="comparison.pricing.api.region"> · région {{ comparison.pricing.api.region }}</span>.</span></p>
          <p v-if="activeTab === 'index_embedding'">Modèle du pattern : {{ text(patternEmbeddingModel) }} ; modèle de calibration distinct : {{ text(comparison.reference?.model_id ?? comparison.reference_model ?? comparison.api?.model_id) }}. Alternative à qualifier, sans choix automatique ni addition au coût LLM.</p>
          <p v-if="comparison.license_proxy">Licence estimée à confirmer (proxy, pas un tarif officiel).</p>
          <template v-if="profile === 'architect'">
            <p v-if="activeTab === 'generation' && includeServers && selectedConfiguration">Configuration sélectionnée : {{ text(selectedConfiguration.model_id) }} · {{ text(selectedConfiguration.service) }} · {{ text(selectedConfiguration.instance_type) }} · {{ text(selectedConfiguration.region) }} · {{ optionalNumber(selectedConfiguration.hardware_profile?.gpu_count_per_server) }} GPU/serveur.</p>
            <p v-if="comparison.reference?.source === 'legacy_gpu_hypothesis'">Estimation à valider.</p>
            <p v-else-if="comparison.reference?.source === 'aws_public_20260420'">Estimation basée sur un benchmark externe.</p>
            <p v-if="comparison.reference?.source && comparison.reference.source !== 'legacy_gpu_hypothesis'">Source : {{ comparison.reference.source }} ; SKU source : {{ text(comparison.reference?.benchmark_instance_type ?? comparison.reference?.instance_type) }} ; modèle : {{ text(comparison.reference?.model_id) }} ; précision : {{ text(comparison.reference?.precision) }} ; runtime : {{ text(comparison.reference?.runtime) }} ; TP : {{ optionalNumber(comparison.reference?.tensor_parallelism) }} ; réplicas vérifiés : {{ comparison.reference?.replicas_verified === true ? 'oui' : comparison.reference?.replicas_verified === false ? 'non' : 'Non renseigné' }}.</p>
            <p v-if="activeTab === 'generation' && includeServers && selectedConfiguration?.scaling?.output_tps_after_failure != null">Après panne d’un réplica : {{ number(selectedConfiguration.scaling.output_tps_after_failure) }} tokens de sortie/s de référence (unité distincte du graphique, sans garantie).</p>
            <p v-if="comparison.reference?.source_url">Source : <a class="text-indigo-600 underline" :href="comparison.reference.source_url" target="_blank" rel="noopener noreferrer">{{ comparison.reference.source_url }}</a></p>
            <p v-if="comparison.reference?.batch_size != null || comparison.reference?.tokens_per_text != null || comparison.reference?.processing_hours_per_day != null">Indexation : batch {{ optionalNumber(comparison.reference?.batch_size) }}, {{ optionalNumber(comparison.reference?.tokens_per_text) }} tokens/texte, fenêtre {{ optionalNumber(comparison.reference?.processing_hours_per_day) }} h/j.</p>
            <p v-if="comparison.api?.quota_details?.limits?.override || comparison.api?.quota_details?.limits?.overrides">Overrides de quota : {{ JSON.stringify(comparison.api.quota_details.limits.override ?? comparison.api.quota_details.limits.overrides) }}.</p>
            <div v-if="generationObservations.length || embeddingGroups.length" class="border-t border-gray-100 pt-2">
              <p class="font-semibold text-gray-800">Observations du référentiel (pas de latence extrapolée)</p>
              <template v-if="activeTab === 'generation'">
                <p v-for="(point, index) in generationObservations" :key="index" class="mt-1">Concurrence {{ optionalNumber(point.concurrency) }} · sortie {{ optionalNumber(point.output_tps) }} tok/s<span v-if="point.latency_p50_ms != null"> · latence P50 {{ number(point.latency_p50_ms) }} ms</span><span v-if="point.latency_p90_ms != null"> · P90 {{ number(point.latency_p90_ms) }} ms</span><span v-if="point.latency_p99_ms != null"> · P99 {{ number(point.latency_p99_ms) }} ms</span><span v-if="point.ttft_p90_ms != null"> · TTFT P90 {{ number(point.ttft_p90_ms) }} ms</span></p>
              </template>
              <template v-else>
                <div v-for="group in embeddingGroups" :key="group.key" class="mt-2">
                  <p class="font-medium text-gray-800">Run {{ text(group.run) }} · service {{ text(group.service) }} · {{ optionalNumber(group.replicas) }} réplicas</p>
                  <p v-for="(point, index) in group.points" :key="index">Concurrence {{ optionalNumber(point.concurrency) }} · entrée {{ optionalNumber(point.input_tps) }} tok/s<span v-if="point.latency_p95_ms != null"> · latence P95 {{ number(point.latency_p95_ms) }} ms</span></p>
                </div>
              </template>
            </div>
          </template>
          <p v-if="queryUnavailable">Embedding des requêtes : {{ benchmarkNoPoints(queryUnavailable.status) }} {{ queryUnavailable.note }}</p>
        </div>
      </details>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart, LineController, LineElement, PointElement, LinearScale, Tooltip } from 'chart.js'
import { benchmarkAlignment, benchmarkCapacityLabel, benchmarkCapacitySeries, benchmarkComparisons, benchmarkCostSeries, benchmarkLegendRows, benchmarkMarkers, benchmarkMonthlyCost, benchmarkNoPoints, benchmarkNumber, benchmarkRate, benchmarkReachedBreakEven, hasBenchmarkPoints } from '../../lib/inference/benchmarkPresentation.js'

Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip)

const props = defineProps({ benchmark: { type: Object, default: null }, assessmentResult: { type: Object, default: null }, profile: { type: String, required: true }, patternId: { type: String, default: '' }, patternEmbeddingModel: { type: String, default: '' } })
const chartModes = [{ id: 'capacity', label: 'Capacité' }, { id: 'cost', label: 'Coût' }]
const tabs = computed(() => benchmarkComparisons(props.benchmark, props.patternId))
const activeTab = ref('generation')
const chartMode = ref('capacity')
const comparison = computed(() => tabs.value.find((tab) => tab.id === activeTab.value)?.comparison ?? tabs.value[0]?.comparison ?? {})
const alignment = computed(() => benchmarkAlignment(props.assessmentResult))
const includeServers = computed(() => activeTab.value !== 'generation' || alignment.value.serversAvailable)
const selectedConfiguration = computed(() => props.assessmentResult?.technical?.capacity?.selected_configuration)
const canvasRef = ref(null)
let chart

const number = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 4 }).format(value)
const exactNumber = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 15 }).format(value)
const money = (value) => `${number(value)} $/mois`
const shortNumber = (value) => value >= 1_000_000 ? `${number(value / 1_000_000)}M` : value >= 1_000 ? `${number(value / 1_000)}k` : number(value)
const text = (value) => value == null || value === '' ? 'Non renseigné' : String(value)
const optionalNumber = (value) => benchmarkNumber(value) === null ? 'Non renseigné' : number(value)

const queryUnavailable = computed(() => props.patternId === 'rag' && Array.isArray(props.benchmark?.embedding_components) ? props.benchmark.embedding_components.find((item) => item?.component_id === 'query_embedding' && !hasBenchmarkPoints(item)) : null)
const generationObservations = computed(() => Array.isArray(comparison.value.reference?.points) && activeTab.value === 'generation' ? comparison.value.reference.points : [])
const embeddingGroups = computed(() => {
  if (activeTab.value !== 'index_embedding' || !Array.isArray(comparison.value.reference?.points)) return []
  const groups = new Map()
  for (const point of comparison.value.reference.points) {
    const key = JSON.stringify([point.run_id ?? null, point.service ?? null, point.replicas ?? null])
    if (!groups.has(key)) groups.set(key, { key, run: point.run_id, service: point.service, replicas: point.replicas, points: [] })
    groups.get(key).points.push(point)
  }
  return [...groups.values()]
})
const costSeries = computed(() => benchmarkCostSeries(comparison.value, includeServers.value))
const capacitySeries = computed(() => benchmarkCapacitySeries(comparison.value, includeServers.value))
const displayedSeries = computed(() => chartMode.value === 'capacity' ? capacitySeries.value : costSeries.value)
const hasChartData = computed(() => displayedSeries.value.some((item) => item.data.some((point) => point.y !== null)))
const legend = computed(() => benchmarkLegendRows(comparison.value, includeServers.value, chartMode.value))
const chartDescription = computed(() => `${chartMode.value === 'cost' ? 'Coût mensuel en dollars' : activeTab.value === 'index_embedding' ? 'Débit utile en tokens d’entrée par seconde' : 'Débit utile en tokens totaux par seconde'} selon la charge demandée en tokens par seconde. ${legend.value.map((item) => item.label).join(', ')}.`)
const benchmarkCanShowBreakEven = computed(() => activeTab.value === 'generation' && props.assessmentResult?.api_version === '0.8.3' && includeServers.value && comparison.value.api?.same_model_id === true)

const configurationLine = computed(() => {
  if (activeTab.value === 'index_embedding') return comparison.value.reference?.instance_type ? `Indexation : ${comparison.value.reference.instance_type} · modèle ${comparison.value.reference?.model_id ?? 'non renseigné'}, distinct de ${props.patternEmbeddingModel || 'celui du pattern'}` : ''
  if (props.assessmentResult?.api_version === '0.8.3') {
    if (!alignment.value.serversAvailable || !selectedConfiguration.value) return ''
    const selected = selectedConfiguration.value
    return [selected.service, selected.instance_type, selected.region, selected.hardware_profile?.gpu_count_per_server != null ? `${selected.hardware_profile.gpu_count_per_server} × ${selected.accelerator_name ?? 'GPU'} / serveur` : selected.accelerator_name].filter((part) => part != null && part !== '').join(' · ')
  }
  const original = comparison.value.pricing?.hosting?.instance_type ?? comparison.value.reference?.instance_type
  const selected = props.assessmentResult?.scenario_selection?.selected_candidate?.instance_type
  return [original && `Serveur de référence : ${original}`, original && selected && original !== selected && 'Benchmark de référence indépendant du scénario retenu'].filter(Boolean).join(' · ')
})

function capacityLabel(key) {
  const capacity = benchmarkCapacityLabel(comparison.value, key)
  return capacity ? `${number(capacity.rate)} tok/s${capacity.outOfRange ? ' (hors champ)' : ''}` : 'Non disponible'
}

function monthlyCostLabel(key) {
  const cost = benchmarkMonthlyCost(comparison.value, key)
  if (!cost) return 'Tarif non disponible'
  if (key === 'api_cost') return `${cost.label} du volume demandé : ${money(cost.amount)}${comparison.value.api?.quota_status === 'exceeded' ? ' (quota à augmenter pour servir ce volume)' : ''}`
  return `${cost.label} : ${money(cost.amount)}`
}

function insufficient(key) {
  if (key === 'api_cost') return comparison.value.api?.quota_status === 'exceeded'
  return ['exceeded', 'beyond_reference', 'outside_reference', 'insufficient'].includes(comparison.value[key]?.demand_status)
}

const contextMessage = computed(() => {
  if (!hasChartData.value || (activeTab.value === 'generation' && alignment.value.inconsistent)) return ''
  if (comparison.value.api?.quota_status === 'exceeded') return 'Votre charge dépasse le quota API de référence. Une augmentation de quota ou une infrastructure dédiée est à envisager.'
  if (includeServers.value && insufficient('one_server')) return 'Un serveur unique ne permet pas d’absorber la totalité de votre charge.'
  if (chartMode.value === 'cost' && benchmarkCanShowBreakEven.value && ['one_server', 'multi_server'].every((key) => ['beyond_hosted_reference', 'beyond_api_quota'].includes(comparison.value.break_even?.[key]?.status))) return 'Aucun seuil de rentabilité atteignable avec les configurations comparées.'
  if (chartMode.value === 'capacity' && includeServers.value && comparison.value.multi_server?.demand_status === 'within_reference' && comparison.value.one_server?.demand_status !== 'within_reference') return 'Plusieurs serveurs permettent d’augmenter la capacité de traitement.'
  if (comparison.value.api?.quota_status === 'within_known_limits') return 'Votre charge reste dans les limites de quota estimées de l’API.'
  if (comparison.value.api?.quota_status === 'unknown') return 'Quota API à confirmer. Performances estimées à valider sur votre workload.'
  if (includeServers.value && comparison.value.one_server?.capacity_status && comparison.value.one_server.capacity_status !== 'reported_measurement') return 'Performances estimées à partir de configurations de référence, à confirmer sur votre workload.'
  return ''
})

const markersPlugin = {
  id: 'benchmarkMarkers',
  afterDatasetsDraw(instance) {
    const { ctx, chartArea, scales } = instance
    if (!chartArea) return
    const positions = benchmarkMarkers(comparison.value, true).map((marker) => ({ ...marker, x: scales.x.getPixelForValue(marker.value) }))
    if (chartMode.value === 'cost' && benchmarkCanShowBreakEven.value) {
      for (const key of ['one_server', 'multi_server']) {
        const value = benchmarkReachedBreakEven(comparison.value.break_even?.[key])
        if (value !== null && value <= scales.x.max) positions.push({ x: scales.x.getPixelForValue(value), label: 'Seuil de rentabilité', color: '#64748b' })
      }
    }
    ctx.save()
    ctx.font = '10px sans-serif'
    positions.forEach((marker, index) => {
      if (marker.x < chartArea.left || marker.x > chartArea.right) return
      ctx.strokeStyle = marker.color
      ctx.lineWidth = 1
      ctx.setLineDash([3, 4])
      ctx.beginPath()
      ctx.moveTo(marker.x, chartArea.top)
      ctx.lineTo(marker.x, chartArea.bottom)
      ctx.stroke()
      ctx.setLineDash([])
      const near = positions.slice(0, index).some((other) => Math.abs(marker.x - other.x) < 85)
      const width = ctx.measureText(marker.label).width
      ctx.fillStyle = marker.color
      ctx.textBaseline = 'top'
      ctx.textAlign = marker.x > chartArea.right - width - 6 ? 'right' : 'left'
      const x = ctx.textAlign === 'right' ? Math.max(chartArea.left + width + 2, marker.x - 3) : Math.min(chartArea.right - width - 2, marker.x + 3)
      ctx.fillText(marker.label, x, chartArea.top + (near ? 14 : 2))
    })
    ctx.restore()
  },
}

function drawChart() {
  chart?.destroy()
  chart = null
  if (!canvasRef.value || !hasChartData.value) return
  const series = displayedSeries.value.filter((item) => item.data.some((point) => point.y !== null))
  const datasets = series.map((item) => {
    const valid = item.data.filter((point) => point.y !== null)
    const plateau = chartMode.value === 'capacity' && valid.length > 1 && valid.at(-1).y === valid.at(-2).y && valid.at(-1).x > valid.at(-2).x
    return {
      label: item.label,
      data: item.data,
      borderColor: item.color,
      backgroundColor: item.color,
      borderWidth: 2.5,
      borderDash: item.dashed ? [5, 4] : [],
      pointRadius: (context) => item.endpoint && context.dataIndex === item.data.indexOf(item.endpoint) && (chartMode.value === 'cost' || plateau) ? 3 : 0,
      pointHoverRadius: 4,
      tension: 0,
      spanGaps: false,
      parsing: false,
      benchmarkKey: item.key,
      endpoint: item.endpoint,
    }
  })
  const max = benchmarkRate(comparison.value.axis?.x_max)
  const lastX = benchmarkRate(comparison.value.points?.findLast((point) => benchmarkNumber(point?.peak_tpm) !== null)?.peak_tpm)
  chart = new Chart(canvasRef.value, {
    type: 'line',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: 'nearest', intersect: false },
      layout: { padding: { top: 20, right: 6 } },
      scales: {
        x: { type: 'linear', min: 0, ...(max !== null && max > 0 ? { max } : lastX !== null && lastX > 0 ? { max: lastX } : {}), title: { display: true, text: 'Charge demandée (tok/s)', color: '#64748b', font: { size: 10 } }, ticks: { maxTicksLimit: 5, color: '#64748b', callback: (value) => shortNumber(value) }, grid: { color: '#f1f5f9' } },
        y: { type: 'linear', beginAtZero: true, title: { display: true, text: chartMode.value === 'capacity' ? 'Débit utile (tok/s)' : 'Coût mensuel ($)', color: '#64748b', font: { size: 10 } }, ticks: { maxTicksLimit: 5, color: '#64748b', callback: (value) => shortNumber(value) }, grid: { color: '#e5e7eb' } },
      },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: {
          title: (items) => items.length ? `${exactNumber(items[0].parsed.x)} tok/s demandés` : '',
          label: (item) => `${item.dataset.label} : ${chartMode.value === 'cost' ? `${exactNumber(item.parsed.y)} $/mois` : `${exactNumber(item.parsed.y)} tok/s utiles`}${item.dataset.benchmarkKey === 'api_cost_conditional' ? ' (théorique, quota à vérifier)' : ''}${item.dataset.endpoint && item.dataIndex === item.dataset.data.indexOf(item.dataset.endpoint) && chartMode.value === 'cost' ? ' · Capacité maximale de référence' : ''}`,
        } },
      },
    },
    plugins: [markersPlugin],
  })
}

onMounted(() => {
  watch([comparison, chartMode, includeServers], async () => { await nextTick(); drawChart() }, { immediate: true, flush: 'post' })
})
onBeforeUnmount(() => chart?.destroy())
</script>
