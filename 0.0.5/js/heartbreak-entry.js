// ============================================
// Heartbreak Entry - Complete JavaScript Class
// Handles creating and editing heartbreak entries
// ============================================

class HeartbreakEntry {
    constructor() {
        // State
        this.editMode = false;
        this.editingEntryId = null;
        this.selectedIntensity = null;
        this.selectedTriggers = [];
        this.selectedEmotions = [];
        this.selectedCoping = [];
        this.selectedSymptoms = [];
        this.selectedSupport = [];
        this.selectedGoals = [];
        this.selectedSelfCare = [];
        this.breakthroughTypes = [];
        this.breakthroughImpact = null;
        this.crisisFactors = [];
        this.hasUnsavedChanges = false;
        this.isSaving = false;
        this.autoSaveTimeout = null;

        // DOM Elements
        this.elements = {};
    }

    // ============================================
    // INITIALIZATION
    // ============================================
    async init() {
        try {
            await LifeDash.HeartbreakDataManager.init();
            this.cacheDOM();
            this.checkEditMode();
            this.setupEventListeners();
            this.startClock();
            this.setupAutoSave();
            this.setupUnsavedWarning();
            this.enhanceAccessibility();

            console.log('✅ HeartbreakEntry initialized');
        } catch (error) {
            console.error('❌ Initialization error:', error);
            ClassicToast.error('Failed to initialize entry form');
        }
    }

    // ============================================
    // DOM CACHING
    // ============================================
    cacheDOM() {
        // Date/Time
        this.elements.currentDate = document.getElementById('currentDate');
        this.elements.currentTime = document.getElementById('currentTime');

        // Progress
        this.elements.progressBar = document.getElementById('progressBar');
        this.elements.progressSteps = document.querySelectorAll('.progress-step');

        // Success message
        this.elements.successMessage = document.getElementById('successMessage');

        // Form
        this.elements.form = document.getElementById('heartbreakEntryForm');

        // Intensity
        this.elements.intensityBtns = document.querySelectorAll('.intensity-btn');
        this.elements.crisisOptions = document.getElementById('crisisOptions');
        this.elements.crisisFactors = document.querySelectorAll('input[name="crisis-factors"]');
        this.elements.getEmergencyHelp = document.getElementById('getEmergencyHelp');
        this.elements.selfCareMode = document.getElementById('selfCareMode');

        // Triggers
        this.elements.triggerCategoryBtns = document.querySelectorAll('.trigger-category');
        this.elements.triggerCategoryContents = document.querySelectorAll('.trigger-category-content');
        this.elements.triggerBtns = document.querySelectorAll('.trigger-btn');

        // Emotions
        this.elements.emotionBtns = document.querySelectorAll('.emotion-btn');

        // Coping
        this.elements.copingBtns = document.querySelectorAll('.coping-btn');

        // Symptoms
        this.elements.symptomBtns = document.querySelectorAll('.symptom-btn');

        // Context
        this.elements.contextLocation = document.getElementById('contextLocation');
        this.elements.contextCompany = document.getElementById('contextCompany');
        this.elements.contextTimeOfDay = document.getElementById('contextTimeOfDay');
        this.elements.contextEnergy = document.getElementById('contextEnergy');
        this.elements.contextSleep = document.getElementById('contextSleep');
        this.elements.contextDaysSince = document.getElementById('contextDaysSince');
        this.elements.contextWeather = document.getElementById('contextWeather');
        this.elements.contextLastContact = document.getElementById('contextLastContact');

        // Notes
        this.elements.painNotes = document.getElementById('painNotes');
        this.elements.charCount = document.getElementById('charCount');
        this.elements.promptBtns = document.querySelectorAll('.prompt-btn');

        // Breakthrough
        this.elements.breakthroughCheckbox = document.getElementById('breakthroughCheckbox');
        this.elements.breakthroughContent = document.getElementById('breakthroughContent');
        this.elements.breakthroughTypeBtns = document.querySelectorAll('.breakthrough-type-btn');
        this.elements.breakthroughNotes = document.getElementById('breakthroughNotes');
        this.elements.breakthroughCharCount = document.getElementById('breakthroughCharCount');
        this.elements.breakthroughPromptBtns = document.querySelectorAll('.breakthrough-prompt-btn');
        this.elements.impactLevelBtns = document.querySelectorAll('.impact-level-btn');

        // Self-care
        this.elements.selfCareItems = document.querySelectorAll('input[name="self-care"]');

        // Support
        this.elements.supportOptionBtns = document.querySelectorAll('.support-option-btn');

        // Goals
        this.elements.healingGoalBtns = document.querySelectorAll('.healing-goal-btn');
        this.elements.customHealingGoal = document.getElementById('customHealingGoal');

        // Privacy
        this.elements.privateEntry = document.getElementById('privateEntry');
        this.elements.anonymousData = document.getElementById('anonymousData');
        this.elements.encryptEntry = document.getElementById('encryptEntry');

        // Actions
        this.elements.clearFormBtn = document.getElementById('clearFormBtn');
        this.elements.saveDraftBtn = document.getElementById('saveDraftBtn');
        this.elements.saveEntryBtn = document.getElementById('saveEntryBtn');
        this.elements.autosaveIndicator = document.getElementById('autosaveIndicator');

        // Modals
        this.elements.emergencyModal = document.getElementById('emergencyModal');
        this.elements.emergencyModalOverlay = document.getElementById('emergencyModalOverlay');
        this.elements.closeEmergencyModal = document.getElementById('closeEmergencyModal');

        this.elements.selfCareModal = document.getElementById('selfCareModal');
        this.elements.selfCareModalOverlay = document.getElementById('selfCareModalOverlay');
        this.elements.closeSelfCareModal = document.getElementById('closeSelfCareModal');
        this.elements.startBreathing = document.getElementById('startBreathing');
        this.elements.drinkWater = document.getElementById('drinkWater');
        this.elements.contactSomeone = document.getElementById('contactSomeone');
        this.elements.feelingBetter = document.getElementById('feelingBetter');
        this.elements.needMoreHelp = document.getElementById('needMoreHelp');
    }

