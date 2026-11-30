```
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
              <h1 class="text-3xl text-gray-800 font-bold mb-3">Simulateur d’infrastructure IA</h1>
              <p class="text-gray-500 mb-8">Estimez les ressources et le coût de votre infrastructure IA.</p>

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
                        <FieldSelect id="useCase" label="Quel est votre cas d’usage ?" v-model="form.useCase" :options="useCaseOptions" required />
                        <FieldSelect id="modelProfileId" label="Quelle taille de modèle souhaitez-vous utiliser ?" v-model="form.modelProfileId" :options="modelOptions" required help="Si vous n’avez pas encore choisi de modèle, indiquez sa taille estimée en nombre de paramètres." />
                      </div>
                    </section>

                    <section>
                      <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">2.</span> Votre usage</div>
                      <div class="space-y-4">
                        <FieldInput id="requestsPerDay" label="Volume journalier" v-model="form.requestsPerDay" required :min="1" :help="requestsPerDayHelp" />
                        <FieldInput id="avgInputTokens" label="Nombre moyen de tokens en entrée" v-model="form.avgInputTokens" required :min="1" help="Incluez le prompt, l’historique et le contexte transmis au modèle." />
                        <FieldInput id="avgOutputTokens" label="Nombre moyen de tokens en sortie" v-model="form.avgOutputTokens" required :min="1" help="Nombre de tokens générés par requête." />
                        <FieldSelect id="peakFactor" label="Comment se répartit le trafic ?" v-model="form.peakFactor" :options="peakOptions" required />
                      </div>
                    </section>

                    <section>
                      <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">3.</span> Vos contraintes</div>
                      <div class="space-y-4">
                        <FieldSelect id="dataSensitivity" label="Quel est le niveau de sensibilité des données ?" v-model="form.dataSensitivity" :options="sensitivityOptions" required help="Ce choix oriente l’hébergement proposé. Il ne remplace pas une analyse juridique." />
                        <FieldSelect id="priority" label="Quelle est votre priorité ?" v-model="form.priority" :options="priorityOptions" required />
                        <FieldSelect id="geography" label="Où les données doivent-elles être traitées ?" v-model="form.geography" :options="geographyOptions" required help="France, Union européenne, Europe ou sans restriction." />
                      </div>
                    </section>

                    <section class="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
                      <div class="mb-5">
                        <div class="text-lg font-bold text-gray-800"><span class="text-indigo-500">4.</span> Paramètres avancés (facultatif)</div>
                        <p class="text-sm text-gray-500 mt-1">Sans indication de votre part, le simulateur utilise des valeurs par défaut.</p>
                      </div>
                      <div class="space-y-4">
                        <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Paramètres techniques</div>
                        <FieldInput id="peakConcurrency" label="Requêtes simultanées en pointe" v-model="form.peakConcurrency" help="Nombre maximal de requêtes actives en même temps." />
                        <FieldInput id="contextLength" label="Taille du contexte (tokens)" v-model="form.contextLength" help="Nombre maximal de tokens dans le contexte." />
                        <FieldSelect id="precision" label="Précision du modèle" v-model="form.precision" :options="precisionOptions" help="BF16, FP8, INT8 ou INT4 selon les options disponibles." />
                        <FieldSelect id="ttftTarget" label="TTFT cible" v-model="form.ttftTarget" :options="ttftOptions" help="Temps avant le premier token généré." />
                        <FieldSelect id="generationSpeedTarget" label="Vitesse de génération par utilisateur" v-model="form.generationSpeedTarget" :options="generationOptions" help="Nombre de tokens générés par seconde et par utilisateur." />
                        <FieldSelect id="availabilityTarget" label="Disponibilité souhaitée" v-model="form.availabilityTarget" :options="availabilityOptions" />

                        <div v-if="form.useCase === 'rag'" class="space-y-4 border-t border-indigo-100 pt-5">
                          <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options RAG</div>
                          <div class="rounded-2xl bg-white/70 p-4 text-sm">
                            <div class="font-medium text-gray-800">Modèle d’embedding</div>
                            <div class="mt-1 font-bold text-indigo-500">BGE-M3</div>
                            <p class="mt-1 text-xs text-gray-500">Modèle utilisé pour l’estimation.</p>
                          </div>
                          <FieldInput id="ragMonthlyIndexedTokens" label="Tokens à indexer par mois" v-model="form.ragMonthlyIndexedTokens" :min="0" placeholder="250 000 000" help="Incluez les documents ajoutés ou réindexés chaque mois." />
                        </div>

                        <div v-else-if="form.useCase === 'agent'" class="space-y-4 border-t border-indigo-100 pt-5">
                          <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options de l’agent</div>
                          <FieldInput id="agentModelCallsPerTask" label="Nombre moyen d’appels au LLM par tâche" v-model="form.agentModelCallsPerTask" :min="1" placeholder="3" help="Un agent peut appeler le LLM plusieurs fois pour réaliser une tâche." />
                        </div>

                        <div v-else-if="form.useCase === 'batch'" class="space-y-4 border-t border-indigo-100 pt-5">
                          <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options Batch</div>
                          <p class="rounded-2xl bg-white/70 p-4 text-sm text-gray-600">Le nombre de serveurs dépend du délai disponible pour terminer les traitements.</p>
                          <FieldSelect id="batchProcessingWindowHours" label="Fenêtre de traitement" v-model="form.batchProcessingWindowHours" :options="batchWindowOptions" />
                          <p class="text-xs text-gray-500">Durée maximale disponible pour traiter le volume journalier.</p>
                        </div>

                        <div v-else-if="form.useCase === 'code_assistant'" class="space-y-4 border-t border-indigo-100 pt-5">
                          <div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Options Code</div>
                          <label class="flex items-start gap-3 rounded-2xl bg-white/70 p-4 text-sm">
                            <input class="form-checkbox mt-1" type="checkbox" v-model="form.codeRepoAware" />
                            <span><span class="font-medium text-gray-800">Accès au dépôt de code</span><span class="mt-1 block text-xs text-gray-500">À activer si le modèle doit rechercher des informations dans le dépôt de code.</span></span>
                          </label>
                        </div>
                      </div>
                    </section>

                  </div>

                  <div v-else class="space-y-8">
                    <section>
                      <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">1.</span> Votre projet</div>
                      <div class="space-y-4">
                        <FieldSelect id="managerUseCase" label="Quel service IA souhaitez-vous mettre en place ?" v-model="managerForm.useCase" :options="managerUseCaseOptions" required />
                        <FieldSelect id="managerModel" label="Quelle taille de modèle envisagez-vous ?" v-model="managerForm.modelProfileId" :options="managerModelOptions" required help="La taille du modèle influence les ressources et le coût." />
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
                        <FieldSelect id="usageFrequency" label="Combien de fois par jour et par utilisateur ?" v-model="managerForm.usageFrequency" :options="managerFrequencyOptions" required />
                        <FieldSelect id="managerPeak" label="Comment se répartit l’utilisation dans la journée ?" v-model="managerForm.peakFactor" :options="managerPeakOptions" required />
                        <p v-if="managerRequestCount !== null" class="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900" aria-live="polite">{{ formatNumber(Number(managerForm.activeUsersPerDay)) }} utilisateurs actifs × {{ managerInteractions }} interactions/jour = <strong>{{ formatNumber(managerRequestCount) }} requêtes/jour</strong>.</p>
                      </div>
                    </section>

                    <section>
                      <div class="text-lg font-bold text-gray-800 mb-5"><span class="text-indigo-500">3.</span> Vos priorités</div>
                      <div class="space-y-4">
                        <FieldSelect id="managerSensitivity" label="Quelles données seront utilisées ?" v-model="managerForm.dataSensitivity" :options="sensitivityOptions" required help="Ce choix oriente l’hébergement proposé. Il ne remplace pas une analyse juridique." />
                        <FieldSelect id="managerPriority" label="Quelle est votre priorité ?" v-model="managerForm.priority" :options="priorityOptions" required />
                        <FieldSelect id="managerGeography" label="Où souhaitez-vous héberger le service ?" v-model="managerForm.geography" :options="geographyOptions" required />
                      </div>
                    </section>

                    <details class="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 text-sm text-gray-600">
                      <summary class="cursor-pointer font-bold text-gray-900">Hypothèses de calcul</summary>
                      <p class="mt-3">{{ managerInteractions }} interactions par utilisateur actif et par jour, soit {{ managerRequestCount === null ? 'un volume à préciser' : `${formatNumber(managerRequestCount)} requêtes par jour` }}. {{ managerForm.peakFactor === 'business_peak_3x' ? 'Le calcul tient compte des pics de fréquentation.' : 'Le calcul suppose une fréquentation régulière en journée.' }}</p>
                      <p class="mt-2">Le calcul utilise {{ managerTokenAssumptions.inputTokens }} tokens envoyés et {{ managerTokenAssumptions.outputTokens }} tokens générés par interaction. Les autres paramètres techniques sont définis par défaut. Aucun objectif de latence ou de vitesse de génération n’est imposé.</p>
                      <p class="mt-2">Les coûts et performances restent à confirmer en conditions réelles.</p>
                    </details>
                  </div>
                </transition>

                <button class="btn-sm w-full justify-center text-white bg-gray-900 hover:bg-gray-800 cursor-pointer disabled:cursor-not-allowed disabled:opacity-70" type="submit" :disabled="isLoading || shareStatus === 'submitting'">{{ isLoading ? 'Analyse en cours' : 'Lancer la simulation' }}</button>
                <p class="-mt-6 text-center text-xs text-gray-500">Les résultats sont des estimations.</p>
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
                  <div class="font-bold text-gray-900">Calcul en cours</div>
                </div>
                <p class="text-sm text-gray-500 mt-2">Calcul des ressources et des coûts.</p>
              </div>
              <div v-if="errorMessage" class="p-4 bg-amber-50 border border-amber-200 rounded-xl transition duration-150 ease-in-out">
                <div class="font-bold text-amber-900">Analyse indisponible</div>
                <p class="text-sm text-amber-700 mt-1">{{ errorMessage }}</p>
                <button class="btn-sm mt-4 text-white bg-gray-900 hover:bg-gray-800" :disabled="isLoading" @click="analyzeWorkload">{{ isLoading ? 'Nouvel essai' : 'Réessayer' }}</button>
              </div>
              <div class="p-4 bg-sky-50 border border-sky-200 rounded-xl opacity-40 transition duration-150 ease-in-out">
                <div class="font-bold text-gray-900">Dimensionnement</div>
                <p class="text-sm text-gray-500 mt-1">Vos résultats apparaîtront ici.</p>
              </div>
              <div class="p-4 bg-sky-50 border border-sky-200 rounded-xl transition duration-150 ease-in-out">
                <div class="font-bold text-gray-900">API · Cloud GPU · On-Prem</div>
                <p class="text-sm text-gray-500 mt-1">Comparez les options d’hébergement selon vos besoins.</p>
              </div>
              <div class="p-4 bg-sky-50 border border-sky-200 rounded-xl opacity-40 transition duration-150 ease-in-out">
                <div class="font-bold text-gray-900">Benchmark requis</div>
                <p class="text-sm text-gray-500 mt-1">Les performances doivent être confirmées en conditions réelles.</p>
              </div>
            </div>

            <div v-else class="flex max-h-[calc(100dvh-4rem)] flex-col rounded-3xl bg-white/95 p-5 shadow-2xl backdrop-blur lg:h-[calc(100dvh-4rem)] lg:max-h-none">
              <div class="shrink-0 px-1 pb-6">
                <ResultNavigation :slides="slides" :active-index="activeSlide" @select="selectSlide" />
              </div>

              <transition name="fade" mode="out-in">
                <article :key="currentSlide.key" class="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <p class="shrink-0 text-sm font-bold text-indigo-500">{{ currentSlide.eyebrow }}</p>
                  <h2 class="mt-2 shrink-0 font-cabinet-grotesk text-2xl font-bold text-gray-900">{{ resultProfile === 'manager' && currentSlide.key === 'technical' ? 'Ressources nécessaires' : resultProfile === 'manager' && currentSlide.key === 'economics' ? 'Hébergement et coûts' : currentSlide.title }}</h2>
                  <p class="mt-3 shrink-0 text-sm text-gray-500">{{ resultProfile === 'manager' && currentSlide.key === 'technical' ? 'Mémoire GPU et matériel nécessaires pour votre usage.' : resultProfile === 'manager' && currentSlide.key === 'economics' ? 'Comparez les offres d’hébergement et leurs coûts.' : currentSlide.description }}</p>

                  <div class="mt-6 min-h-0 flex-1 overflow-y-auto pr-2 pb-4">
                    <div v-if="currentSlide.key === 'summary'" class="space-y-5">
                      <div v-if="!hasComputedSummary" class="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <div class="font-bold text-amber-900">Analyse indisponible</div>
                        <p class="mt-2 text-sm text-amber-700">Le calcul a échoué. Réessayez dans quelques instants.</p>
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
                          <h3 class="font-semibold text-gray-800">Composants de l’architecture</h3>
                          <div class="mt-3 grid grid-cols-1 min-[360px]:grid-cols-2 gap-3">
                            <ArchitectureComponentCard v-for="component in architectureComponentCards" :key="component.key" :card="component" />
                          </div>
                        </section>

                        <section v-if="primaryRecommendations.length" class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4">
                            <h3 class="font-semibold text-gray-800">Nos recommandations</h3>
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
                        <p class="mt-2 text-sm text-amber-700">Le dimensionnement n’a pas pu être calculé.</p>
                        <button class="btn-sm mt-4 text-white bg-gray-900 hover:bg-gray-800" :disabled="isLoading" @click="analyzeWorkload">{{ isLoading ? 'Nouvel essai' : 'Réessayer' }}</button>
                      </div>
                      <template v-else>
                        <template v-if="resultProfile === 'manager'">
                          <section class="rounded-2xl bg-violet-50 p-5">
                            <h3 class="font-semibold text-gray-900">VRAM nécessaire</h3>
                            <p class="mt-2 font-cabinet-grotesk text-3xl font-bold text-violet-700">{{ estimatedVramLabel || 'À préciser' }}</p>
                            <p class="mt-3 text-sm text-gray-700">La VRAM est la mémoire des GPU. Selon le modèle et la charge, plusieurs GPU ou serveurs peuvent être nécessaires. Le choix dépend aussi du débit attendu.</p>
                            <p v-if="memoryResult?.confidence" class="mt-2 text-xs text-gray-600">Fiabilité de l’estimation mémoire : {{ memoryConfidenceLabel || 'à confirmer' }}.</p>
                          </section>
                          <section class="rounded-2xl bg-emerald-50 p-5">
                            <h3 class="font-semibold text-gray-900">Configuration de référence</h3>
                            <template v-if="capacityCandidate">
                              <p class="mt-2 text-xl font-bold text-gray-900">{{ capacityCandidate.gpu_count != null ? `${capacityCandidate.gpu_count} × ` : '' }}{{ capacityCandidate.accelerator || capacityCandidate.label || 'GPU à préciser' }}</p>
                              <p v-if="capacityCandidate.deployment_topology" class="mt-1 text-sm text-gray-700">{{ topologyLabel(capacityCandidate.deployment_topology) }}</p>
                              <p v-if="capacityCandidate.required_vram_gb != null" class="mt-2 text-sm text-gray-700">VRAM nécessaire : {{ formatGpuGB(capacityCandidate.required_vram_gb) }}</p>
                              <p v-if="capacityCandidate.available_vram_gb != null" class="text-sm text-gray-700">VRAM disponible : {{ formatGpuGB(capacityCandidate.available_vram_gb) }}</p>
                              <p v-if="capacityCandidate.memory_fit === false || capacityCandidate.throughput_fit === false" class="mt-3 text-sm text-amber-900">La VRAM ou le débit est insuffisant selon l’estimation.</p>
                              <p v-if="isMultiNodeCandidate(capacityCandidate)" class="mt-3 text-sm text-amber-900">Le modèle est réparti sur plusieurs serveurs. L’impact du réseau sur les performances reste à vérifier.</p>
                            </template>
                            <p v-else class="mt-2 text-sm text-gray-700">Aucune configuration de référence disponible.</p>
                          </section>
                          <p class="text-xs text-gray-600">Configuration à valider par un benchmark.</p>
                        </template>
                        <details v-if="resultProfile === 'manager'" class="rounded-2xl border border-gray-200 bg-white p-5">
                          <summary class="cursor-pointer font-semibold text-gray-900">Voir le détail technique</summary>
                          <div class="mt-5 space-y-3 text-sm text-gray-700">
                            <div v-if="performanceResult" class="rounded-xl bg-gray-50 p-4">
                              <p v-if="performanceResult.peak_rps != null">Requêtes en pointe : {{ formatRate(performanceResult.peak_rps, 'req/s') }}</p>
                              <p v-if="performanceResult.peak_concurrency != null">Requêtes simultanées (estimation) : {{ formatNumber(performanceResult.peak_concurrency) }}</p>
                              <p v-if="performanceResult.peak_output_tokens_per_second != null">Débit de sortie nécessaire : {{ formatTokensPerSecond(performanceResult.peak_output_tokens_per_second) }}</p>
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
                            <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Mémoire GPU (VRAM)</h3></header>
                            <div v-if="memoryResult" class="space-y-5 p-5">
                              <div v-if="memoryResult.model_reference" class="rounded-2xl bg-gray-50 p-4 text-sm">
                                <div class="grid gap-3 min-[420px]:grid-cols-2">
                                  <div v-if="memoryResult.model_reference.class_label"><div class="text-xs text-gray-500">Taille du modèle</div><div class="mt-1 font-bold text-gray-900">{{ memoryResult.model_reference.class_label }}</div></div>
                                  <div v-if="memoryResult.model_reference.example_model"><div class="text-xs text-gray-500">Modèle de référence</div><div class="mt-1 font-bold text-gray-900">{{ memoryResult.model_reference.example_model }}</div></div>
                                </div>
                                <p class="mt-2 text-xs text-gray-500">Modèle utilisé pour le calcul.</p>
                              </div>
                              <div v-if="memoryRows.length" class="space-y-3">
                                <MetricLine v-for="row in memoryRows" :key="row.label" :item="row" />
                              </div>
                              <div v-if="estimatedVramLabel" class="rounded-2xl bg-violet-50 p-4">
                                <div class="text-sm font-bold text-violet-600">Besoin en VRAM</div>
                                <div class="mt-1 font-cabinet-grotesk text-3xl font-bold text-gray-900">{{ estimatedVramLabel }}</div>
                              </div>
                              <div class="flex flex-wrap gap-2 text-xs">
                                <span v-if="memoryPrecisionLabel" class="rounded-full bg-gray-50 px-3 py-1 font-bold text-gray-600">{{ memoryPrecisionLabel }}</span>
                                <span v-if="memoryContextLabel" class="rounded-full bg-gray-50 px-3 py-1 font-bold text-gray-600">{{ memoryContextLabel }}</span>
                                <span v-if="memoryConfidenceLabel" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">Confiance : {{ memoryConfidenceLabel }}</span>
                              </div>
                              <div v-if="precisionScenarios.length" class="border-t border-gray-100 pt-4">
                                <h4 class="font-semibold text-gray-800">VRAM selon la précision</h4>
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
                                <h4 class="font-semibold text-gray-800">Mémoire et charge</h4>
                                <div class="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                                  <div v-if="memoryResult.traffic_memory_impact.peak_concurrency != null" class="rounded-2xl bg-gray-50 p-3 text-sm"><div class="text-xs text-gray-500">Requêtes simultanées en pointe</div><div class="mt-1 font-bold text-gray-900">{{ formatNumber(memoryResult.traffic_memory_impact.peak_concurrency) }} requêtes actives</div><div v-if="memoryResult.traffic_memory_impact.peak_concurrency_estimated" class="mt-1 text-xs text-gray-500">Estimation</div></div>
                                  <div v-if="memoryResult.traffic_memory_impact.kv_cache_at_peak_gb != null" class="rounded-2xl bg-gray-50 p-3 text-sm"><div class="text-xs text-gray-500">KV cache en pointe</div><div class="mt-1 font-bold text-gray-900">{{ formatGpuGB(memoryResult.traffic_memory_impact.kv_cache_at_peak_gb) }}</div></div>
                                  <div v-if="memoryResult.traffic_memory_impact.additional_kv_cache_due_to_concurrency_gb > 0" class="rounded-2xl bg-gray-50 p-3 text-sm"><div class="text-xs text-gray-500">VRAM supplémentaire</div><div class="mt-1 font-bold text-gray-900">+{{ formatGpuGB(memoryResult.traffic_memory_impact.additional_kv_cache_due_to_concurrency_gb) }}</div></div>
                                </div>
                                <p v-if="memoryResult.traffic_memory_impact.note" class="mt-3 text-xs text-gray-500">{{ memoryResult.traffic_memory_impact.note }}</p>
                                <p v-else class="mt-3 text-xs text-gray-500">Les poids du modèle restent fixes. Le KV cache augmente avec le nombre de requêtes simultanées.</p>
                              </div>
                            </div>
                            <div v-else class="p-5 text-sm text-gray-500">Estimation mémoire non disponible.</div>
                          </section>

                          <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                            <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Configuration GPU</h3></header>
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
                                <span v-if="capacityCandidate.memory_fit != null" class="rounded-full px-3 py-1 font-bold" :class="capacityCandidate.memory_fit ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">{{ capacityCandidate.memory_fit ? '✓ VRAM suffisante' : 'VRAM insuffisante' }}</span>
                                <span v-if="capacityCandidate.throughput_fit != null" class="rounded-full px-3 py-1 font-bold" :class="capacityCandidate.throughput_fit ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'">{{ capacityCandidate.throughput_fit ? '✓ Débit suffisant' : 'Débit insuffisant' }}</span>
                              </div>
                              <div v-if="capacityCandidate.model_distribution === 'single_node_model_sharding'" class="rounded-2xl bg-amber-50 p-4 text-xs text-amber-900">Le modèle est réparti sur plusieurs GPU du même serveur. Le débit dépend de l’interconnexion et du runtime.</div>
                              <div v-if="isMultiNodeCandidate(capacityCandidate)" class="rounded-2xl bg-amber-50 p-4 text-xs text-amber-900">Le modèle est réparti sur plusieurs serveurs. Les échanges réseau peuvent augmenter la latence.<span v-if="capacityCandidate.network_cost_status === 'not_quantified'" class="mt-1 block font-semibold">Coût du réseau non estimé.</span></div>
                              <div v-if="capacityCandidates.length" class="border-t border-gray-100 pt-4">
                                <h4 class="font-semibold text-gray-800">Alternatives</h4>
                                <div class="mt-3 space-y-2">
                                  <div v-for="(candidate, index) in capacityCandidates" :key="candidate.accelerator || candidate.gpu_class || index" class="rounded-2xl bg-gray-50 p-3 text-sm">
                                    <div class="flex flex-wrap items-center gap-2"><span class="font-bold text-gray-900">{{ candidate.accelerator || candidate.label || candidate.gpu_class || 'GPU' }}</span><span v-if="candidate.recommended" class="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">Référence</span></div>
                                    <div class="mt-1 text-xs text-gray-600"><span v-if="candidate.gpu_count != null">{{ candidate.gpu_count }} GPU</span><span v-if="candidate.available_vram_gb != null"> · {{ formatGpuGB(candidate.available_vram_gb) }} disponibles</span><span v-if="candidate.deployment_topology"> · {{ topologyLabel(candidate.deployment_topology) }}</span></div>
                                    <p v-if="candidate.model_distribution === 'single_node_model_sharding'" class="mt-2 text-xs text-amber-800">Modèle réparti sur plusieurs GPU. Performances à vérifier.</p>
                                    <p v-if="isMultiNodeCandidate(candidate)" class="mt-2 text-xs text-amber-800">Modèle réparti sur plusieurs serveurs. Latence réseau à vérifier.<span v-if="candidate.network_cost_status === 'not_quantified'" class="block font-semibold">Coût du réseau non estimé.</span></p>
                                  </div>
                                </div>
                              </div>
                              <div v-if="distributedCloudCandidates.length" class="border-t border-gray-100 pt-4">
                                <h4 class="font-semibold text-gray-800">Configurations multi-serveurs à vérifier</h4>
                                <div v-for="(candidate, index) in distributedCloudCandidates" :key="candidate.instance_type || index" class="mt-3 rounded-2xl bg-amber-50 p-4 text-sm">
                                  <div class="font-bold text-gray-900">{{ candidate.instances_required != null ? `${candidate.instances_required} × ` : '' }}{{ candidate.accelerator_name || candidate.accelerator || 'GPU' }} sur plusieurs instances</div>
                                  <p class="mt-2 text-xs text-amber-900">Modèle réparti sur plusieurs serveurs. Impact du réseau à mesurer.</p>
                                  <p v-if="candidate.network_cost_status === 'not_quantified'" class="mt-1 text-xs font-semibold text-amber-900">Coût du réseau non estimé.</p>
                                </div>
                              </div>
                              <p class="rounded-2xl bg-gray-50 p-4 text-xs text-gray-600">Validez le dimensionnement par un benchmark sur le modèle et le matériel retenus.</p>
                            </div>
                            <div v-else class="p-5 text-sm text-gray-500">Configuration GPU non disponible.</div>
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
                      <InferenceBenchmarkComparison
                          v-if="result?.economics?.benchmark_comparison"
                          :assessment-result="result"
                          :benchmark="result.economics.benchmark_comparison"
                          :profile="resultProfile"
                          :pattern-id="currentPatternId"
                          :pattern-embedding-model="patternResult.settings?.embedding_model"
                      />
                      <template v-if="resultProfile === 'manager'">
                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">{{ selectedScenarioTitle }}</h3></header>
                          <div class="p-5">
                            <div v-if="selectedScenarioAvailable" class="rounded-2xl bg-sky-50 p-5">
                              <div class="flex items-start gap-3"><CloudProviderMark :provider="selectedScenarioCandidate.provider" /><div class="min-w-0"><div class="font-bold text-gray-900">{{ providerLabel(selectedScenarioCandidate.provider) }}</div><div class="mt-1 text-sm text-gray-600">{{ selectedScenarioGpuLine }}</div><div v-if="selectedScenarioCandidate.instance_type" class="mt-1 text-sm text-gray-600">Instance : {{ selectedScenarioCandidate.instance_type }}</div><div class="mt-1 text-sm text-gray-600">{{ selectedScenarioCandidate.region || 'Région à préciser' }}</div></div></div>
                              <div class="mt-4 flex flex-wrap gap-2 text-xs"><span v-if="selectedStrategyLabel" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">{{ selectedStrategyLabel }}</span><span v-if="selectedScenarioIsLowest" class="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-600">Coût estimé le plus bas</span></div>
                              <div v-if="selectedScenarioEconomics?.monthly_cost != null" class="mt-4 font-cabinet-grotesk text-3xl font-bold text-gray-900">{{ formatCurrencyAmount(selectedScenarioEconomics.monthly_cost, selectedScenarioEconomics.currency) }} / mois</div>
                              <div v-if="selectedScenarioEconomics?.cost_per_million_tokens != null" class="mt-2 text-sm text-gray-700">{{ formatCurrencyAmount(selectedScenarioEconomics.cost_per_million_tokens, selectedScenarioEconomics.currency, 2) }} / million de tokens</div>
                              <ul v-if="selectedScenarioReasons.length" class="mt-4 space-y-2 text-sm"><li v-for="reason in selectedScenarioReasons" :key="reason" class="flex gap-2"><span class="font-bold text-emerald-600">✓</span><span class="text-gray-700">{{ reason }}</span></li></ul>
                              <div v-if="selectedScenarioCostTradeoff" class="mt-4 rounded-2xl bg-white/70 p-3 text-sm"><div class="text-xs text-gray-500">Écart avec l’offre la moins chère</div><div class="font-bold text-gray-900">{{ selectedScenarioCostTradeoff }}</div></div>
                              <p v-if="selectedScenarioTradeoffText" class="mt-4 rounded-2xl bg-white/70 p-3 text-xs text-gray-600">{{ selectedScenarioTradeoffText }}</p>
                              <div class="mt-4 flex flex-wrap gap-2 text-xs"><span v-if="selectedScenarioEconomics?.basis" class="rounded-full bg-white/70 px-3 py-1 font-bold text-gray-600">Base : {{ selectedScenarioEconomics.basis }}</span><span v-if="selectedScenarioConfidence" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">{{ selectedScenarioConfidence }}</span></div>
                            </div>
                            <div v-if="!selectedScenarioAvailable" class="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">Aucune configuration sélectionnée.</div>
                          </div>
                        </section>
                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4">
                            <h3 class="font-semibold text-gray-800">Offres Cloud compatibles</h3>
                            <p class="mt-1 text-xs text-gray-500">Offres retenues selon la VRAM, le débit et la région demandés.</p>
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
                        <section v-if="distributedCloudCandidates.length" class="rounded-2xl bg-amber-50 p-5 text-sm text-amber-900">
                          <h3 class="font-semibold">Configurations multi-serveurs non retenues</h3>
                          <p class="mt-2">Ces configurations sont exclues du comparatif : leur coût et leurs performances restent à confirmer.</p>
                        </section>
                      </template>
                      <template v-else>
                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">{{ selectedScenarioTitle }}</h3></header>
                          <div class="p-5">
                            <div v-if="selectedScenarioAvailable" class="rounded-2xl bg-sky-50 p-5">
                              <div class="flex items-start gap-3"><CloudProviderMark :provider="selectedScenarioCandidate.provider" /><div class="min-w-0"><div class="font-bold text-gray-900">{{ providerLabel(selectedScenarioCandidate.provider) }}</div><div class="mt-1 text-sm text-gray-600">{{ selectedScenarioGpuLine }}</div><div v-if="selectedScenarioCandidate.instance_type" class="mt-1 text-sm text-gray-600">Instance : {{ selectedScenarioCandidate.instance_type }}</div><div class="mt-1 text-sm text-gray-600">{{ selectedScenarioCandidate.region || 'Région à préciser' }}</div></div></div>
                              <div class="mt-4 flex flex-wrap gap-2 text-xs"><span v-if="selectedStrategyLabel" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">{{ selectedStrategyLabel }}</span><span v-if="selectedScenarioIsLowest" class="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-600">Coût estimé le plus bas</span></div>
                              <div v-if="selectedScenarioEconomics?.monthly_cost != null" class="mt-4 font-cabinet-grotesk text-3xl font-bold text-gray-900">{{ formatCurrencyAmount(selectedScenarioEconomics.monthly_cost, selectedScenarioEconomics.currency) }} / mois</div>
                              <div v-if="selectedScenarioEconomics?.cost_per_million_tokens != null" class="mt-2 text-sm text-gray-700">{{ formatCurrencyAmount(selectedScenarioEconomics.cost_per_million_tokens, selectedScenarioEconomics.currency, 2) }} / million de tokens</div>
                              <ul v-if="selectedScenarioReasons.length" class="mt-4 space-y-2 text-sm"><li v-for="reason in selectedScenarioReasons" :key="reason" class="flex gap-2"><span class="font-bold text-emerald-600">✓</span><span class="text-gray-700">{{ reason }}</span></li></ul>
                              <div v-if="selectedScenarioCostTradeoff" class="mt-4 rounded-2xl bg-white/70 p-3 text-sm"><div class="text-xs text-gray-500">Écart avec l’offre la moins chère</div><div class="font-bold text-gray-900">{{ selectedScenarioCostTradeoff }}</div></div>
                              <p v-if="selectedScenarioTradeoffText" class="mt-4 rounded-2xl bg-white/70 p-3 text-xs text-gray-600">{{ selectedScenarioTradeoffText }}</p>
                              <div class="mt-4 flex flex-wrap gap-2 text-xs"><span v-if="selectedScenarioEconomics?.basis" class="rounded-full bg-white/70 px-3 py-1 font-bold text-gray-600">Base : {{ selectedScenarioEconomics.basis }}</span><span v-if="selectedScenarioConfidence" class="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-500">{{ selectedScenarioConfidence }}</span></div>
                            </div>
                            <div v-if="!selectedScenarioAvailable" class="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">Aucune configuration sélectionnée.</div>
                          </div>
                        </section>
                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4">
                            <h3 class="font-semibold text-gray-800">Offres Cloud compatibles</h3>
                            <p class="mt-1 text-xs text-gray-500">Offres retenues selon la VRAM, le débit et la région demandés.</p>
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
                        <section v-if="distributedCloudCandidates.length" class="rounded-2xl bg-amber-50 p-5 text-sm text-amber-900">
                          <h3 class="font-semibold">Configurations multi-serveurs non retenues</h3>
                          <p class="mt-2">Ces configurations sont exclues du comparatif : leur coût et leurs performances restent à confirmer.</p>
                        </section>


                      </template>

                      <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                        <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Ce que couvre le coût</h3></header>
                        <div class="p-5 space-y-4">
                          <div v-if="scopeIncluded.length"><div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Inclus</div><ul class="mt-2 space-y-2 text-sm"><li v-for="item in scopeIncluded" :key="item" class="flex gap-2"><span class="font-bold text-emerald-600">✓</span><span class="text-gray-700">{{ item }}</span></li></ul></div>
                          <div v-if="scopeExcluded.length"><div class="text-xs font-semibold uppercase tracking-wide text-gray-400">Non inclus</div><ul class="mt-2 space-y-2 text-sm"><li v-for="item in scopeExcluded" :key="item" class="flex gap-2"><span class="font-bold text-gray-400">○</span><span class="text-gray-700">{{ item }}</span></li></ul></div>
                          <div class="rounded-2xl bg-indigo-50 p-4 text-sm text-gray-700"><div class="font-bold text-gray-900">Le coût total reste à chiffrer.</div><p class="mt-1">Ce montant couvre l’infrastructure GPU du LLM principal.<span v-if="resultProfile === 'manager'"> Les API et l’hébergement sur site sont exclus de ce montant.</span></p></div>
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
                        <div class="font-bold text-amber-900">Vérifications indisponibles</div>
                        <p class="mt-2 text-sm text-amber-700">Les points à vérifier n’ont pas pu être calculés.</p>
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
                                  <p v-if="recommendation.reason" class="mt-2 text-xs text-gray-500">Pourquoi : {{ recommendation.reason }}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </section>

                        <section class="rounded-2xl bg-indigo-50 p-5 text-sm text-gray-700">
                          <h3 class="font-semibold text-gray-900">Votre étude complète</h3>
                          <p class="mt-2">Recevez par email les résultats de la simulation et les recommandations.</p>
                          <button class="btn-sm mt-4 text-white bg-indigo-500 hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50" type="button" :disabled="!hasShareableStudy" @click="openShareDialog('results_advisory')">Recevoir l'étude complète</button>
                        </section>

                        <section class="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                          <header class="border-b border-gray-100 px-5 py-4"><h3 class="font-semibold text-gray-800">Points à vérifier</h3></header>
                          <div class="p-5">
                            <ul v-if="validationChecklist.length" class="space-y-3 text-sm">
                              <li v-for="item in validationChecklist" :key="item" class="flex gap-3"><span class="mt-0.5 font-bold text-indigo-500">○</span><span class="text-gray-700">{{ item }}</span></li>
                            </ul>
                            <p v-else class="text-sm text-gray-500">Les points à vérifier seront précisés lors du benchmark.</p>
                          </div>
                        </section>

                        <section class="rounded-2xl bg-zinc-900 p-5 text-white">
                          <div class="font-cabinet-grotesk text-2xl font-bold">Vous souhaitez aller plus loin ?</div>
                          <p class="mt-3 text-sm text-zinc-300">Cette simulation donne un premier ordre de grandeur. Les performances, les coûts et les contraintes de sécurité restent à vérifier.</p>
                          <p class="mt-3 text-sm text-zinc-300">Wenovat peut vous accompagner dans le choix et le dimensionnement de votre infrastructure IA.</p>
                          <div class="mt-4 text-sm font-bold text-zinc-100">Nous pouvons vous aider à :</div>
                          <ul class="mt-3 space-y-2 text-sm text-zinc-300">
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>tester le modèle sur votre charge réelle</span></li>
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>comparer API, Cloud GPU et On-Prem</span></li>
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>affiner les coûts et le dimensionnement</span></li>
                            <li class="flex gap-2"><span class="text-indigo-300">-</span><span>évaluer les contraintes de sécurité, de souveraineté et d’exploitation</span></li>
                          </ul>
                          <p class="mt-4 text-xs text-zinc-400">Fournisseur retenu : {{ selectedProviderLabel || 'à confirmer' }}</p>
                          <router-link class="btn-sm mt-5 inline-flex text-white bg-indigo-500 hover:bg-indigo-600" to="/nous-contacter" @click="trackEvent('infra_consulting_cta_clicked', { cta_location: 'results_advisory', destination: 'contact' })">Échanger avec Wenovat</router-link>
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
                    Recevoir l’étude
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
        description="Recevez par email les résultats et les recommandations."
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
import InferenceBenchmarkComparison from '../components/simulator/InferenceBenchmarkComparison.vue'
import FieldSelect from '../components/simulator/FieldSelect.vue'
import { useCases, modelProfiles } from '../config/modelProfiles.js'
import { precisionProfiles } from '../config/inferenceAssumptions.js'

const useCaseOptions = [
  { value: 'chat', label: 'Chat / assistant conversationnel' },
  { value: 'rag', label: 'RAG / recherche documentaire' },
  { value: 'agent', label: 'Agent IA' },
  { value: 'batch', label: 'Batch' },
  { value: 'code_assistant', label: 'Assistant de code' },
]
const modelLabelById = { lt_10b: '< 10B', '10_30b': '10–30B', '30_70b': '30–70B', '70b_plus': '70B+' }
const modelOptions = modelProfiles.map((item) => ({ value: item.id, label: modelLabelById[item.id] || item.label }))
const precisionOptions = Object.entries(precisionProfiles).map(([value, profile]) => ({ value, label: profile.label }))
const peakOptions = [{ value: 'continuous', label: 'En continu (24h/24)' }, { value: 'business_stable', label: 'Régulier en journée' }, { value: 'business_peak_3x', label: 'Pics en journée' }, { value: 'bursty_5x', label: 'Très irrégulier' }]
const sensitivityOptions = [{ value: 'public', label: 'Données publiques' }, { value: 'internal', label: 'Données internes' }, { value: 'sensitive', label: 'Données sensibles' }, { value: 'highly_sensitive', label: 'Données très sensibles' }]
const priorityOptions = [{ value: 'cost', label: 'Maîtriser les coûts' }, { value: 'latency', label: 'Privilégier la performance' }, { value: 'simplicity', label: 'Simplifier l’exploitation' }, { value: 'control', label: 'Garder le contrôle' }]
const geographyOptions = [{ value: 'france', label: 'France' }, { value: 'eu', label: 'Union européenne' }, { value: 'europe', label: 'Europe' }, { value: 'unrestricted', label: 'Sans contrainte particulière' }]
const ttftOptions = [{ value: 'none', label: 'Pas de contrainte' }, { value: '500', label: '< 500 ms' }, { value: '1000', label: '< 1 seconde' }, { value: '2000', label: '< 2 secondes' }]
const generationOptions = [{ value: 'none', label: 'Je ne sais pas' }, { value: '20', label: '20 tok/s' }, { value: '40', label: '40 tok/s' }, { value: '80', label: '80 tok/s' }]
const availabilityOptions = [{ value: 'best_effort', label: 'Best effort / sans SLA' }, { value: '99.5', label: '99.5%' }, { value: '99.9', label: '99.9%' }, { value: '99.95', label: '99.95%' }]
const batchWindowOptions = [{ value: 'none', label: 'Je ne sais pas' }, { value: '1', label: '1 heure' }, { value: '4', label: '4 heures' }, { value: '8', label: '8 heures' }, { value: '12', label: '12 heures' }, { value: '24', label: '24 heures' }]
const profileOptions = [
  { value: 'architect', label: 'Architecte', description: 'Je connais les paramètres techniques.' },
  { value: 'manager', label: 'Décideur', description: 'Je pars des usages et du nombre d’utilisateurs.' },
]
const managerUseCaseOptions = [
  { value: 'chat', label: 'Assistant conversationnel' },
  { value: 'rag', label: 'Recherche documentaire (RAG)' },
  { value: 'agent', label: 'Agent IA' },
  { value: 'code_assistant', label: 'Assistant de code' },
]
const managerModelOptions = [
  { value: 'lt_10b', label: 'Petit modèle (moins de 10B)' },
  { value: '70b_plus', label: 'Grand modèle (70B et plus)' },
]
const managerFrequencyOptions = [
  { value: 'light', label: 'Occasionnel : 2 interactions/jour' },
  { value: 'regular', label: 'Régulier : 5 interactions/jour' },
  { value: 'intensive', label: 'Intensif : 10 interactions/jour' },
]
const managerPeakOptions = [
  { value: 'business_stable', label: 'Régulier en journée' },
  { value: 'business_peak_3x', label: 'Pics à certaines heures' },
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
  if (form.value.useCase === 'agent') return 'Nombre de tâches par jour, hors appels LLM internes.'
  if (form.value.useCase === 'batch') return 'Nombre de traitements par jour.'
  return 'Nombre de requêtes par jour. Une estimation suffit.'
})

function resetShareForm() {
  shareStatus.value = 'idle'
  shareErrorMessage.value = ''
  shareSuccessRecipient.value = ''
}

function openShareDialog(ctaLocation) {
  if (!hasShareableStudy.value) {
    shareErrorMessage.value = 'Lancez une simulation avant de partager l’étude.'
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
  if (error?.status === 400) return error.responseMessage || error.message || 'Adresse email invalide.'
  if (error?.status === 502 || error?.status === 503) return "L'étude n'a pas pu être envoyée pour le moment. Réessayez plus tard."
  return "Impossible de contacter le service d'envoi. Vérifiez votre connexion et réessayez."
}

async function submitShareStudy(shareForm) {
  if (!hasShareableStudy.value) {
    shareStatus.value = 'error'
    shareErrorMessage.value = 'Lancez une simulation avant de partager l’étude.'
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
    errorMessage.value = 'Le calcul a échoué. Réessayez dans quelques instants.'
    result.value = { status: 'api_unavailable' }
  } finally {
    isLoading.value = false
  }
}

const selectedUseCaseLabel = computed(() => useCases.find((item) => item.id === (resultProfile.value === 'manager' ? managerForm.value.useCase : form.value.useCase))?.label || 'Workload')
const slides = [{ key: 'summary', eyebrow: '1 / 4', title: 'Votre architecture', description: 'Les composants nécessaires et les premières recommandations.' }, { key: 'technical', eyebrow: '2 / 4', title: 'Dimensionnement technique', description: 'Charge, VRAM et configuration GPU.' }, { key: 'economics', eyebrow: '3 / 4', title: 'Hébergement et coûts', description: 'Comparez les configurations et les coûts estimés.' }, { key: 'advisory', eyebrow: '4 / 4', title: 'Points à valider', description: 'Ce qu’il reste à vérifier avant la mise en production.' }]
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
const formatRate = (value, unit) => safeNumber(value) === null ? 'À préciser' : `${formatNumber(safeNumber(value))} ${unit}`
const formatTokensPerSecond = (value) => formatRate(value, 'tok/s')
const formatRangeGB = (range) => {
  const min = safeNumber(range?.min)
  const max = safeNumber(range?.max)
  if (min === null || max === null || (min <= 0 && max <= 0)) return 'À préciser'
  return `${formatNumber(min)}–${formatNumber(max)} Go`
}
const formatGpuGB = (value) => safeNumber(value) === null ? 'À préciser' : `${formatNumber(value)} Go`
const formatMemoryGB = (value) => safeNumber(value) !== null ? formatGpuGB(value) : value?.point != null ? formatGpuGB(value.point) : formatRangeGB(value)
const topologyLabels = {
  single_gpu: 'Un seul GPU',
  single_node_multi_gpu: 'Plusieurs GPU dans un même serveur',
  multi_node: 'Plusieurs serveurs',
  multi_node_replicated: 'Plusieurs serveurs (réplication)',
  multi_node_sharded: 'Modèle réparti sur plusieurs serveurs',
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
  if (value === 'high') return 'Élevée'
  if (type === 'economics' && value === 'medium') return 'À affiner'
  if (type === 'latency' && value === 'low') return 'Benchmark requis'
  if (value === 'medium') return 'À confirmer'
  if (value === 'low') return 'À valider'
  return 'Non évaluée'
}
const confidenceDots = (value) => value === 'high' ? '●●●' : value === 'medium' ? '●●○' : value === 'low' ? '●○○' : '○○○'
const cloudConfidenceLabel = (value) => value === 'high' ? 'Fiabilité élevée' : value === 'medium' ? 'Fiabilité moyenne' : value === 'low' ? 'À confirmer' : ''
const formatCurrencyAmount = (amount, currency = 'USD', maximumFractionDigits = 0) => {
  const number = safeNumber(amount)
  if (number === null) return 'À préciser'
  if (currency === 'EUR') return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits }).format(number)} €`
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits }).format(number)} ${currency || 'USD'}`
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
    componentLine: `${formatCountLabel(componentCounts.value.inference, 'composant IA')} · ${formatCountLabel(componentCounts.value.control, 'contrôle')}`,
    contextLine: `${result.value?.summary?.traffic_profile || 'Profil de trafic'} · ${formatGeography(result.value?.summary?.geography)}`,
    batchLine: settings.sizing_mode === 'batch_window' && processingWindowHours > 0 ? `Délai de traitement : ${formatNumber(processingWindowHours)} h` : '',
    agentMultiplierLine: callsMultiplier > 1 ? `Appels LLM par tâche : ×${formatNumber(callsMultiplier)}` : '',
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
    query_embedding: { badge: 'Embedding', title: 'Embedding des requêtes', value: formatModel(component.model), sublabel: 'Temps réel', accent: 'embedding' },
    index_embedding: { badge: 'Embedding', title: 'Indexation', value: formatModel(component.model), sublabel: 'Batch', accent: 'embedding' },
    guardrails_policy: { badge: 'Contrôle', title: 'Guardrails', value: 'Recommandé', sublabel: cleanText(component.reason) || 'Données sensibles', accent: 'control' },
    agent_execution_policy: { badge: 'Contrôle', title: 'Contrôle des actions', value: 'Requis', sublabel: 'Outils et permissions', accent: 'control' },
    code_security_policy: { badge: 'Contrôle', title: 'Sécurité du code', value: 'Recommandé', sublabel: 'Secrets et accès au dépôt', accent: 'control' },
    code_retrieval_embedding: { badge: 'Retrieval', title: 'Recherche dans le code', value: 'Embedding', sublabel: 'Accès au dépôt', accent: 'retrieval' },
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
    { icon: 'T', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', title: 'Débit de sortie requis', value: formatTokensPerSecond(performance.peak_output_tokens_per_second), sublabel: 'Débit soutenu' },
  ]
  return [
    { icon: 'P', iconBg: 'bg-sky-500', iconColor: 'text-white', title: 'Requêtes en pointe', value: formatRate(performance.peak_rps, 'req/s'), sublabel: 'Par seconde' },
    { icon: 'T', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', title: 'Débit de sortie', value: formatTokensPerSecond(performance.peak_output_tokens_per_second), sublabel: 'En pointe' },
    { icon: 'C', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', title: 'Requêtes simultanées', value: safeNumber(performance.peak_concurrency) === null ? 'À préciser' : formatNumber(performance.peak_concurrency), sublabel: performance.peak_concurrency_estimated ? 'Estimé' : 'Fourni' },
  ]
})
const technicalCompactRows = computed(() => {
  const performance = performanceResult.value || {}
  const memory = memoryResult.value || {}
  if (currentPatternId.value === 'chat') return [{ label: 'TTFT cible', value: performance.ttft_target_ms ? `< ${formatNumber(performance.ttft_target_ms)} ms` : 'À préciser' }, { label: 'Génération', value: performance.generation_speed_target_tps ? `${formatNumber(performance.generation_speed_target_tps)} tok/s / utilisateur` : 'À préciser' }]
  if (currentPatternId.value === 'code_assistant') return [{ label: 'Taille du contexte', value: formatContextLength(memory.context_length) }, { label: 'Requêtes simultanées', value: safeNumber(performance.peak_concurrency) === null ? 'À préciser' : formatNumber(performance.peak_concurrency) }, ...(safeNumber(memory.context_length) >= 32768 ? [{ label: 'Contexte', value: 'Long' }] : [])]
  return []
})
const technicalCallout = computed(() => {
  if (currentPatternId.value === 'agent') {
    const tasks = safeNumber(result.value?.summary?.effective_requests_per_day)
    const multiplier = safeNumber(patternResult.value.settings?.calls_multiplier)
    return { title: 'Appels au LLM', rows: [{ label: 'Tâches / jour', value: tasks === null ? 'À préciser' : formatLargeNumber(tasks) }, { label: 'Appels / tâche', value: multiplier === null ? 'À préciser' : `×${formatNumber(multiplier)}` }, { label: 'Appels LLM / jour', value: tasks !== null && multiplier !== null ? formatLargeNumber(tasks * multiplier) : 'À préciser' }] }
  }
  if (currentPatternId.value === 'batch') return { title: 'Débit de sortie soutenu', rows: [], message: 'Le débit doit permettre de terminer le batch dans le délai prévu.' }
  return null
})
const memoryRows = computed(() => {
  const memory = memoryResult.value
  if (!memory) return []
  return [
    memory.model_weights_gb != null ? { icon: 'M', iconBg: 'bg-violet-500', iconColor: 'text-white', label: `Poids du modèle${memory.effective_precision ? ` — ${String(memory.effective_precision).toUpperCase()}` : ''}`, value: formatMemoryGB(memory.model_weights_gb) } : null,
    memory.kv_cache_gb != null ? { icon: 'K', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'KV cache', value: formatMemoryGB(memory.kv_cache_gb) } : null,
    memory.runtime_overhead_gb != null ? { icon: 'R', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: memory.memory_headroom_percent != null ? 'Runtime' : 'Runtime et marge mémoire', value: formatMemoryGB(memory.runtime_overhead_gb) } : null,
    memory.memory_headroom_percent != null ? { icon: '%', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'Marge mémoire', value: `${formatNumber(memory.memory_headroom_percent)} %` } : null,
  ].filter(Boolean)
})
const estimatedVramLabel = computed(() => memoryResult.value?.estimated_vram_point_gb != null ? formatGpuGB(memoryResult.value.estimated_vram_point_gb) : memoryResult.value?.estimated_vram_gb != null ? formatMemoryGB(memoryResult.value.estimated_vram_gb) : '')
const memoryPrecisionLabel = computed(() => memoryResult.value?.effective_precision ? `${memoryResult.value.precision_estimated ? 'Précision par défaut' : 'Précision'} : ${String(memoryResult.value.effective_precision).toUpperCase()}` : '')
const memoryContextLabel = computed(() => memoryResult.value?.context_length ? `Contexte : ${formatContextLength(memoryResult.value.context_length)}${memoryResult.value.context_estimated ? ' estimé' : ''}` : '')
const memoryConfidenceLabel = computed(() => confidenceLabel(memoryResult.value?.confidence))
const precisionScenarios = computed(() => Array.isArray(memoryResult.value?.precision_scenarios) ? memoryResult.value.precision_scenarios : [])
const referenceGpuRows = computed(() => {
  const candidate = capacityCandidate.value || {}
  return [
    candidate.available_vram_gb != null ? { label: 'VRAM disponible', value: formatGpuGB(candidate.available_vram_gb) } : null,
    candidate.required_vram_gb != null ? { label: 'Besoin en VRAM', value: formatGpuGB(candidate.required_vram_gb) } : null,
    candidate.deployment_topology ? { label: 'Déploiement', value: topologyLabel(candidate.deployment_topology) } : null,
  ].filter(Boolean)
})
const componentById = (id) => patternComponents.value.find((component) => component.id === id)
const embeddingVolumeLabel = (component) => component?.workload?.monthly_requests ? `${formatLargeNumber(component.workload.monthly_requests)} embeddings/mois` : component?.workload?.monthly_indexed_tokens ? `${formatLargeNumber(component.workload.monthly_indexed_tokens)} tokens/mois` : ''
const patternContext = computed(() => {
  const performance = performanceResult.value || {}
  const memory = memoryResult.value || {}
  if (currentPatternId.value === 'rag') {
    const query = componentById('query_embedding')
    const index = componentById('index_embedding')
    return { title: 'Embedding et indexation', rows: [{ icon: 'E', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Embedding des requêtes', value: 'BGE-M3', description: embeddingVolumeLabel(query) || 'Temps réel' }, { icon: 'E', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Indexation', value: 'BGE-M3', description: embeddingVolumeLabel(index) || 'Volume à préciser' }], message: 'Ces traitements sont dimensionnés séparément du LLM principal.' }
  }
  if (currentPatternId.value === 'agent') {
    const tasks = safeNumber(result.value?.summary?.effective_requests_per_day)
    const multiplier = safeNumber(patternResult.value.settings?.calls_multiplier)
    return { title: 'Appels au LLM', rows: [{ icon: 'A', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', label: 'Tâches par jour', value: tasks === null ? 'À préciser' : formatLargeNumber(tasks) }, { icon: '×', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-600', label: 'Appels LLM par tâche', value: multiplier === null ? 'À préciser' : `×${formatNumber(multiplier)}`, description: patternResult.value.settings?.model_calls_per_task_estimated ? 'Hypothèse' : 'Fourni' }, { icon: 'L', iconBg: 'bg-indigo-500', iconColor: 'text-white', label: 'Appels LLM par jour', value: tasks !== null && multiplier !== null ? formatLargeNumber(tasks * multiplier) : 'À préciser' }] }
  }
  if (currentPatternId.value === 'batch') return { title: 'Traitement batch', rows: [{ icon: 'H', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Fenêtre de traitement', value: patternResult.value.settings?.processing_window_hours ? `${formatNumber(patternResult.value.settings.processing_window_hours)} h` : 'À préciser' }, { icon: 'T', iconBg: 'bg-sky-500', iconColor: 'text-white', label: 'Objectif de débit', value: 'Débit de sortie soutenu' }], message: 'Le batch doit se terminer dans le délai prévu. Le TTFT n’est pas prioritaire.' }
  if (currentPatternId.value === 'code_assistant') return { title: 'Assistant de code', rows: [{ icon: 'C', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'Taille du contexte', value: formatContextLength(memory.context_length) }, { icon: 'Q', iconBg: 'bg-violet-100', iconColor: 'text-violet-600', label: 'Précision', value: memory.effective_precision ? String(memory.effective_precision).toUpperCase() : 'À préciser' }, ...(componentById('code_retrieval_embedding') ? [{ icon: 'R', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Recherche dans le dépôt', value: 'Activé' }] : [])], message: 'Un contexte plus long peut augmenter la VRAM nécessaire.' }
  return { title: 'Objectifs de performance', rows: [{ icon: 'T', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'TTFT cible', value: performance.ttft_target_ms ? `< ${formatNumber(performance.ttft_target_ms)} ms` : 'À préciser' }, { icon: 'S', iconBg: 'bg-sky-100', iconColor: 'text-sky-600', label: 'Vitesse cible', value: performance.generation_speed_target_tps ? `${formatNumber(performance.generation_speed_target_tps)} tok/s` : 'À préciser' }, { icon: 'C', iconBg: 'bg-sky-500', iconColor: 'text-white', label: 'Requêtes simultanées', value: safeNumber(performance.peak_concurrency) === null ? 'À préciser' : formatNumber(performance.peak_concurrency) }], message: 'Le benchmark doit mesurer le TTFT, le débit par utilisateur et les latences P95/P99 en charge.' }
})
const cloudComparison = computed(() => result.value?.cloud_comparison || {})
const visibleCloudCandidates = computed(() => Array.isArray(cloudComparison.value.candidates) ? cloudComparison.value.candidates : [])
const managerCloudAlternatives = computed(() => pricedCloudAlternatives(visibleCloudCandidates.value))
const cloudComparisonState = computed(() => {
  const status = cloudComparison.value.status
  if (status === 'unavailable') return { title: 'Catalogue Cloud temporairement indisponible', message: 'Le dimensionnement est disponible, mais les offres et tarifs Cloud n’ont pas pu être chargés.', retry: true }
  if (status === 'no_eligible_candidate' || (status === 'ok' && !visibleCloudCandidates.value.length)) return { title: 'Aucune offre compatible', message: 'Aucune offre du catalogue ne répond aux critères dans la région demandée.' }
  if (!visibleCloudCandidates.value.length) return { title: 'Offres Cloud indisponibles', message: 'Aucune offre Cloud disponible dans les résultats.' }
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
  if (Math.abs(difference) < 0.01) return 'Même coût estimé'
  return `${difference > 0 ? '+' : '−'}${formatCurrencyAmount(Math.abs(difference), candidate.currency)} / mois par rapport à la configuration retenue`
}
const strategyLabelMap = { control_and_sovereignty: 'Contrôle et souveraineté', cost: 'Priorité au coût', latency_validation: 'Performance à valider', simplicity_validation: 'Simplicité d’exploitation' }
const selectedStrategyLabel = computed(() => strategyLabelMap[scenarioSelection.value.strategy] || cleanText(scenarioSelection.value.strategy))
const selectedScenarioTitle = computed(() => scenarioSelection.value.strategy === 'cost' ? 'Configuration Cloud retenue' : scenarioSelection.value.strategy === 'latency_validation' ? 'Configuration Cloud à tester' : scenarioSelection.value.strategy === 'simplicity_validation' ? 'Configuration Cloud de référence' : selectedScenarioAvailable.value ? 'Configuration Cloud retenue' : 'Configuration Cloud à définir')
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
const scopeLabelMap = { primary_llm_cloud_gpu: 'Hébergement du LLM principal', query_embedding: 'Embedding des requêtes', index_embedding: 'Indexation des documents', guardrails_policy: 'Guardrails et règles de gestion des données', agent_execution_policy: 'Contrôle des actions de l’agent', code_security_policy: 'Sécurité du code', code_retrieval_embedding: 'Recherche dans le dépôt de code' }
const scopeLabel = (id) => scopeLabelMap[id] || String(id || '').replaceAll('_', ' ').replace(/\b\p{L}/gu, (letter) => letter.toUpperCase())
const scopeIncluded = computed(() => (result.value?.economics_scope?.included || []).map(scopeLabel))
const scopeExcluded = computed(() => (result.value?.economics_scope?.excluded || []).map(scopeLabel))
const economicsPatternCallout = computed(() => {
  const excluded = result.value?.economics_scope?.excluded || []
  if (currentPatternId.value === 'rag' && (excluded.includes('query_embedding') || excluded.includes('index_embedding'))) {
    const indexComponent = componentById('index_embedding')
    return { title: 'RAG', message: 'Ce montant exclut l’embedding des requêtes et l’indexation.', rows: indexComponent?.workload?.monthly_indexed_tokens ? [{ label: 'Volume d’indexation fourni', value: `${formatLargeNumber(indexComponent.workload.monthly_indexed_tokens)} tokens/mois` }] : [] }
  }
  if (currentPatternId.value === 'agent' && safeNumber(patternResult.value.settings?.calls_multiplier) > 1) return { title: 'Appels au LLM', message: 'Le calcul tient compte du nombre d’appels au LLM par tâche.', rows: [{ label: 'Appels par tâche', value: `×${formatNumber(patternResult.value.settings.calls_multiplier)}` }] }
  if (currentPatternId.value === 'batch') {
    const spotCandidate = visibleCloudCandidates.value.find((candidate) => candidate.estimated_spot_monthly_730h != null)
    if (spotCandidate) return { title: 'Option Spot', message: 'À envisager si les traitements peuvent être interrompus.', rows: [{ label: 'On-demand', value: `${formatCurrencyAmount(spotCandidate.estimated_monthly_730h, spotCandidate.currency)} / mois` }, { label: 'Spot (estimation)', value: `${formatCurrencyAmount(spotCandidate.estimated_spot_monthly_730h, spotCandidate.currency)} / mois` }] }
  }
  return null
})
const validationConfidenceRows = computed(() => {
  const confidence = result.value?.confidence || {}
  return [
    { icon: 'S', label: 'Dimensionnement', dots: confidenceDots(confidence.sizing), value: validationConfidenceLabel('sizing', confidence.sizing) },
    { icon: '€', label: 'Coûts', dots: confidenceDots(confidence.economics), value: validationConfidenceLabel('economics', confidence.economics) },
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
const CloudCandidateCard = { props: ['candidate', 'isFirst'], setup(props) { return () => h('div', { class: 'min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm' }, [h('div', { class: 'flex items-center justify-between gap-3' }, [h('div', { class: 'flex min-w-0 items-center gap-3' }, [h(CloudProviderMark, { provider: props.candidate.provider }), h('div', { class: 'min-w-0' }, [h('div', { class: 'truncate font-bold text-gray-900' }, providerLabel(props.candidate.provider)), h('div', { class: 'truncate text-xs text-gray-500' }, props.candidate.region || 'Région à préciser')])]), props.candidate.estimated_spot_monthly_730h != null ? h('span', { class: 'shrink-0 rounded-full bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-700' }, 'Spot') : null]), h('div', { class: 'mt-4 text-base font-bold text-gray-900' }, `${props.candidate.accelerator_name || 'GPU'}${props.candidate.total_gpu_count ? ` × ${props.candidate.total_gpu_count}` : ''}`), props.candidate.instance_type ? h('div', { class: 'mt-1 break-words text-xs text-gray-500' }, `Instance : ${props.candidate.instance_type}`) : null, props.candidate.estimated_monthly_730h != null ? h('div', { class: 'mt-2 font-cabinet-grotesk text-2xl font-bold text-gray-900' }, `${formatCurrencyAmount(props.candidate.estimated_monthly_730h, props.candidate.currency)} / mois`) : h('div', { class: 'mt-2 text-sm font-bold text-gray-900' }, 'Coût à préciser'), props.candidate.estimated_peak_utilization != null ? h('div', { class: 'mt-2 text-xs text-gray-500' }, `${formatPercent(props.candidate.estimated_peak_utilization)} de charge estimée en pointe`) : null]) } }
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
