const DEV_MODE = true;

const getDevMode = () => {
    const stored = window.LifeDash?. LocalStorage?.get('devMode');
    return stored !== null ? stored : DEV_MODE;
};

const setDevMode = (value) => {
    if (window.LifeDash?.LocalStorage) {
        window.LifeDash.LocalStorage.set('devMode', value);
    }
    console.log(`🔧 Dev Mode: ${value ?  'ENABLED' : 'DISABLED'}`);
};

window.setDevMode = setDevMode;
window.getDevMode = getDevMode;
class SleepTracker {
    constructor() {
        this.entryTabsMain = document.querySelectorAll('.entry-tab-main');
        this.entryTabs = document.querySelectorAll('.entry-tab');
        this.tabContents = document.querySelectorAll('.tab-content');
        this.currentActiveTracker = 'sleep';

        this.currentSleepData = {
            id: null,
            type: 'sleep',
            sleep: {},
            dream: {},
            environment: {},
            createdAt: null,
            completedAt: null,
            lastModified: null
        };

        this.currentNapData = {
            id: null,
            type: 'nap',
            nap: {},
            dream: {},
            environment: {},
            createdAt: null,
            completedAt: null,
            lastModified: null
        };

        this.selectedFactors = new Set();
        this.ratings = {};
        this.selectedColors = new Set();
        this.dreamSymbols = [];
        this.autoSaveInterval = null;
        this.isEditing = false;
        // NEW: Smart tracking for unsaved changes
        this.lastSavedState = null;
        this.isDirty = false;
    }

    async init() {
        await this.initializeManagers();
        this.setUpEventListeners();
        this.setDefaultDate();
        this.setupAutoSave();
        this.setupBeforeUnload();
        await this.loadFromURL();
        this.updateURL();
    }

    async initializeManagers() {
        try {
            await window.LifeDash.SleepManager.init();
            await window.LifeDash.NapManager.init();
            console.log('Managers initialized successfully');
        } catch (error) {
            console.error('Error initializing managers:', error);
            window.ClassicToast.error('Failed to initialize sleep tracker');
        }
    }

    // ==================== URL MANAGEMENT ====================

    generateEntryId(type) {
        const date = new Date().toISOString().split('T')[0];
        const random = Math.random().toString(36).substr(2, 6);
        return `${type}_${date}_${random}`;
    }

    updateURL() {
        const currentData = this.getCurrentData();
        const mainTab = this.currentActiveTracker;

        // Find active sub-tab
        let subTab = 'sleep';
        this.entryTabs.forEach(tab => {
            if (tab.classList.contains('active') && tab.style.display !== 'none') {
                subTab = tab.getAttribute('data-tab');
            }
        });

        const params = new URLSearchParams();
        if (currentData.id) {
            params.set('id', currentData.id);
        }
        params.set('tab-main', mainTab);
        params.set('tab', subTab);

        const newURL = `${window.location.pathname}?${params.toString()}`;
        window.history.replaceState({}, '', newURL);
    }

    async loadFromURL() {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');
        const mainTab = params.get('tab-main') || 'sleep';
        const subTab = params.get('tab') || (mainTab === 'sleep' ? 'sleep' : 'nap');

        if (id) {
            await this.loadEntry(id);
            this.isEditing = true;
        } else {
            // Load drafts from localStorage
            await this.loadDrafts();
        }

        // Set active tabs based on URL
        this.currentActiveTracker = mainTab;
        this.setActiveMainTab(mainTab);
        this.updateSubTabsVisibility(mainTab);
        this.showTrackerTab(mainTab);
        this.switchToTab(subTab);
    }

    async loadEntry(id) {
        try {
            const type = id.startsWith('sleep_') ? 'sleep' : 'nap';
            const manager = type === 'sleep' ? window.LifeDash.SleepManager : window.LifeDash.NapManager;

            const entry = await manager.getById(id);

            if (entry) {
                if (type === 'sleep') {
                    this.currentSleepData = entry;
                    this.populateSleepForm(entry);
                } else {
                    this.currentNapData = entry;
                    this.populateNapForm(entry);
                }

                // Populate dream and environment if they exist
                if (entry.dream && Object.keys(entry.dream).length > 0) {
                    this.populateDreamForm(entry.dream);
                }
                if (entry.environment && Object.keys(entry.environment).length > 0) {
                    this.populateEnvironmentForm(entry.environment);
                }

                // Mark as saved after loading
                this.markAsSaved();

                window.ClassicToast.info('Entry loaded successfully');

            } else {
                window.ClassicToast.warning('Entry not found');
            }
        } catch (error) {
            console.error('Error loading entry:', error);
            window.ClassicToast.error('Failed to load entry');
        }
    }

    // ==================== AUTO-SAVE & BEFORE UNLOAD ====================

    setupAutoSave() {
        this.autoSaveInterval = setInterval(() => {
            this.saveDraftToLocalStorage();
        }, 30000); // 30 seconds
    }

    setupBeforeUnload() {
        // Check dev mode
        const devMode = getDevMode();

        if (devMode) {
            console.log('⚠️ DEV MODE ENABLED: beforeunload prompt disabled');
            console.log('💡 To enable production mode, run: setDevMode(false)');
            return; // Skip in dev mode
        }

        window.addEventListener('beforeunload', async (e) => {
            // Save draft to localStorage immediately
            this.saveDraftToLocalStorage();

            // Only prompt if there are UNSAVED changes
            if (this.isDirty && this.hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = '';

                // Attempt to save to database
                await this.saveToDatabase(this.getCurrentData(), true);
            }
        });
    }

    hasUnsavedChanges() {
        const currentData = this.getCurrentData();
        const currentState = JSON.stringify(currentData);

        // Compare with last saved state
        if (this.lastSavedState === null) {
            // No previous save, check if there's any data
            const hasData = (obj) => obj && Object.keys(obj).length > 0;
            return hasData(currentData.sleep) || hasData(currentData.nap) ||
                hasData(currentData.dream) || hasData(currentData.environment);
        }

        // Compare current state with last saved state
        return currentState !== this.lastSavedState;
    }

