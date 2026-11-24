import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

test('une preview inactive ignore une ancienne session et refuse les actions mock', () => {
  const code = `
    import assert from 'node:assert/strict'
    import { getMockSession, mockAuthService, mockRegisterFreelance } from './src/services/authService.js'
    import { validateMockMission } from './src/services/adminMissionService.js'
    import { applyToMockMission } from './src/services/missionService.js'
    import { portalDemoEnabled } from './src/lib/portalDemo.js'

    const values = new Map([['wenovat:demo-session:v1', JSON.stringify({ id: 'demo-admin', email: 'admin@demo.wenovat.fr', role: 'ADMIN' })]])
    globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
    assert.equal(portalDemoEnabled(), false)
    assert.equal(getMockSession(), null)
    await assert.rejects(mockAuthService({ accountId: 'demo-admin', email: 'admin@demo.wenovat.fr', password: 'x' }, true), /indisponible/)
    await assert.rejects(mockRegisterFreelance({ lastName: 'X', firstName: 'Y', email: 'x@y.fr', password: 'x', consent: true }, true), /indisponible/)
    assert.throws(() => validateMockMission('exemple-besoin-cloud', { role: 'ADMIN' }), /administrateur/)
    assert.throws(() => applyToMockMission('exemple-cloud', { id: 'demo-freelance', source: 'WENOVAT' }), /indisponible/)
  `
  const result = spawnSync(process.execPath, ['--import=./test/setupPortalDemo.js', '--input-type=module', '-e', code], {
    cwd: process.cwd(), env: { ...process.env, PORTAL_DEMO_TEST_DISABLED: 'true' }, encoding: 'utf8',
  })
  assert.equal(result.status, 0, result.stderr)
})
