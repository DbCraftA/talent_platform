<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { dismissNewsletterBanner, shouldShowNewsletterBanner } from '../lib/newsletterBanner.js'

const route = useRoute()
const visible = ref(false)

watch(() => route.path, (path) => {
  visible.value = shouldShowNewsletterBanner(path, typeof window === 'undefined' ? null : window.localStorage)
}, { immediate: true })

function close() {
  dismissNewsletterBanner(typeof window === 'undefined' ? null : window.localStorage)
  visible.value = false
}
</script>

<template>
  <aside v-if="visible" class="relative z-40 border-b border-indigo-800 bg-indigo-950 text-white" aria-label="Découvrir notre newsletter">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-14 py-2.5 text-center sm:px-16">
      <p class="min-w-0 text-sm leading-snug"><strong class="font-bold text-white">Wenovat Architecture Weekly</strong><span class="hidden sm:inline"> · </span><span class="block text-indigo-100 sm:inline">Votre veille d’architecture IT, chaque semaine.</span></p>
      <router-link class="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-indigo-950 transition hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" to="/newsletter">Découvrir <span aria-hidden="true">→</span></router-link>
      <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2 text-indigo-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5" aria-label="Fermer la bannière newsletter" @click="close">
        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
      </button>
    </div>
  </aside>
</template>
