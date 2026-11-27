import test from 'node:test'
import assert from 'node:assert/strict'
import { cloudProviderIdentity } from '../src/lib/inference/cloudProviderIdentity.js'

test('les fournisseurs connus et alias ont un monogramme et une teinte distincte', () => {
  for (const [provider, name, initial, colorClass] of [
    ['aws', 'AWS', 'A', 'bg-amber-100 text-amber-900'],
    [' AZURE ', 'Microsoft Azure', 'M', 'bg-sky-100 text-sky-800'],
    ['gcp', 'Google Cloud', 'G', 'bg-blue-100 text-blue-800'],
    ['ovh', 'OVHcloud', 'O', 'bg-indigo-100 text-indigo-900'],
    ['ovhcloud', 'OVHcloud', 'O', 'bg-indigo-100 text-indigo-900'],
    ['scaleway', 'Scaleway', 'S', 'bg-violet-100 text-violet-900'],
  ]) {
    assert.deepEqual(cloudProviderIdentity(provider), { name, initial, colorClass })
  }
})

test('un fournisseur inconnu ou absent reste affichable sans actif externe', () => {
  assert.deepEqual(cloudProviderIdentity('  Autre Cloud  '), { name: 'Autre Cloud', initial: 'A', colorClass: 'bg-slate-100 text-slate-700' })
  assert.deepEqual(cloudProviderIdentity(null), { name: 'Fournisseur à préciser', initial: 'F', colorClass: 'bg-slate-100 text-slate-700' })
})
