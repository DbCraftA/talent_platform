export const managerUseCases = {
  chat: { inputTokens: 500, outputTokens: 250 },
  rag: { inputTokens: 1200, outputTokens: 300 },
  agent: { inputTokens: 800, outputTokens: 350 },
  code_assistant: { inputTokens: 1500, outputTokens: 400 },
}

export const interactionsByFrequency = { light: 2, regular: 5, intensive: 10 }

export function createManagerScenario() {
  return {
    useCase: 'chat', modelProfileId: 'lt_10b', activeUsersPerDay: '', usageFrequency: 'regular',
    peakFactor: 'business_stable', dataSensitivity: 'internal', priority: 'cost', geography: 'france',
  }
}

export function managerDailyRequests(form) {
  const users = String(form.activeUsersPerDay ?? '').trim()
  if (!/^[1-9]\d*$/.test(users) || !Number.isSafeInteger(Number(users))) {
    throw new RangeError('Indiquez un nombre entier positif d’utilisateurs actifs par jour.')
  }
  const interactions = interactionsByFrequency[form.usageFrequency]
  if (!interactions) throw new RangeError('Choisissez une fréquence d’utilisation.')
  const requests = Number(users) * interactions
  if (!Number.isSafeInteger(requests)) {
    throw new RangeError('Le volume estimé est trop élevé. Réduisez le nombre d’utilisateurs actifs.')
  }
  return requests
}

export function managerInferenceForm(form) {
  const workload = managerUseCases[form.useCase]
  if (!workload || !['lt_10b', '70b_plus'].includes(form.modelProfileId)
    || !['business_stable', 'business_peak_3x'].includes(form.peakFactor)) {
    throw new RangeError('Sélectionnez un usage, un modèle et un rythme de charge valides.')
  }
  return {
    useCase: form.useCase, modelProfileId: form.modelProfileId,
    requestsPerDay: managerDailyRequests(form),
    avgInputTokens: workload.inputTokens, avgOutputTokens: workload.outputTokens,
    peakFactor: form.peakFactor, dataSensitivity: form.dataSensitivity,
    priority: form.priority, geography: form.geography,
    precision: 'unknown', availabilityTarget: 'best_effort',
    ttftTarget: 'none', generationSpeedTarget: 'none',
  }
}
