<script setup lang="ts">
import { trackEvent } from '../lib/analytics.js'
import NewsletterForm from '../components/NewsletterForm.vue'

const trackNav = (destination: string) => trackEvent('nav_click', { destination, nav_location: 'footer' })
</script>

<template>
  <footer class="border-t border-indigo-100 bg-indigo-50/40">
    <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      <div class="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.85fr)_minmax(0,0.8fr)_minmax(0,0.9fr)] lg:gap-x-10">
        <div>
          <router-link to="/" aria-label="Wenovat, accueil" @click="trackNav('home')">
            <img src="../images/logo.png" width="120" height="60" alt="Wenovat" />
          </router-link>
          <p class="mt-3 max-w-xs text-sm leading-relaxed text-slate-700">Un collectif d’architectes Cloud, Data et IA pour éclairer vos choix technologiques.</p>
          <p class="mt-5 text-xs text-slate-600">&copy; Wenovat. Tous droits réservés.</p>
        </div>

        <section class="min-w-0" aria-labelledby="footer-newsletter-title">
          <h2 id="footer-newsletter-title" class="text-xs font-bold uppercase tracking-wider text-indigo-700">Wenovat Architecture Weekly</h2>
          <p class="mt-3 max-w-md text-sm leading-relaxed text-slate-700">Chaque semaine, notre sélection de retours d’expérience et de réflexions sur l’architecture IT, directement dans votre boîte mail.</p>
          <div class="mt-4"><NewsletterForm compact /></div>
        </section>

        <nav aria-label="Navigation du footer">
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-950">Le site</h2>
          <ul class="mt-4 space-y-3 text-sm">
            <li><router-link class="text-slate-700 transition hover:text-indigo-700" to="/a-propos" @click="trackNav('about')">À propos de nous</router-link></li>
            <li><router-link class="text-slate-700 transition hover:text-indigo-700" to="/methode" @click="trackNav('method')">Notre méthode</router-link></li>
            <li><router-link class="text-slate-700 transition hover:text-indigo-700" to="/blog" @click="trackNav('blog')">Blog</router-link></li>
            <li><router-link class="text-slate-700 transition hover:text-indigo-700" to="/newsletter" @click="trackNav('newsletter')">Newsletter</router-link></li>
          </ul>
        </nav>

        <nav aria-label="Informations légales">
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-950">Informations légales</h2>
          <ul class="mt-4 space-y-3 text-sm">
            <li><router-link class="text-slate-700 transition hover:text-indigo-700" to="/confidentialite" @click="trackNav('privacy')">Confidentialité</router-link></li>
            <li><router-link class="text-slate-700 transition hover:text-indigo-700" to="/mentions" @click="trackNav('legal')">Mentions légales</router-link></li>
          </ul>
        </nav>
      </div>
    </div>
  </footer>
</template>
