<template>
  <main class="bg-linear-to-br from-indigo-50/20 to-white">
    <div class="relative flex min-h-[100dvh] flex-col lg:flex-row">
      <div class="w-full lg:w-1/2">
        <div class="min-h-[100dvh] h-full flex flex-col after:flex-1">
          <div class="flex-1">
            <div class="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
              <router-link to="/" aria-label="Wenovat"><img src="../images/logo.png" class="max-w-none" width="120" height="60" alt="Wenovat" /></router-link>
              <router-link class="text-sm font-bold text-indigo-500" to="/ai-infrastructure">Retour</router-link>
            </div>
          </div>

          <div class="px-4 py-8">
            <div class="max-w-md mx-auto">
              <h1 class="text-3xl text-gray-800 font-bold mb-3">Analyse de scénario infrastructure IA</h1>
              <p class="text-gray-500 mb-8">Choisissez votre profil pour obtenir une première analyse adaptée à vos besoins.</p>

              <fieldset class="mb-8">
                <legend class="mb-5 text-lg font-bold text-gray-800">Quel est votre profil ?</legend>
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  <label v-for="option in profileOptions" :key="option.value" class="relative block cursor-pointer">
                    <input class="peer sr-only" type="radio" name="simulator-profile" :value="option.value" :checked="profile === option.value" :disabled="isLoading || shareStatus === 'submitting'" @change="changeProfile(option.value)" />
                    <span class="block h-full rounded-lg border border-gray-200 bg-white px-4 py-6 text-center shadow-xs transition hover:border-gray-300 peer-disabled:cursor-not-allowed peer-disabled:opacity-60">
                      <svg v-if="option.value === 'architect'" class="mx-auto mb-4 mt-2 h-6 w-6 fill-current text-violet-500" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10a9.955 9.955 0 0 1-2.003 6.005 2 2 0 0 0-1.382-1.115l-3.293-.732-.295-1.178A4.992 4.992 0 0 0 17 11v-1a5 5 0 0 0-10 0v1c0 1.626.776 3.07 1.977 3.983l-.294 1.175-3.293.732a1.999 1.999 0 0 0-1.384 1.119A9.956 9.956 0 0 1 2 12Zm3.61 7.693A9.96 9.96 0 0 0 12 22c2.431 0 4.66-.868 6.393-2.31l-.212-.847-4.5-1-.496-1.984a5.016 5.016 0 0 1-2.365 0l-.496 1.983-4.5 1-.213.85ZM12 7a3 3 0 0 0-3 3v1a3 3 0 1 0 6 0v-1a3 3 0 0 0-3-3Z" /></svg>
                      <svg v-else class="mx-auto mb-4 mt-2 h-6 w-6 fill-current text-violet-500" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 22V11a3 3 0 0 1 3-3h5a3 3 0 0 1 3 3v13H0V14a3 3 0 0 1 3-3h5a3 3 0 0 1 3 3v8h2Zm6-15h-2V3a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7H5V3a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4ZM9 22v-8a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v8h7Zm13 0V11a1 1 0 0 0-1-1h-5a1 1 0 0 0-1 1v11h7Zm-5-8v-2h3v2h-3Zm0 3v-2h3v2h-3Zm0 3v-2h3v2h-3ZM4 20v-2h3v2H4Zm0-3v-2h3v2H4Zm0 3v-2h3v2H4Z" /></svg>
                      <span class="mb-1 block font-semibold text-gray-800">{{ option.label }}</span>
                      <span class="block text-sm text-gray-600">{{ option.description }}</span>
                    </span>
                    <span class="pointer-events-none absolute inset-0 rounded-lg border-2 border-transparent peer-checked:border-violet-400 peer-focus-visible:ring-2 peer-focus-visible:ring-violet-500 peer-focus-visible:ring-offset-2" aria-hidden="true"></span>
                  </label>
                </div>
              </fieldset>

              <form class="mb-12 space-y-8" @submit.prevent="analyzeWorkload" @input="trackCalculatorStart" @change="trackCalculatorStart">
                <transition name="profile-form" mode="out-in">
                <div v-if="profile === 'architect'" class="space-y-8">
                <section>
                  <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">1.</span> Votre contexte</div>
                  <div class="space-y-4">
                    <FieldSelect id="useCase" label="Quel usage souhaitez-vous cadrer ?" v-model="form.useCase" :options="useCaseOptions" required />
                    <FieldSelect id="modelProfileId" label="Quel ordre de grandeur de modèle envisagez-vous ?" v-model="form.modelProfileId" :options="modelOptions" required help="Si le modèle n’est pas encore arrêté, sélectionnez simplement la classe la plus proche." />
                  </div>
                </section>

                <section>
                  <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">2.</span> Votre usage</div>
                  <div class="space-y-4">
                    <FieldInput id="requestsPerDay" label="Quel volume d’activité prévoyez-vous ?" v-model="form.requestsPerDay" required :min="1" :help="requestsPerDayHelp" />
                    <FieldInput id="avgInputTokens" label="Quelle quantité d’information est envoyée au modèle ?" v-model="form.avgInputTokens" required :min="1" help="Prompt, historique et contexte éventuel. Valeur moyenne en nombre de tokens." />
                    <FieldInput id="avgOutputTokens" label="Quelle longueur de réponse attendez-vous ?" v-model="form.avgOutputTokens" required :min="1" help="Nombre approximatif de tokens générés par interaction." />
                    <FieldSelect id="peakFactor" label="Comment la charge évolue-t-elle dans la journée ?" v-model="form.peakFactor" :options="peakOptions" required />
                  </div>
                </section>

                <section>
                  <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">3.</span> Vos contraintes</div>
                  <div class="space-y-4">
                    <FieldSelect id="dataSensitivity" label="Quel niveau de confidentialité devez-vous préserver ?" v-model="form.dataSensitivity" :options="sensitivityOptions" required help="Ce choix influence les scénarios d’hébergement proposés. Il ne constitue pas une qualification juridique des données." />
                    <FieldSelect id="priority" label="Quel critère doit guider la décision ?" v-model="form.priority" :options="priorityOptions" required />
                    <FieldSelect id="geography" label="Quelles sont vos contraintes d’hébergement ?" v-model="form.geography" :options="geographyOptions" required help="Cette préférence est utilisée pour filtrer les scénarios compatibles." />
                  </div>
                </section>

                <section class="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
                  <div class="mb-5">
                    <div class="text-lg font-bold text-gray-800"><span class="text-indigo-500">4.</span> Préciser les hypothèses — optionnel</div>
                    <p class="text-sm text-gray-500 mt-1">Si vous connaissez déjà ces paramètres, ils permettront d’affiner l’estimation. Sinon, laissez-les vides : le pré-assessment utilisera des hypothèses explicites.</p>
                  </div>
                  <div class="space-y-4">
                    <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Paramètres techniques</div>
                    <FieldInput id="peakConcurrency" label="Concurrence au pic" v-model="form.peakConcurrency" help="Nombre maximal d’utilisateurs ou traitements simultanés à absorber." />
                    <FieldInput id="contextLength" label="Longueur de contexte" v-model="form.contextLength" help="Volume maximal d’information qu’une requête peut mobiliser." />
                    <FieldSelect id="precision" label="Précision / quantification" v-model="form.precision" :options="precisionOptions" help="À préciser uniquement si ce choix technique est déjà arrêté." />
                    <FieldSelect id="ttftTarget" label="Temps de première réponse cible" v-model="form.ttftTarget" :options="ttftOptions" help="À préciser si la réactivité utilisateur est critique. Également appelé TTFT." />
                    <FieldSelect id="generationSpeedTarget" label="Vitesse de génération cible" v-model="form.generationSpeedTarget" :options="generationOptions" help="À préciser si vous avez un objectif de débit particulier." />
                    <FieldSelect id="availabilityTarget" label="Disponibilité souhaitée" v-model="form.availabilityTarget" :options="availabilityOptions" />

                    <div v-if="form.useCase === 'rag'" class="space-y-4 border-t border-indigo-100 pt-5">
                      <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options RAG</div>
                      <div class="rounded-2xl bg-white/70 p-4 text-sm">
                        <div class="font-medium text-gray-800">Embedding de référence</div>
                        <div class="mt-1 font-bold text-indigo-500">BGE-M3</div>
                        <p class="mt-1 text-xs text-gray-500">Utilisé comme hypothèse standard pour ce pré-assessment.</p>
                      </div>
                      <FieldInput id="ragMonthlyIndexedTokens" label="Volume d'indexation mensuel" v-model="form.ragMonthlyIndexedTokens" :min="0" placeholder="250 000 000" help="Optionnel. Nombre approximatif de tokens du corpus à encoder ou ré-encoder chaque mois." />
                    </div>

                    <div v-else-if="form.useCase === 'agent'" class="space-y-4 border-t border-indigo-100 pt-5">
                      <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options Agentique</div>
                      <FieldInput id="agentModelCallsPerTask" label="Appels modèle moyens par tâche" v-model="form.agentModelCallsPerTask" :min="1" placeholder="3" help="Optionnel. Un agent peut appeler le modèle plusieurs fois pour une seule tâche utilisateur. Si vous ne savez pas, le moteur utilisera une estimation par défaut." />
                    </div>

                    <div v-else-if="form.useCase === 'batch'" class="space-y-4 border-t border-indigo-100 pt-5">
                      <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options Batch</div>
                      <p class="rounded-2xl bg-white/70 p-4 text-sm text-gray-600">Pour les workloads batch, la fenêtre de traitement est le principal critère de sizing.</p>
                      <FieldSelect id="batchProcessingWindowHours" label="Fenêtre de traitement" v-model="form.batchProcessingWindowHours" :options="batchWindowOptions" />
                      <p class="text-xs text-gray-500">Durée maximale disponible pour traiter le volume journalier.</p>
                    </div>

                    <div v-else-if="form.useCase === 'code_assistant'" class="space-y-4 border-t border-indigo-100 pt-5">
                      <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options Code</div>
                      <label class="flex items-start gap-3 rounded-2xl bg-white/70 p-4 text-sm">
                        <input class="form-checkbox mt-1" type="checkbox" v-model="form.codeRepoAware" />
                        <span><span class="font-medium text-gray-800">Repository-aware</span><span class="mt-1 block text-xs text-gray-500">Activez cette option si le modèle doit rechercher du contexte dans un dépôt de code.</span></span>
                      </label>
                    </div>
                  </div>
                </section>

                </div>

                <div v-else class="space-y-8">
                  <section>
                    <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">1.</span> Votre projet</div>
                    <div class="space-y-4">
                      <FieldSelect id="managerUseCase" label="Quel service IA souhaitez-vous proposer ?" v-model="managerForm.useCase" :options="managerUseCaseOptions" required />
                      <FieldSelect id="managerModel" label="Quelle taille de modèle envisagez-vous ?" v-model="managerForm.modelProfileId" :options="managerModelOptions" required help="Un petit modèle est plus léger ; un grand modèle peut nécessiter davantage de capacité." />
                    </div>
                  </section>

                  <section>
                    <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">2.</span> Votre volume d’utilisation</div>
                    <div class="space-y-4">
                      <div>
                        <label class="block text-sm font-medium mb-1" for="activeUsersPerDay">Combien de personnes utiliseront ce service chaque jour ? <span class="text-red-500">*</span></label>
                        <input id="activeUsersPerDay" v-model="managerForm.activeUsersPerDay" class="form-input w-full" type="number" min="1" step="1" required :aria-invalid="Boolean(managerVolumeError)" :aria-describedby="managerVolumeError ? 'manager-volume-error' : undefined" @input="managerVolumeError = ''" />
                        <p v-if="managerVolumeError" id="manager-volume-error" class="mt-1 text-sm text-red-700" role="alert">{{ managerVolumeError }}</p>
                      </div>
                      <FieldSelect id="usageFrequency" label="À quelle fréquence chacune de ces personnes utilisera-t-elle le service ?" v-model="managerForm.usageFrequency" :options="managerFrequencyOptions" required />
                      <FieldSelect id="managerPeak" label="L’activité est-elle régulière ou concentrée sur certaines heures ?" v-model="managerForm.peakFactor" :options="managerPeakOptions" required />
                      <p v-if="managerRequestCount !== null" class="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900" aria-live="polite">{{ formatNumber(Number(managerForm.activeUsersPerDay)) }} utilisateurs actifs × {{ managerInteractions }} interactions/jour = <strong>{{ formatNumber(managerRequestCount) }} requêtes/jour</strong>.</p>
                    </div>
                  </section>

                  <section>
                    <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">3.</span> Vos priorités</div>
                    <div class="space-y-4">
                      <FieldSelect id="managerSensitivity" label="Quelles données seront utilisées ?" v-model="managerForm.dataSensitivity" :options="sensitivityOptions" required help="Ce choix oriente l’hébergement, sans remplacer une qualification juridique." />
                      <FieldSelect id="managerPriority" label="Qu’est-ce qui compte le plus pour vous ?" v-model="managerForm.priority" :options="priorityOptions" required />
                      <FieldSelect id="managerGeography" label="Où souhaitez-vous héberger le service ?" v-model="managerForm.geography" :options="geographyOptions" required />
                    </div>
                  </section>

                  <details class="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 text-sm text-gray-600">
                    <summary class="cursor-pointer font-bold text-gray-900">Hypothèses de calcul</summary>
                    <p class="mt-3">{{ managerInteractions }} interactions par utilisateur actif et par jour, soit {{ managerRequestCount === null ? 'un volume à préciser' : `${formatNumber(managerRequestCount)} requêtes par jour` }}. {{ managerForm.peakFactor === 'business_peak_3x' ? 'Des pics de fréquentation sont pris en compte.' : 'Une fréquentation stable en journée est supposée.' }}</p>
                    <p class="mt-2">Pour cet usage, hypothèse moyenne de {{ managerTokenAssumptions.inputTokens }} tokens envoyés et {{ managerTokenAssumptions.outputTokens }} tokens générés par interaction. Précision et disponibilité standard, sans objectif de latence ou de génération imposé ; les paramètres supplémentaires propres à chaque usage sont estimés par le moteur.</p>
                    <p class="mt-2">Ces valeurs sont indicatives et doivent être validées sur votre utilisation réelle ; elles ne garantissent ni coût ni performance.</p>
                  </details>
                </div>
                </transition>

                <button class="btn-sm w-full justify-center text-white bg-gray-900 hover:bg-gray-800 cursor-pointer disabled:cursor-not-allowed disabled:opacity-70" type="submit" :disabled="isLoading || shareStatus === 'submitting'">{{ isLoading ? 'Analyse en cours' : 'Analyser mon scénario' }}</button>
                <p class="-mt-6 text-center text-xs text-gray-500">Architecture, dimensionnement et recommandations en quelques secondes.</p>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div class="relative w-full overflow-y-auto lg:fixed lg:right-0 lg:top-0 lg:bottom-0 lg:block lg:w-1/2" aria-label="Résultats du simulateur">
        <div class="absolute inset-0 bg-linear-to-b from-indigo-100 to-white pointer-events-none -z-10" aria-hidden="true"></div>
        <div class="hidden md:block absolute right-0 pointer-events-none -z-10" aria-hidden="true">
          <img src="../images/auth-illustration.svg" class="max-w-none" width="1440" height="900" alt="Page Illustration" />
        </div>
        <div class="min-h-[680px] lg:min-h-full flex flex-col justify-center px-4 py-8 sm:px-6">
          <div class="w-full max-w-xl 2xl:max-w-3xl min-[2200px]:max-w-5xl mx-auto">
            <div v-if="!result" class="space-y-3 group">
              <div v-if="isLoading" class="p-5 bg-white border border-indigo-100 rounded-2xl shadow-sm">
                <div class="flex items-center gap-3">
                  <div class="h-3 w-3 animate-pulse rounded-full bg-indigo-500"></div>
                  <div class="font-bold text-gray-900">Analyse du scénario en cours</div>
                </div>
                <p class="text-sm text-gray-500 mt-2">Wenovat prépare un premier cadre de décision à partir de votre contexte.</p>
              </div>
              <div v-if="errorMessage" class="p-4 bg-amber-50 border border-amber-200 rounded-xl transition duration-150 ease-in-out">
                <div class="font-bold text-amber-900">Analyse indisponible</div>
                <p class="text-sm text-amber-700 mt-1">{{ errorMessage }}</p>
                <button class="btn-sm mt-4 text-white bg-gray-900 hover:bg-gray-800" :disabled="isLoading" @click="analyzeWorkload">{{ isLoading ? 'Nouvel essai' : 'Réessayer' }}</button>
              </div>
              <div class="p-4 bg-sky-50 border border-sky-200 rounded-xl opacity-40 transition duration-150 ease-in-out">
                <div class="font-bold text-gray-900">Pré-assessment infrastructure</div>
                <p class="text-sm text-gray-500 mt-1">Vos résultats apparaîtront ici après analyse.</p>
              </div>
              <div class="p-4 bg-sky-50 border border-sky-200 rounded-xl transition duration-150 ease-in-out">
                <div class="font-bold text-gray-900">API · Cloud GPU · On-Prem</div>
                <p class="text-sm text-gray-500 mt-1">Les scénarios seront mis en regard de votre contexte et de vos contraintes.</p>
              </div>
              <div class="p-4 bg-sky-50 border border-sky-200 rounded-xl opacity-40 transition duration-150 ease-in-out">
                <div class="font-bold text-gray-900">Benchmark requis</div>
                <p class="text-sm text-gray-500 mt-1">La latence et le dimensionnement final nécessitent une validation sur workload réel.</p>
              </div>
            </div>

            <div v-else class="flex max-h-[calc(100dvh-4rem)] flex-col rounded-3xl bg-white/95 p-5 shadow-2xl backdrop-blur lg:h-[calc(100dvh-4rem)] lg:max-h-none">
              <div class="shrink-0 px-1 pb-6">
                <ResultNavigation :slides="slides" :active-index="activeSlide" @select="selectSlide" />
              </div>

              <transition name="fade" mode="out-in">
                <article :key="currentSlide.key" class="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <p class="shrink-0 text-sm font-bold text-indigo-500">{{ currentSlide.eyebrow }}</p>
                   <h2 class="mt-2 shrink-0 font-cabinet-grotesk text-2xl font-bold text-gray-900">{{ resultProfile === 'manager' && currentSlide.key === 'technical' ? 'Capacité nécessaire' : resultProfile === 'manager' && currentSlide.key === 'economics' ? 'Scénarios et coûts Cloud' : currentSlide.title }}</h2>
                   <p class="mt-3 shrink-0 text-sm text-gray-500">{{ resultProfile === 'manager' && currentSlide.key === 'technical' ? 'Mémoire nécessaire au modèle et configuration de référence pour accueillir votre usage.' : resultProfile === 'manager' && currentSlide.key === 'economics' ? 'Comparez les options Cloud chiffrées pour éclairer votre décision.' : currentSlide.description }}</p>

                  <div class="mt-6 min-h-0 flex-1 overflow-y-auto pr-2 pb-4">
                    <div v-if="currentSlide.key === 'summary'" class="space-y-5">
                      <div v-if="!hasComputedSummary" class="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <div class="font-bold text-amber-900">Analyse indisponible</div>
                        <p class="mt-2 text-sm text-amber-700">Le moteur de pré-assessment n’a pas pu calculer ce scénario. Réessayez dans quelques instants.</p>
                        <button class="btn-sm mt-4 text-white bg-gray-900 hover:bg-gray-800" :disabled="isLoading" @click="analyzeWorkload">{{ isLoading ? 'Nouvel essai' : 'Réessayer' }}</button>
                      </div>
                      <template v-else>
                        <div class="rounded-2xl bg-zinc-900 p-5 text-white">
                          <div class="text-sm text-indigo-300 font-bold">{{ architectureHero.patternLabel }}</div>
                          <div class="text-2xl font-bold mt-1">{{ architectureHero.mainLine }}</div>
                          <div class="mt-3 flex flex-wrap gap-2 text-sm">
                            <span class="rounded-full bg-white/10 px-3 py-1 font-bold text-zinc-100">{{ architectureHero.componentLine }}</span>
                            <span v-if="architectureHero.agentMultiplierLine" class="rounded-full bg-white/10 px-3 py-1 font-bold text-zinc-100">{{ architectureHero.agentMultiplierLine }}</span>
                          </div>
                          <div class="text-zinc-300 mt-2">{{ architectureHero.contextLine }}</div>
                          <div v-if="architectureHero.batchLine" class="text-zinc-300 mt-1">{{ architectureHero.batchLine }}</div>
                        </div>

                        <section>
                          <h3 class="font-semibold text-gray-800">Architecture détectée</h3>
                          <div class="mt-3 grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
                            <ArchitectureComponentCard v-for="component in architectureComponentCards" :key="component.key" :card="component" />
                          </div>
                        </section>

                        <section v-if="primaryRecommendations.length" class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4">
                            <h3 class="font-semibold text-gray-800">Priorités pour votre scénario</h3>
                          </header>
                          <div class="p-3">
                            <ul class="my-1">
                              <li v-for="(recommendation, index) in primaryRecommendations" :key="recommendation.id" class="flex px-2">
                                <div class="my-2 mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500">
                                  <span class="text-sm font-bold text-white">{{ recommendation.rank }}</span>
                                </div>
                                <div class="flex grow items-center border-gray-100 py-2 text-sm" :class="index === primaryRecommendations.length - 1 ? '' : 'border-b'">
                                  <div>
                                    <div class="font-medium text-gray-800">{{ recommendation.title }}</div>
                                    <div class="text-gray-500">{{ recommendation.web_message }}</div>
                                  </div>
                                </div>
                              </li>
                            </ul>
                          </div>
                        </section>
                      </template>
                    </div>

                    <div v-else-if="currentSlide.key === 'technical'" class="space-y-5">
                      <div v-if="!hasTechnicalSizing" class="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <div class="font-bold text-amber-900">Dimensionnement indisponible</div>
                        <p class="mt-2 text-sm text-amber-700">Le moteur n’a pas pu calculer le sizing de ce scénario.</p>
                        <button class="btn-sm mt-4 text-white bg-gray-900 hover:bg-gray-800" :disabled="isLoading" @click="analyzeWorkload">{{ isLoading ? 'Nouvel essai' : 'Réessayer' }}</button>
                      </div>
                      <template v-else>
                        <template v-if="resultProfile === 'manager'">
                          <section class="rounded-2xl bg-violet-50 p-5">
                            <h3 class="font-semibold text-gray-900">Mémoire nécessaire sur les GPU</h3>
                            <p class="mt-2 font-cabinet-grotesk text-3xl font-bold text-violet-700">{{ estimatedVramLabel || 'À préciser' }}</p>
                            <p class="mt-3 text-sm text-gray-700">Cette mémoire vidéo (VRAM) sert à faire fonctionner le modèle avec la charge estimée. Selon la configuration retenue, plusieurs GPU, voire plusieurs instances, peuvent être nécessaires ; la mémoire seule ne suffit pas à choisir le matériel.</p>
                            <p v-if="memoryResult?.confidence" class="mt-2 text-xs text-gray-600">Confiance de l’estimation mémoire : {{ memoryConfidenceLabel || 'à confirmer' }}.</p>
                          </section>
                          <section class="rounded-2xl bg-emerald-50 p-5">
                            <h3 class="font-semibold text-gray-900">Configuration de référence</h3>
                            <template v-if="capacityCandidate">
                              <p class="mt-2 text-xl font-bold text-gray-900">{{ capacityCandidate.gpu_count != null ? `${capacityCandidate.gpu_count} × ` : '' }}{{ capacityCandidate.accelerator || capacityCandidate.label || 'GPU à préciser' }}</p>
                              <p v-if="capacityCandidate.deployment_topology" class="mt-1 text-sm text-gray-700">{{ topologyLabel(capacityCandidate.deployment_topology) }}</p>
                              <p v-if="capacityCandidate.required_vram_gb != null" class="mt-2 text-sm text-gray-700">Mémoire nécessaire : {{ formatGpuGB(capacityCandidate.required_vram_gb) }}</p>
                              <p v-if="capacityCandidate.available_vram_gb != null" class="text-sm text-gray-700">Mémoire disponible dans cette configuration : {{ formatGpuGB(capacityCandidate.available_vram_gb) }}</p>
                              <p v-if="capacityCandidate.memory_fit === false || capacityCandidate.throughput_fit === false" class="mt-3 text-sm text-amber-900">Compatibilité mémoire ou débit à confirmer par un benchmark.</p>
                              <p v-if="isMultiNodeCandidate(capacityCandidate)" class="mt-3 text-sm text-amber-900">Plusieurs machines impliquent des échanges réseau et une exploitation plus complexe ; leur impact reste à valider.</p>
                            </template>
                            <p v-else class="mt-2 text-sm text-gray-700">Aucune configuration de référence disponible ; un dimensionnement complémentaire est nécessaire.</p>
                          </section>
                          <p class="text-xs text-gray-600">Il s’agit d’une estimation. Le matériel et les performances doivent être confirmés sur un usage réel.</p>
                        </template>
                        <details v-if="resultProfile === 'manager'" class="rounded-2xl border border-gray-200 bg-white p-5">
                          <summary class="cursor-pointer font-semibold text-gray-900">Voir le détail du dimensionnement technique</summary>
                          <div class="mt-5 space-y-3 text-sm text-gray-700">
                            <div v-if="performanceResult" class="rounded-xl bg-gray-50 p-4">
                              <p v-if="performanceResult.peak_rps != null">Requêtes à la pointe : {{ formatRate(performanceResult.peak_rps, 'req/s') }}</p>
                              <p v-if="performanceResult.peak_concurrency != null">Requêtes simultanées estimées : {{ formatNumber(performanceResult.peak_concurrency) }}</p>
                              <p v-if="performanceResult.peak_output_tokens_per_second != null">Débit de génération requis : {{ formatTokensPerSecond(performanceResult.peak_output_tokens_per_second) }}</p>
                            </div>
                            <div v-if="memoryRows.length" class="space-y-2"><MetricLine v-for="row in memoryRows" :key="row.label" :item="row" /></div>
                            <div v-if="referenceGpuRows.length" class="grid gap-2 min-[420px]:grid-cols-2"><GpuMiniCard v-for="row in referenceGpuRows" :key="row.label" :item="row" /></div>
                            <p v-if="memoryResult?.quantization_note" class="text-xs text-gray-500">{{ memoryResult.quantization_note }}</p>
                          </div>
                        </details>
                        <div v-if="resultProfile === 'architect'" class="contents">
                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4">
                            <h3 class="font-semibold text-gray-800">{{ peakBlockTitle }}</h3>
                          </header>
                          <div class="p-4">
                            <div class="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-3">
                              <TechnicalKpiCard v-for="item in peakKpis" :key="item.title" :item="item" />
                            </div>
                            <div v-if="technicalCompactRows.length" class="mt-4 grid grid-cols-1 gap-2 rounded-2xl bg-gray-50 p-3 text-sm min-[420px]:grid-cols-2">
                              <div v-for="row in technicalCompactRows" :key="row.label" class="flex items-center justify-between gap-3"><span class="text-gray-500">{{ row.label }}</span><span class="font-bold text-gray-900">{{ row.value }}</span></div>
                            </div>
                            <div v-if="technicalCallout" class="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm text-gray-700">
                              <div class="font-bold text-gray-900">{{ technicalCallout.title }}</div>
                              <div class="mt-2 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                                <div v-for="row in technicalCallout.rows" :key="row.label"><div class="text-xs text-gray-500">{{ row.label }}</div><div class="font-bold text-indigo-600">{{ row.value }}</div></div>
                              </div>
                              <p v-if="technicalCallout.message" class="mt-2 text-xs text-gray-600">{{ technicalCallout.message }}</p>
                            </div>
                          </div>
                        </section>

                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Empreinte mémoire</h3></header>
                          <div v-if="memoryResult" class="space-y-5 p-5">
                            <div v-if="memoryResult.model_reference" class="rounded-2xl bg-gray-50 p-4 text-sm">
                              <div class="grid gap-3 min-[420px]:grid-cols-2">
                                <div v-if="memoryResult.model_reference.class_label"><div class="text-xs text-gray-500">Classe de modèle</div><div class="mt-1 font-bold text-gray-900">{{ memoryResult.model_reference.class_label }}</div></div>
                                <div v-if="memoryResult.model_reference.example_model"><div class="text-xs text-gray-500">Modèle de référence</div><div class="mt-1 font-bold text-gray-900">{{ memoryResult.model_reference.example_model }}</div></div>
                              </div>
                              <p class="mt-2 text-xs text-gray-500">Utilisé pour illustrer le pré-dimensionnement de cette classe.</p>
                            </div>
                            <div v-if="memoryRows.length" class="space-y-3">
                              <MetricLine v-for="row in memoryRows" :key="row.label" :item="row" />
                            </div>
                            <div v-if="estimatedVramLabel" class="rounded-2xl bg-violet-50 p-4">
                              <div class="text-sm font-bold text-violet-600">VRAM estimée</div>
                              <div class="mt-1 font-cabinet-grotesk text-3xl font-bold text-gray-900">{{ estimatedVramLabel }}</div>
                            </div>
                            <div class="flex flex-wrap gap-2 text-xs">
                              <span v-if="memoryPrecisionLabel" class="rounded-full bg-gray-50 px-3 py-1 font-bold text-gray-600">{{ memoryPrecisionLabel }}</span>
                              <span v-if="memoryContextLabel" class="rounded-full bg-gray-50 px-3 py-1 font-bold text-gray-600">{{ memoryContextLabel }}</span>
                              <span v-if="memoryConfidenceLabel" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">Confiance : {{ memoryConfidenceLabel }}</span>
                            </div>
                            <div v-if="precisionScenarios.length" class="border-t border-gray-100 pt-4">
                              <h4 class="font-semibold text-gray-800">Impact de la précision</h4>
                              <div class="mt-3 grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
                                <div v-for="(scenario, index) in precisionScenarios" :key="scenario.precision || index" class="rounded-2xl bg-gray-50 p-3 text-sm">
                                  <div class="font-bold text-gray-900">{{ scenario.label || scenario.precision?.toUpperCase() }}</div>
                                  <div v-if="scenario.estimated_vram_gb != null" class="mt-1 font-cabinet-grotesk text-lg font-bold text-indigo-600">{{ formatGpuGB(scenario.estimated_vram_gb) }}</div>
                                  <div v-if="scenario.precision === 'bf16'" class="mt-1 text-xs text-gray-500">Référence</div>
                                  <div v-else-if="scenario.memory_saving_vs_bf16_percent != null" class="mt-1 text-xs text-gray-500">-{{ formatNumber(scenario.memory_saving_vs_bf16_percent) }} % vs BF16</div>
                                </div>
                              </div>
                              <p v-if="memoryResult.quantization_note" class="mt-3 text-xs text-gray-500">{{ memoryResult.quantization_note }}</p>
                            </div>
                            <div v-if="memoryResult.traffic_memory_impact" class="border-t border-gray-100 pt-4">
                              <h4 class="font-semibold text-gray-800">Impact du trafic</h4>
                              <div class="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                                <div v-if="memoryResult.traffic_memory_impact.peak_concurrency != null" class="rounded-2xl bg-gray-50 p-3 text-sm"><div class="text-xs text-gray-500">Concurrence au pic</div><div class="mt-1 font-bold text-gray-900">{{ formatNumber(memoryResult.traffic_memory_impact.peak_concurrency) }} requêtes actives</div><div v-if="memoryResult.traffic_memory_impact.peak_concurrency_estimated" class="mt-1 text-xs text-gray-500">Concurrence estimée</div></div>
                                <div v-if="memoryResult.traffic_memory_impact.kv_cache_at_peak_gb != null" class="rounded-2xl bg-gray-50 p-3 text-sm"><div class="text-xs text-gray-500">KV cache au pic</div><div class="mt-1 font-bold text-gray-900">{{ formatGpuGB(memoryResult.traffic_memory_impact.kv_cache_at_peak_gb) }}</div></div>
                                <div v-if="memoryResult.traffic_memory_impact.additional_kv_cache_due_to_concurrency_gb > 0" class="rounded-2xl bg-gray-50 p-3 text-sm"><div class="text-xs text-gray-500">Surcoût lié à la concurrence</div><div class="mt-1 font-bold text-gray-900">+{{ formatGpuGB(memoryResult.traffic_memory_impact.additional_kv_cache_due_to_concurrency_gb) }}</div></div>
                              </div>
                              <p v-if="memoryResult.traffic_memory_impact.note" class="mt-3 text-xs text-gray-500">{{ memoryResult.traffic_memory_impact.note }}</p>
                              <p v-else class="mt-3 text-xs text-gray-500">Le trafic ne change pas les poids du modèle, mais peut augmenter le KV cache et la capacité de serving nécessaire.</p>
                            </div>
                          </div>
                          <div v-else class="p-5 text-sm text-gray-500">Estimation mémoire non disponible.</div>
                        </section>

                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Capacité GPU</h3></header>
                          <div v-if="capacityCandidate" class="space-y-4 p-5">
                            <div class="rounded-2xl bg-emerald-50 p-5">
                              <div class="text-sm font-bold text-emerald-600">Configuration de référence</div>
                              <div v-if="capacityCandidate.gpu_count != null && (capacityCandidate.accelerator || capacityCandidate.label)" class="mt-1 font-cabinet-grotesk text-3xl font-bold text-gray-900">{{ capacityCandidate.gpu_count }} × {{ capacityCandidate.accelerator || capacityCandidate.label }}</div>
                              <div v-else-if="capacityCandidate.accelerator || capacityCandidate.label" class="mt-1 font-cabinet-grotesk text-2xl font-bold text-gray-900">{{ capacityCandidate.accelerator || capacityCandidate.label }}</div>
                              <div v-else class="mt-1 text-sm text-gray-600">Configuration à préciser.</div>
                              <div v-if="capacityCandidate.deployment_topology" class="mt-2 text-sm text-gray-600">{{ topologyLabel(capacityCandidate.deployment_topology) }}</div>
                            </div>
                            <div v-if="referenceGpuRows.length" class="grid grid-cols-1 gap-2 text-sm min-[420px]:grid-cols-2">
                              <GpuMiniCard v-for="item in referenceGpuRows" :key="item.label" :item="item" />
                            </div>
                            <div v-if="capacityCandidate.memory_fit != null || capacityCandidate.throughput_fit != null" class="flex flex-wrap gap-2 text-xs">
                              <span v-if="capacityCandidate.memory_fit != null" class="rounded-full px-3 py-1 font-bold" :class="capacityCandidate.memory_fit ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">{{ capacityCandidate.memory_fit ? '✓ Mémoire compatible' : 'Mémoire à valider' }}</span>
                              <span v-if="capacityCandidate.throughput_fit != null" class="rounded-full px-3 py-1 font-bold" :class="capacityCandidate.throughput_fit ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">{{ capacityCandidate.throughput_fit ? '✓ Débit compatible' : 'Débit à valider' }}</span>
                            </div>
                            <div v-if="capacityCandidate.model_distribution === 'single_node_model_sharding'" class="rounded-2xl bg-amber-50 p-4 text-xs text-amber-900">Le modèle doit être réparti sur plusieurs GPU du même serveur. Les performances dépendent notamment de l'interconnexion GPU et du runtime.</div>
                            <div v-if="isMultiNodeCandidate(capacityCandidate)" class="rounded-2xl bg-amber-50 p-4 text-xs text-amber-900">Cette configuration répartit le modèle sur plusieurs machines. Les échanges réseau peuvent augmenter la latence et la complexité d'exploitation.<span v-if="capacityCandidate.network_cost_status === 'not_quantified'" class="mt-1 block font-semibold">Coût réseau non quantifié.</span></div>
                            <div v-if="capacityCandidates.length" class="border-t border-gray-100 pt-4">
                              <h4 class="font-semibold text-gray-800">Alternatives</h4>
                              <div class="mt-3 space-y-2">
                                <div v-for="(candidate, index) in capacityCandidates" :key="candidate.accelerator || candidate.gpu_class || index" class="rounded-2xl bg-gray-50 p-3 text-sm">
                                  <div class="flex flex-wrap items-center gap-2"><span class="font-bold text-gray-900">{{ candidate.accelerator || candidate.label || candidate.gpu_class || 'GPU' }}</span><span v-if="candidate.recommended" class="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">Référence</span></div>
                                  <div class="mt-1 text-xs text-gray-600"><span v-if="candidate.gpu_count != null">{{ candidate.gpu_count }} GPU</span><span v-if="candidate.available_vram_gb != null"> · {{ formatGpuGB(candidate.available_vram_gb) }} disponibles</span><span v-if="candidate.deployment_topology"> · {{ topologyLabel(candidate.deployment_topology) }}</span></div>
                                  <p v-if="candidate.model_distribution === 'single_node_model_sharding'" class="mt-2 text-xs text-amber-800">Modèle réparti sur plusieurs GPU du même serveur : interconnexion et runtime à valider.</p>
                                  <p v-if="isMultiNodeCandidate(candidate)" class="mt-2 text-xs text-amber-800">Modèle réparti sur plusieurs machines : impact réseau et latence à valider.<span v-if="candidate.network_cost_status === 'not_quantified'" class="block font-semibold">Coût réseau non quantifié.</span></p>
                                </div>
                              </div>
                            </div>
                            <div v-if="distributedCloudCandidates.length" class="border-t border-gray-100 pt-4">
                              <h4 class="font-semibold text-gray-800">Alternatives distribuées à valider</h4>
                              <div v-for="(candidate, index) in distributedCloudCandidates" :key="candidate.instance_type || index" class="mt-3 rounded-2xl bg-amber-50 p-4 text-sm">
                                <div class="font-bold text-gray-900">{{ candidate.instances_required != null ? `${candidate.instances_required} × ` : '' }}{{ candidate.accelerator_name || candidate.accelerator || 'GPU' }} sur plusieurs instances</div>
                                <p class="mt-2 text-xs text-amber-900">Modèle distribué entre plusieurs machines : impact réseau à benchmarker et complexité d'exploitation supérieure.</p>
                                <p v-if="candidate.network_cost_status === 'not_quantified'" class="mt-1 text-xs font-semibold text-amber-900">Coût réseau non quantifié.</p>
                              </div>
                            </div>
                            <p class="rounded-2xl bg-gray-50 p-4 text-xs text-gray-600">Le dimensionnement repose sur des performances de référence. Un benchmark du modèle, du runtime et du GPU retenus est nécessaire avant engagement.</p>
                          </div>
                          <div v-else class="p-5 text-sm text-gray-500">Capacité GPU à valider.</div>
                        </section>

                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">{{ patternContext.title }}</h3></header>
                          <div class="p-5">
                            <div v-if="patternContext.rows.length" class="space-y-3">
                              <MetricLine v-for="row in patternContext.rows" :key="row.label" :item="row" />
                            </div>
                            <p v-if="patternContext.message" class="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm text-gray-700">{{ patternContext.message }}</p>
                          </div>
                        </section>
                        </div>
                      </template>
                    </div>

                    <div v-else-if="currentSlide.key === 'economics'" class="space-y-5">
                      <template v-if="resultProfile === 'manager'">
                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-900">Scénario conseillé</h3></header>
                          <div v-if="selectedScenarioAvailable && !cloudComparisonState" class="space-y-3 p-5">
                            <div class="rounded-2xl bg-sky-50 p-5">
                              <div class="flex min-w-0 items-center gap-3"><CloudProviderMark :provider="selectedScenarioCandidate.provider" /><div class="min-w-0"><div class="break-words font-bold text-gray-900">{{ providerLabel(selectedScenarioCandidate.provider) }}</div><div class="text-sm text-gray-600">{{ selectedScenarioCandidate.region || 'Région à préciser' }}</div></div></div>
                              <p class="mt-1 text-sm text-gray-700">{{ selectedScenarioGpuLine }}<span v-if="selectedScenarioCandidate.instance_type"> · {{ selectedScenarioCandidate.instance_type }}</span></p>
                              <p v-if="selectedScenarioEconomics?.monthly_cost != null && selectedScenarioEconomics?.currency && Number.isFinite(Number(selectedScenarioEconomics.monthly_cost))" class="mt-4 font-cabinet-grotesk text-3xl font-bold text-gray-900">{{ formatCurrencyAmount(selectedScenarioEconomics.monthly_cost, selectedScenarioEconomics.currency) }} / mois</p>
                              <p v-else class="mt-4 text-sm font-semibold text-gray-700">Coût mensuel non disponible pour ce scénario.</p>
                              <p class="mt-2 text-xs text-gray-600">Coût Cloud GPU indicatif du modèle principal<span v-if="selectedScenarioEconomics?.basis"> · Base : {{ selectedScenarioEconomics.basis }}</span>.</p>
                            </div>
                            <p v-if="selectedStrategyLabel" class="text-sm text-gray-700">Priorité retenue : {{ selectedStrategyLabel }}</p>
                            <ul v-if="selectedScenarioReasons.length" class="space-y-2 text-sm text-gray-700"><li v-for="reason in selectedScenarioReasons" :key="reason">{{ reason }}</li></ul>
                            <p v-if="selectedScenarioCostTradeoff" class="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Écart communiqué par le moteur face à l’option la moins chère : {{ selectedScenarioCostTradeoff }}</p>
                            <p v-if="selectedScenarioTradeoffText" class="text-xs text-gray-600">{{ selectedScenarioTradeoffText }}</p>
                            <p v-if="selectedScenarioConfidence" class="text-xs text-gray-600">{{ selectedScenarioConfidence }} · À confirmer par un benchmark et un devis.</p>
                          </div>
                          <div v-else class="p-5 text-sm text-gray-600">{{ cloudComparisonState ? 'La comparaison Cloud est indisponible ou ne contient aucune configuration compatible. Le scénario chiffré doit être confirmé.' : 'Aucun scénario conseillé disponible pour ce contexte. Examinez les configurations chiffrées et les points à valider.' }}</div>
                        </section>

                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4">
                            <h3 class="font-semibold text-gray-900">Configurations Cloud chiffrées</h3>
                            <p class="mt-1 text-xs text-gray-500">Prix à la demande indicatifs pour 730 heures par mois, regroupés par devise puis triés par coût. Les devises différentes ne sont pas directement comparables.</p>
                          </header>
                          <div class="p-5">
                            <div v-if="cloudComparisonState" class="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
                              <div class="font-bold text-amber-900">{{ cloudComparisonState.title }}</div><p class="mt-2 text-amber-800">{{ cloudComparisonState.message }}</p>
                              <button v-if="cloudComparisonState.retry" class="btn-sm mt-4 bg-gray-900 text-white" :disabled="isLoading" @click="analyzeWorkload">Réessayer</button>
                            </div>
                            <div v-else-if="managerCloudAlternatives.length" class="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div v-for="candidate in managerCloudAlternatives" :key="`${candidate.provider}-${candidate.region}-${candidate.instance_type}`" class="rounded-2xl border border-gray-100 p-4 text-sm">
                                <div class="flex min-w-0 items-center gap-3"><CloudProviderMark :provider="candidate.provider" /><div class="min-w-0"><div class="break-words font-bold text-gray-900">{{ providerLabel(candidate.provider) }}</div><div class="text-xs text-gray-500">{{ candidate.region || 'Région à préciser' }}</div></div></div>
                                <p class="mt-1 text-gray-600">{{ candidate.total_gpu_count != null ? `${candidate.total_gpu_count} GPU` : 'GPU à préciser' }}<span v-if="candidate.accelerator_name"> · {{ candidate.accelerator_name }}</span></p>
                                <p v-if="candidate.instance_type" class="mt-1 text-xs text-gray-500">Instance : {{ candidate.instance_type }}</p>
                                <p class="mt-3 font-cabinet-grotesk text-2xl font-bold text-gray-900">{{ formatCurrencyAmount(candidate.estimated_monthly_730h, candidate.currency) }} / mois</p>
                                <p v-if="sameCloudCandidate(candidate, selectedScenarioCandidate)" class="mt-2 text-xs font-bold text-indigo-600">Scénario conseillé</p>
                                <p v-else-if="managerCostDifferenceLabel(candidate)" class="mt-2 text-xs text-gray-700">{{ managerCostDifferenceLabel(candidate) }}</p>
                              </div>
                            </div>
                            <p v-else class="text-sm text-gray-600">Aucun prix Cloud éligible disponible pour comparer les scénarios.</p>
                          </div>
                        </section>
                        <section v-if="distributedCloudCandidates.length" class="rounded-2xl bg-amber-50 p-5 text-sm text-amber-900">
                          <h3 class="font-semibold">Configurations distribuées non retenues</h3>
                          <p class="mt-2">D’autres configurations sur plusieurs machines sont conditionnelles : réseau, latence et coût doivent encore être validés. Elles ne figurent pas dans la comparaison chiffrée.</p>
                        </section>
                      </template>
                      <template v-else>
                      <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                        <header class="border-b border-gray-100 px-5 py-4">
                          <h3 class="font-semibold text-gray-800">Configurations Cloud compatibles</h3>
                          <p class="mt-1 text-xs text-gray-500">Configurations répondant aux besoins mémoire, throughput et région identifiés.</p>
                        </header>
                        <div class="p-5">
                          <div v-if="cloudComparisonState" class="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm">
                            <div class="font-bold text-amber-900">{{ cloudComparisonState.title }}</div>
                            <p class="mt-2 text-amber-700">{{ cloudComparisonState.message }}</p>
                            <button v-if="cloudComparisonState.retry" class="btn-sm mt-4 text-white bg-gray-900 hover:bg-gray-800" :disabled="isLoading" @click="analyzeWorkload">{{ isLoading ? 'Nouvel essai' : 'Réessayer' }}</button>
                          </div>
                          <div v-else class="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <CloudCandidateCard v-for="(candidate, index) in visibleCloudCandidates" :key="candidate.provider + candidate.region + candidate.instance_type" :candidate="candidate" :is-first="index === 0" />
                          </div>
                        </div>
                      </section>

                      <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                        <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">{{ selectedScenarioTitle }}</h3></header>
                        <div class="p-5">
                          <div v-if="selectedScenarioAvailable" class="rounded-2xl bg-sky-50 p-5">
                            <div class="flex items-start gap-3"><CloudProviderMark :provider="selectedScenarioCandidate.provider" /><div class="min-w-0"><div class="font-bold text-gray-900">{{ providerLabel(selectedScenarioCandidate.provider) }}</div><div class="mt-1 text-sm text-gray-600">{{ selectedScenarioGpuLine }}</div><div v-if="selectedScenarioCandidate.instance_type" class="mt-1 text-sm text-gray-600">Instance : {{ selectedScenarioCandidate.instance_type }}</div><div class="mt-1 text-sm text-gray-600">{{ selectedScenarioCandidate.region || 'Région à préciser' }}</div></div></div>
                            <div class="mt-4 flex flex-wrap gap-2 text-xs"><span v-if="selectedStrategyLabel" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">{{ selectedStrategyLabel }}</span><span v-if="selectedScenarioIsLowest" class="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-600">Également le coût estimé le plus bas</span></div>
                            <div v-if="selectedScenarioEconomics?.monthly_cost != null" class="mt-4 font-cabinet-grotesk text-3xl font-bold text-gray-900">{{ formatCurrencyAmount(selectedScenarioEconomics.monthly_cost, selectedScenarioEconomics.currency) }} / mois</div>
                            <div v-if="selectedScenarioEconomics?.cost_per_million_tokens != null" class="mt-2 text-sm text-gray-700">{{ formatCurrencyAmount(selectedScenarioEconomics.cost_per_million_tokens, selectedScenarioEconomics.currency, 2) }} / million tokens</div>
                            <ul v-if="selectedScenarioReasons.length" class="mt-4 space-y-2 text-sm"><li v-for="reason in selectedScenarioReasons" :key="reason" class="flex gap-2"><span class="font-bold text-emerald-600">✓</span><span class="text-gray-700">{{ reason }}</span></li></ul>
                            <div v-if="selectedScenarioCostTradeoff" class="mt-4 rounded-2xl bg-white/70 p-3 text-sm"><div class="text-xs text-gray-500">Écart vs option la moins chère</div><div class="font-bold text-gray-900">{{ selectedScenarioCostTradeoff }}</div></div>
                            <p v-if="selectedScenarioTradeoffText" class="mt-4 rounded-2xl bg-white/70 p-3 text-xs text-gray-600">{{ selectedScenarioTradeoffText }}</p>
                            <div class="mt-4 flex flex-wrap gap-2 text-xs"><span v-if="selectedScenarioEconomics?.basis" class="rounded-full bg-white/70 px-3 py-1 font-bold text-gray-600">Base : {{ selectedScenarioEconomics.basis }}</span><span v-if="selectedScenarioConfidence" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">{{ selectedScenarioConfidence }}</span></div>
                          </div>
                          <div v-if="!selectedScenarioAvailable" class="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">La sélection automatique n’est pas disponible pour ce scénario.</div>
                        </div>
                      </section>
                      </template>

                      <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                        <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Périmètre de l’estimation</h3></header>
                        <div class="p-5 space-y-4">
                          <div v-if="scopeIncluded.length"><div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Inclus</div><ul class="mt-2 space-y-2 text-sm"><li v-for="item in scopeIncluded" :key="item" class="flex gap-2"><span class="font-bold text-emerald-600">✓</span><span class="text-gray-700">{{ item }}</span></li></ul></div>
                          <div v-if="scopeExcluded.length"><div class="text-xs font-semibold uppercase tracking-wide text-gray-400">À compléter</div><ul class="mt-2 space-y-2 text-sm"><li v-for="item in scopeExcluded" :key="item" class="flex gap-2"><span class="font-bold text-gray-400">○</span><span class="text-gray-700">{{ item }}</span></li></ul></div>
                          <div class="rounded-2xl bg-indigo-50 p-4 text-sm text-gray-700"><div class="font-bold text-gray-900">Il ne s’agit pas encore d’un TCO complet.</div><p class="mt-1">Le coût affiché couvre actuellement l’infrastructure Cloud GPU du modèle principal.<span v-if="resultProfile === 'manager'"> Les API managées et l’hébergement sur site ne sont pas chiffrés ici.</span></p></div>
                        </div>
                      </section>

                      <section v-if="economicsPatternCallout" class="rounded-2xl bg-indigo-50 p-5 text-sm text-gray-700">
                        <div class="font-bold text-gray-900">{{ economicsPatternCallout.title }}</div>
                        <p class="mt-2">{{ economicsPatternCallout.message }}</p>
                        <div v-if="economicsPatternCallout.rows?.length" class="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2"><div v-for="row in economicsPatternCallout.rows" :key="row.label"><div class="text-xs text-gray-500">{{ row.label }}</div><div class="font-bold text-indigo-600">{{ row.value }}</div></div></div>
                      </section>
                    </div>

                    <div v-else class="space-y-5">
                      <div v-if="!hasValidationContent" class="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <div class="font-bold text-amber-900">Validation indisponible</div>
                        <p class="mt-2 text-sm text-amber-700">Le pré-assessment n’a pas pu produire les informations de validation de ce scénario.</p>
                        <button class="btn-sm mt-4 text-white bg-gray-900 hover:bg-gray-800" :disabled="isLoading" @click="analyzeWorkload">{{ isLoading ? 'Nouvel essai' : 'Réessayer' }}</button>
                      </div>
                      <template v-else>
                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Niveau de confiance</h3></header>
                          <div class="grid grid-cols-1 gap-3 p-5 min-[420px]:grid-cols-3">
                            <ConfidenceIndicator v-for="item in validationConfidenceRows" :key="item.label" :item="item" />
                          </div>
                        </section>

                        <section v-if="finalRecommendations.length" class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Recommandations prioritaires</h3></header>
                          <div class="space-y-3 p-5">
                            <div v-for="recommendation in finalRecommendations" :key="recommendation.id" class="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                              <div class="flex items-start gap-3">
                                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-500">{{ recommendation.rank }}</span>
                                <div class="min-w-0">
                                  <h4 class="font-semibold text-gray-800">{{ recommendation.title }}</h4>
                                  <p class="mt-1 text-sm text-gray-600">{{ recommendation.web_message }}</p>
                                  <p v-if="recommendation.reason" class="mt-2 text-xs text-gray-500">Pourquoi ici : {{ recommendation.reason }}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </section>

                        <section class="rounded-2xl bg-indigo-50 p-5 text-sm text-gray-700">
                          <h3 class="font-semibold text-gray-900">Toutes les recommandations sont détaillées dans l'étude.</h3>
                          <p class="mt-2">Recevez l'étude complète avec les recommandations classées, leur contexte et les points à valider pour votre architecture.</p>
                          <button class="btn-sm mt-4 text-white bg-indigo-500 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50" type="button" :disabled="!hasShareableStudy" @click="openShareDialog('results_advisory')">Recevoir l'étude complète</button>
                        </section>

                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Avant de décider</h3></header>
                          <div class="p-5">
                            <ul v-if="validationChecklist.length" class="space-y-3 text-sm">
                              <li v-for="item in validationChecklist" :key="item" class="flex gap-3"><span class="mt-0.5 font-bold text-indigo-500">○</span><span class="text-gray-700">{{ item }}</span></li>
                            </ul>
                            <p v-else class="text-sm text-gray-500">Les prochaines validations seront précisées lors du benchmark.</p>
                          </div>
                        </section>

                        <section class="rounded-2xl bg-zinc-900 p-5 text-white">
                          <div class="font-cabinet-grotesk text-2xl font-bold">Besoin d’aide pour décider ?</div>
                          <p class="mt-3 text-sm text-zinc-300">Ce pré-assessment met en évidence un scénario plausible, mais la décision finale dépend encore de vos contraintes réelles de performance, de sécurité, d’exploitation et de coût.</p>
                          <p class="mt-3 text-sm text-zinc-300">Wenovat peut vous aider à challenger ce scénario, comparer les alternatives et identifier l’architecture la plus adaptée à votre workload.</p>
                          <div class="mt-4 text-sm font-bold text-zinc-100">Nous pouvons notamment vous aider à :</div>
                          <ul class="mt-3 space-y-2 text-sm text-zinc-300">
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>valider le sizing sur un benchmark représentatif</span></li>
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>comparer Cloud GPU, API managée et On-Prem</span></li>
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>confirmer les hypothèses de coût et de capacité</span></li>
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>identifier les risques de gouvernance, souveraineté et exploitation</span></li>
                          </ul>
                          <p class="mt-4 text-xs text-zinc-400">Scénario actuellement étudié : {{ selectedProviderLabel || 'à confirmer' }}</p>
                          <router-link class="btn-sm mt-5 inline-flex text-white bg-indigo-500 hover:bg-indigo-600" to="/nous-contacter" @click="trackEvent('infra_consulting_cta_clicked', { cta_location: 'results_advisory', destination: 'contact' })">Demander l’avis de Wenovat</router-link>
                        </section>
                      </template>
                    </div>
                  </div>
                </article>
              </transition>

              <div class="mt-4 shrink-0 flex items-center justify-between border-t border-gray-100 pt-4">
                <button class="btn-sm bg-white text-gray-700 shadow-sm" @click="previousSlide">Précédent</button>
                <div class="flex items-center gap-3">
                  <button class="btn-sm text-white bg-indigo-500 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50" type="button" :disabled="!hasShareableStudy" @click.stop="openShareDialog('results_navigation')">
                    <svg class="mr-2 h-4 w-4 fill-current" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 10.25c-.77 0-1.45.37-1.88.95L5.7 8.99a2.33 2.33 0 0 0 0-1.98l4.42-2.21A2.33 2.33 0 1 0 9.5 3.2L5.08 5.41a2.33 2.33 0 1 0 0 5.18l4.42 2.21A2.33 2.33 0 1 0 12 10.25Z" /></svg>
                    Envoyer l'étude
                  </button>
                  <button class="btn-sm text-white bg-gray-900 hover:bg-gray-800" @click="nextSlide">Suivant</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <StudyShareDialog
      id="share-study-modal"
      :open="showShareModal"
      :status="shareStatus"
      :role-options="recipientRoleOptions"
      :error-message="shareErrorMessage"
      :success-recipient="shareSuccessRecipient"
      description="Recevez les recommandations classées, leur contexte et les points à valider pour votre architecture."
      @close="closeShareDialog"
      @submit="submitShareStudy"
    />
  </main>
