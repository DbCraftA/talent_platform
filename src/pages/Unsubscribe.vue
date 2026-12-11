<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Header from '../partials/Header.vue'
import Footer from '../partials/Footer.vue'
import { unsubscribeNewsletter } from '../lib/newsletter.js'

const route = useRoute()
const router = useRouter()
const token = ref('')
const email = ref('')
const submitting = ref(false)
const success = ref(false)
const error = ref('')

watch(() => route.query.token, (value) => {
  token.value = typeof value === 'string' ? value.trim() : ''
}, { immediate: true })

async function submit() {
  if (submitting.value || success.value || !token.value) return
  error.value = ''
  submitting.value = true
  try {
    await unsubscribeNewsletter(email.value, token.value)
    success.value = true
    token.value = ''
    email.value = ''
    await router.replace({ path: route.path, query: {} })
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Impossible de traiter votre demande. Réessayez.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col overflow-hidden">
    <Header />
    <main class="grow bg-indigo-50/40 px-4 pb-24 pt-36 sm:px-6 md:pb-36 md:pt-44">
      <div class="mx-auto max-w-xl rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-10">
        <p class="text-xs font-bold uppercase tracking-wider text-indigo-600">Wenovat Architecture Weekly</p>
        <h1 class="mt-3 font-cabinet-grotesk text-3xl font-bold text-slate-950 sm:text-4xl">Se désinscrire</h1>
        <p v-if="success" class="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-slate-900" role="status" aria-live="polite">Votre désinscription a été enregistrée.</p>
        <p v-else-if="!token" class="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800" role="alert">Ce lien de désinscription est invalide. Utilisez le lien personnel présent dans une newsletter reçue.</p>
        <form v-else class="mt-6 space-y-5" @submit.prevent="submit">
          <p class="text-slate-700">Saisissez l’adresse e-mail associée à votre abonnement pour confirmer votre désinscription.</p>
          <div>
            <label for="unsubscribe-email" class="mb-2 block text-sm font-bold text-slate-950">Adresse e-mail</label>
            <input id="unsubscribe-email" v-model="email" type="email" name="email" required maxlength="254" autocomplete="email" inputmode="email" placeholder="Votre adresse e-mail" :aria-describedby="error ? 'unsubscribe-error' : undefined" class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-500 focus:border-indigo-600 focus:ring-indigo-600" @input="error = ''" />
          </div>
          <button type="submit" :disabled="submitting" class="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-500">{{ submitting ? 'Envoi en cours…' : 'Confirmer la désinscription' }}</button>
          <p v-if="error" id="unsubscribe-error" class="text-sm text-red-700" role="alert" aria-live="polite">{{ error }}</p>
        </form>
        <router-link class="mt-8 inline-block text-sm font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-900" to="/">Retour à l’accueil</router-link>
      </div>
    </main>
    <Footer />
  </div>
</template>