    // ============================================
    // CHECK EDIT MODE FROM URL
    // ============================================
    checkEditMode() {
        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('id') || urlParams.get('edit');

        if (editId) {
            this.editMode = true;
            this.editingEntryId = editId;
            this.loadEntryForEdit(editId);
        }
    }

    async loadEntryForEdit(id) {
        try {
            const entry = await LifeDash.HeartbreakDataManager.getById(id);

            if (!entry) {
                ClassicToast.error('Entry not found');
                window.location.href = 'heartbreak-tracker-dashboard.html';
                return;
            }

            this.populateFormWithEntry(entry);
            this.updatePageTitle('Edit Healing Entry');
            this.hasUnsavedChanges = false;

            ClassicToast.info('Loaded entry for editing');
        } catch (error) {
            console.error('Error loading entry:', error);
            ClassicToast.error('Failed to load entry');
        }
    }

    updatePageTitle(title) {
        const header = document.querySelector('.entry-header h1');
        if (header) {
            header.textContent = title;
        }
        document.title = `${title} - LifeHub`;
    }

    populateFormWithEntry(entry) {
        // Intensity
        if (entry.intensity) {
            const intensityBtn = document.querySelector(`[data-intensity="${entry.intensity}"]`);
            if (intensityBtn) {
                intensityBtn.click();
            }
        }

        // Crisis factors
        if (entry.crisisFactors && entry.crisisFactors.length > 0) {
            entry.crisisFactors.forEach(factor => {
                const checkbox = document.querySelector(`input[value="${factor}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }

        // Triggers
        if (entry.triggers && entry.triggers.length > 0) {
            entry.triggers.forEach(trigger => {
                const triggerBtn = document.querySelector(`[data-trigger="${trigger}"]`);
                if (triggerBtn) {
                    triggerBtn.classList.add('selected');
                    this.selectedTriggers.push(trigger);
                }
            });
        }

        // Emotions
        if (entry.emotions && entry.emotions.length > 0) {
            entry.emotions.forEach(emotion => {
                const emotionBtn = document.querySelector(`[data-emotion="${emotion}"]`);
                if (emotionBtn) {
                    emotionBtn.classList.add('selected');
                    this.selectedEmotions.push(emotion);
                }
            });
        }

        // Coping
        if (entry.coping && entry.coping.length > 0) {
            entry.coping.forEach(coping => {
                const copingBtn = document.querySelector(`[data-coping="${coping}"]`);
                if (copingBtn) {
                    copingBtn.classList.add('selected');
                    this.selectedCoping.push(coping);
                }
            });
        }

        // Symptoms
        if (entry.symptoms && entry.symptoms.length > 0) {
            entry.symptoms.forEach(symptom => {
                const symptomBtn = document.querySelector(`[data-symptom="${symptom}"]`);
                if (symptomBtn) {
                    symptomBtn.classList.add('selected');
                    this.selectedSymptoms.push(symptom);
                }
            });
        }

        // Context
        if (entry.context) {
            if (this.elements.contextLocation) this.elements.contextLocation.value = entry.context.location || '';
            if (this.elements.contextCompany) this.elements.contextCompany.value = entry.context.company || '';
            if (this.elements.contextTimeOfDay) this.elements.contextTimeOfDay.value = entry.context.timeOfDay || '';
            if (this.elements.contextEnergy) this.elements.contextEnergy.value = entry.context.energy || '';
            if (this.elements.contextSleep) this.elements.contextSleep.value = entry.context.sleep || '';
            if (this.elements.contextDaysSince) this.elements.contextDaysSince.value = entry.context.daysSince || '';
            if (this.elements.contextWeather) this.elements.contextWeather.value = entry.context.weather || '';
            if (this.elements.contextLastContact) this.elements.contextLastContact.value = entry.context.lastContact || '';
        }

        // Notes
        if (this.elements.painNotes && entry.notes) {
            this.elements.painNotes.value = entry.notes;
            this.updateCharCount();
        }

        // Breakthrough
        if (entry.breakthrough) {
            if (this.elements.breakthroughCheckbox) {
                this.elements.breakthroughCheckbox.checked = true;
                this.elements.breakthroughContent?.classList.add('visible');
            }

            if (entry.breakthroughTypes && entry.breakthroughTypes.length > 0) {
                entry.breakthroughTypes.forEach(type => {
                    const typeBtn = document.querySelector(`[data-type="${type}"]`);
                    if (typeBtn) {
                        typeBtn.classList.add('selected');
                        this.breakthroughTypes.push(type);
                    }
                });
            }

            if (this.elements.breakthroughNotes && entry.breakthroughNotes) {
                this.elements.breakthroughNotes.value = entry.breakthroughNotes;
                this.updateBreakthroughCharCount();
            }

            if (entry.breakthroughImpact) {
                const impactBtn = document.querySelector(`[data-impact="${entry.breakthroughImpact}"]`);
                if (impactBtn) {
                    impactBtn.classList.add('selected');
                    this.breakthroughImpact = entry.breakthroughImpact;
                }
            }
        }

        // Self-care
        if (entry.selfCare && entry.selfCare.length > 0) {
            entry.selfCare.forEach(item => {
                const checkbox = document.querySelector(`input[value="${item}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }

        // Support
        if (entry.support && entry.support.length > 0) {
            entry.support.forEach(support => {
                const supportBtn = document.querySelector(`[data-support="${support}"]`);
                if (supportBtn) {
                    supportBtn.classList.add('selected');
                    this.selectedSupport.push(support);
                }
            });
        }

        // Goals
        if (entry.goals && entry.goals.length > 0) {
            entry.goals.forEach(goal => {
                const goalBtn = document.querySelector(`[data-goal="${goal}"]`);
                if (goalBtn) {
                    goalBtn.classList.add('selected');
                    this.selectedGoals.push(goal);
                }
            });
        }

        if (this.elements.customHealingGoal && entry.customGoal) {
            this.elements.customHealingGoal.value = entry.customGoal;
        }

        // Privacy
        if (entry.privacy) {
            if (this.elements.privateEntry) this.elements.privateEntry.checked = entry.privacy.private !== false;
            if (this.elements.anonymousData) this.elements.anonymousData.checked = entry.privacy.anonymous || false;
            if (this.elements.encryptEntry) this.elements.encryptEntry.checked = entry.privacy.encrypted || false;
        }

        this.updateProgress();
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================
    setupEventListeners() {
        // Intensity buttons
        this.setupIntensityButtons();

        // Crisis options
        this.setupCrisisOptions();

        // Trigger categories
        this.setupTriggerCategories();

        // Trigger buttons
        this.setupTriggerButtons();

        // Emotion buttons
        this.setupEmotionButtons();

        // Coping buttons
        this.setupCopingButtons();

        // Symptom buttons
        this.setupSymptomButtons();

        // Notes
        this.setupNotes();

        // Breakthrough
        this.setupBreakthrough();

        // Support options
        this.setupSupportOptions();

        // Healing goals
        this.setupHealingGoals();

        // Form actions
        this.setupFormActions();

        // Modals
        this.setupModals();

        // Context changes
        this.setupContextListeners();
    }

    setupIntensityButtons() {
        this.elements.intensityBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const intensity = parseInt(btn.dataset.intensity);

                // Remove previous selection
                this.elements.intensityBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');

                this.selectedIntensity = intensity;
                this.hasUnsavedChanges = true;

                // Show/hide crisis options
                if (intensity >= 8) {
                    this.elements.crisisOptions?.classList.add('visible');
                } else {
                    this.elements.crisisOptions?.classList.remove('visible');
                }

                this.updateProgress();
            });
        });
    }

    setupCrisisOptions() {
        this.elements.crisisFactors.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.hasUnsavedChanges = true;
            });
        });

        this.elements.getEmergencyHelp?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showEmergencyModal();
        });

        this.elements.selfCareMode?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showSelfCareModal();
        });
    }

    setupTriggerCategories() {
        this.elements.triggerCategoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const category = btn.dataset.category;

                // Update active category button
                this.elements.triggerCategoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Show corresponding content
                this.elements.triggerCategoryContents.forEach(content => {
                    content.classList.toggle('active', content.dataset.category === category);
                });
            });
        });
    }

    setupTriggerButtons() {
        this.elements.triggerBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const trigger = btn.dataset.trigger;

                btn.classList.toggle('selected');

                if (btn.classList.contains('selected')) {
                    if (!this.selectedTriggers.includes(trigger)) {
                        this.selectedTriggers.push(trigger);
                    }
                } else {
                    this.selectedTriggers = this.selectedTriggers.filter(t => t !== trigger);
                }

                this.hasUnsavedChanges = true;
                this.updateProgress();
            });
        });
    }

    setupEmotionButtons() {
        this.elements.emotionBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const emotion = btn.dataset.emotion;

                btn.classList.toggle('selected');

                if (btn.classList.contains('selected')) {
                    if (!this.selectedEmotions.includes(emotion)) {
                        this.selectedEmotions.push(emotion);
                    }
                } else {
                    this.selectedEmotions = this.selectedEmotions.filter(e => e !== emotion);
                }

                this.hasUnsavedChanges = true;
                this.updateProgress();
            });
        });
    }

    setupCopingButtons() {
        this.elements.copingBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const coping = btn.dataset.coping;

                btn.classList.toggle('selected');

                if (btn.classList.contains('selected')) {
                    if (!this.selectedCoping.includes(coping)) {
                        this.selectedCoping.push(coping);
                    }
                } else {
                    this.selectedCoping = this.selectedCoping.filter(c => c !== coping);
                }

                this.hasUnsavedChanges = true;
                this.updateProgress();
            });
        });
    }

    setupSymptomButtons() {
        this.elements.symptomBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const symptom = btn.dataset.symptom;

                // If "none" is selected, deselect all others
                if (symptom === 'none') {
                    this.elements.symptomBtns.forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    this.selectedSymptoms = ['none'];
                } else {
                    // Remove "none" if other symptoms are selected
                    const noneBtn = document.querySelector('[data-symptom="none"]');
                    noneBtn?.classList.remove('selected');
                    this.selectedSymptoms = this.selectedSymptoms.filter(s => s !== 'none');

                    btn.classList.toggle('selected');

                    if (btn.classList.contains('selected')) {
                        if (!this.selectedSymptoms.includes(symptom)) {
                            this.selectedSymptoms.push(symptom);
                        }
                    } else {
                        this.selectedSymptoms = this.selectedSymptoms.filter(s => s !== symptom);
                    }
                }

                this.hasUnsavedChanges = true;
            });
        });
    }

    setupNotes() {
        // Character count
        this.elements.painNotes?.addEventListener('input', () => {
            this.updateCharCount();
            this.hasUnsavedChanges = true;
            this.updateProgress();
        });

        // Prompt buttons
        this.elements.promptBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const prompt = btn.dataset.prompt;

                if (this.elements.painNotes) {
                    const currentText = this.elements.painNotes.value;
                    const separator = currentText.trim() ? '\n\n' : '';
                    this.elements.painNotes.value = currentText + separator + prompt + ' ';
                    this.elements.painNotes.focus();
                    this.updateCharCount();
                    this.hasUnsavedChanges = true;
                }
            });
        });
    }

    setupBreakthrough() {
        // Toggle breakthrough section
        this.elements.breakthroughCheckbox?.addEventListener('change', (e) => {
            this.elements.breakthroughContent?.classList.toggle('visible', e.target.checked);
            this.hasUnsavedChanges = true;
        });

        // Breakthrough types
        this.elements.breakthroughTypeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const type = btn.dataset.type;

                btn.classList.toggle('selected');

                if (btn.classList.contains('selected')) {
                    if (!this.breakthroughTypes.includes(type)) {
                        this.breakthroughTypes.push(type);
                    }
                } else {
                    this.breakthroughTypes = this.breakthroughTypes.filter(t => t !== type);
                }

                this.hasUnsavedChanges = true;
            });
        });

        // Breakthrough notes
        this.elements.breakthroughNotes?.addEventListener('input', () => {
            this.updateBreakthroughCharCount();
            this.hasUnsavedChanges = true;
        });

        // Breakthrough prompts
        this.elements.breakthroughPromptBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const prompt = btn.dataset.prompt;

                if (this.elements.breakthroughNotes) {
                    const currentText = this.elements.breakthroughNotes.value;
                    const separator = currentText.trim() ? '\n\n' : '';
                    this.elements.breakthroughNotes.value = currentText + separator + prompt + ' ';
                    this.elements.breakthroughNotes.focus();
                    this.updateBreakthroughCharCount();
                    this.hasUnsavedChanges = true;
                }
            });
        });

        // Impact level
        this.elements.impactLevelBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const impact = parseInt(btn.dataset.impact);

                // Remove previous selection
                this.elements.impactLevelBtns.forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');

                this.breakthroughImpact = impact;
                this.hasUnsavedChanges = true;
            });
        });
    }

    setupSupportOptions() {
        this.elements.supportOptionBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const support = btn.dataset.support;

                // "none-needed" is exclusive
                if (support === 'none-needed') {
                    this.elements.supportOptionBtns.forEach(b => b.classList.remove('selected'));
                    btn.classList.add('selected');
                    this.selectedSupport = ['none-needed'];
                } else {
                    // Remove "none-needed" if other options are selected
                    const noneBtn = document.querySelector('[data-support="none-needed"]');
                    noneBtn?.classList.remove('selected');
                    this.selectedSupport = this.selectedSupport.filter(s => s !== 'none-needed');

                    btn.classList.toggle('selected');

                    if (btn.classList.contains('selected')) {
                        if (!this.selectedSupport.includes(support)) {
                            this.selectedSupport.push(support);
                        }
                    } else {
                        this.selectedSupport = this.selectedSupport.filter(s => s !== support);
                    }
                }

                this.hasUnsavedChanges = true;
            });
        });
    }

    setupHealingGoals() {
        this.elements.healingGoalBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const goal = btn.dataset.goal;

                btn.classList.toggle('selected');

                if (btn.classList.contains('selected')) {
                    if (!this.selectedGoals.includes(goal)) {
                        this.selectedGoals.push(goal);
                    }
                } else {
                    this.selectedGoals = this.selectedGoals.filter(g => g !== goal);
                }

                this.hasUnsavedChanges = true;
            });
        });

        this.elements.customHealingGoal?.addEventListener('input', () => {
            this.hasUnsavedChanges = true;
        });
    }

    setupContextListeners() {
        const contextElements = [
            this.elements.contextLocation,
            this.elements.contextCompany,
            this.elements.contextTimeOfDay,
            this.elements.contextEnergy,
            this.elements.contextSleep,
            this.elements.contextDaysSince,
            this.elements.contextWeather,
            this.elements.contextLastContact
        ];

        contextElements.forEach(el => {
            el?.addEventListener('change', () => {
                this.hasUnsavedChanges = true;
            });
        });
    }

    setupFormActions() {
        // Clear form
        this.elements.clearFormBtn?.addEventListener('click', (e) => {
            e.preventDefault();

            if (this.hasUnsavedChanges) {
                const confirmed = confirm('Are you sure you want to clear the form?  All unsaved changes will be lost.');
                if (!confirmed) return;
            }

            this.clearForm();
        });

        // Save draft
        this.elements.saveDraftBtn?.addEventListener('click', async (e) => {
            e.preventDefault();
            await this.saveDraft();
        });

        // Save entry
        this.elements.form?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.saveEntry();
        });
    }

    setupModals() {
        // Emergency modal
        this.elements.closeEmergencyModal?.addEventListener('click', () => {
            this.hideEmergencyModal();
        });

        this.elements.emergencyModalOverlay?.addEventListener('click', () => {
            this.hideEmergencyModal();
        });

        // Self-care modal
        this.elements.closeSelfCareModal?.addEventListener('click', () => {
            this.hideSelfCareModal();
        });

        this.elements.selfCareModalOverlay?.addEventListener('click', () => {
            this.hideSelfCareModal();
        });

        this.elements.startBreathing?.addEventListener('click', () => {
            this.startBreathingExercise();
        });

        this.elements.drinkWater?.addEventListener('click', () => {
            ClassicToast.success('Great!  Hydration is important 💧');
            this.elements.drinkWater.disabled = true;
            this.elements.drinkWater.textContent = '✓ Done';
        });

        this.elements.contactSomeone?.addEventListener('click', () => {
            window.location.href = 'tel:';
        });

        this.elements.feelingBetter?.addEventListener('click', () => {
            ClassicToast.success('We\'re glad you\'re feeling better! 💚');
            this.hideSelfCareModal();
        });

        this.elements.needMoreHelp?.addEventListener('click', () => {
            this.hideSelfCareModal();
            this.showEmergencyModal();
        });
    }

    // ============================================
    // PROGRESS TRACKING
    // ============================================
    updateProgress() {
        const sections = {
            intensity: this.selectedIntensity !== null,
            triggers: this.selectedTriggers.length > 0,
            emotions: this.selectedEmotions.length > 0,
            coping: this.selectedCoping.length > 0,
            notes: this.elements.painNotes?.value.trim().length > 0
        };

        const completed = Object.values(sections).filter(Boolean).length;
        const total = Object.keys(sections).length;
        const percentage = (completed / total) * 100;

        if (this.elements.progressBar) {
            this.elements.progressBar.style.width = `${percentage}%`;
        }

        // Update progress steps
        this.elements.progressSteps.forEach(step => {
            const stepName = step.dataset.step;
            const isCompleted = sections[stepName];

            step.classList.toggle('completed', isCompleted);
            step.classList.toggle('active', isCompleted);
        });
    }

    // ============================================
    // CHARACTER COUNTS
    // ============================================
    updateCharCount() {
        if (this.elements.painNotes && this.elements.charCount) {
            const count = this.elements.painNotes.value.length;
            this.elements.charCount.textContent = count;

            if (count > 4500) {
                this.elements.charCount.style.color = 'var(--danger-color)';
            } else {
                this.elements.charCount.style.color = 'var(--text-tertiary)';
            }
        }
    }

    updateBreakthroughCharCount() {
        if (this.elements.breakthroughNotes && this.elements.breakthroughCharCount) {
            const count = this.elements.breakthroughNotes.value.length;
            this.elements.breakthroughCharCount.textContent = count;

            if (count > 1800) {
                this.elements.breakthroughCharCount.style.color = 'var(--danger-color)';
            } else {
                this.elements.breakthroughCharCount.style.color = 'var(--text-tertiary)';
            }
        }
    }

    // ============================================
    // CLOCK
    // ============================================
    startClock() {
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);
    }

    updateClock() {
        const now = new Date();

        if (this.elements.currentDate) {
            this.elements.currentDate.textContent = now.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        if (this.elements.currentTime) {
            this.elements.currentTime.textContent = now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        }
    }

    // ============================================
    // AUTO-SAVE
    // ============================================
    setupAutoSave() {
        const triggerAutoSave = () => {
            if (this.autoSaveTimeout) {
                clearTimeout(this.autoSaveTimeout);
            }

            this.elements.autosaveIndicator?.classList.add('saving');

            this.autoSaveTimeout = setTimeout(async () => {
                if ((this.editMode || this.hasUnsavedChanges) && this.selectedIntensity !== null) {
                    await this.saveDraft(true); // silent auto-save

                    this.elements.autosaveIndicator?.classList.remove('saving');
                    this.elements.autosaveIndicator?.classList.add('saved');

                    setTimeout(() => {
                        this.elements.autosaveIndicator?.classList.remove('saved');
                    }, 2000);
                } else {
                    this.elements.autosaveIndicator?.classList.remove('saving');
                }
            }, 5000); // Auto-save after 5 seconds of inactivity
        };

        // Attach to all inputs
        const allInputs = document.querySelectorAll('input, textarea, select, button[data-intensity], button[data-trigger], button[data-emotion], button[data-coping], button[data-symptom]');

        allInputs.forEach(input => {
            input.addEventListener('change', triggerAutoSave);
            input.addEventListener('click', triggerAutoSave);
        });
    }

    // ============================================
    // UNSAVED CHANGES WARNING
    // ============================================
    setupUnsavedWarning() {
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges && !this.isSaving) {
                e.preventDefault();
                e.returnValue = 'You have unsaved changes.Are you sure you want to leave?';
                return e.returnValue;
            }
        });
    }

    // ============================================
    // DATA COLLECTION
    // ============================================
    collectFormData() {
        // Get crisis factors
        const crisisFactors = [];
        this.elements.crisisFactors.forEach(checkbox => {
            if (checkbox.checked) {
                crisisFactors.push(checkbox.value);
            }
        });

        // Get self-care commitments
        const selfCare = [];
        this.elements.selfCareItems.forEach(checkbox => {
            if (checkbox.checked) {
                selfCare.push(checkbox.value);
            }
        });

        const data = {
            // Core data
            intensity: this.selectedIntensity,
            date: new Date().toISOString(),
            timestamp: Date.now(),

            // Crisis
            crisisFactors: crisisFactors,

            // Triggers & Emotions
            triggers: [...this.selectedTriggers],
            emotions: [...this.selectedEmotions],

            // Coping & Symptoms
            coping: [...this.selectedCoping],
            symptoms: [...this.selectedSymptoms],

            // Context
            context: {
                location: this.elements.contextLocation?.value || '',
                company: this.elements.contextCompany?.value || '',
                timeOfDay: this.elements.contextTimeOfDay?.value || '',
                energy: this.elements.contextEnergy?.value || '',
                sleep: this.elements.contextSleep?.value || '',
                daysSince: this.elements.contextDaysSince?.value || '',
                weather: this.elements.contextWeather?.value || '',
                lastContact: this.elements.contextLastContact?.value || ''
            },

            // Notes
            notes: this.elements.painNotes?.value.trim() || '',

            // Breakthrough
            breakthrough: this.elements.breakthroughCheckbox?.checked || false,
            breakthroughTypes: [...this.breakthroughTypes],
            breakthroughNotes: this.elements.breakthroughNotes?.value.trim() || '',
            breakthroughImpact: this.breakthroughImpact,

            // Self-care & Support
            selfCare: selfCare,
            support: [...this.selectedSupport],

            // Goals
            goals: [...this.selectedGoals],
            customGoal: this.elements.customHealingGoal?.value.trim() || '',

            // Privacy
            privacy: {
                private: this.elements.privateEntry?.checked !== false,
                anonymous: this.elements.anonymousData?.checked || false,
                encrypted: this.elements.encryptEntry?.checked || false
            },

            // Metadata
            version: '1.0.0',
            userAgent: navigator.userAgent
        };

        // Add ID if editing
        if (this.editMode && this.editingEntryId) {
            data.id = this.editingEntryId;
            data.updatedAt = new Date().toISOString();
        } else {
            data.createdAt = new Date().toISOString();
        }

        return data;
    }

    // ============================================
    // VALIDATION
    // ============================================
    validateForm() {
        const errors = [];

        // Required: Pain intensity
        if (this.selectedIntensity === null) {
            errors.push('Please select your pain intensity level');
        }

        // Warn if high intensity with no coping strategies
        if (this.selectedIntensity >= 7 && this.selectedCoping.length === 0) {
            const confirmed = confirm('You\'ve indicated high pain levels but no coping strategies.Would you like to add some before saving?');
            if (confirmed) {
                document.querySelector('.coping-section')?.scrollIntoView({ behavior: 'smooth' });
                return false;
            }
        }

        // Validate crisis factors if intensity >= 8
        if (this.selectedIntensity >= 8) {
            const checkedFactors = Array.from(this.elements.crisisFactors).some(cb => cb.checked);
            if (!checkedFactors) {
                const confirmed = confirm('You\'ve indicated crisis-level pain.Please indicate if any crisis factors apply, or click OK to continue without specifying.');
                if (!confirmed) return false;
            }
        }

        // Validate breakthrough section if checked
        if (this.elements.breakthroughCheckbox?.checked) {
            if (this.breakthroughTypes.length === 0) {
                errors.push('Please select at least one breakthrough type');
            }

            if (!this.elements.breakthroughNotes?.value.trim()) {
                errors.push('Please describe your breakthrough');
            }
        }

        if (errors.length > 0) {
            ClassicToast.error(errors.join('<br>'));
            return false;
        }

        return true;
    }

    // ============================================
    // SAVE OPERATIONS
    // ============================================
    async saveDraft(silent = false) {
        if (this.selectedIntensity === null) {
            if (!silent) {
                ClassicToast.warning('Please select pain intensity before saving');
            }
            return;
        }

        try {
            this.isSaving = true;

            const data = this.collectFormData();
            data.isDraft = true;

            const savedEntry = await LifeDash.HeartbreakDataManager.save(data);

            if (!this.editMode && savedEntry.id) {
                // First save - switch to edit mode and update URL
                this.editMode = true;
                this.editingEntryId = savedEntry.id;

                const newUrl = `${window.location.pathname}?id=${savedEntry.id}`;
                window.history.pushState({ id: savedEntry.id }, '', newUrl);

                this.updatePageTitle('Edit Healing Entry');
            }

            this.hasUnsavedChanges = false;
            this.isSaving = false;

            if (!silent) {
                ClassicToast.success('Draft saved successfully');
            }

            return savedEntry;
        } catch (error) {
            console.error('Error saving draft:', error);
            if (!silent) {
                ClassicToast.error('Failed to save draft');
            }
            this.isSaving = false;
        }
    }

    async saveEntry() {
        if (!this.validateForm()) {
            return;
        }

        try {
            this.isSaving = true;
            this.elements.saveEntryBtn.disabled = true;
            this.elements.saveEntryBtn.innerHTML = '<i class="ri-loader-4-line"></i><span>Saving...</span>';

            const data = this.collectFormData();
            data.isDraft = false;

            const savedEntry = await LifeDash.HeartbreakDataManager.save(data);

            if (!this.editMode && savedEntry.id) {
                // First save - switch to edit mode and update URL
                this.editMode = true;
                this.editingEntryId = savedEntry.id;

                const newUrl = `${window.location.pathname}?id=${savedEntry.id}`;
                window.history.pushState({ id: savedEntry.id }, '', newUrl);

                this.updatePageTitle('Edit Healing Entry');
            }

            this.hasUnsavedChanges = false;
            this.isSaving = false;

            // Show success message
            this.showSuccessMessage();

            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });

            // Reset button
            setTimeout(() => {
                this.elements.saveEntryBtn.disabled = false;
                this.elements.saveEntryBtn.innerHTML = '<i class="ri-heart-add-line"></i><span>Save Healing Entry</span>';
            }, 2000);

        } catch (error) {
            console.error('Error saving entry:', error);
            ClassicToast.error('Failed to save entry. Please try again.');

            this.isSaving = false;
            this.elements.saveEntryBtn.disabled = false;
            this.elements.saveEntryBtn.innerHTML = '<i class="ri-heart-add-line"></i><span>Save Healing Entry</span>';
        }
    }

    showSuccessMessage() {
        this.elements.successMessage?.classList.add('show');

        setTimeout(() => {
            this.elements.successMessage?.classList.remove('show');
        }, 5000);
    }

    // ============================================
    // CLEAR FORM
    // ============================================
    clearForm() {
        // Reset state
        this.selectedIntensity = null;
        this.selectedTriggers = [];
        this.selectedEmotions = [];
        this.selectedCoping = [];
        this.selectedSymptoms = [];
        this.selectedSupport = [];
        this.selectedGoals = [];
        this.breakthroughTypes = [];
        this.breakthroughImpact = null;
        this.hasUnsavedChanges = false;

        // Clear intensity
        this.elements.intensityBtns.forEach(btn => btn.classList.remove('selected'));
        this.elements.crisisOptions?.classList.remove('visible');
        this.elements.crisisFactors.forEach(cb => cb.checked = false);

        // Clear triggers
        this.elements.triggerBtns.forEach(btn => btn.classList.remove('selected'));

        // Clear emotions
        this.elements.emotionBtns.forEach(btn => btn.classList.remove('selected'));

        // Clear coping
        this.elements.copingBtns.forEach(btn => btn.classList.remove('selected'));

        // Clear symptoms
        this.elements.symptomBtns.forEach(btn => btn.classList.remove('selected'));

        // Clear context
        if (this.elements.contextLocation) this.elements.contextLocation.value = '';
        if (this.elements.contextCompany) this.elements.contextCompany.value = '';
        if (this.elements.contextTimeOfDay) this.elements.contextTimeOfDay.value = '';
        if (this.elements.contextEnergy) this.elements.contextEnergy.value = '';
        if (this.elements.contextSleep) this.elements.contextSleep.value = '';
        if (this.elements.contextDaysSince) this.elements.contextDaysSince.value = '';
        if (this.elements.contextWeather) this.elements.contextWeather.value = '';
        if (this.elements.contextLastContact) this.elements.contextLastContact.value = '';

        // Clear notes
        if (this.elements.painNotes) this.elements.painNotes.value = '';
        this.updateCharCount();

        // Clear breakthrough
        if (this.elements.breakthroughCheckbox) this.elements.breakthroughCheckbox.checked = false;
        this.elements.breakthroughContent?.classList.remove('visible');
        this.elements.breakthroughTypeBtns.forEach(btn => btn.classList.remove('selected'));
        if (this.elements.breakthroughNotes) this.elements.breakthroughNotes.value = '';
        this.updateBreakthroughCharCount();
        this.elements.impactLevelBtns.forEach(btn => btn.classList.remove('selected'));

        // Clear self-care
        this.elements.selfCareItems.forEach(cb => cb.checked = false);

        // Clear support
        this.elements.supportOptionBtns.forEach(btn => btn.classList.remove('selected'));

        // Clear goals
        this.elements.healingGoalBtns.forEach(btn => btn.classList.remove('selected'));
        if (this.elements.customHealingGoal) this.elements.customHealingGoal.value = '';

        // Reset privacy (defaults)
        if (this.elements.privateEntry) this.elements.privateEntry.checked = true;
        if (this.elements.anonymousData) this.elements.anonymousData.checked = false;
        if (this.elements.encryptEntry) this.elements.encryptEntry.checked = false;

        // Update progress
        this.updateProgress();

        // Clear edit mode
        this.editMode = false;
        this.editingEntryId = null;

        // Update URL
        window.history.pushState({}, '', window.location.pathname);
        this.updatePageTitle('✨ How Are You Feeling Today?');

        ClassicToast.success('Form cleared');
    }

    // ============================================
    // MODALS
    // ============================================
    showEmergencyModal() {
        this.elements.emergencyModal?.classList.add('show');
    }

    hideEmergencyModal() {
        this.elements.emergencyModal?.classList.remove('show');
    }

    showSelfCareModal() {
        this.elements.selfCareModal?.classList.add('show');
    }

    hideSelfCareModal() {
        this.elements.selfCareModal?.classList.remove('show');
    }

    startBreathingExercise() {
        let count = 0;
        const maxCycles = 5;

        const breathingSteps = [
            { text: 'Breathe in...', duration: 4000 },
            { text: 'Hold...', duration: 4000 },
            { text: 'Breathe out...', duration: 6000 }
        ];

        ClassicToast.info('Starting breathing exercise... Follow along 🫁');

        const runCycle = () => {
            let stepIndex = 0;

            const runStep = () => {
                if (stepIndex >= breathingSteps.length) {
                    count++;
                    if (count < maxCycles) {
                        runCycle();
                    } else {
                        ClassicToast.success('Breathing exercise complete!  Well done 💚');
                    }
                    return;
                }

                const step = breathingSteps[stepIndex];
                ClassicToast.info(step.text);

                setTimeout(() => {
                    stepIndex++;
                    runStep();
                }, step.duration);
            };

            runStep();
        };

        runCycle();
    }

    // ============================================
    // ACCESSIBILITY
    // ============================================
    enhanceAccessibility() {
        // Add ARIA labels
        this.elements.intensityBtns.forEach((btn, index) => {
            btn.setAttribute('role', 'radio');
            btn.setAttribute('aria-label', `Pain level ${index + 1} of 10`);
        });

        // Keyboard navigation for custom buttons
        const customButtons = document.querySelectorAll('.trigger-btn, .emotion-btn, .coping-btn, .symptom-btn, .breakthrough-type-btn, .support-option-btn, .healing-goal-btn, .impact-level-btn');

        customButtons.forEach(btn => {
            btn.setAttribute('tabindex', '0');

            btn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    btn.click();
                }
            });
        });
    }

    // ============================================
    // CLEANUP
    // ============================================
    destroy() {
        if (this.autoSaveTimeout) {
            clearTimeout(this.autoSaveTimeout);
        }
        console.log('✅ HeartbreakEntry destroyed');
    }
}

// ============================================
// INITIALIZE ON DOM READY
// ============================================
let heartbreakEntry;

document.addEventListener('DOMContentLoaded', async () => {
    heartbreakEntry = new HeartbreakEntry();
    await heartbreakEntry.init();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (heartbreakEntry) {
        heartbreakEntry.destroy();
    }
});

// Export for global access
window.HeartbreakEntry = HeartbreakEntry;