</template>

<script setup>
import { computed, h, ref } from 'vue'
import { formatNumber } from '../lib/inference/estimator.js'
import { buildInferencePayload } from '../lib/inference/apiPayload.js'
import { createManagerScenario, interactionsByFrequency, managerDailyRequests, managerInferenceForm, managerUseCases } from '../lib/inference/managerScenario.js'
import { monthlyCostDifference, pricedCloudAlternatives } from '../lib/inference/cloudAlternatives.js'
import { cloudProviderIdentity } from '../lib/inference/cloudProviderIdentity.js'
import { callInferenceApi, shareStudy } from '../lib/inference/inferenceApi.js'
import { trackEvent } from '../lib/analytics.js'
import ResultNavigation from '../components/simulator/ResultNavigation.vue'
import StudyShareDialog from '../components/simulator/StudyShareDialog.vue'
import FieldSelect from '../components/simulator/FieldSelect.vue'
import { useCases, modelProfiles } from '../config/modelProfiles.js'
import { precisionProfiles } from '../config/inferenceAssumptions.js'

const useCaseOptions = [
  { value: 'chat', label: 'Conversation / chat' },
  { value: 'rag', label: 'RAG / recherche documentaire' },
  { value: 'agent', label: 'Agentique' },
  { value: 'batch', label: 'Batch' },
  { value: 'code_assistant', label: 'Code / copilots développeurs' },
]
const modelLabelById = { lt_10b: '< 10B', '10_30b': '10–30B', '30_70b': '30–70B', '70b_plus': '70B+' }
const modelOptions = modelProfiles.map((item) => ({ value: item.id, label: modelLabelById[item.id] || item.label }))
const precisionOptions = Object.entries(precisionProfiles).map(([value, profile]) => ({ value, label: profile.label }))
const peakOptions = [{ value: 'continuous', label: 'Continue — 24/7' }, { value: 'business_stable', label: 'Journée de travail — plutôt stable' }, { value: 'business_peak_3x', label: 'Journée de travail — pics importants' }, { value: 'bursty_5x', label: 'Très irrégulière / événementielle' }]
const sensitivityOptions = [{ value: 'public', label: 'Données publiques' }, { value: 'internal', label: 'Données internes' }, { value: 'sensitive', label: 'Données sensibles' }, { value: 'highly_sensitive', label: 'Données très sensibles' }]
const priorityOptions = [{ value: 'cost', label: 'Maîtriser les coûts' }, { value: 'latency', label: 'Privilégier la performance' }, { value: 'simplicity', label: 'Simplifier l’exploitation' }, { value: 'control', label: 'Garder davantage de contrôle' }]
const geographyOptions = [{ value: 'france', label: 'France' }, { value: 'eu', label: 'Union européenne' }, { value: 'europe', label: 'Europe' }, { value: 'unrestricted', label: 'Sans contrainte particulière' }]
const ttftOptions = [{ value: 'none', label: 'Pas de contrainte' }, { value: '500', label: '< 500 ms' }, { value: '1000', label: '< 1 seconde' }, { value: '2000', label: '< 2 secondes' }]
const generationOptions = [{ value: 'none', label: 'Je ne sais pas' }, { value: '20', label: '20 tok/s' }, { value: '40', label: '40 tok/s' }, { value: '80', label: '80 tok/s' }]
const availabilityOptions = [{ value: 'best_effort', label: 'Best effort / sans SLA' }, { value: '99.5', label: '99.5%' }, { value: '99.9', label: '99.9%' }, { value: '99.95', label: '99.95%' }]
const batchWindowOptions = [{ value: 'none', label: 'Je ne sais pas' }, { value: '1', label: '1 heure' }, { value: '4', label: '4 heures' }, { value: '8', label: '8 heures' }, { value: '12', label: '12 heures' }, { value: '24', label: '24 heures' }]
const profileOptions = [
  { value: 'architect', label: 'Architecte', description: 'Préciser la charge, le modèle et le dimensionnement.' },
  { value: 'manager', label: 'Manager / décideur', description: 'Partir de vos utilisateurs, besoins et priorités.' },
]
const managerUseCaseOptions = [
  { value: 'chat', label: 'Assistant conversationnel' },
  { value: 'rag', label: 'Recherche dans mes documents' },
  { value: 'agent', label: 'Assistant qui réalise des tâches' },
  { value: 'code_assistant', label: 'Copilote pour les développeurs' },
]
const managerModelOptions = [
  { value: 'lt_10b', label: 'Petit modèle / SLM (moins de 10B)' },
  { value: '70b_plus', label: 'Grand modèle (70B et plus)' },
]
const managerFrequencyOptions = [
  { value: 'light', label: 'Occasionnellement : environ 2 interactions / jour' },
  { value: 'regular', label: 'Régulièrement : environ 5 interactions / jour' },
  { value: 'intensive', label: 'Intensivement : environ 10 interactions / jour' },
]
const managerPeakOptions = [
  { value: 'business_stable', label: 'Plutôt régulière dans la journée' },
  { value: 'business_peak_3x', label: 'Avec des pics à certaines heures' },
]

