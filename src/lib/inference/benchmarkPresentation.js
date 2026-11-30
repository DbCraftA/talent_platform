export const benchmarkNumber = (value) => value == null || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
export const benchmarkRate = (value) => benchmarkNumber(value) === null ? null : Number(value) / 60

export const hasBenchmarkPoints = (comparison) => Array.isArray(comparison?.points)
  && comparison.points.some((point) => benchmarkNumber(point?.peak_tpm) !== null
    && ['api_cost', 'api_cost_conditional', 'one_server_cost', 'multi_server_cost'].some((key) => benchmarkNumber(point[key]) !== null))

export function benchmarkComparisons(benchmark, patternId) {
  if (!benchmark) return []
  const generation = benchmark.generation
  const index = patternId === 'rag' && Array.isArray(benchmark.embedding_components)
    ? benchmark.embedding_components.find((item) => item?.component_id === 'index_embedding' && hasBenchmarkPoints(item))
    : null
  return [generation && { id: 'generation', label: 'Génération', comparison: generation }, index && { id: 'index_embedding', label: 'Indexation', comparison: index }].filter(Boolean)
}

export function benchmarkAlignment(result) {
  if (result?.api_version !== '0.8.3') return { serversAvailable: true, inconsistent: false }
  const generation = result?.economics?.benchmark_comparison?.generation
  const configuration = result?.technical?.capacity?.selected_configuration
  const ids = [generation?.configuration_id, configuration?.configuration_id, result?.scenario_selection?.configuration_id,
    result?.economics?.selected_cloud_scenario?.configuration_id, result?.economics?.cloud_gpu?.configuration_id,
    generation?.one_server?.configuration_id, generation?.multi_server?.configuration_id]
  const knownIds = ids.filter((id) => id != null)
  const inconsistent = knownIds.some((id) => id !== knownIds[0])
    || Boolean(configuration && generation?.configuration_id && !configuration.configuration_id)
    || Boolean(configuration && !generation?.configuration_id && generation?.comparison_alignment !== 'no_selected_cloud_candidate')
    || Boolean(generation?.configuration_id && result?.scenario_selection?.selected_candidate?.configuration_id
      && result.scenario_selection.selected_candidate.configuration_id !== generation.configuration_id)
  return {
    serversAvailable: Boolean(generation?.configuration_id && configuration?.configuration_id
      && generation?.comparison_alignment !== 'no_selected_cloud_candidate' && !inconsistent),
    inconsistent,
  }
}

const seriesDefinitions = [
  { key: 'api_cost', label: 'API managée', color: '#7042e8' },
  { key: 'api_cost_conditional', label: 'API managée', color: '#7042e8', conditional: true },
  { key: 'one_server_cost', label: '1 serveur', color: '#008b78', server: 'one_server' },
  { key: 'multi_server_cost', label: 'N serveurs', color: '#2563eb', server: 'multi_server' },
]

export function benchmarkCostSeries(comparison, includeServers = true) {
  const points = Array.isArray(comparison?.points) ? comparison.points : []
  return seriesDefinitions.filter((definition) => includeServers || !definition.server).map((definition) => {
    const valid = points.map((point) => ({ x: benchmarkRate(point?.peak_tpm), y: benchmarkNumber(point?.[definition.key]) }))
      .filter((point) => point.x !== null)
    const lastValidIndex = definition.server ? valid.findLastIndex((point) => point.y !== null) : valid.length - 1
    const data = definition.server ? valid.slice(0, lastValidIndex + 1) : valid
    return {
      ...definition,
      label: definition.server === 'multi_server' ? `${comparison?.multi_server?.servers ?? 'N'} serveurs` : definition.label,
      data,
      endpoint: definition.server && lastValidIndex >= 0 ? data[lastValidIndex] : null,
      dashed: Boolean(definition.conditional || (definition.server && comparison?.[definition.server]?.capacity_status !== 'reported_measurement')),
    }
  })
}

export function benchmarkCapacitySeries(comparison, includeServers = true) {
  const definitions = [
    { key: 'api_quota_bound_served_tpm', label: 'API managée', color: '#7042e8' },
    { key: 'one_reference_served_tpm', label: '1 serveur', color: '#008b78', server: 'one_server' },
    { key: 'multi_reference_served_tpm', label: `${comparison?.multi_server?.servers ?? 'N'} serveurs`, color: '#2563eb', server: 'multi_server' },
  ]
  return definitions.filter((definition) => includeServers || !definition.server).map((definition) => {
    const data = (Array.isArray(comparison?.points) ? comparison.points : [])
      .map((point) => ({ x: benchmarkRate(point?.peak_tpm), y: benchmarkRate(point?.[definition.key]) }))
      .filter((point) => point.x !== null)
    return { ...definition, data, endpoint: data.findLast((point) => point.y !== null) ?? null }
  })
}

