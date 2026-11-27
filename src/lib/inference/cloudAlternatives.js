const validCost = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0

export function pricedCloudAlternatives(candidates) {
  if (!Array.isArray(candidates)) return []
  return candidates
    .filter((candidate) => candidate && candidate.eligible_for_selection !== false && candidate.candidate_status !== 'conditional_distributed' && candidate.currency && validCost(candidate.estimated_monthly_730h))
    .sort((left, right) => left.currency === right.currency
      ? Number(left.estimated_monthly_730h) - Number(right.estimated_monthly_730h)
      : String(left.currency || '').localeCompare(String(right.currency || '')))
}

export function monthlyCostDifference(candidate, selected, economics) {
  const selectedCost = selected?.estimated_monthly_730h
  if (!validCost(candidate?.estimated_monthly_730h) || !validCost(selectedCost)
    || !candidate.currency || !selected.currency || candidate.currency !== selected.currency
    || !validCost(economics?.monthly_cost) || economics.currency !== selected.currency
    || (economics.basis && !/730\s*h|730\s*hours|730\s*heures/i.test(economics.basis))
    || Math.abs(Number(economics.monthly_cost) - Number(selectedCost)) > 0.01) return null
  return Number(candidate.estimated_monthly_730h) - Number(selectedCost)
}