    markAsSaved() {
        const currentData = this.getCurrentData();
        this.lastSavedState = JSON.stringify(currentData);
        this.isDirty = false;

        if (getDevMode()) {
            console.log('✅ State marked as saved');
        }
    }

    hasUnsavedChanges(data) {
        const hasData = (obj) => obj && Object.keys(obj).length > 0;
        return hasData(data.sleep) || hasData(data.nap) || hasData(data.dream) || hasData(data.environment);
    }

    saveDraftToLocalStorage() {
        const currentData = this.getCurrentData();
        if (this.hasUnsavedChanges(currentData)) {
            const key = this.currentActiveTracker === 'sleep' ? 'sleepDraft' : 'napDraft';
            window.LifeDash.LocalStorage.set(key, currentData);
        }
    }

    async loadDrafts() {
        const sleepDraft = window.LifeDash.LocalStorage.get('sleepDraft');
        const napDraft = window.LifeDash.LocalStorage.get('napDraft');

        if (sleepDraft) {
            this.currentSleepData = sleepDraft;
            this.populateSleepForm(sleepDraft);
            if (sleepDraft.dream) this.populateDreamForm(sleepDraft.dream);
            if (sleepDraft.environment) this.populateEnvironmentForm(sleepDraft.environment);
        }

        if (napDraft) {
            this.currentNapData = napDraft;
            this.populateNapForm(napDraft);
            if (napDraft.dream) this.populateDreamForm(napDraft.dream);
            if (napDraft.environment) this.populateEnvironmentForm(napDraft.environment);
        }
    }

    // ==================== POPULATE FORMS ====================

    populateSleepForm(entry) {
        if (!entry.sleep) return;

        const sleepDate = document.getElementById('sleepDate');
        if (sleepDate && entry.sleep.date) sleepDate.value = entry.sleep.date;

        if (entry.sleep.bedtime) document.getElementById('bedtime').value = entry.sleep.bedtime;
        if (entry.sleep.sleepTime) document.getElementById('sleepTime').value = entry.sleep.sleepTime;
        if (entry.sleep.wakeTime) document.getElementById('wakeTime').value = entry.sleep.wakeTime;
        if (entry.sleep.outOfBed) document.getElementById('outOfBed').value = entry.sleep.outOfBed;

        // Populate ratings
        if (entry.sleep.ratings) {
            this.ratings = entry.sleep.ratings;
            Object.keys(entry.sleep.ratings).forEach(ratingType => {
                const container = document.querySelector(`[data-rating="${ratingType}"]`);
                if (container) {
                    this.updateStars(container, entry.sleep.ratings[ratingType]);
                }
            });
        }

        // Populate factors
        if (entry.sleep.factors) {
            this.selectedFactors = new Set(entry.sleep.factors);
            entry.sleep.factors.forEach(factor => {
                const btn = document.querySelector(`[data-factor="${factor}"]`);
                if (btn) btn.classList.add('active', 'selected');
            });
        }

        // Populate notes
        if (entry.sleep.notes) {
            document.getElementById('sleepNotes').value = entry.sleep.notes;
        }
    }

    populateNapForm(entry) {
        if (!entry.nap) return;

        const napDate = document.getElementById('napDate');
        if (napDate && entry.nap.date) napDate.value = entry.nap.date;

        // Nap type
        if (entry.nap.napType) {
            document.querySelectorAll('.nap-type-btn').forEach(btn => {
                btn.classList.remove('active', 'selected');
                if (btn.getAttribute('data-type') === entry.nap.napType) {
                    btn.classList.add('active', 'selected');
                }
            });
        }

        // Timing
        if (entry.nap.startTime) document.getElementById('napStart').value = entry.nap.startTime;
        if (entry.nap.endTime) document.getElementById('napEnd').value = entry.nap.endTime;
        if (entry.nap.duration) {
            const durationDisplay = document.getElementById('napDuration');
            if (durationDisplay) durationDisplay.textContent = `${entry.nap.duration} minutes`;
        }

        // Refreshed level
        if (entry.nap.refreshedLevel) {
            document.querySelectorAll('.refreshed-scale .scale-btn').forEach(btn => {
                btn.classList.remove('active', 'selected');
                if (btn.getAttribute('data-value') === entry.nap.refreshedLevel) {
                    btn.classList.add('active', 'selected');
                }
            });
        }

        // Sleep depth
        if (entry.nap.sleepDepth) {
            document.querySelectorAll('.depth-scale .scale-btn').forEach(btn => {
                btn.classList.remove('active', 'selected');
                if (btn.getAttribute('data-value') === entry.nap.sleepDepth) {
                    btn.classList.add('active', 'selected');
                }
            });
        }

        // Environment
        if (entry.nap.napLocation) document.getElementById('napLocation').value = entry.nap.napLocation;
        if (entry.nap.napLighting) document.getElementById('napLighting').value = entry.nap.napLighting;
        if (entry.nap.napNoise) document.getElementById('napNoise').value = entry.nap.napNoise;

        // Notes
        if (entry.nap.notes) {
            document.getElementById('napNotes').value = entry.nap.notes;
        }
    }