const form = ref({ useCase: 'chat', modelProfileId: '70b_plus', requestsPerDay: '100', avgInputTokens: '15', avgOutputTokens: '200', peakFactor: 'business_peak_3x', dataSensitivity: 'internal', priority: 'cost', geography: 'france', peakConcurrency: '', contextLength: '', precision: 'unknown', ttftTarget: 'none', generationSpeedTarget: 'none', availabilityTarget: 'best_effort', ragMonthlyIndexedTokens: '', agentModelCallsPerTask: '', batchProcessingWindowHours: 'none', codeRepoAware: false })
const profile = ref('architect')
const resultProfile = ref('architect')
const managerForm = ref(createManagerScenario())
const managerVolumeError = ref('')
const managerInteractions = computed(() => interactionsByFrequency[managerForm.value.usageFrequency] || 0)
const managerTokenAssumptions = computed(() => managerUseCases[managerForm.value.useCase] || managerUseCases.chat)
const managerRequestCount = computed(() => {
  try { return managerDailyRequests(managerForm.value) } catch { return null }
})
const result = ref(null)
const activeSlide = ref(0)
const showShareModal = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const shareStatus = ref('idle')
const shareErrorMessage = ref('')
const shareSuccessRecipient = ref('')
const recipientRoleOptions = ['Architecte', 'Responsable infrastructure', 'CTO / Directeur technique', 'DSI', 'Responsable cloud', 'Responsable data / IA', 'Product owner', 'Décideur métier', 'Acheteur IT', 'Consultant']
let calculatorStarted = false
let viewedScreens = new Set()

