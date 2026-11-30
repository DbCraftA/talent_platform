import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { benchmarkAlignment, benchmarkBreakEven, benchmarkCapacityLabel, benchmarkCapacitySeries, benchmarkComparisons, benchmarkCostSeries, benchmarkLegend, benchmarkLegendRows, benchmarkMarkers, benchmarkMonthlyCost, benchmarkNoPoints, benchmarkRate, benchmarkReachedBreakEven, hasBenchmarkPoints } from '../src/lib/inference/benchmarkPresentation.js'

const fixture = JSON.parse(await readFile(new URL('../../../../../Downloads/benchmark_response (1).json', import.meta.url), 'utf8'))
const benchmark = fixture.economics.benchmark_comparison
const eu083 = JSON.parse(await readFile(new URL('../../../../../Downloads/benchmark_response (2).json', import.meta.url), 'utf8'))
const france083 = JSON.parse(await readFile(new URL('../../../../../Downloads/regional_france_response.json', import.meta.url), 'utf8'))

test('le comparatif est absent des anciennes réponses, sans faux point ni onglet', () => {
  assert.deepEqual(benchmarkComparisons({ generation: null }, 'chat'), [])
  assert.deepEqual(benchmarkComparisons(undefined, 'rag'), [])
  assert.equal(hasBenchmarkPoints({ points: [{ peak_tpm: 0, api_cost: null }] }), false)
  assert.equal(hasBenchmarkPoints({ points: [{ peak_tpm: 0, api_cost: 0 }] }), true)
})

test('RAG garde génération et indexation indépendantes et ignore la requête sans profil', () => {
  assert.deepEqual(benchmarkComparisons(benchmark, 'rag').map((item) => item.id), ['generation', 'index_embedding'])
  assert.deepEqual(benchmarkComparisons(benchmark, 'chat').map((item) => item.id), ['generation'])
  assert.equal(benchmark.embedding_components[0].status, 'no_matching_embedding_profile')
  assert.match(benchmarkNoPoints(benchmark.embedding_components[0].status), /Aucun profil/)
  assert.equal(benchmark.embedding_components[1].reference.model_id, 'cohere.embed-multilingual-v3')
  assert.equal(benchmark.embedding_components[1].reference.component_model, 'BAAI/bge-m3')
  assert.equal(benchmark.embedding_components[1].license_proxy, true)
})

test('abscisses linéaires TPM, zéro préservé, serveur tronqué, quota hors champ', () => {
  const generation = benchmark.generation
  const [api, conditional, one, multi] = benchmarkCostSeries(generation)
  assert.equal(api.data[0].x, 0)
  assert.equal(api.data[0].y, 0)
  assert.equal(conditional.data[0].y, null)
  assert.equal(conditional.dashed, true)
  assert.equal(api.dashed, false)
  assert.equal(api.color, conditional.color)
  assert.deepEqual(api.data.map((point) => point.x), generation.points.map((point) => point.peak_tpm / 60))
  assert.deepEqual(api.data.map((point) => point.y), generation.points.map((point) => point.api_cost))
  assert.equal(one.endpoint.x, generation.one_server.reference_capacity_tpm / 60)
  assert.equal(multi.endpoint.x, generation.multi_server.reference_capacity_tpm / 60)
  assert.equal(one.data.at(-1).y, generation.one_server.monthly_known_subtotal)
  assert.equal(multi.data.at(-1).y, generation.multi_server.monthly_known_subtotal)
  assert.equal(multi.label, `${generation.multi_server.servers} serveurs`)
  assert.deepEqual(benchmarkLegend(generation).map((item) => item.label), ['API managée', '1 serveur', '3 serveurs'])
  assert.deepEqual(benchmarkMarkers(generation).map((item) => item.value), [16250])
  assert.equal(generation.api.quota_tpm > generation.axis.x_max, true)
  assert.equal(benchmarkBreakEven(generation.break_even.one_server), 'Seuil non atteignable dans la configuration de référence')
  assert.equal(generation.one_server.monthly_total, null)
  assert.equal(generation.pricing.status, 'historical_sagemaker_us_report')
})

