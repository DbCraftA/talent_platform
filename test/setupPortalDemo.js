import { registerHooks } from 'node:module'

const env = process.env.PORTAL_DEMO_TEST_DISABLED === 'true'
  ? '{ DEV: false, PROD: true, VITE_PORTAL_DEMO_PREVIEW: false }'
  : '{ DEV: true, PROD: false }'

registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context)
    if (!url.endsWith('/src/lib/portalDemo.js')) return result
    return { ...result, source: String(result.source).replace('env = import.meta.env', `env = ${env}`) }
  },
})