function trackCalculatorStart() {
  if (calculatorStarted) return
  calculatorStarted = true
  trackEvent('infra_calculator_started', { profile: profile.value })
}

function changeProfile(nextProfile) {
  if (isLoading.value || shareStatus.value === 'submitting' || nextProfile === profile.value) return
  profile.value = nextProfile
  resultProfile.value = nextProfile
  result.value = null
  errorMessage.value = ''
  managerVolumeError.value = ''
  activeSlide.value = 0
  viewedScreens = new Set()
  showShareModal.value = false
  resetShareForm()
}

const requestsPerDayHelp = computed(() => {
  if (form.value.useCase === 'agent') return 'Nombre de tâches déclenchées par jour. Les appels modèle supplémentaires sont pris en compte séparément.'
  if (form.value.useCase === 'batch') return 'Nombre approximatif de traitements à réaliser chaque jour.'
  return 'Une estimation suffit. Nombre approximatif de requêtes par jour.'
})

function resetShareForm() {
  shareStatus.value = 'idle'
  shareErrorMessage.value = ''
  shareSuccessRecipient.value = ''
}

function openShareDialog(ctaLocation) {
  if (!hasShareableStudy.value) {
    shareErrorMessage.value = 'Lancez d’abord votre pré-assessment avant de le partager.'
    shareStatus.value = 'error'
  }
  if (!showShareModal.value && hasShareableStudy.value) {
    trackEvent('infra_study_form_opened', { profile: resultProfile.value, cta_location: ctaLocation })
  }
  showShareModal.value = true
}

