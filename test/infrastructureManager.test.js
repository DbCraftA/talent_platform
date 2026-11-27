import test from 'node:test'
import assert from 'node:assert/strict'
import { buildInferencePayload } from '../src/lib/inference/apiPayload.js'
import { createManagerScenario, managerDailyRequests, managerInferenceForm, managerUseCases } from '../src/lib/inference/managerScenario.js'
import { monthlyCostDifference, pricedCloudAlternatives } from '../src/lib/inference/cloudAlternatives.js'

function scenario(overrides = {}) {
  return { ...createManagerScenario(), activeUsersPerDay: '100', ...overrides }
}

test('les volumes et profils métier deviennent des requêtes quotidiennes explicites', () => {
  for (const [frequency, requests] of [['light', 200], ['regular', 500], ['intensive', 1000]]) {
    const form = scenario({ usageFrequency: frequency })
    assert.equal(managerDailyRequests(form), requests)
    assert.equal(buildInferencePayload(managerInferenceForm(form)).requests_per_day, requests)
  }
  assert.equal(buildInferencePayload(managerInferenceForm(scenario({ peakFactor: 'business_stable' }))).traffic_profile, 'business_stable')
  assert.equal(buildInferencePayload(managerInferenceForm(scenario({ peakFactor: 'business_peak_3x' }))).traffic_profile, 'business_peak_3x')
})

test('chaque usage et les deux tailles de modèle conservent des hypothèses isolées du formulaire technique', () => {
  for (const [useCase, assumptions] of Object.entries(managerUseCases)) {
    for (const [modelProfileId, modelClass] of [['lt_10b', 'lt_10b'], ['70b_plus', '70b_plus']]) {
      const payload = buildInferencePayload(managerInferenceForm(scenario({ useCase, modelProfileId })))
      assert.equal(payload.use_case, useCase)
      assert.equal(payload.model_class, modelClass)
      assert.equal(payload.avg_input_tokens, assumptions.inputTokens)
      assert.equal(payload.avg_output_tokens, assumptions.outputTokens)
      assert.deepEqual(payload.advanced, { availability: 'best_effort' })
      assert.equal(Object.hasOwn(payload, 'use_case_options'), false)
      assert.equal(Object.hasOwn(payload, 'role'), false)
    }
  }
})

test('volume invalide ou débordement refusé avant tout appel API', () => {
  for (const activeUsersPerDay of ['', '0', '-2', '1.2', 'abc', '9007199254740992', '1e3']) {
    assert.throws(() => managerInferenceForm(scenario({ activeUsersPerDay })), RangeError)
  }
  assert.throws(() => managerInferenceForm(scenario({ activeUsersPerDay: String(Number.MAX_SAFE_INTEGER), usageFrequency: 'intensive' })), /trop élevé/)
  assert.throws(() => managerInferenceForm(scenario({ useCase: 'batch' })), RangeError)
})

test('le parcours architecte garde son contrat de payload', () => {
  const payload = buildInferencePayload({ useCase: 'chat', modelProfileId: '70b_plus', requestsPerDay: '100', avgInputTokens: '15', avgOutputTokens: '200', peakFactor: 'business_peak_3x', dataSensitivity: 'internal', priority: 'cost', geography: 'france', precision: 'unknown', availabilityTarget: 'best_effort', ttftTarget: 'none', generationSpeedTarget: 'none' })
  assert.deepEqual(payload, { use_case: 'chat', model_class: '70b_plus', requests_per_day: 100, avg_input_tokens: 15, avg_output_tokens: 200, traffic_profile: 'business_peak_3x', data_sensitivity: 'internal', priority: 'cost', geography: 'france', advanced: { availability: 'best_effort' } })
})

test('alternatives éligibles chiffrées triées sans muter ni inclure les options distribuées', () => {
  const candidates = [
    { instance_type: 'expensive', estimated_monthly_730h: 900, currency: 'EUR' },
    { instance_type: 'missing', estimated_monthly_730h: null },
    { instance_type: 'conditional', estimated_monthly_730h: 100, currency: 'EUR', candidate_status: 'conditional_distributed' },
    { instance_type: 'ineligible', estimated_monthly_730h: 50, currency: 'EUR', eligible_for_selection: false },
    { instance_type: 'cheap', estimated_monthly_730h: 300, currency: 'EUR' },
  ]
  assert.deepEqual(pricedCloudAlternatives(candidates).map((item) => item.instance_type), ['cheap', 'expensive'])
  assert.equal(candidates[0].instance_type, 'expensive')
  assert.deepEqual(pricedCloudAlternatives(null), [])
})

test('écarts calculés seulement entre prix à la demande comparables au scénario recommandé', () => {
  const selected = { estimated_monthly_730h: 900, currency: 'EUR' }
  const economics = { monthly_cost: 900, currency: 'EUR', basis: '730h' }
  assert.equal(monthlyCostDifference({ estimated_monthly_730h: 300, currency: 'EUR' }, selected, economics), -600)
  assert.equal(monthlyCostDifference({ estimated_monthly_730h: 1000, currency: 'USD' }, selected, economics), null)
  assert.equal(monthlyCostDifference({ estimated_monthly_730h: null, currency: 'EUR' }, selected, economics), null)
  assert.equal(monthlyCostDifference({ estimated_monthly_730h: 300, currency: 'EUR' }, selected, { ...economics, basis: 'usage' }), null)
  assert.equal(monthlyCostDifference({ estimated_monthly_730h: 300, currency: 'EUR' }, selected, { ...economics, monthly_cost: 800 }), null)
})