export function benchmarkMarkers(comparison, inSeconds = false) {
  const max = benchmarkNumber(comparison?.axis?.x_max)
  const current = benchmarkNumber(comparison?.current?.peak_tpm)
  const quota = benchmarkNumber(comparison?.api?.quota_tpm)
  const display = inSeconds ? benchmarkRate : benchmarkNumber
  return [
    current !== null && (max === null || current <= max) ? { value: display(current), label: inSeconds ? 'Votre besoin' : 'Votre charge', color: '#4338ca' } : null,
    quota !== null && comparison?.axis?.quota_in_range === true && (max === null || quota <= max)
      ? { value: display(quota), label: inSeconds ? 'Quota API' : 'Limite API', color: '#7042e8' } : null,
  ].filter(Boolean)
}

export function benchmarkLegend(comparison, includeServers = true) {
  const series = benchmarkCostSeries(comparison, includeServers)
  return series.filter((item) => !item.conditional && (item.key === 'api_cost'
    ? series.slice(0, 2).some((api) => api.data.some((point) => point.y !== null))
    : item.data.some((point) => point.y !== null))).map(({ label, color }) => ({ label, color }))
}

export function benchmarkMonthlyCost(comparison, key) {
  if (key === 'api_cost') {
    const amount = benchmarkNumber(comparison?.current?.api_theoretical_monthly_cost)
    return amount === null ? null : { amount, label: 'Coût théorique' }
  }
  const server = comparison?.[key]
  const total = benchmarkNumber(server?.monthly_total)
  if (total !== null) return { amount: total, label: 'Coût mensuel' }
  const subtotal = benchmarkNumber(server?.monthly_known_subtotal)
  return subtotal === null ? null : { amount: subtotal, label: 'Sous-total estimé' }
}

export function benchmarkCapacityLabel(comparison, key) {
  const value = key === 'api_cost' ? comparison?.api?.quota_tpm : comparison?.[key]?.reference_capacity_tpm
  if (benchmarkNumber(value) === null) return null
  const max = benchmarkNumber(comparison?.axis?.x_max)
  const outOfRange = key === 'api_cost' ? comparison?.axis?.quota_in_range !== true
    : max !== null && Number(value) > max
  return { rate: benchmarkRate(value), outOfRange }
}

export function benchmarkLegendRows(comparison, includeServers = true, mode = 'capacity') {
  const capacity = benchmarkCapacitySeries(comparison, includeServers)
  const costs = benchmarkCostSeries(comparison, includeServers)
  return capacity.filter((item) => {
    if (mode === 'capacity') return item.data.some((point) => point.y !== null)
    return costs.filter((series) => item.server ? series.server === item.server : !series.server)
      .some((series) => series.data.some((point) => point.y !== null))
  }).map((item) => ({
    key: item.server ?? 'api_cost',
    label: item.label,
    color: item.color,
  }))
}

export function benchmarkReachedBreakEven(breakEven) {
  return breakEven?.status === 'validated_within_reference_bounds' && breakEven?.validated === true && breakEven?.within_hosted_reference === true
    && breakEven?.within_api_quota === true && benchmarkNumber(breakEven.peak_tpm) !== null
    ? benchmarkRate(breakEven.peak_tpm) : null
}

export function benchmarkBreakEven(breakEven) {
  switch (breakEven?.status) {
    case 'beyond_hosted_reference': return 'Seuil non atteignable dans la configuration de référence'
    case 'beyond_api_quota': return 'Augmentation de capacité API nécessaire pour atteindre ce volume'
    case 'indicative_within_reference_bounds': return 'Seuil indicatif non validé'
    default: return 'Seuil à confirmer'
  }
}

export function benchmarkNoPoints(status) {
  if (status === 'no_matching_embedding_profile') return 'Aucun profil de benchmark correspondant à cette longueur et à ce batch.'
  if (status === 'zero_or_missing_workload_shape') return 'Charge à préciser pour établir le comparatif.'
  return 'Aucun point de comparaison disponible pour cette estimation.'
}
