<script setup>
import Header from '../partials/Header.vue'
import Footer from '../partials/Footer.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col overflow-hidden">
    <Header />
    <main class="grow bg-linear-to-b from-indigo-50 to-white px-4 pt-28 pb-20 sm:px-6 md:pt-36">
      <div class="mx-auto max-w-3xl">
        <p class="text-xs font-bold uppercase tracking-wider text-indigo-700">Vos données</p>
        <h1 class="mt-2 font-cabinet-grotesk text-4xl font-bold text-slate-950 sm:text-5xl">Politique de confidentialité</h1>
        <p class="mt-6 text-slate-700">Cette page présente les informations disponibles sur l’inscription à Wenovat Architecture Weekly et sur la mesure d’audience du site.</p>
        <div class="mt-10 space-y-9 text-slate-700">
          <section>
            <h2 class="font-cabinet-grotesk text-2xl font-bold text-slate-950">Responsable du traitement</h2>
            <p class="mt-2">WENOVAT CONSULTING, 110 rue de Fontenay CS 20010, 94300 Vincennes, France. Pour toute question relative à vos données : <a class="text-indigo-700 underline" href="mailto:contact@wenovat.com">contact@wenovat.com</a>.</p>
          </section>
          <section>
            <h2 class="font-cabinet-grotesk text-2xl font-bold text-slate-950">Inscription à la newsletter</h2>
            <p class="mt-2">Si vous choisissez de vous inscrire, nous demandons votre adresse e-mail et votre consentement explicite afin de vous envoyer une sélection hebdomadaire sur l’architecture IT. Votre demande reste en attente jusqu’à ce que vous cliquiez sur le lien de confirmation envoyé par e-mail ; seuls les abonnés confirmés reçoivent la newsletter. L’envoi des messages utilise Amazon Simple Email Service (AWS SES v2).</p>
            <p class="mt-3">Les adresses des abonnés actifs sont conservées dans Amazon DynamoDB sans durée limite actuellement configurée. Une désinscription conserve aussi l’adresse et la date de désinscription, sans suppression automatique configurée. Vous pouvez retirer votre consentement à partir du lien personnel présent dans chaque newsletter : la page de désinscription vous demande de saisir l’adresse e-mail associée, puis le service vérifie l’adresse et le jeton du lien.</p>
          </section>
          <section>
            <h2 class="font-cabinet-grotesk text-2xl font-bold text-slate-950">Mesure d’audience</h2>
            <p class="mt-2">Le site charge Google Analytics afin de mesurer sa fréquentation et l’utilisation de ses pages. Cette description ne constitue pas une garantie d’anonymisation des données collectées.</p>
          </section>
          <section>
            <h2 class="font-cabinet-grotesk text-2xl font-bold text-slate-950">Vos droits</h2>
            <p class="mt-2">Vous pouvez demander l’accès à vos données, leur rectification, leur effacement ou la limitation de leur traitement, ainsi que retirer votre consentement ou exercer vos autres droits applicables, en écrivant à <a class="text-indigo-700 underline" href="mailto:contact@wenovat.com">contact@wenovat.com</a>. Vous pouvez également adresser une réclamation à la CNIL.</p>
          </section>
        </div>
      </div>
    </main>
    <Footer />
  </div>
</template>