function closeShareDialog() {
  if (shareStatus.value === 'submitting') return
  showShareModal.value = false
  resetShareForm()
}

const optionalString = (value) => {
  const text = cleanText(value)
  return text || undefined
}

function shareErrorLabel(error) {
  if (error?.status === 400) return error.responseMessage || error.message || 'Adresse email destinataire invalide.'
  if (error?.status === 502 || error?.status === 503) return "L'étude n'a pas pu être envoyée pour le moment. Réessayez plus tard."
  return "Impossible de contacter le service d'envoi. Vérifiez votre connexion et réessayez."
}

async function submitShareStudy(shareForm) {
  if (!hasShareableStudy.value) {
    shareStatus.value = 'error'
    shareErrorMessage.value = 'Lancez d’abord votre pré-assessment avant de le partager.'
    return
  }

  const recipientEmail = cleanText(shareForm.recipientEmail)
  shareStatus.value = 'submitting'
  shareErrorMessage.value = ''

  try {
    const payload = {
      recipient: {
        email: recipientEmail,
        name: optionalString(shareForm.recipientName),
        role: optionalString(shareForm.recipientRole),
      },
      comment: optionalString(shareForm.comment),
      website: shareForm.website || '',
      study: result.value,
    }
    const response = await shareStudy(payload)
    shareSuccessRecipient.value = response?.recipient || recipientEmail
    shareStatus.value = 'success'
    trackEvent('infra_study_lead_submitted', { profile: resultProfile.value })
  } catch (error) {
    shareStatus.value = 'error'
    shareErrorMessage.value = shareErrorLabel(error)
  }
}