test('le quota de l’indexation est dans le champ et la série API conditionnelle reste distincte', () => {
  const index = benchmark.embedding_components[1]
  const [api, conditional, one, multi] = benchmarkCostSeries(index)
  assert.deepEqual(benchmarkMarkers(index).map((item) => item.value), [index.current.peak_tpm, index.api.quota_tpm])
  assert.equal(api.data.find((point) => point.x === index.api.quota_tpm / 60).y, conditional.data.find((point) => point.x === index.api.quota_tpm / 60).y)
  assert.deepEqual(benchmarkLegend(index).map((item) => item.label), ['API managée', '1 serveur', `${index.multi_server.servers} serveurs`])
  assert.equal(api.data.at(-1).y, null)
  assert.equal(conditional.data.at(-1).y !== null, true)
  assert.equal(one.endpoint.x, index.one_server.reference_capacity_tpm / 60)
  assert.equal(multi.endpoint.x, index.multi_server.reference_capacity_tpm / 60)
  assert.equal(index.one_server.capacity_status, 'derived_three_divided_by_three')
})

test('réponse partielle : aucun prix inventé et statut de seuil non validé', () => {
  const partial = { multi_server: { servers: 5 }, points: [{ peak_tpm: 0, api_cost: null, api_cost_conditional: 0, one_server_cost: null, multi_server_cost: 0 }, { peak_tpm: 10, api_cost: null, api_cost_conditional: 2, one_server_cost: null, multi_server_cost: null }], api: { quota_tpm: null }, axis: { x_max: 10, quota_in_range: true } }
  assert.equal(hasBenchmarkPoints(partial), true)
  const [api, conditional, one, multi] = benchmarkCostSeries(partial)
  assert.equal(api.data[0].y, null)
  assert.equal(conditional.data[0].y, 0)
  assert.deepEqual(one.data, [])
  assert.deepEqual(multi.data.map((point) => point.x), [0])
  assert.equal(multi.label, '5 serveurs')
  assert.deepEqual(benchmarkLegend(partial).map((item) => item.label), ['API managée', '5 serveurs'])
  assert.deepEqual(benchmarkMarkers(partial), [])
  assert.equal(benchmarkBreakEven({ status: 'indicative_within_reference_bounds', validated: false }), 'Seuil indicatif non validé')
  assert.equal(benchmarkBreakEven({ status: 'api_quota_unknown' }), 'Seuil à confirmer')
  assert.equal(benchmarkBreakEven({ status: 'beyond_api_quota' }), 'Augmentation de capacité API nécessaire pour atteindre ce volume')
})

test('V0.8.3 EU : génération alignée, tok/s totaux et plateaux transmis uniquement', () => {
  const comparison = eu083.economics.benchmark_comparison.generation
  assert.deepEqual(benchmarkAlignment(eu083), { serversAvailable: true, inconsistent: false })
  assert.equal(eu083.technical.capacity.selected_configuration.instance_type, 'ml.g7e.2xlarge')
  assert.equal(eu083.technical.capacity.selected_configuration.configuration_id, comparison.configuration_id)
  assert.equal(benchmarkRate(comparison.current.peak_tpm), 16250 / 60)
  assert.notEqual(benchmarkRate(comparison.current.peak_tpm), eu083.technical.performance.peak_output_tokens_per_second)
  assert.deepEqual(benchmarkCostSeries(comparison)[0].data.map((point) => point.x), comparison.points.map((point) => point.peak_tpm / 60))
  assert.deepEqual(benchmarkCapacitySeries(comparison)[0].data.map((point) => point.x), benchmarkCostSeries(comparison)[0].data.map((point) => point.x))
  const [api, one, multi] = benchmarkCapacitySeries(comparison)
  assert.equal(api.data[0].x, 0)
  assert.equal(api.data[0].y, 0)
  assert.equal(one.data.at(-1).y, comparison.one_server.reference_capacity_tpm / 60)
  assert.equal(multi.data.at(-1).y, comparison.multi_server.reference_capacity_tpm / 60)
  assert.equal(one.data.at(-1).y, one.data.at(-2).y)
  assert.equal(api.data.at(-1).y, api.data.at(-1).x)
  assert.deepEqual(benchmarkMarkers(comparison, true).map((marker) => marker.value), [16250 / 60])
  assert.deepEqual(benchmarkCapacityLabel(comparison, 'api_cost'), { rate: comparison.api.quota_tpm / 60, outOfRange: true })
  assert.deepEqual(benchmarkCapacityLabel(comparison, 'one_server'), { rate: comparison.one_server.reference_capacity_tpm / 60, outOfRange: false })
  assert.deepEqual(benchmarkLegendRows(comparison).map((row) => row.label), ['API managée', '1 serveur', '3 serveurs'])
  assert.equal(benchmarkMonthlyCost(comparison, 'one_server').label, 'Sous-total estimé')
  assert.equal(comparison.current.selected_server_monthly_compute, benchmarkMonthlyCost(comparison, 'one_server').amount)
  assert.equal(benchmarkReachedBreakEven(comparison.break_even.one_server), null)
})

