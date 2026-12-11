<script setup>
import { ref, useId } from 'vue'
import { pendingConfirmationError, subscribeNewsletter, validateNewsletter } from '../lib/newsletter.js'

defineProps({ compact: { type: Boolean, default: false } })

const id = useId()
const email = ref('')
const consent = ref(false)
const submitting = ref(false)
const outcome = ref('')
const error = ref('')

async function submit() {
  if (submitting.value || outcome.value) return
  error.value = validateNewsletter(email.value, consent.value)
  if (error.value) return

  submitting.value = true
  try {
    outcome.value = await subscribeNewsletter(email.value, consent.value)
    email.value = ''
    consent.value = false
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Impossible de contacter le service. Réessayez.'
    if (error.value === pendingConfirmationError) outcome.value = 'confirmation_email_failed'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <form v-if="!outcome" class="space-y-4" @submit.prevent="submit">
      <div :class="compact ? 'flex flex-col gap-2 min-[450px]:flex-row' : 'flex flex-col gap-3 sm:flex-row'">
        <div class="min-w-0 grow">
          <label :for="`${id}-email`" class="sr-only">Votre adresse e-mail</label>
          <input
            :id="`${id}-email`"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            inputmode="email"
            maxlength="254"
            required
            placeholder="Votre adresse e-mail"
            :aria-describedby="`${id}-status`"
            class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-500 focus:border-indigo-600 focus:ring-indigo-600"
            :class="compact ? 'text-sm' : ''"
            @input="error = ''"
          />
        </div>
        <button
          type="submit"
          :disabled="submitting"
          class="shrink-0 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-500"
          :class="compact ? 'text-sm min-[450px]:px-4' : ''"
        >{{ submitting ? 'Envoi en cours…' : "S'inscrire →" }}</button>
      </div>

      <label class="flex cursor-pointer items-start gap-3 leading-relaxed text-slate-700" :class="compact ? 'text-xs' : 'text-sm'">
        <input v-model="consent" type="checkbox" required class="mt-1 shrink-0 rounded border-slate-400 text-indigo-600 focus:ring-indigo-600" @change="error = ''" />
        <span>J’accepte de recevoir la newsletter hebdomadaire Wenovat Architecture Weekly et j’ai pris connaissance de la <router-link class="font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-900" to="/confidentialite">politique de confidentialité</router-link>.</span>
      </label>
      <p :id="`${id}-status`" :role="error ? 'alert' : 'status'" aria-live="polite" :class="[compact ? 'text-xs' : 'text-sm', error ? 'text-red-700' : 'text-slate-600']">
        {{ error || 'Gratuit · Une édition par semaine · Désinscription à tout moment' }}
      </p>
    </form>
    <p v-else :role="outcome === 'confirmation_email_failed' ? 'alert' : 'status'" aria-live="polite" class="rounded-xl border p-4 text-sm font-medium" :class="outcome === 'confirmation_email_failed' ? 'border-red-200 bg-red-50 text-red-800' : 'border-indigo-200 bg-indigo-50 text-indigo-950'">{{ outcome === 'confirmation_email_failed' ? error : outcome === 'already_processed' ? 'Votre demande a déjà été traitée.' : 'Vérifiez votre boîte mail pour confirmer votre inscription' }}</p>
  </div>
</template>
