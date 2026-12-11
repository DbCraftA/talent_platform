<template>
  <NewsletterBanner />
  <router-view />
</template>

<script>
import AOS from 'aos'
import { nextTick, watch } from 'vue'
import NewsletterBanner from './components/NewsletterBanner.vue'

export default {
  components: { NewsletterBanner },
  created() {
    this.stopAosRouteWatch = watch(() => this.$route.fullPath, async () => {
      await nextTick()
      AOS.refreshHard()
    })
  },
  mounted() {
    AOS.init({
      once: true,
      disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      duration: 700,
      easing: 'ease-out-cubic',
    })
  },
  beforeUnmount() {
    this.stopAosRouteWatch?.()
  }
}
</script>
