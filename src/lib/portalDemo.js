export function portalDemoEnabled(env = import.meta.env) {
  return env?.DEV === true || (env?.PROD === true && env?.VITE_PORTAL_DEMO_PREVIEW === true)
}

export const isPortalDemoEnabled = portalDemoEnabled()
