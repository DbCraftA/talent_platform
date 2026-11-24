import assert from 'node:assert/strict'
import test from 'node:test'
import { portalDemoEnabled } from '../src/lib/portalDemo.js'
import { portalDemoPreviewEnabled } from '../vite.config.js'
import { getMockAdminMission, validateMockMission } from '../src/services/adminMissionService.js'
import { applyToMockMission, getMockMissionApplications } from '../src/services/missionService.js'
import { respondToMockInvitation } from '../src/services/engagementService.js'

test('activation explicite seulement en local ou sur Deploy Preview Netlify', () => {
  assert.equal(portalDemoEnabled({ DEV: true, PROD: false }), true)
  for (const context of ['deploy-preview', 'production', 'branch-deploy', undefined]) {
    for (const value of ['true', 'false', undefined]) {
      const enabled = context === 'deploy-preview' && value === 'true'
      assert.equal(portalDemoPreviewEnabled({ CONTEXT: context, VITE_PORTAL_DEMO: value }), enabled)
      assert.equal(portalDemoEnabled({ DEV: false, PROD: true, VITE_PORTAL_DEMO_PREVIEW: enabled }), enabled)
    }
  }
  assert.equal(portalDemoEnabled({ DEV: false, PROD: true, VITE_PORTAL_DEMO: 'true' }), false)
  assert.equal(portalDemoEnabled({ DEV: false, PROD: false, VITE_PORTAL_DEMO_PREVIEW: true }), false)
})

test('un scénario preview admin puis freelance persiste les actions fictives et conserve les rôles', () => {
  const original = globalThis.localStorage
  const values = new Map()
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
  try {
    const admin = { role: 'ADMIN' }
    const freelancer = { id: 'demo-freelance', role: 'FREELANCE', source: 'WENOVAT', qualificationStatus: 'NOT_EVALUATED' }
    assert.equal(getMockAdminMission('exemple-besoin-cloud').status, 'PENDING_REVIEW')
    assert.throws(() => validateMockMission('exemple-besoin-cloud', freelancer), /administrateur/)
    assert.equal(validateMockMission('exemple-besoin-cloud', admin).mission.status, 'APPROVED')
    assert.equal(getMockAdminMission('exemple-besoin-cloud').status, 'APPROVED')
    assert.equal(JSON.parse(values.get('wenovat:admin-mission-status:v1'))['exemple-besoin-cloud'], 'APPROVED')
    const entry = applyToMockMission('exemple-cloud', freelancer)
    assert.equal(getMockMissionApplications(freelancer.id).find(({ id }) => id === entry.id)?.status, 'RECEIVED')
    assert.equal(respondToMockInvitation(freelancer, 'exemple-invitation-cyber', 'INTERESTED').invitations.find(({ id }) => id === 'exemple-invitation-cyber')?.status, 'INTERESTED')
    assert.ok(values.has('wenovat:engagements:v1:demo-freelance'))
  } finally {
    if (original === undefined) delete globalThis.localStorage
    else globalThis.localStorage = original
  }
})
