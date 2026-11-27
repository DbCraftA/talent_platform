const providerNames = {
  aws: 'AWS',
  azure: 'Microsoft Azure',
  gcp: 'Google Cloud',
  ovh: 'OVHcloud',
  ovhcloud: 'OVHcloud',
  scaleway: 'Scaleway',
}

const providerColors = {
  aws: 'bg-amber-100 text-amber-900',
  azure: 'bg-sky-100 text-sky-800',
  gcp: 'bg-blue-100 text-blue-800',
  ovh: 'bg-indigo-100 text-indigo-900',
  ovhcloud: 'bg-indigo-100 text-indigo-900',
  scaleway: 'bg-violet-100 text-violet-900',
}

export function cloudProviderIdentity(provider) {
  const raw = String(provider ?? '').trim()
  const key = raw.toLowerCase()
  const name = providerNames[key] || raw || 'Fournisseur à préciser'
  return { name, initial: name[0].toLocaleUpperCase(), colorClass: providerColors[key] || 'bg-slate-100 text-slate-700' }
}