    populateDreamForm(dream) {
        if (!dream) return;

        const dreamDate = document.getElementById('dreamDate');
        if (dreamDate && dream.date) dreamDate.value = dream.date;

        if (dream.title) document.getElementById('dreamTitle').value = dream.title;
        if (dream.type) document.getElementById('dreamType').value = dream.type;

        if (dream.vividness) {
            const vividnessSlider = document.getElementById('dreamVividness');
            const vividnessValue = document.getElementById('vividnessValue');
            if (vividnessSlider) vividnessSlider.value = dream.vividness;
            if (vividnessValue) vividnessValue.textContent = dream.vividness;
        }

        if (dream.emotion) {
            document.querySelectorAll('.emotion-btn').forEach(btn => {
                btn.classList.remove('active', 'selected');
                if (btn.getAttribute('data-emotion') === dream.emotion) {
                    btn.classList.add('active', 'selected');
                }
            });
        }

        if (dream.content) {
            const editor = document.getElementById('dreamEditor');
            if (editor) editor.innerHTML = dream.content;
        }

        // Populate tags
        ['people', 'places', 'objects', 'emotions'].forEach(tagType => {
            if (dream[tagType] && Array.isArray(dream[tagType])) {
                const container = document.getElementById(`dream${tagType.charAt(0).toUpperCase() + tagType.slice(1)}`);
                if (container) {
                    dream[tagType].forEach(value => {
                        this.addTag(container, value, tagType);
                    });
                }
            }
        });

        // Populate colors
        if (dream.colors) {
            this.selectedColors = new Set(dream.colors);
            dream.colors.forEach(color => {
                const btn = document.querySelector(`[data-color="${color}"]`);
                if (btn) btn.classList.add('active', 'selected');
            });
        }

        if (dream.interpretation) document.getElementById('dreamInterpretation').value = dream.interpretation;
        if (dream.connection) document.getElementById('dreamConnection').value = dream.connection;

        // Populate symbols
        if (dream.symbols && Array.isArray(dream.symbols)) {
            dream.symbols.forEach(symbol => {
                this.addSymbol(symbol.name, symbol.meaning);
            });
        }
    }

    populateEnvironmentForm(environment) {
        if (!environment) return;

        // Temperature
        if (environment.temperature) {
            document.getElementById('roomTemp').value = environment.temperature;
        }

        if (environment.temperatureFeeling) {
            document.querySelectorAll('.temp-btn').forEach(btn => {
                btn.classList.remove('active', 'selected');
                if (btn.getAttribute('data-temp') === environment.temperatureFeeling) {
                    btn.classList.add('active', 'selected');
                }
            });
        }

        // Humidity
        if (environment.humidity) {
            const humiditySlider = document.getElementById('humidity');
            const humidityValue = document.getElementById('humidityValue');
            if (humiditySlider) humiditySlider.value = environment.humidity;
            if (humidityValue) humidityValue.textContent = `${environment.humidity}%`;
        }

        // Air quality
        if (environment.airQuality) {
            document.querySelectorAll('.air-btn').forEach(btn => {
                btn.classList.remove('active', 'selected');
                if (btn.getAttribute('data-quality') === environment.airQuality) {
                    btn.classList.add('active', 'selected');
                }
            });
        }

        // Light level
        if (environment.lightLevel) {
            const lightSlider = document.getElementById('lightLevel');
            const lightValue = document.getElementById('lightValue');
            if (lightSlider) lightSlider.value = environment.lightLevel;
            if (lightValue) lightValue.textContent = `${environment.lightLevel}%`;
        }

        // Noise level
        if (environment.noiseLevel) {
            const noiseSlider = document.getElementById('noiseLevel');
            const noiseValue = document.getElementById('noiseValue');
            if (noiseSlider) noiseSlider.value = environment.noiseLevel;
            if (noiseValue) noiseValue.textContent = `${environment.noiseLevel}dB`;
        }

        // Light sources
        if (environment.lightSources) {
            document.querySelectorAll('.light-sources input[type="checkbox"]').forEach(checkbox => {
                checkbox.checked = environment.lightSources.includes(checkbox.value);
            });
        }

        // Noise sources
        if (environment.noiseSources) {
            document.querySelectorAll('.noise-sources input[type="checkbox"]').forEach(checkbox => {
                checkbox.checked = environment.noiseSources.includes(checkbox.value);
            });
        }

        // Sleep aids
        if (environment.sleepAids) {
            document.querySelectorAll('.aid-item input[type="checkbox"]').forEach(checkbox => {
                checkbox.checked = environment.sleepAids.includes(checkbox.value);
                if (checkbox.checked) {
                    checkbox.closest('.aid-item').classList.add('active', 'selected');
                }
            });
        }
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        const sleepDate = document.getElementById('sleepDate');
        const napDate = document.getElementById('napDate');
        const dreamDate = document.getElementById('dreamDate');

        if (sleepDate && !sleepDate.value) sleepDate.value = today;
        if (napDate && !napDate.value) napDate.value = today;
        if (dreamDate && !dreamDate.value) dreamDate.value = today;
    }

    setUpEventListeners() {
        this.setUptabsEventListeners();
        this.setupSleepEntryListeners();
        this.setupDreamJournalListeners();
        this.setupNapTrackerListeners();
        this.setupEnvironmentListeners();
    }

    setUptabsEventListeners() {
        this.sleepTrackerEventListeners();
        this.subTabEventListeners();
    }