async function analyzeWorkload() {
  if (isLoading.value || shareStatus.value === 'submitting') return
  let payload
  try {
    payload = buildInferencePayload(profile.value === 'manager' ? managerInferenceForm(managerForm.value) : form.value)
  } catch (error) {
    managerVolumeError.value = error.message
    return
  }
  managerVolumeError.value = ''
  const eventParams = assessmentEventParams(payload)
  isLoading.value = true
  resultProfile.value = profile.value
  result.value = null
  errorMessage.value = ''
  activeSlide.value = 0
  viewedScreens = new Set()
  showShareModal.value = false
  resetShareForm()
  try {
    trackEvent('infra_assessment_submitted', eventParams)
    result.value = await callInferenceApi(payload)
    if (Number(result.value?.summary?.monthly_tokens) > 0) {
      trackEvent('infra_assessment_succeeded', eventParams)
      trackResultScreen(0)
    }
  } catch (error) {
    console.error('Inference API unavailable', error)
    errorMessage.value = 'Le moteur de pré-assessment n’a pas pu calculer ce scénario. Réessayez dans quelques instants.'
    result.value = { status: 'api_unavailable' }
  } finally {
    isLoading.value = false
  }
}

const selectedUseCaseLabel = computed(() => useCases.find((item) => item.id === (resultProfile.value === 'manager' ? managerForm.value.useCase : form.value.useCase))?.label || 'Workload')
const slides = [{ key: 'summary', eyebrow: '1 / 4', title: 'Votre architecture', description: 'Les composants et points d’attention identifiés à partir de votre contexte.' }, { key: 'technical', eyebrow: '2 / 4', title: 'Dimensionnement technique', description: 'Estimation de la charge, de l’empreinte mémoire et de la capacité GPU nécessaire.' }, { key: 'economics', eyebrow: '3 / 4', title: 'Options d’hébergement & coûts', description: 'Configurations compatibles avec votre dimensionnement et ordre de grandeur des coûts d’infrastructure.' }, { key: 'advisory', eyebrow: '4 / 4', title: 'Points à valider', description: 'Les principaux points à confirmer avant de retenir une architecture de production.' }]
const currentSlide = computed(() => slides[activeSlide.value])
const hasShareableStudy = computed(() => Boolean(result.value && result.value.status !== 'api_unavailable' && Number(result.value?.summary?.monthly_tokens) > 0))
function assessmentEventParams(payload) {
  return { profile: profile.value, use_case: payload.use_case, model_class: payload.model_class, geography: payload.geography, priority: payload.priority, traffic_profile: payload.traffic_profile }
}
function trackResultScreen(index) {
  if (!(Number(result.value?.summary?.monthly_tokens) > 0) || viewedScreens.has(index)) return
  viewedScreens.add(index)
  trackEvent('infra_result_screen_viewed', { profile: resultProfile.value, result_screen: slides[index].key })
}
function selectSlide(index) {
  if (activeSlide.value === index) return
  activeSlide.value = index
  trackResultScreen(index)
}
function nextSlide() { selectSlide((activeSlide.value + 1) % slides.length) }
function previousSlide() { selectSlide((activeSlide.value - 1 + slides.length) % slides.length) }
const rangeValue = (range, suffix = '') => range ? `${formatNumber(range.min)}–${formatNumber(range.max)}${suffix}` : 'n/a'
const formatPercent = (value) => Number.isFinite(Number(value)) ? `${formatNumber(Number(value) * 100)}%` : 'n/a'
const formatCurrencyValue = (value, currency = 'USD', maximumFractionDigits = 0) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: currency || 'USD', maximumFractionDigits }).format(Number.isFinite(Number(value)) ? Number(value) : 0)
const safeNumber = (value) => value === undefined || value === null || value === '' ? null : (Number.isFinite(Number(value)) ? Number(value) : null)
const formatRate = (value, unit) => safeNumber(value) === null ? 'À préciser' : `~${formatNumber(safeNumber(value))} ${unit}`
const formatTokensPerSecond = (value) => formatRate(value, 'tok/s')
const formatRangeGB = (range) => {
  const min = safeNumber(range?.min)
  const max = safeNumber(range?.max)
  if (min === null || max === null || (min <= 0 && max <= 0)) return 'À préciser'
  return `~${formatNumber(min)}–${formatNumber(max)} GB`
}
const formatGpuGB = (value) => safeNumber(value) === null ? 'À préciser' : `~${formatNumber(value)} Go`
const formatMemoryGB = (value) => safeNumber(value) !== null ? formatGpuGB(value) : value?.point != null ? formatGpuGB(value.point) : formatRangeGB(value)
const topologyLabels = {
  single_gpu: 'Un seul GPU',
  single_node_multi_gpu: 'Plusieurs GPU dans un même serveur',
  multi_node: 'Plusieurs serveurs',
  multi_node_replicated: 'Plusieurs instances / réplication',
  multi_node_sharded: 'Modèle distribué sur plusieurs serveurs',
}
const topologyLabel = (value) => topologyLabels[value] || value
const isMultiNodeCandidate = (candidate) => candidate?.inter_node_model_communication === true || candidate?.model_distribution === 'multi_node_model_sharding'
const formatContextLength = (value) => {
  const number = safeNumber(value)
  if (number === null || number <= 0) return 'À préciser'
  return number >= 1000 ? `${formatNumber(Math.round(number / 1000))}k` : formatNumber(number)
}
const confidenceLabel = (value) => value === 'high' ? 'Élevée' : value === 'medium' ? 'Moyenne' : value === 'low' ? 'À confirmer' : ''
const validationConfidenceLabel = (type, value) => {
  if (value === 'high') return 'Bonne confiance'
  if (type === 'economics' && value === 'medium') return 'À affiner'
  if (type === 'latency' && value === 'low') return 'Benchmark requis'
  if (value === 'medium') return 'À confirmer'
  if (value === 'low') return 'À valider'
  return 'Confiance à confirmer'
}
const confidenceDots = (value) => value === 'high' ? '●●●' : value === 'medium' ? '●●○' : value === 'low' ? '●○○' : '○○○'
const cloudConfidenceLabel = (value) => value === 'high' ? 'Confiance élevée' : value === 'medium' ? 'Confiance moyenne' : value === 'low' ? 'À confirmer' : ''
const formatCurrencyAmount = (amount, currency = 'USD', maximumFractionDigits = 0) => {
  const number = safeNumber(amount)
  if (number === null) return 'À préciser'
  if (currency === 'EUR') return `~${new Intl.NumberFormat('fr-FR', { maximumFractionDigits }).format(number)} €`
  return `~${new Intl.NumberFormat('fr-FR', { maximumFractionDigits }).format(number)} ${currency || 'USD'}`
}
const formatLargeNumber = (value) => {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) return ''
  if (number >= 1_000_000_000) return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(number / 1_000_000_000)} Md`
  if (number >= 1_000_000) return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(number / 1_000_000)} M`
  if (number >= 1_000) return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(number / 1_000)} k`
  return formatNumber(number)
}
const formatGeography = (value) => String(value || 'france').replaceAll('_', ' ').replace(/\b\p{L}/gu, (letter) => letter.toUpperCase())
const formatModel = (value) => {
  const model = String(value || '').split('/').pop() || ''
  if (!model) return 'n/a'
  if (model.toLowerCase() === 'bge-m3') return 'BGE-M3'
  return model.replaceAll('_', ' ').replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}
const cleanText = (value) => String(value || '').trim()
const patternResult = computed(() => result.value?.pattern || {})
const patternComponents = computed(() => Array.isArray(patternResult.value.components) ? patternResult.value.components : [])
const hasComputedSummary = computed(() => Number(result.value?.summary?.monthly_tokens) > 0)
const componentCounts = computed(() => patternComponents.value.reduce((counts, component) => {
  if (component.kind === 'inference') counts.inference += 1
  if (component.kind === 'control') counts.control += 1
  return counts
}, { inference: 0, control: 0 }))
const formatCountLabel = (count, singular, plural = `${singular}s`) => `${count} ${count > 1 ? plural : singular}`
const architectureHero = computed(() => {
  const settings = patternResult.value.settings || {}
  const monthlyTokens = formatLargeNumber(result.value?.summary?.monthly_tokens)
  const callsMultiplier = Number(settings.calls_multiplier)
  const processingWindowHours = Number(settings.processing_window_hours)
  return {
    patternLabel: patternResult.value.label || result.value?.summary?.use_case || selectedUseCaseLabel.value,
    mainLine: `${result.value?.summary?.model_class || 'Modèle'}${monthlyTokens ? ` · ${monthlyTokens} tokens/mois` : ''}`,
    componentLine: `${formatCountLabel(componentCounts.value.inference, 'workload IA')} · ${formatCountLabel(componentCounts.value.control, 'contrôle')}`,
    contextLine: `${result.value?.summary?.traffic_profile || 'Profil de trafic'} · ${formatGeography(result.value?.summary?.geography)}`,
    batchLine: settings.sizing_mode === 'batch_window' && processingWindowHours > 0 ? `Traitement dans une fenêtre de ${formatNumber(processingWindowHours)} h` : '',
    agentMultiplierLine: callsMultiplier > 1 ? `Amplification agentique : ×${formatNumber(callsMultiplier)} appels modèle / tâche` : '',
  }
})
const componentAccentByKind = {
  generation: { badgeClass: 'bg-violet-50 text-violet-600', borderClass: 'border-violet-100' },
  embedding: { badgeClass: 'bg-sky-50 text-sky-600', borderClass: 'border-sky-100' },
  retrieval: { badgeClass: 'bg-sky-50 text-sky-600', borderClass: 'border-sky-100' },
  control: { badgeClass: 'bg-amber-50 text-amber-700', borderClass: 'border-amber-100' },
  default: { badgeClass: 'bg-indigo-50 text-indigo-500', borderClass: 'border-indigo-100' },
}
const architectureComponentCards = computed(() => patternComponents.value.map((component) => {
  const presets = {
    primary_llm: { badge: 'LLM', title: 'Modèle principal', value: result.value?.summary?.model_class || formatModel(component.model), sublabel: 'Génération', accent: 'generation' },
    query_embedding: { badge: 'Embedding', title: 'Requêtes', value: formatModel(component.model), sublabel: 'Temps réel', accent: 'embedding' },
    index_embedding: { badge: 'Embedding', title: 'Indexation', value: formatModel(component.model), sublabel: 'Batch', accent: 'embedding' },
    guardrails_policy: { badge: 'Contrôle', title: 'Guardrails', value: 'Recommandé', sublabel: cleanText(component.reason) || 'Données sensibles', accent: 'control' },
    agent_execution_policy: { badge: 'Contrôle', title: 'Agent policy', value: 'Requis', sublabel: 'Outils & permissions', accent: 'control' },
    code_security_policy: { badge: 'Contrôle', title: 'Code security', value: 'Recommandé', sublabel: 'Secrets & accès repo', accent: 'control' },
    code_retrieval_embedding: { badge: 'Retrieval', title: 'Repo retrieval', value: 'Embedding', sublabel: 'Option repo-aware', accent: 'retrieval' },
  }
  const fallback = { badge: component.kind === 'control' ? 'Contrôle' : component.role || component.kind || 'Composant', title: component.label || component.id, value: component.model ? formatModel(component.model) : (component.required ? 'Requis' : 'Recommandé'), sublabel: component.mode || component.role || component.sizing_status || '', accent: component.kind === 'control' ? 'control' : component.role === 'embedding' ? 'embedding' : 'default' }
  const card = presets[component.id] || fallback
  const accent = componentAccentByKind[card.accent] || componentAccentByKind.default
  return { key: component.id, ...card, ...accent }
}))
const primaryRecommendations = computed(() => result.value?.recommendations?.slice(0, 3) ?? [])
const finalRecommendations = computed(() => result.value?.recommendations?.slice(0, 4) ?? [])
const capacityCandidates = computed(() => Array.isArray(result.value?.technical?.capacity?.candidates) ? result.value.technical.capacity.candidates : [])
const distributedCloudCandidates = computed(() => Array.isArray(result.value?.cloud_comparison?.conditional_candidates) ? result.value.cloud_comparison.conditional_candidates.filter((candidate) => candidate?.candidate_status === 'conditional_distributed' && candidate.eligible_for_selection === false).slice(0, 2) : [])
const cloudCandidates = computed(() => result.value?.cloud_comparison?.candidates || [])
const confidenceRows = computed(() => Object.entries(result.value?.confidence || {}).map(([label, value]) => ({ label, value })))
const performanceResult = computed(() => result.value?.technical?.performance || null)
const memoryResult = computed(() => result.value?.technical?.memory || null)
const capacityCandidate = computed(() => result.value?.technical?.capacity?.reference_candidate || null)
const currentPatternId = computed(() => patternResult.value.id || result.value?.summary?.use_case || (resultProfile.value === 'manager' ? managerForm.value.useCase : form.value.useCase))
const hasTechnicalSizing = computed(() => Boolean(performanceResult.value || memoryResult.value || capacityCandidate.value))
const peakBlockTitle = computed(() => currentPatternId.value === 'batch' ? 'Charge à traiter' : 'Charge de pointe')
const dailyVolumeLabel = computed(() => formatLargeNumber(result.value?.summary?.monthly_tokens ? Number(result.value.summary.monthly_tokens) / 30 : null) || 'À préciser')
const peakKpis = computed(() => {
  const performance = performanceResult.value || {}
  if (currentPatternId.value === 'batch') return [
    { icon: 'B', iconBg: 'bg-sky-500', iconColor: 'text-white', title: 'Volume journalier', value: dailyVolumeLabel.value, sublabel: 'Tokens à traiter' },
    { icon: 'H', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', title: 'Fenêtre', value: patternResult.value.settings?.processing_window_hours ? `${formatNumber(patternResult.value.settings.processing_window_hours)} h` : 'À préciser', sublabel: 'Traitement disponible' },
    { icon: 'T', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', title: 'Throughput requis', value: formatTokensPerSecond(performance.peak_output_tokens_per_second), sublabel: 'Débit soutenu' },
  ]
  return [
    { icon: 'P', iconBg: 'bg-sky-500', iconColor: 'text-white', title: 'Peak requests', value: formatRate(performance.peak_rps, 'req/s'), sublabel: 'Requêtes de pointe' },
    { icon: 'T', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', title: 'Generation load', value: formatTokensPerSecond(performance.peak_output_tokens_per_second), sublabel: 'Débit de génération' },
    { icon: 'C', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', title: 'Concurrency', value: safeNumber(performance.peak_concurrency) === null ? 'À préciser' : formatNumber(performance.peak_concurrency), sublabel: performance.peak_concurrency_estimated ? 'Estimé' : 'Fourni' },
  ]
})
const technicalCompactRows = computed(() => {
  const performance = performanceResult.value || {}
  const memory = memoryResult.value || {}
  if (currentPatternId.value === 'chat') return [{ label: 'TTFT cible', value: performance.ttft_target_ms ? `< ${formatNumber(performance.ttft_target_ms)} ms` : 'À préciser' }, { label: 'Génération', value: performance.generation_speed_target_tps ? `${formatNumber(performance.generation_speed_target_tps)} tok/s / utilisateur` : 'À préciser' }]
  if (currentPatternId.value === 'code_assistant') return [{ label: 'Context length', value: formatContextLength(memory.context_length) }, { label: 'Concurrency', value: safeNumber(performance.peak_concurrency) === null ? 'À préciser' : formatNumber(performance.peak_concurrency) }, ...(safeNumber(memory.context_length) >= 32768 ? [{ label: 'Signal', value: 'Long context' }] : [])]
  return []
})
const technicalCallout = computed(() => {
  if (currentPatternId.value === 'agent') {
    const tasks = safeNumber(result.value?.summary?.effective_requests_per_day)
    const multiplier = safeNumber(patternResult.value.settings?.calls_multiplier)
    return { title: 'Amplification agentique', rows: [{ label: 'Tâches / jour', value: tasks === null ? 'À préciser' : formatLargeNumber(tasks) }, { label: 'Appels / tâche', value: multiplier === null ? 'À préciser' : `×${formatNumber(multiplier)}` }, { label: 'Appels LLM / jour', value: tasks !== null && multiplier !== null ? formatLargeNumber(tasks * multiplier) : 'À préciser' }] }
  }
  if (currentPatternId.value === 'batch') return { title: 'Throughput soutenu', rows: [], message: 'Le sizing batch est piloté par le throughput soutenu dans la fenêtre de traitement.' }
  return null
})
const memoryRows = computed(() => {
  const memory = memoryResult.value
  if (!memory) return []
  return [
    memory.model_weights_gb != null ? { icon: 'M', iconBg: 'bg-violet-500', iconColor: 'text-white', label: `Poids du modèle${memory.effective_precision ? ` — ${String(memory.effective_precision).toUpperCase()}` : ''}`, value: formatMemoryGB(memory.model_weights_gb) } : null,
    memory.kv_cache_gb != null ? { icon: 'K', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'KV cache / contexte / concurrence', value: formatMemoryGB(memory.kv_cache_gb) } : null,
    memory.runtime_overhead_gb != null ? { icon: 'R', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: memory.memory_headroom_percent != null ? 'Runtime et overhead' : 'Runtime + marge', value: formatMemoryGB(memory.runtime_overhead_gb) } : null,
    memory.memory_headroom_percent != null ? { icon: '%', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'Marge mémoire', value: `${formatNumber(memory.memory_headroom_percent)} %` } : null,
  ].filter(Boolean)
})
const estimatedVramLabel = computed(() => memoryResult.value?.estimated_vram_point_gb != null ? formatGpuGB(memoryResult.value.estimated_vram_point_gb) : memoryResult.value?.estimated_vram_gb != null ? formatMemoryGB(memoryResult.value.estimated_vram_gb) : '')
const memoryPrecisionLabel = computed(() => memoryResult.value?.effective_precision ? `${memoryResult.value.precision_estimated ? 'Hypothèse de référence' : 'Précision utilisée'} : ${String(memoryResult.value.effective_precision).toUpperCase()}` : '')
const memoryContextLabel = computed(() => memoryResult.value?.context_length ? `Context ${formatContextLength(memoryResult.value.context_length)}${memoryResult.value.context_estimated ? ' estimé' : ''}` : '')
const memoryConfidenceLabel = computed(() => confidenceLabel(memoryResult.value?.confidence))
const precisionScenarios = computed(() => Array.isArray(memoryResult.value?.precision_scenarios) ? memoryResult.value.precision_scenarios : [])
const referenceGpuRows = computed(() => {
  const candidate = capacityCandidate.value || {}
  return [
    candidate.available_vram_gb != null ? { label: 'VRAM disponible', value: formatGpuGB(candidate.available_vram_gb) } : null,
    candidate.required_vram_gb != null ? { label: 'VRAM estimée', value: formatGpuGB(candidate.required_vram_gb) } : null,
    candidate.deployment_topology ? { label: 'Topologie', value: topologyLabel(candidate.deployment_topology) } : null,
  ].filter(Boolean)
})
const componentById = (id) => patternComponents.value.find((component) => component.id === id)
const embeddingVolumeLabel = (component) => component?.workload?.monthly_requests ? `~${formatLargeNumber(component.workload.monthly_requests)} embeddings/mois` : component?.workload?.monthly_indexed_tokens ? `~${formatLargeNumber(component.workload.monthly_indexed_tokens)} tokens/mois` : ''
const patternContext = computed(() => {
  const performance = performanceResult.value || {}
  const memory = memoryResult.value || {}
  if (currentPatternId.value === 'rag') {
    const query = componentById('query_embedding')
    const index = componentById('index_embedding')
    return { title: 'Workloads secondaires', rows: [{ icon: 'E', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Embedding requêtes', value: 'BGE-M3', description: embeddingVolumeLabel(query) || 'Temps réel' }, { icon: 'E', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Indexation', value: 'BGE-M3', description: embeddingVolumeLabel(index) || 'Volume à préciser' }], message: 'Ces workloads sont distincts du sizing GPU du LLM principal.' }
  }
  if (currentPatternId.value === 'agent') {
    const tasks = safeNumber(result.value?.summary?.effective_requests_per_day)
    const multiplier = safeNumber(patternResult.value.settings?.calls_multiplier)
    return { title: 'Amplification du workload', rows: [{ icon: 'A', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', label: 'Tâches utilisateurs / jour', value: tasks === null ? 'À préciser' : formatLargeNumber(tasks) }, { icon: '×', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', label: 'Appels modèle / tâche', value: multiplier === null ? 'À préciser' : `×${formatNumber(multiplier)}`, description: patternResult.value.settings?.model_calls_per_task_estimated ? 'Hypothèse' : 'Fourni' }, { icon: 'L', iconBg: 'bg-indigo-500', iconColor: 'text-white', label: 'Appels LLM effectifs / jour', value: tasks !== null && multiplier !== null ? formatLargeNumber(tasks * multiplier) : 'À préciser' }] }
  }
  if (currentPatternId.value === 'batch') return { title: 'Logique de sizing Batch', rows: [{ icon: 'H', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Fenêtre de traitement', value: patternResult.value.settings?.processing_window_hours ? `${formatNumber(patternResult.value.settings.processing_window_hours)} h` : 'À préciser' }, { icon: 'T', iconBg: 'bg-sky-500', iconColor: 'text-white', label: 'Sizing mode', value: 'Throughput soutenu' }], message: 'Le dimensionnement vise à absorber la charge dans la fenêtre de traitement, et non à minimiser le TTFT.' }
  if (currentPatternId.value === 'code_assistant') return { title: 'Contexte Code', rows: [{ icon: 'C', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'Context length', value: formatContextLength(memory.context_length) }, { icon: 'Q', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'Precision', value: memory.effective_precision ? String(memory.effective_precision).toUpperCase() : 'À préciser' }, ...(componentById('code_retrieval_embedding') ? [{ icon: 'R', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Repo-aware retrieval', value: 'Activé' }] : [])], message: 'Les longs contextes et le retrieval peuvent augmenter la pression mémoire.' }
  return { title: 'SLO interactif', rows: [{ icon: 'T', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'TTFT cible', value: performance.ttft_target_ms ? `< ${formatNumber(performance.ttft_target_ms)} ms` : 'À préciser' }, { icon: 'S', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Vitesse cible', value: performance.generation_speed_target_tps ? `${formatNumber(performance.generation_speed_target_tps)} tok/s` : 'À préciser' }, { icon: 'C', iconBg: 'bg-sky-500', iconColor: 'text-white', label: 'Concurrency', value: safeNumber(performance.peak_concurrency) === null ? 'À préciser' : formatNumber(performance.peak_concurrency) }], message: 'Pour un workload conversationnel, le benchmark doit privilégier TTFT, streaming et P95/P99 sous concurrence.' }
})
const cloudComparison = computed(() => result.value?.cloud_comparison || {})
const visibleCloudCandidates = computed(() => Array.isArray(cloudComparison.value.candidates) ? cloudComparison.value.candidates : [])
const managerCloudAlternatives = computed(() => pricedCloudAlternatives(visibleCloudCandidates.value))
const cloudComparisonState = computed(() => {
  const status = cloudComparison.value.status
  if (status === 'unavailable') return { title: 'Catalogue Cloud temporairement indisponible', message: 'Le sizing technique a bien été calculé mais les configurations et prix Cloud n’ont pas pu être chargés.', retry: true }
  if (status === 'no_eligible_candidate' || (status === 'ok' && !visibleCloudCandidates.value.length)) return { title: 'Aucune configuration compatible identifiée', message: 'Le besoin calculé ne correspond actuellement à aucune configuration éligible dans le catalogue et la zone sélectionnée. À valider par benchmark ou avec une architecture multi-instance.' }
  if (!visibleCloudCandidates.value.length) return { title: 'Configurations Cloud indisponibles', message: 'Aucune configuration Cloud exploitable n’est disponible dans cette réponse.' }
  return null
})
const cloudEconomics = computed(() => result.value?.economics?.cloud_gpu || null)
const cloudEconomicsConfidence = computed(() => cloudConfidenceLabel(cloudEconomics.value?.confidence))
const scenarioSelection = computed(() => result.value?.scenario_selection || {})
const selectedScenarioCandidate = computed(() => scenarioSelection.value.selected_candidate || null)
const selectedScenarioEconomics = computed(() => result.value?.economics?.selected_cloud_scenario || null)
const selectedScenarioAvailable = computed(() => scenarioSelection.value.status === 'ok' && Boolean(selectedScenarioCandidate.value))
const managerCostDifference = (candidate) => monthlyCostDifference(candidate, selectedScenarioCandidate.value, selectedScenarioEconomics.value)
const managerCostDifferenceLabel = (candidate) => {
  const difference = managerCostDifference(candidate)
  if (difference === null) return ''
  if (Math.abs(difference) < 0.01) return 'Même coût estimé que le scénario conseillé'
  return `${difference > 0 ? '+' : '−'}${formatCurrencyAmount(Math.abs(difference), candidate.currency)} / mois vs scénario conseillé`
}
const strategyLabelMap = { control_and_sovereignty: 'Contrôle & souveraineté', cost: 'Optimisation du coût', latency_validation: 'Performance à valider', simplicity_validation: 'Simplicité opérationnelle' }
const selectedStrategyLabel = computed(() => strategyLabelMap[scenarioSelection.value.strategy] || cleanText(scenarioSelection.value.strategy))
const selectedScenarioTitle = computed(() => scenarioSelection.value.strategy === 'cost' ? 'Scénario aligné avec votre priorité coût' : scenarioSelection.value.strategy === 'latency_validation' ? 'Scénario de référence à benchmarker' : scenarioSelection.value.strategy === 'simplicity_validation' ? 'Scénario Cloud de référence' : selectedScenarioAvailable.value ? 'Scénario aligné avec vos priorités' : 'Scénario à approfondir')
const selectedScenarioGpuLine = computed(() => {
  const candidate = selectedScenarioCandidate.value || {}
  return `${candidate.accelerator_name || 'GPU à préciser'}${candidate.total_gpu_count ? ` × ${candidate.total_gpu_count}` : ''}`
})
const selectedScenarioReasons = computed(() => (scenarioSelection.value.reasons || []).map(cleanText).filter(Boolean).slice(0, 3))
const sameCloudCandidate = (left, right) => Boolean(left && right && left.provider === right.provider && left.instance_type === right.instance_type && left.region === right.region)
const selectedScenarioIsLowest = computed(() => sameCloudCandidate(selectedScenarioCandidate.value, scenarioSelection.value.lowest_cost_candidate))
const selectedScenarioCostTradeoff = computed(() => {
  const tradeoff = scenarioSelection.value.cost_tradeoff || {}
  if (!safeNumber(tradeoff.monthly_premium_vs_lowest) || safeNumber(tradeoff.monthly_premium_vs_lowest) <= 0 || (resultProfile.value === 'manager' && !tradeoff.currency && !selectedScenarioEconomics.value?.currency)) return ''
  const premium = formatCurrencyAmount(tradeoff.monthly_premium_vs_lowest, tradeoff.currency || selectedScenarioEconomics.value?.currency)
  const percent = safeNumber(tradeoff.premium_percent_vs_lowest)
  return percent === null ? `${premium} / mois` : `${premium} / mois · +${formatNumber(percent)} %`
})
const selectedScenarioTradeoffText = computed(() => (scenarioSelection.value.tradeoffs || []).map(cleanText).filter(Boolean).slice(0, 2).join(' '))
const selectedScenarioConfidence = computed(() => cloudConfidenceLabel(selectedScenarioEconomics.value?.confidence))
const scopeLabelMap = { primary_llm_cloud_gpu: 'Serving du LLM principal', query_embedding: 'Embedding des requêtes', index_embedding: 'Embedding d’indexation', guardrails_policy: 'Guardrails & politique de données', agent_execution_policy: 'Contrôles d’exécution agent', code_security_policy: 'Sécurité du code', code_retrieval_embedding: 'Retrieval du repository' }
const scopeLabel = (id) => scopeLabelMap[id] || String(id || '').replaceAll('_', ' ').replace(/\b\p{L}/gu, (letter) => letter.toUpperCase())
const scopeIncluded = computed(() => (result.value?.economics_scope?.included || []).map(scopeLabel))
const scopeExcluded = computed(() => (result.value?.economics_scope?.excluded || []).map(scopeLabel))
const economicsPatternCallout = computed(() => {
  const excluded = result.value?.economics_scope?.excluded || []
  if (currentPatternId.value === 'rag' && (excluded.includes('query_embedding') || excluded.includes('index_embedding'))) {
    const indexComponent = componentById('index_embedding')
    return { title: 'RAG', message: 'Les coûts d’embedding des requêtes et d’indexation ne sont pas encore inclus dans ce montant.', rows: indexComponent?.workload?.monthly_indexed_tokens ? [{ label: 'Volume d’indexation fourni', value: `~${formatLargeNumber(indexComponent.workload.monthly_indexed_tokens)} tokens/mois` }] : [] }
  }
  if (currentPatternId.value === 'agent' && safeNumber(patternResult.value.settings?.calls_multiplier) > 1) return { title: 'Volume agentique pris en compte', message: 'Le sizing du LLM intègre une amplification des appels modèle par tâche.', rows: [{ label: 'Amplification', value: `×${formatNumber(patternResult.value.settings.calls_multiplier)}` }] }
  if (currentPatternId.value === 'batch') {
    const spotCandidate = visibleCloudCandidates.value.find((candidate) => candidate.estimated_spot_monthly_730h != null)
    if (spotCandidate) return { title: 'Option Spot indicative', message: 'Pertinent uniquement si le workload tolère les interruptions.', rows: [{ label: 'On-demand', value: `${formatCurrencyAmount(spotCandidate.estimated_monthly_730h, spotCandidate.currency)} / mois` }, { label: 'Spot indicatif', value: `${formatCurrencyAmount(spotCandidate.estimated_spot_monthly_730h, spotCandidate.currency)} / mois` }] }
  }
  return null
})
const validationConfidenceRows = computed(() => {
  const confidence = result.value?.confidence || {}
  return [
    { icon: 'S', label: 'Sizing', dots: confidenceDots(confidence.sizing), value: validationConfidenceLabel('sizing', confidence.sizing) },
    { icon: '€', label: 'Économie', dots: confidenceDots(confidence.economics), value: validationConfidenceLabel('economics', confidence.economics) },
    { icon: 'P', label: 'Performance', dots: confidenceDots(confidence.latency), value: validationConfidenceLabel('latency', confidence.latency) },
  ]
})
const validationChecklist = computed(() => (result.value?.next_validation || []).map(cleanText).filter(Boolean).slice(0, 5))
const hasValidationContent = computed(() => Boolean(result.value?.confidence || finalRecommendations.value.length || validationChecklist.value.length))
const selectedProviderLabel = computed(() => scenarioSelection.value.status === 'ok' ? cleanText(scenarioSelection.value.selected_candidate?.provider) : '')
const providerLabel = (provider) => cloudProviderIdentity(provider).name
const CloudProviderMark = { props: ['provider'], setup(props) { return () => { const identity = cloudProviderIdentity(props.provider); return h('span', { class: ['flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold', identity.colorClass], 'aria-hidden': 'true' }, identity.initial) } } }

const FieldInput = { props: ['id', 'label', 'modelValue', 'help', 'required', 'min', 'placeholder'], emits: ['update:modelValue'], setup(props, { emit }) { return () => h('div', [h('label', { class: 'block text-sm font-medium mb-1', for: props.id }, [props.label, props.required ? h('span', { class: 'ml-1 text-red-500' }, '*') : null]), h('input', { id: props.id, class: 'form-input w-full', type: 'number', min: props.min ?? '0', placeholder: props.placeholder, required: Boolean(props.required), value: props.modelValue, onInput: (event) => emit('update:modelValue', event.target.value) }), props.help ? h('p', { class: 'mt-1 text-xs text-gray-500' }, props.help) : null]) } }
const FieldText = { props: ['name', 'label', 'modelValue', 'type', 'required', 'placeholder'], emits: ['update:modelValue'], setup(props, { emit }) { return () => h('div', [h('label', { class: 'block text-sm font-medium mb-1' }, [props.label, props.required ? h('span', { class: 'ml-1 text-red-500' }, '*') : null]), h('input', { name: props.name, class: 'form-input w-full', type: props.type || 'text', required: Boolean(props.required), placeholder: props.placeholder, value: props.modelValue, onInput: (event) => emit('update:modelValue', event.target.value) })]) } }
const ResultRow = { props: ['label', 'value'], setup(props) { return () => h('div', { class: 'flex flex-col justify-between gap-1 rounded-2xl bg-gray-50 p-4' }, [h('span', { class: 'text-xs text-gray-500' }, props.label), h('span', { class: 'font-cabinet-grotesk text-lg font-bold text-gray-900' }, props.value)]) } }
const ArchitectureComponentCard = { props: ['card'], setup(props) { return () => h('div', { class: ['min-w-0 overflow-hidden rounded-2xl border bg-white p-4 shadow-sm', props.card.borderClass] }, [h('span', { class: ['inline-flex max-w-full rounded-full px-2.5 py-1 text-[11px] font-bold break-words', props.card.badgeClass] }, props.card.badge), h('div', { class: 'mt-3 min-w-0 text-sm font-bold text-gray-900 break-words' }, props.card.title), h('div', { class: 'mt-1 min-w-0 font-cabinet-grotesk text-lg sm:text-xl font-bold text-gray-900 break-words' }, props.card.value), props.card.sublabel ? h('div', { class: 'mt-1 min-w-0 text-xs leading-snug text-gray-500 break-words' }, props.card.sublabel) : null]) } }
const TechnicalKpiCard = { props: ['item'], setup(props) { return () => h('div', { class: 'min-w-0 rounded-2xl bg-gray-50 p-4' }, [h('div', { class: ['flex h-9 w-9 items-center justify-center rounded-full', props.item.iconBg] }, [h('span', { class: ['text-sm font-bold', props.item.iconColor] }, props.item.icon)]), h('div', { class: 'mt-3 text-xs font-medium text-gray-500' }, props.item.title), h('div', { class: 'mt-1 break-words font-cabinet-grotesk text-xl font-bold text-gray-900' }, props.item.value), h('div', { class: 'mt-1 text-xs text-gray-500' }, props.item.sublabel)]) } }
const MetricLine = { props: ['item'], setup(props) { return () => h('div', { class: 'flex items-center gap-3 rounded-2xl bg-gray-50 p-3 text-sm' }, [h('div', { class: ['flex h-9 w-9 shrink-0 items-center justify-center rounded-full', props.item.iconBg] }, [h('span', { class: ['text-sm font-bold', props.item.iconColor] }, props.item.icon)]), h('div', { class: 'min-w-0 grow' }, [h('div', { class: 'font-medium text-gray-800' }, props.item.label), props.item.description ? h('div', { class: 'text-xs text-gray-500' }, props.item.description) : null]), h('div', { class: 'shrink-0 text-right font-bold text-gray-900' }, props.item.value)]) } }
const GpuMiniCard = { props: ['item'], setup(props) { return () => h('div', { class: 'rounded-2xl bg-gray-50 p-4' }, [h('div', { class: 'text-xs text-gray-500' }, props.item.label), h('div', { class: 'mt-1 break-words font-bold text-gray-900' }, props.item.value)]) } }
const CloudCandidateCard = { props: ['candidate', 'isFirst'], setup(props) { return () => h('div', { class: 'min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm' }, [h('div', { class: 'flex items-center justify-between gap-3' }, [h('div', { class: 'flex min-w-0 items-center gap-3' }, [h(CloudProviderMark, { provider: props.candidate.provider }), h('div', { class: 'min-w-0' }, [h('div', { class: 'truncate font-bold text-gray-900' }, providerLabel(props.candidate.provider)), h('div', { class: 'truncate text-xs text-gray-500' }, props.candidate.region || 'Région à préciser')])]), props.candidate.estimated_spot_monthly_730h != null ? h('span', { class: 'shrink-0 rounded-full bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-700' }, 'Spot') : null]), h('div', { class: 'mt-4 text-base font-bold text-gray-900' }, `${props.candidate.accelerator_name || 'GPU'}${props.candidate.total_gpu_count ? ` × ${props.candidate.total_gpu_count}` : ''}`), props.candidate.instance_type ? h('div', { class: 'mt-1 break-words text-xs text-gray-500' }, `Instance : ${props.candidate.instance_type}`) : null, props.candidate.estimated_monthly_730h != null ? h('div', { class: 'mt-2 font-cabinet-grotesk text-2xl font-bold text-gray-900' }, `${formatCurrencyAmount(props.candidate.estimated_monthly_730h, props.candidate.currency)} / mois`) : h('div', { class: 'mt-2 text-sm font-bold text-gray-900' }, 'Coût à préciser'), props.candidate.estimated_peak_utilization != null ? h('div', { class: 'mt-2 text-xs text-gray-500' }, `${formatPercent(props.candidate.estimated_peak_utilization)} utilisation estimée`) : null]) } }
const ConfidenceIndicator = { props: ['item'], setup(props) { return () => h('div', { class: 'rounded-2xl bg-gray-50 p-4 text-sm' }, [h('div', { class: 'flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-500' }, props.item.icon), h('div', { class: 'mt-3 font-bold text-gray-900' }, props.item.label), h('div', { class: 'mt-1 font-bold tracking-widest text-indigo-500' }, props.item.dots), h('div', { class: 'mt-1 text-xs text-gray-500' }, props.item.value)]) } }
</script>

<style scoped>
.fade-enter-active,.fade-leave-active { transition: opacity 180ms ease, transform 180ms ease; }
.fade-enter-from,.fade-leave-to { opacity: 0; transform: translateY(8px); }
.profile-form-enter-active { transition: opacity 700ms ease, transform 700ms ease; }
.profile-form-leave-active { transition: opacity 300ms ease, transform 300ms ease; }
.profile-form-enter-from { opacity: 0; transform: translateX(2rem); }
.profile-form-leave-to { opacity: 0; transform: translateX(-2rem); }
@media (prefers-reduced-motion: reduce) {
  .profile-form-enter-active,.profile-form-leave-active { transition-duration: 0.01ms; }
}
</style>