test('V0.8.3 France : deux GPU sur le serveur retenu, API absente et quota inconnu', () => {
  const comparison = france083.economics.benchmark_comparison.generation
  assert.deepEqual(benchmarkAlignment(france083), { serversAvailable: true, inconsistent: false })
  assert.equal(france083.technical.capacity.selected_configuration.instance_type, 'h100-760')
  assert.equal(france083.technical.capacity.selected_configuration.hardware_profile.gpu_count_per_server, 2)
  const [api, one, multi] = benchmarkCapacitySeries(comparison)
  assert.equal(api.data.every((point) => point.y === null), true)
  assert.equal(one.data.at(-1).y, comparison.one_server.reference_capacity_tpm / 60)
  assert.equal(multi.data.at(-1).y, comparison.multi_server.reference_capacity_tpm / 60)
  assert.equal(benchmarkMonthlyCost(comparison, 'api_cost'), null)
  assert.equal(benchmarkCapacityLabel(comparison, 'api_cost'), null)
  assert.deepEqual(benchmarkLegendRows(comparison, true, 'cost').map((row) => row.label), ['1 serveur', '3 serveurs'])
  assert.deepEqual(benchmarkLegendRows(comparison).map((row) => row.label), ['1 serveur', '3 serveurs'])
  assert.deepEqual(benchmarkMarkers(comparison, true).map((marker) => marker.label), ['Votre besoin'])
})

test('un ID incohérent ou sans candidat interdit les séries serveur, sans masquer l’API', () => {
  const mismatched = structuredClone(eu083)
  mismatched.technical.capacity.selected_configuration.configuration_id = 'another-id'
  assert.deepEqual(benchmarkAlignment(mismatched), { serversAvailable: false, inconsistent: true })
  assert.deepEqual(benchmarkLegendRows(mismatched.economics.benchmark_comparison.generation, false).map((row) => row.label), ['API managée'])
  const missing = structuredClone(eu083)
  missing.technical.capacity.selected_configuration = null
  assert.deepEqual(benchmarkAlignment(missing), { serversAvailable: false, inconsistent: false })
  missing.economics.benchmark_comparison.generation.comparison_alignment = 'no_selected_cloud_candidate'
  assert.equal(benchmarkAlignment(missing).serversAvailable, false)
  const noCandidate = structuredClone(eu083)
  noCandidate.scenario_selection.selected_candidate = null
  noCandidate.scenario_selection.configuration_id = null
  noCandidate.technical.capacity.selected_configuration = null
  noCandidate.economics.benchmark_comparison.generation.comparison_alignment = 'no_selected_cloud_candidate'
  assert.equal(benchmarkAlignment(noCandidate).serversAvailable, false)
  assert.deepEqual(benchmarkAlignment(fixture), { serversAvailable: true, inconsistent: false })
})

test('une capacité partielle conserve null et les seuils non validés restent absents', () => {
  const partial = { points: [{ peak_tpm: 0, api_quota_bound_served_tpm: 0, one_reference_served_tpm: null }, { peak_tpm: 60, api_quota_bound_served_tpm: null, one_reference_served_tpm: 0 }] }
  const [api, one] = benchmarkCapacitySeries(partial)
  assert.deepEqual(api.data, [{ x: 0, y: 0 }, { x: 1, y: null }])
  assert.deepEqual(one.data, [{ x: 0, y: null }, { x: 1, y: 0 }])
  assert.equal(benchmarkRate(null), null)
  assert.equal(benchmarkReachedBreakEven({ status: 'indicative_within_reference_bounds', peak_tpm: 600, validated: false, within_hosted_reference: true, within_api_quota: true }), null)
  assert.equal(benchmarkReachedBreakEven({ status: 'indicative_within_reference_bounds', peak_tpm: 600, validated: true, within_hosted_reference: false, within_api_quota: true }), null)
  assert.equal(benchmarkReachedBreakEven({ status: 'indicative_within_reference_bounds', peak_tpm: 600, validated: true, within_hosted_reference: true, within_api_quota: true }), null)
  assert.equal(benchmarkReachedBreakEven({ status: 'validated_within_reference_bounds', peak_tpm: 600, validated: true, within_hosted_reference: true, within_api_quota: true }), 10)
})