    sleepTrackerEventListeners() {
        if (this.entryTabsMain.length > 0) {
            this.entryTabsMain.forEach((tab) => {
                tab.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = e.currentTarget;
                    const targetTab = target.getAttribute('data-tab');

                    // Update active state for main tabs
                    this.entryTabsMain.forEach((t) => t.classList.remove('active', 'selected'));
                    target.classList.add('active', 'selected');

                    // Update current tracker
                    this.currentActiveTracker = targetTab;

                    // Update sub-tabs visibility and show appropriate content
                    this.updateSubTabsVisibility(targetTab);
                    this.showTrackerTab(targetTab);
                    this.updateURL();
                });
            });
        }
    }

    setActiveMainTab(mainTab) {
        this.entryTabsMain.forEach(tab => {
            tab.classList.remove('active', 'selected');
            if (tab.getAttribute('data-tab') === mainTab) {
                tab.classList.add('active', 'selected');
            }
        });
    }

    subTabEventListeners() {
        if (this.entryTabs.length > 0) {
            this.entryTabs.forEach((tab) => {
                tab.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = e.currentTarget;
                    const targetTab = target.getAttribute('data-tab');

                    // Only process if tab is visible
                    if (target.style.display !== 'none') {
                        // Update active state for sub tabs (only visible ones)
                        this.entryTabs.forEach((t) => {
                            if (t.style.display !== 'none') {
                                t.classList.remove('active', 'selected');
                            }
                        });
                        target.classList.add('active', 'selected');

                        // Show the selected tab content
                        this.showSubTab(targetTab);
                        this.updateURL();
                    }
                });
            });
        }

        // Handle "Next" buttons - save to memory, then switch tabs
        const goToNextBtn = document.getElementById('GoToNext');
        const goToNextEnvBtn = document.getElementById('GoToNextEnv');
        const goToNextFromNapBtn = document.getElementById('GoToNextFromNap');

        if (goToNextBtn) {
            goToNextBtn.addEventListener('click', () => {
                // Save current data to memory
                this.saveDraftToLocalStorage();
                this.switchToTab('dream');
                window.ClassicToast.info('Moved to Dream Entry');
            });
        }

        if (goToNextEnvBtn) {
            goToNextEnvBtn.addEventListener('click', () => {
                // Save current data to memory
                this.saveDraftToLocalStorage();
                this.switchToTab('environment');
                window.ClassicToast.info('Moved to Environment');
            });
        }

        if (goToNextFromNapBtn) {
            goToNextFromNapBtn.addEventListener('click', () => {
                // Save current data to memory
                this.saveDraftToLocalStorage();
                this.switchToTab('dream');
                window.ClassicToast.info('Moved to Dream Entry');
            });
        }
    }

    updateSubTabsVisibility(tracker) {
        this.entryTabs.forEach((tab) => {
            const tabType = tab.getAttribute('data-tab');
            const tabTracker = tab.getAttribute('data-tracker');

            // Show/hide tabs based on tracker
            if (tracker === 'sleep') {
                if (tabType === 'sleep' || tabTracker === 'both') {
                    tab.style.display = 'inline-block';
                } else {
                    tab.style.display = 'none';
                }
            } else if (tracker === 'nap') {
                if (tabType === 'nap' || tabTracker === 'both') {
                    tab.style.display = 'inline-block';
                } else {
                    tab.style.display = 'none';
                }
            }
        });
    }

    showTrackerTab(tracker) {
        // Hide all tab contents first
        this.tabContents.forEach((content) => {
            content.classList.remove('active');
        });

        // Remove active from all sub tabs
        this.entryTabs.forEach((tab) => {
            tab.classList.remove('active', 'selected');
        });

        // Show the appropriate tab based on current tracker
        if (tracker === 'sleep') {
            const sleepTab = document.getElementById('sleepTab');
            if (sleepTab) {
                sleepTab.classList.add('active');
            }
            // Set sleep sub-tab as active
            this.entryTabs.forEach((tab) => {
                if (tab.getAttribute('data-tab') === 'sleep') {
                    tab.classList.add('active', 'selected');
                }
            });
        } else if (tracker === 'nap') {
            const napTab = document.getElementById('napTab');
            if (napTab) {
                napTab.classList.add('active');
            }
            // Set nap sub-tab as active
            this.entryTabs.forEach((tab) => {
                if (tab.getAttribute('data-tab') === 'nap') {
                    tab.classList.add('active', 'selected');
                }
            });
        }
    }

    showSubTab(targetTab) {
        // Hide all tab contents
        this.tabContents.forEach((content) => {
            content.classList.remove('active');
        });

        // Show the selected tab content
        const tabMap = {
            'sleep': 'sleepTab',
            'dream': 'dreamTab',
            'nap': 'napTab',
            'environment': 'environmentTab'
        };

        const contentId = tabMap[targetTab];
        if (contentId) {
            const content = document.getElementById(contentId);
            if (content) {
                content.classList.add('active');
            }
        }
    }

    switchToTab(tabName) {
        // Find the tab button and click it (only if it's visible)
        this.entryTabs.forEach((tab) => {
            if (tab.getAttribute('data-tab') === tabName && tab.style.display !== 'none') {
                tab.click();
            }
        });
    }

    // ==================== SLEEP ENTRY METHODS ====================

    setupSleepEntryListeners() {
        // Sleep date
        const sleepDateInput = document.getElementById('sleepDate');
        if (sleepDateInput) {
            sleepDateInput.addEventListener('change', (e) => this.handleSleepDateChange(e));
        }

        // Time inputs
        ['bedtime', 'sleepTime', 'wakeTime', 'outOfBed'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('change', (e) => this.handleTimeInput(id, e));
            }
        });

        // Rating stars
        const ratingStars = document.querySelectorAll('.rating-stars');
        ratingStars.forEach(container => {
            const stars = container.querySelectorAll('i');
            stars.forEach((star, index) => {
                star.addEventListener('click', () => this.handleStarClick(container, index + 1));
                star.addEventListener('mouseenter', () => this.highlightStars(container, index + 1));
            });
            container.addEventListener('mouseleave', () => this.resetStarHighlight(container));
        });

        // Sleep factors
        document.querySelectorAll('.factor-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleFactorClick(btn));
        });

        // Sleep notes
        const sleepNotes = document.getElementById('sleepNotes');
        if (sleepNotes) {
            sleepNotes.addEventListener('input', (e) => this.handleSleepNotesInput(e));
        }

        // Save buttons
        const saveDraftBtn = document.getElementById('saveSleepDraft');
        if (saveDraftBtn) {
            saveDraftBtn.addEventListener('click', () => this.saveSleepDraft());
        }

        const saveEntryBtn = document.getElementById('saveSleepEntry');
        if (saveEntryBtn) {
            saveEntryBtn.addEventListener('click', () => this.saveSleepEntry());
        }
    }

    handleSleepDateChange(e) {
        this.currentSleepData.sleep.date = e.target.value;
        this.updateLastModified('sleep');
    }

    handleTimeInput(field, e) {
        this.currentSleepData.sleep[field] = e.target.value;
        this.updateLastModified('sleep');
        this.calculateSleepDuration();
    }

    calculateSleepDuration() {
        const sleepTime = document.getElementById('sleepTime')?.value;
        const wakeTime = document.getElementById('wakeTime')?.value;

        if (sleepTime && wakeTime) {
            const sleep = new Date(`2000-01-01 ${sleepTime}`);
            let wake = new Date(`2000-01-01 ${wakeTime}`);

            // If wake time is earlier than sleep time, add a day
            if (wake < sleep) {
                wake = new Date(`2000-01-02 ${wakeTime}`);
            }

            const diff = wake - sleep;
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            this.currentSleepData.sleep.duration = `${hours}h ${minutes}m`;
        }
    }

    handleStarClick(container, rating) {
        const ratingType = container.getAttribute('data-rating');
        this.ratings[ratingType] = rating;
        this.currentSleepData.sleep.ratings = this.ratings;
        this.updateStars(container, rating);
        this.updateLastModified('sleep');
    }

    highlightStars(container, count) {
        const stars = container.querySelectorAll('i');
        stars.forEach((star, index) => {
            if (index < count) {
                star.classList.remove('ri-star-line');
                star.classList.add('ri-star-fill');
            } else {
                star.classList.remove('ri-star-fill');
                star.classList.add('ri-star-line');
            }
        });
    }

    resetStarHighlight(container) {
        const ratingType = container.getAttribute('data-rating');
        const savedRating = this.ratings[ratingType] || 0;
        this.updateStars(container, savedRating);
    }

    updateStars(container, rating) {
        const stars = container.querySelectorAll('i');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.remove('ri-star-line');
                star.classList.add('ri-star-fill');
            } else {
                star.classList.remove('ri-star-fill');
                star.classList.add('ri-star-line');
            }
        });
    }

    handleFactorClick(btn) {
        const factor = btn.getAttribute('data-factor');

        if (this.selectedFactors.has(factor)) {
            this.selectedFactors.delete(factor);
            btn.classList.remove('active', 'selected');
        } else {
            this.selectedFactors.add(factor);
            btn.classList.add('active', 'selected');
        }

        this.currentSleepData.sleep.factors = Array.from(this.selectedFactors);
        this.updateLastModified('sleep');
    }

    handleSleepNotesInput(e) {
        this.currentSleepData.sleep.notes = e.target.value;
        this.updateLastModified('sleep');
    }

    saveSleepDraft() {
        this.currentSleepData.lastModified = new Date().toISOString();
        window.LifeDash.LocalStorage.set('sleepDraft', this.currentSleepData);
        window.ClassicToast.success('Sleep draft saved to local storage');
    }

    async saveSleepEntry() {
        try {
            // Generate ID if new entry
            if (!this.currentSleepData.id) {
                this.currentSleepData.id = this.generateEntryId('sleep');
                this.currentSleepData.createdAt = new Date().toISOString();
            }

            this.currentSleepData.completedAt = new Date().toISOString();
            this.currentSleepData.lastModified = new Date().toISOString();

            // Save to database
            await this.saveToDatabase(this.currentSleepData, false);


            // Mark as saved
            this.markAsSaved();
            // Clear draft from localStorage
            window.LifeDash.LocalStorage.remove('sleepDraft');

            // Update URL
            this.updateURL();

            window.ClassicToast.success('Sleep entry saved successfully! ');
        } catch (error) {
            console.error('Error saving sleep entry:', error);
            window.ClassicToast.error('Failed to save sleep entry');
        }
    }

    // ==================== DREAM JOURNAL METHODS ====================

    setupDreamJournalListeners() {
        // Dream date
        const dreamDate = document.getElementById('dreamDate');
        if (dreamDate) {
            dreamDate.addEventListener('change', (e) => this.handleDreamDateChange(e));
        }

        // Dream title
        const dreamTitle = document.getElementById('dreamTitle');
        if (dreamTitle) {
            dreamTitle.addEventListener('input', (e) => this.handleDreamTitleInput(e));
        }

        // Dream type
        const dreamType = document.getElementById('dreamType');
        if (dreamType) {
            dreamType.addEventListener('change', (e) => this.handleDreamTypeChange(e));
        }

        // Dream vividness
        const dreamVividness = document.getElementById('dreamVividness');
        if (dreamVividness) {
            dreamVividness.addEventListener('input', (e) => this.handleDreamVividnessInput(e));
        }

        // Emotion buttons
        document.querySelectorAll('.emotion-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleEmotionClick(btn));
        });

        // Dream editor
        const dreamEditor = document.getElementById('dreamEditor');
        if (dreamEditor) {
            dreamEditor.addEventListener('input', (e) => this.handleDreamEditorInput(e));
        }

        // Editor toolbar
        document.querySelectorAll('.editor-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleEditorAction(btn));
        });

        // Dream elements (tags)
        this.setupTagInput('dreamPeople', 'people');
        this.setupTagInput('dreamPlaces', 'places');
        this.setupTagInput('dreamObjects', 'objects');
        this.setupTagInput('dreamEmotions', 'emotions');

        // Color palette
        document.querySelectorAll('.color-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleColorClick(btn));
        });

        // Dream analysis
        const dreamInterpretation = document.getElementById('dreamInterpretation');
        if (dreamInterpretation) {
            dreamInterpretation.addEventListener('input', (e) => this.handleDreamInterpretationInput(e));
        }

        const dreamConnection = document.getElementById('dreamConnection');
        if (dreamConnection) {
            dreamConnection.addEventListener('input', (e) => this.handleDreamConnectionInput(e));
        }

        // Add symbol button
        const addSymbolBtn = document.getElementById('addSymbol');
        if (addSymbolBtn) {
            addSymbolBtn.addEventListener('click', () => this.addSymbol());
        }

        // Dream action buttons
        const saveDreamDraftBtn = document.getElementById('saveDreamDraft');
        if (saveDreamDraftBtn) {
            saveDreamDraftBtn.addEventListener('click', () => this.saveDreamDraft());
        }

        const saveDreamEntryBtn = document.getElementById('saveDreamEntry');
        if (saveDreamEntryBtn) {
            saveDreamEntryBtn.addEventListener('click', () => this.saveDreamEntry());
        }
    }

    handleDreamDateChange(e) {
        const currentData = this.getCurrentData();
        currentData.dream.date = e.target.value;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleDreamTitleInput(e) {
        const currentData = this.getCurrentData();
        currentData.dream.title = e.target.value;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleDreamTypeChange(e) {
        const currentData = this.getCurrentData();
        currentData.dream.type = e.target.value;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleDreamVividnessInput(e) {
        const currentData = this.getCurrentData();
        const value = e.target.value;
        currentData.dream.vividness = value;

        const vividnessValue = document.getElementById('vividnessValue');
        if (vividnessValue) {
            vividnessValue.textContent = value;
        }

        this.updateLastModified(this.currentActiveTracker);
    }

    handleEmotionClick(btn) {
        document.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('active', 'selected'));
        btn.classList.add('active', 'selected');

        const currentData = this.getCurrentData();
        currentData.dream.emotion = btn.getAttribute('data-emotion');
        this.updateLastModified(this.currentActiveTracker);
    }

    handleDreamEditorInput(e) {
        const currentData = this.getCurrentData();
        currentData.dream.content = e.target.innerHTML;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleEditorAction(btn) {
        const action = btn.getAttribute('data-action');

        if (action === 'voice') {
            this.startVoiceInput();
        } else {
            document.execCommand(action, false, null);
        }
    }

    startVoiceInput() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const editor = document.getElementById('dreamEditor');
                if (editor) {
                    editor.innerHTML += transcript + ' ';
                    this.handleDreamEditorInput({ target: editor });
                }
            };

            recognition.start();
            window.ClassicToast.info('Voice input started...');
        } else {
            window.ClassicToast.warning('Voice input is not supported in your browser');
        }
    }

    setupTagInput(elementId, tagType) {
        const container = document.getElementById(elementId);
        if (!container) return;

        const input = container.querySelector('.tag-input');
        if (!input) return;

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const value = input.value.trim();

                if (value) {
                    this.addTag(container, value, tagType);
                    input.value = '';
                }
            }
        });
    }

    addTag(container, value, tagType) {
        const tag = document.createElement('span');
        tag.className = 'tag element-tag';
        tag.innerHTML = `
            ${value}
            <button class="tag-remove" onclick="this.parentElement.remove()">
                <i class="ri-close-line"></i>
            </button>
        `;

        const input = container.querySelector('.tag-input');
        container.insertBefore(tag, input);

        const currentData = this.getCurrentData();
        if (!currentData.dream[tagType]) {
            currentData.dream[tagType] = [];
        }
        if (!currentData.dream[tagType].includes(value)) {
            currentData.dream[tagType].push(value);
        }
        this.updateLastModified(this.currentActiveTracker);
    }

    handleColorClick(btn) {
        const color = btn.getAttribute('data-color');

        if (this.selectedColors.has(color)) {
            this.selectedColors.delete(color);
            btn.classList.remove('active', 'selected');
        } else {
            this.selectedColors.add(color);
            btn.classList.add('active', 'selected');
        }

        const currentData = this.getCurrentData();
        currentData.dream.colors = Array.from(this.selectedColors);
        this.updateLastModified(this.currentActiveTracker);
    }

    handleDreamInterpretationInput(e) {
        const currentData = this.getCurrentData();
        currentData.dream.interpretation = e.target.value;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleDreamConnectionInput(e) {
        const currentData = this.getCurrentData();
        currentData.dream.connection = e.target.value;
        this.updateLastModified(this.currentActiveTracker);
    }

    addSymbol(name = '', meaning = '') {
        const symbolsList = document.getElementById('dreamSymbols');
        if (!symbolsList) return;

        const symbolEntry = document.createElement('div');
        symbolEntry.className = 'symbol-entry symbol-item';
        symbolEntry.innerHTML = `
            <input type="text" placeholder="Symbol" class="symbol-name" value="${name}">
            <input type="text" placeholder="Meaning" class="symbol-meaning" value="${meaning}">
            <button class="btn-remove symbol-remove" onclick="this.parentElement.remove()">
                <i class="ri-delete-bin-line"></i>
            </button>
        `;

        symbolsList.appendChild(symbolEntry);

        const nameInput = symbolEntry.querySelector('.symbol-name');
        const meaningInput = symbolEntry.querySelector('.symbol-meaning');

        nameInput.addEventListener('input', () => this.updateSymbols());
        meaningInput.addEventListener('input', () => this.updateSymbols());
    }

    updateSymbols() {
        const symbolEntries = document.querySelectorAll('.symbol-entry');
        const symbols = [];

        symbolEntries.forEach(entry => {
            const name = entry.querySelector('.symbol-name')?.value;
            const meaning = entry.querySelector('.symbol-meaning')?.value;

            if (name || meaning) {
                symbols.push({ name, meaning });
            }
        });

        const currentData = this.getCurrentData();
        currentData.dream.symbols = symbols;
        this.updateLastModified(this.currentActiveTracker);
    }

    saveDreamDraft() {
        const currentData = this.getCurrentData();
        currentData.lastModified = new Date().toISOString();

        const key = this.currentActiveTracker === 'sleep' ? 'sleepDraft' : 'napDraft';
        window.LifeDash.LocalStorage.set(key, currentData);
        window.ClassicToast.success('Dream draft saved to local storage');
    }

    async saveDreamEntry() {
        try {
            const currentData = this.getCurrentData();

            // Generate ID if new entry
            if (!currentData.id) {
                currentData.id = this.generateEntryId(this.currentActiveTracker);
                currentData.createdAt = new Date().toISOString();
            }

            currentData.lastModified = new Date().toISOString();

            // Save to database
            await this.saveToDatabase(currentData, false);

            // Clear draft from localStorage
            const key = this.currentActiveTracker === 'sleep' ? 'sleepDraft' : 'napDraft';
            window.LifeDash.LocalStorage.remove(key);
            // Mark as saved
            this.markAsSaved();
            // Update URL
            this.updateURL();

            window.ClassicToast.success('Dream entry saved successfully! ');
        } catch (error) {
            console.error('Error saving dream entry:', error);
            window.ClassicToast.error('Failed to save dream entry');
        }
    }

    // ==================== NAP TRACKER METHODS ====================

    setupNapTrackerListeners() {
        // Nap date
        const napDateInput = document.getElementById('napDate');
        if (napDateInput) {
            napDateInput.addEventListener('change', (e) => this.handleNapDateChange(e));
        }

        // Nap type selector
        document.querySelectorAll('.nap-type-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleNapTypeClick(btn));
        });

        // Nap timing
        const napStart = document.getElementById('napStart');
        const napEnd = document.getElementById('napEnd');

        if (napStart) napStart.addEventListener('change', () => this.calculateNapDuration());
        if (napEnd) napEnd.addEventListener('change', () => this.calculateNapDuration());

        // Refreshed scale
        document.querySelectorAll('.refreshed-scale .scale-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleRefreshedScaleClick(btn));
        });

        // Depth scale
        document.querySelectorAll('.depth-scale .scale-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleDepthScaleClick(btn));
        });

        // Nap environment
        ['napLocation', 'napLighting', 'napNoise'].forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.addEventListener('change', (e) => this.handleNapEnvironmentChange(id, e));
            }
        });

        // Nap notes
        const napNotes = document.getElementById('napNotes');
        if (napNotes) {
            napNotes.addEventListener('input', (e) => this.handleNapNotesInput(e));
        }

        // Save buttons
        const saveNapDraftBtn = document.getElementById('saveNapDraft');
        if (saveNapDraftBtn) {
            saveNapDraftBtn.addEventListener('click', () => this.saveNapDraft());
        }

        const saveNapEntryBtn = document.getElementById('saveNapEntry');
        if (saveNapEntryBtn) {
            saveNapEntryBtn.addEventListener('click', () => this.saveNapEntry());
        }
    }

    handleNapDateChange(e) {
        this.currentNapData.nap.date = e.target.value;
        this.updateLastModified('nap');
    }

    handleNapTypeClick(btn) {
        document.querySelectorAll('.nap-type-btn').forEach(b => b.classList.remove('active', 'selected'));
        btn.classList.add('active', 'selected');

        const napType = btn.getAttribute('data-type');
        this.currentNapData.nap.napType = napType;
        this.updateLastModified('nap');
    }

    calculateNapDuration() {
        const napStart = document.getElementById('napStart')?.value;
        const napEnd = document.getElementById('napEnd')?.value;

        if (napStart && napEnd) {
            const start = new Date(`2000-01-01 ${napStart}`);
            const end = new Date(`2000-01-01 ${napEnd}`);

            const diff = end - start;
            const minutes = Math.floor(diff / (1000 * 60));

            const durationDisplay = document.getElementById('napDuration');
            if (durationDisplay) {
                durationDisplay.textContent = `${minutes} minutes`;
            }

            this.currentNapData.nap.startTime = napStart;
            this.currentNapData.nap.endTime = napEnd;
            this.currentNapData.nap.duration = minutes;
            this.updateLastModified('nap');
        }
    }

    handleRefreshedScaleClick(btn) {
        document.querySelectorAll('.refreshed-scale .scale-btn').forEach(b => b.classList.remove('active', 'selected'));
        btn.classList.add('active', 'selected');

        const value = btn.getAttribute('data-value');
        this.currentNapData.nap.refreshedLevel = value;
        this.updateLastModified('nap');
    }

    handleDepthScaleClick(btn) {
        document.querySelectorAll('.depth-scale .scale-btn').forEach(b => b.classList.remove('active', 'selected'));
        btn.classList.add('active', 'selected');

        const value = btn.getAttribute('data-value');
        this.currentNapData.nap.sleepDepth = value;
        this.updateLastModified('nap');
    }

    handleNapEnvironmentChange(field, e) {
        this.currentNapData.nap[field] = e.target.value;
        this.updateLastModified('nap');
    }

    handleNapNotesInput(e) {
        this.currentNapData.nap.notes = e.target.value;
        this.updateLastModified('nap');
    }

    saveNapDraft() {
        this.currentNapData.lastModified = new Date().toISOString();
        window.LifeDash.LocalStorage.set('napDraft', this.currentNapData);
        window.ClassicToast.success('Nap draft saved to local storage');
    }

    async saveNapEntry() {
        try {
            // Generate ID if new entry
            if (!this.currentNapData.id) {
                this.currentNapData.id = this.generateEntryId('nap');
                this.currentNapData.createdAt = new Date().toISOString();
            }

            this.currentNapData.completedAt = new Date().toISOString();
            this.currentNapData.lastModified = new Date().toISOString();

            // Save to database
            await this.saveToDatabase(this.currentNapData, false);

            // Clear draft from localStorage
            window.LifeDash.LocalStorage.remove('napDraft');

            // Mark as saved
            this.markAsSaved();

            // Update URL
            this.updateURL();

            window.ClassicToast.success('Nap entry saved successfully!');
        } catch (error) {
            console.error('Error saving nap entry:', error);
            window.ClassicToast.error('Failed to save nap entry');
        }
    }

    // ==================== ENVIRONMENT METHODS ====================

    setupEnvironmentListeners() {
        // Room temperature
        const roomTemp = document.getElementById('roomTemp');
        if (roomTemp) {
            roomTemp.addEventListener('input', (e) => this.handleRoomTempInput(e));
        }

        // Temperature buttons
        document.querySelectorAll('.temp-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleTempBtnClick(btn));
        });

        // Humidity
        const humidity = document.getElementById('humidity');
        if (humidity) {
            humidity.addEventListener('input', (e) => this.handleHumidityInput(e));
        }

        // Air quality
        document.querySelectorAll('.air-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleAirQualityClick(btn));
        });

        // Light level
        const lightLevel = document.getElementById('lightLevel');
        if (lightLevel) {
            lightLevel.addEventListener('input', (e) => this.handleLightLevelInput(e));
        }

        // Noise level
        const noiseLevel = document.getElementById('noiseLevel');
        if (noiseLevel) {
            noiseLevel.addEventListener('input', (e) => this.handleNoiseLevelInput(e));
        }

        // Light sources
        document.querySelectorAll('.light-sources input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleLightSourceChange(e));
        });

        // Noise sources
        document.querySelectorAll('.noise-sources input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleNoiseSourceChange(e));
        });

        // Sleep aids
        document.querySelectorAll('.aid-item input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleSleepAidChange(e));
        });

        // Save buttons
        const saveTemplateBtn = document.getElementById('saveEnvironmentTemplate');
        if (saveTemplateBtn) {
            saveTemplateBtn.addEventListener('click', () => this.saveEnvironmentTemplate());
        }

        const saveEnvironmentBtn = document.getElementById('saveEnvironmentData');
        if (saveEnvironmentBtn) {
            saveEnvironmentBtn.addEventListener('click', () => this.saveEnvironmentData());
        }
    }

    handleRoomTempInput(e) {
        const currentData = this.getCurrentData();
        currentData.environment.roomTemperature = e.target.value;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleTempBtnClick(btn) {
        document.querySelectorAll('.temp-btn').forEach(b => b.classList.remove('active', 'selected'));
        btn.classList.add('active', 'selected');

        const temp = btn.getAttribute('data-temp');
        const currentData = this.getCurrentData();
        currentData.environment.temperatureFeeling = temp;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleHumidityInput(e) {
        const value = e.target.value;
        const currentData = this.getCurrentData();
        currentData.environment.humidity = value;

        const humidityValue = document.getElementById('humidityValue');
        if (humidityValue) {
            humidityValue.textContent = `${value}%`;
        }

        this.updateLastModified(this.currentActiveTracker);
    }

    handleAirQualityClick(btn) {
        document.querySelectorAll('.air-btn').forEach(b => b.classList.remove('active', 'selected'));
        btn.classList.add('active', 'selected');

        const quality = btn.getAttribute('data-quality');
        const currentData = this.getCurrentData();
        currentData.environment.airQuality = quality;
        this.updateLastModified(this.currentActiveTracker);
    }

    handleLightLevelInput(e) {
        const value = e.target.value;
        const currentData = this.getCurrentData();
        currentData.environment.lightLevel = value;

        const lightValue = document.getElementById('lightValue');
        if (lightValue) {
            lightValue.textContent = `${value}%`;
        }

        this.updateLastModified(this.currentActiveTracker);
    }

    handleNoiseLevelInput(e) {
        const value = e.target.value;
        const currentData = this.getCurrentData();
        currentData.environment.noiseLevel = value;

        const noiseValue = document.getElementById('noiseValue');
        if (noiseValue) {
            noiseValue.textContent = `${value}dB`;
        }

        this.updateLastModified(this.currentActiveTracker);
    }

    handleLightSourceChange(e) {
        const currentData = this.getCurrentData();
        if (!currentData.environment.lightSources) {
            currentData.environment.lightSources = [];
        }

        if (e.target.checked) {
            currentData.environment.lightSources.push(e.target.value);
        } else {
            const index = currentData.environment.lightSources.indexOf(e.target.value);
            if (index > -1) {
                currentData.environment.lightSources.splice(index, 1);
            }
        }

        this.updateLastModified(this.currentActiveTracker);
    }

    handleNoiseSourceChange(e) {
        const currentData = this.getCurrentData();
        if (!currentData.environment.noiseSources) {
            currentData.environment.noiseSources = [];
        }

        if (e.target.checked) {
            currentData.environment.noiseSources.push(e.target.value);
        } else {
            const index = currentData.environment.noiseSources.indexOf(e.target.value);
            if (index > -1) {
                currentData.environment.noiseSources.splice(index, 1);
            }
        }

        this.updateLastModified(this.currentActiveTracker);
    }

    handleSleepAidChange(e) {
        const currentData = this.getCurrentData();
        if (!currentData.environment.sleepAids) {
            currentData.environment.sleepAids = [];
        }

        const aidItem = e.target.closest('.aid-item');

        if (e.target.checked) {
            currentData.environment.sleepAids.push(e.target.value);
            if (aidItem) aidItem.classList.add('active', 'selected');
        } else {
            const index = currentData.environment.sleepAids.indexOf(e.target.value);
            if (index > -1) {
                currentData.environment.sleepAids.splice(index, 1);
            }
            if (aidItem) aidItem.classList.remove('active', 'selected');
        }

        this.updateLastModified(this.currentActiveTracker);
    }

    saveEnvironmentTemplate() {
        const currentData = this.getCurrentData();
        window.LifeDash.LocalStorage.set('environmentTemplate', currentData.environment);
        window.ClassicToast.success('Environment template saved successfully!');
    }

    async saveEnvironmentData() {
        try {
            const currentData = this.getCurrentData();

            // Generate ID if new entry
            if (!currentData.id) {
                currentData.id = this.generateEntryId(this.currentActiveTracker);
                currentData.createdAt = new Date().toISOString();
            }

            currentData.lastModified = new Date().toISOString();

            // Save to database
            await this.saveToDatabase(currentData, false);

            // Clear draft from localStorage
            const key = this.currentActiveTracker === 'sleep' ? 'sleepDraft' : 'napDraft';
            window.LifeDash.LocalStorage.remove(key);

            // Mark as saved
            this.markAsSaved();

            // Update URL
            this.updateURL();

            window.ClassicToast.success('Environment data saved successfully! ');
        } catch (error) {
            console.error('Error saving environment data:', error);
            window.ClassicToast.error('Failed to save environment data');
        }
    }

    // ==================== DATABASE SAVE METHOD ====================

    async saveToDatabase(data, isAutoSave = false) {
        try {
            const manager = data.type === 'sleep' ? window.LifeDash.SleepManager : window.LifeDash.NapManager;

            await manager.save(data);

            if (isAutoSave) {
                console.log('Auto-saved to database before closing');
            }

            return true;
        } catch (error) {
            console.error('Error saving to database:', error);
            throw error;
        }
    }

    // ==================== HELPER METHODS ====================

    getCurrentData() {
        return this.currentActiveTracker === 'sleep' ? this.currentSleepData : this.currentNapData;
    }

    updateLastModified(tracker) {
        if (tracker === 'sleep') {
            this.currentSleepData.lastModified = new Date().toISOString();
        } else {
            this.currentNapData.lastModified = new Date().toISOString();
        }

        // Mark as having unsaved changes
        this.isDirty = true;

        if (getDevMode()) {
            console.log('📝 Changes detected - marked as dirty');
        }
    }

    // ==================== CLEANUP ====================

    destroy() {
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
        }
    }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', async () => {
    const sleepTrackerInstance = new SleepTracker();
    await sleepTrackerInstance.init();

    // Store instance globally for debugging
    window.sleepTracker = sleepTrackerInstance;
});