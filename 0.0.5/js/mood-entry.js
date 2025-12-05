// ==================== MOOD ENTRY - SINGLE PAGE CLASS ====================

class MoodEntry {
    constructor() {
        // State
        this.isEditing = false;
        this.editingId = null;
        this.autoSaveInterval = null;
        this.draftKey = 'moodEntryDraft';

        // Entry data
        this.data = {
            id: null,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toTimeString().split(' ')[0].substring(0, 5),
            title: '',
            location: null,
            weather: '',
            temperature: null,
            season: '',

            mood: null,
            moodValue: null,
            energy: 5,
            stress: 5,
            anxiety: 5,
            productivity: 5,
            focus: 5,
            social: 5,
            motivation: 5,

            factors: [],
            activities: [],
            sleepQuality: 0,
            sleepHours: null,
            waterIntake: null,
            mealsCount: null,
            exerciseDuration: null,
            screenTime: null,
            caffeine: null,
            symptoms: [],
            notes: '',
            gratitude: '',
            photos: [],
            tags: [],

            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // DOM Elements
        this.elements = {
            form: null,
        };
    }

    // ==================== ID GENERATION ====================

    generateId() {
        const date = new Date();
        const dateStr = date.toISOString().split('T')[0].replace(/-/g, ''); // 20250115
        const random = Math.random().toString(36).substr(2, 5); // a3c9f
        return `mood-${dateStr}-${random}`;
    }

    // ==================== INITIALIZATION ====================

    async init() {
        try {
            // Initialize managers
            await LifeDash.MoodDataManager.init();
            await LifeDash.MoodImageManager.init();

            // Cache DOM
            this.cacheElements();

            // Load theme
            this.loadTheme();

            // Check URL for edit mode
            await this.checkURLParameters();

            // Initialize form
            if (!this.isEditing) {
                this.initializeForm();
            }

            // Setup listeners
            this.setupEventListeners();
            this.setupKeyboardShortcuts();
            this.setupBeforeUnload();

            console.log('✅ MoodEntry initialized');

        } catch (error) {
            console.error('❌ Error initializing MoodEntry:', error);
            ClassicToast.error('Failed to initialize mood entry');
        }
    }

    cacheElements() {
        this.elements.form = document.getElementById('moodEntryForm');
    }

    initializeForm() {
        // Set current date/time
        const now = new Date();
        document.getElementById('entryDate').value = now.toISOString().split('T')[0];
        document.getElementById('entryTime').value = now.toTimeString().split(' ')[0].substring(0, 5);

        this.data.date = document.getElementById('entryDate').value;
        this.data.time = document.getElementById('entryTime').value;

        // Load draft
        this.loadDraft();

        // Start auto-save (every 10 seconds)
        this.startAutoSave();
    }

    // ==================== URL PARAMETERS ====================

    async checkURLParameters() {
        const urlParams = new URLSearchParams(window.location.search);
        const entryId = urlParams.get('id');

        if (entryId) {
            await this.loadEntryForEditing(entryId);
        }
    }

    async loadEntryForEditing(entryId) {
        try {
            const entry = await LifeDash.MoodDataManager.getById(entryId);

            if (entry) {
                this.isEditing = true;
                this.editingId = entryId;
                this.data = { ...this.data, ...entry };
                await this.populateFormWithData();
                ClassicToast.info('Entry loaded for editing');
            } else {
                ClassicToast.error('Entry not found');
                window.history.replaceState({}, '', 'mood-entry.html');
            }
        } catch (error) {
            console.error('Error loading entry:', error);
            ClassicToast.error('Failed to load entry');
        }
    }

    async populateFormWithData() {
        // Basic Info
        document.getElementById('entryDate').value = this.data.date?.split('T')[0] || this.data.date;
        document.getElementById('entryTime').value = this.data.time;
        document.getElementById('entryTitle').value = this.data.title || '';
        document.getElementById('temperature').value = this.data.temperature || '';
        document.getElementById('season').value = this.data.season || '';

        // Location
        if (this.data.location) {
            document.getElementById('locationInput').value = this.data.location.address || '';
        }

        // Weather
        if (this.data.weather) {
            const weatherBtn = document.querySelector(`[data-weather="${this.data.weather}"]`);
            if (weatherBtn) weatherBtn.classList.add('selected');
        }

        // Mood
        if (this.data.mood) {
            const moodCard = document.querySelector(`[data-mood="${this.data.mood}"]`);
            if (moodCard) moodCard.classList.add('selected');
        }

        // Sliders
        ['energy', 'stress', 'anxiety', 'productivity', 'focus', 'social', 'motivation'].forEach(key => {
            this.setSliderValue(`${key}Slider`, this.data[key]);
        });

        // Factors
        this.data.factors.forEach(factor => {
            const btn = document.querySelector(`[data-factor="${factor}"]`);
            if (btn) btn.classList.add('selected');
        });

        // Activities
        this.data.activities.forEach(activity => {
            const checkbox = document.querySelector(`input[name="activities"][value="${activity}"]`);
            if (checkbox) checkbox.checked = true;
        });

        // Sleep quality
        this.setSleepQuality(this.data.sleepQuality);

        // Health metrics
        ['sleepHours', 'waterIntake', 'mealsCount', 'exerciseDuration', 'screenTime', 'caffeine'].forEach(key => {
            const input = document.getElementById(key);
            if (input && this.data[key]) input.value = this.data[key];
        });

        // Symptoms
        this.data.symptoms.forEach(symptom => {
            const checkbox = document.querySelector(`input[name="symptoms"][value="${symptom}"]`);
            if (checkbox) checkbox.checked = true;
        });

        // Notes
        document.getElementById('moodNotes').value = this.data.notes || '';
        document.getElementById('gratitude').value = this.data.gratitude || '';
        document.getElementById('charCount').textContent = (this.data.notes || '').length;

        // Tags
        this.data.tags.forEach(tag => this.addTag(tag));

        // Load images
        if (this.data.photos?.length > 0) {
            await this.loadExistingImages(this.data.photos);
        }
    }

    async loadExistingImages(imageIds) {
        for (const imageId of imageIds) {
            try {
                const imageData = await LifeDash.MoodImageManager.getImageById(imageId);
                if (imageData) {
                    this.displayImage(imageData.url, imageId, imageData.record.name);
                }
            } catch (error) {
                console.error('Error loading image:', error);
            }
        }
    }

    setSliderValue(sliderId, value) {
        const slider = document.getElementById(sliderId);
        if (slider) {
            slider.value = value;
            const valueDisplay = document.getElementById(sliderId.replace('Slider', 'Value'));
            if (valueDisplay) valueDisplay.textContent = value;
            this.updateSliderBackground(slider, value);
        }
    }

    setSleepQuality(rating) {
        const stars = document.querySelectorAll('#sleepQualityRating .star');
        stars.forEach((star, index) => {
            star.classList.toggle('active', index < rating);
        });
    }

    // ==================== EVENT LISTENERS ====================

    setupEventListeners() {
        // Basic Info
        this.setupBasicInfoListeners();

        // Mood & Energy
        this.setupMoodEnergyListeners();

        // Details
        this.setupDetailsListeners();

        // Form submit
        this.elements.form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Header buttons
        document.getElementById('themeToggle')?.addEventListener('click', () => this.toggleTheme());
        document.getElementById('templateBtn')?.addEventListener('click', () => this.loadTemplate());
        document.getElementById('autoFillBtn')?.addEventListener('click', () => this.autoFillFromRecent());

        // Save draft
        document.getElementById('saveDraftBtn')?.addEventListener('click', () => {
            this.saveDraft(true);
        });

        // FAB save
        document.getElementById('fabSave')?.addEventListener('click', () => {
            this.saveDraft(true);
        });

        // Section toggles
        this.setupSectionToggles();
    }

    setupSectionToggles() {
        document.querySelectorAll('.section-toggle').forEach(button => {
            button.addEventListener('click', () => {
                const sectionId = button.dataset.section + 'Section';
                const section = document.getElementById(sectionId);

                if (section) {
                    section.classList.toggle('collapsed');
                    button.classList.toggle('collapsed');
                }
            });
        });
    }

    // ==================== BASIC INFO ====================

    setupBasicInfoListeners() {
        document.getElementById('entryDate').addEventListener('change', (e) => {
            this.data.date = e.target.value;
        });

        document.getElementById('entryTime').addEventListener('change', (e) => {
            this.data.time = e.target.value;
        });

        document.getElementById('entryTitle').addEventListener('input', (e) => {
            this.data.title = e.target.value;
        });

        document.getElementById('getLocationBtn').addEventListener('click', () => this.getCurrentLocation());
        document.getElementById('manualLocationBtn').addEventListener('click', () => this.enableManualLocation());

        // Weather
        document.querySelectorAll('.weather-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.weather-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                this.data.weather = btn.dataset.weather;
            });
        });

        document.getElementById('temperature').addEventListener('input', (e) => {
            this.data.temperature = parseFloat(e.target.value) || null;
        });

        document.getElementById('season').addEventListener('change', (e) => {
            this.data.season = e.target.value;
        });
    }

    getCurrentLocation() {
        if ('geolocation' in navigator) {
            ClassicToast.info('Getting your location...');

            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    const address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

                    this.data.location = {
                        latitude,
                        longitude,
                        address,
                        timestamp: new Date().toISOString(),
                        manual: false
                    };

                    document.getElementById('locationInput').value = address;
                    ClassicToast.success('Location added successfully');
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    ClassicToast.error('Could not get location');
                    this.enableManualLocation();
                }
            );
        } else {
            ClassicToast.error('Geolocation not supported');
            this.enableManualLocation();
        }
    }

    enableManualLocation() {
        const locationInput = document.getElementById('locationInput');
        locationInput.removeAttribute('readonly');
        locationInput.focus();
        locationInput.placeholder = 'Type your location here...';

        locationInput.addEventListener('input', (e) => {
            this.data.location = {
                address: e.target.value,
                timestamp: new Date().toISOString(),
                manual: true
            };
        });

        ClassicToast.info('You can now type your location');
    }

    // ==================== MOOD & ENERGY ====================

    setupMoodEnergyListeners() {
        document.querySelectorAll('.mood-card-compact').forEach(card => {
            card.addEventListener('click', () => {
                document.querySelectorAll('.mood-card-compact').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.data.mood = card.dataset.mood;
                this.data.moodValue = parseInt(card.dataset.value);
            });
        });

        ['energy', 'stress', 'anxiety', 'productivity', 'focus', 'social', 'motivation'].forEach(key => {
            this.setupSlider(`${key}Slider`, `${key}Value`, key);
        });
    }

    setupSlider(sliderId, valueId, dataKey) {
        const slider = document.getElementById(sliderId);
        const valueDisplay = document.getElementById(valueId);

        if (slider && valueDisplay) {
            slider.addEventListener('input', (e) => {
                const value = parseInt(e.target.value);
                valueDisplay.textContent = value;
                this.data[dataKey] = value;
                this.updateSliderBackground(slider, value);
            });

            this.updateSliderBackground(slider, slider.value);
        }
    }

    updateSliderBackground(slider, value) {
        const percentage = ((value - 1) / 9) * 100;

        let color1, color2;
        if (value <= 3) {
            color1 = '#ef4444';
            color2 = '#dc2626';
        } else if (value <= 6) {
            color1 = '#f59e0b';
            color2 = '#d97706';
        } else {
            color1 = '#10b981';
            color2 = '#059669';
        }

        slider.style.background = `linear-gradient(90deg, ${color1} 0%, ${color2} ${percentage}%, #e5e7eb ${percentage}%)`;
    }

    // ==================== DETAILS ====================

    setupDetailsListeners() {
        // Factors
        document.querySelectorAll('.factor-chip-compact').forEach(chip => {
            chip.addEventListener('click', () => {
                chip.classList.toggle('selected');
                const factor = chip.dataset.factor;

                if (chip.classList.contains('selected')) {
                    if (!this.data.factors.includes(factor)) {
                        this.data.factors.push(factor);
                    }
                } else {
                    this.data.factors = this.data.factors.filter(f => f !== factor);
                }
            });
        });

        // Activities
        document.querySelectorAll('input[name="activities"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.data.activities.push(e.target.value);
                } else {
                    this.data.activities = this.data.activities.filter(a => a !== e.target.value);
                }
            });
        });

        // Sleep quality
        document.querySelectorAll('#sleepQualityRating .star').forEach((star, index) => {
            star.addEventListener('click', () => {
                const rating = index + 1;
                this.data.sleepQuality = rating;
                document.querySelectorAll('#sleepQualityRating .star').forEach((s, i) => {
                    s.classList.toggle('active', i < rating);
                });
            });
        });

        // Health inputs
        ['sleepHours', 'waterIntake', 'mealsCount', 'exerciseDuration', 'screenTime', 'caffeine'].forEach(key => {
            const input = document.getElementById(key);
            if (input) {
                input.addEventListener('input', (e) => {
                    this.data[key] = parseFloat(e.target.value) || null;
                });
            }
        });

        // Symptoms
        document.querySelectorAll('input[name="symptoms"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                if (e.target.value === 'none' && e.target.checked) {
                    document.querySelectorAll('input[name="symptoms"]').forEach(cb => {
                        if (cb !== e.target) cb.checked = false;
                    });
                    this.data.symptoms = ['none'];
                } else {
                    const noneCheckbox = document.querySelector('input[name="symptoms"][value="none"]');
                    if (noneCheckbox) noneCheckbox.checked = false;

                    if (e.target.checked) {
                        this.data.symptoms.push(e.target.value);
                    } else {
                        this.data.symptoms = this.data.symptoms.filter(s => s !== e.target.value);
                    }
                }
            });
        });

        // Notes
        const moodNotes = document.getElementById('moodNotes');
        const charCount = document.getElementById('charCount');

        if (moodNotes && charCount) {
            moodNotes.addEventListener('input', (e) => {
                this.data.notes = e.target.value;
                charCount.textContent = e.target.value.length;

                if (e.target.value.length > 1000) {
                    charCount.style.color = 'var(--error-color)';
                } else {
                    charCount.style.color = '';
                }
            });
        }

        // Voice & Emoji
        document.getElementById('voiceNoteBtn')?.addEventListener('click', () => this.startVoiceNote());
        document.getElementById('emojiPickerBtn')?.addEventListener('click', () => this.showEmojiPicker());

        // Gratitude
        document.getElementById('gratitude').addEventListener('input', (e) => {
            this.data.gratitude = e.target.value;
        });

        // Photos
        this.setupPhotoUpload();

        // Tags
        this.setupTagsInput();
    }

    startVoiceNote() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();

            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => {
                ClassicToast.info('🎤 Listening... Speak now! ');
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const moodNotes = document.getElementById('moodNotes');

                if (moodNotes) {
                    moodNotes.value += (moodNotes.value ? ' ' : '') + transcript;
                    this.data.notes = moodNotes.value;
                    document.getElementById('charCount').textContent = moodNotes.value.length;
                }

                ClassicToast.success('Voice note added');
            };

            recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                ClassicToast.error('Voice recognition failed');
            };

            recognition.start();
        } else {
            ClassicToast.error('Voice recognition not supported');
        }
    }

    showEmojiPicker() {
        const emojis = ['😊', '😂', '❤️', '👍', '🎉', '😍', '🤔', '😢', '😱', '🔥', '💪', '🌟', '✨', '🙏', '💯'];
        const moodNotes = document.getElementById('moodNotes');
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];

        if (moodNotes) {
            const cursorPos = moodNotes.selectionStart;
            const textBefore = moodNotes.value.substring(0, cursorPos);
            const textAfter = moodNotes.value.substring(cursorPos);

            moodNotes.value = textBefore + emoji + textAfter;
            moodNotes.focus();
            moodNotes.selectionStart = moodNotes.selectionEnd = cursorPos + emoji.length;

            this.data.notes = moodNotes.value;
        }
    }

    // ==================== PHOTO UPLOAD ====================

    setupPhotoUpload() {
        const uploadBtn = document.getElementById('uploadPhotoBtn');
        const photoUpload = document.getElementById('photoUpload');

        if (uploadBtn && photoUpload) {
            uploadBtn.addEventListener('click', () => photoUpload.click());
            photoUpload.addEventListener('change', (e) => this.handlePhotoUpload(e));
        }
    }

    async handlePhotoUpload(e) {
        const files = Array.from(e.target.files);

        if (files.length === 0) return;

        ClassicToast.info(`Uploading ${files.length} image(s)...`);

        for (const file of files) {
            try {
                await this.processAndUploadImage(file);
            } catch (error) {
                console.error('Error uploading image:', error);
                ClassicToast.error(`Failed to upload ${file.name}`);
            }
        }

        e.target.value = '';
    }

    async processAndUploadImage(file) {
        // Validate
        if (!file.type.startsWith('image/')) {
            ClassicToast.warning(`${file.name} is not an image`);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            ClassicToast.warning(`${file.name} is too large (max 10MB)`);
            return;
        }

        try {
            // Use current entry ID or generate temp ID
            const entryId = this.data.id || this.editingId || `temp-${Date.now()}`;

            // Store image
            const imageRecord = await LifeDash.MoodImageManager.storeImage(entryId, file);

            // Add to photos array
            this.data.photos.push(imageRecord.id);

            // Display
            const imageData = await LifeDash.MoodImageManager.getImageById(imageRecord.id);
            this.displayImage(imageData.url, imageRecord.id, imageRecord.name);

            ClassicToast.success(`${file.name} uploaded`);

        } catch (error) {
            console.error('Error processing image:', error);
            throw error;
        }
    }

    displayImage(imageUrl, imageId, imageName) {
        const previewContainer = document.getElementById('photosPreview');
        if (!previewContainer) return;

        const imageItem = document.createElement('div');
        imageItem.className = 'photo-item';
        imageItem.dataset.imageId = imageId;

        imageItem.innerHTML = `
            <img src="${imageUrl}" alt="${imageName}" loading="lazy">
            <div class="photo-overlay">
                <span class="photo-name">${imageName}</span>
                <button type="button" class="photo-remove" data-image-id="${imageId}">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </div>
        `;

        imageItem.querySelector('.photo-remove').addEventListener('click', () => this.removeImage(imageId));

        previewContainer.appendChild(imageItem);
    }

    async removeImage(imageId) {
        if (!confirm('Remove this image?')) return;

        try {
            const imageItem = document.querySelector(`.photo-item[data-image-id="${imageId}"]`);
            if (imageItem) imageItem.remove();

            this.data.photos = this.data.photos.filter(id => id !== imageId);

            await LifeDash.MoodImageManager.deleteImageById(imageId);

            ClassicToast.success('Image removed');

        } catch (error) {
            console.error('Error removing image:', error);
            ClassicToast.error('Failed to remove image');
        }
    }

    // ==================== TAGS ====================

    setupTagsInput() {
        const tagInput = document.getElementById('tagInput');

        if (!tagInput) return;

        tagInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                const tag = tagInput.value.trim().replace(/,/g, '');

                if (tag && !this.data.tags.includes(tag)) {
                    this.data.tags.push(tag);
                    this.addTag(tag);
                    tagInput.value = '';
                }
            }
        });

        document.querySelectorAll('.suggested-tag').forEach(btn => {
            btn.addEventListener('click', () => {
                const tag = btn.dataset.tag;

                if (!this.data.tags.includes(tag)) {
                    this.data.tags.push(tag);
                    this.addTag(tag);
                }
            });
        });
    }

    addTag(tagText) {
        const tagsContainer = document.getElementById('tagsContainer');
        const tagInput = document.getElementById('tagInput');

        if (!tagsContainer) return;

        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.innerHTML = `
            ${tagText}
            <button type="button" class="tag-remove">
                <i class="ri-close-line"></i>
            </button>
        `;

        tag.querySelector('.tag-remove').addEventListener('click', () => {
            this.data.tags = this.data.tags.filter(t => t !== tagText);
            tag.remove();
        });

        tagsContainer.insertBefore(tag, tagInput);
    }

    // ==================== FORM SUBMISSION ====================

    async handleFormSubmit(e) {
        e.preventDefault();

        // Validate
        if (!this.data.mood) {
            ClassicToast.warning('Please select your mood');
            document.querySelector('.mood-grid-compact').scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        if (!this.data.date || !this.data.time) {
            ClassicToast.warning('Please select date and time');
            return;
        }

        try {
            const submitBtn = this.elements.form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="ri-loader-4-line rotating"></i> Saving...';

            this.data.updatedAt = new Date().toISOString();

            if (this.isEditing && this.editingId) {
                // Update existing
                await LifeDash.MoodDataManager.update(this.editingId, this.data);
                ClassicToast.success('Entry updated successfully! ');
            } else {
                // Create new
                if (!this.data.id) {
                    this.data.id = this.generateId();
                }

                const savedEntry = await LifeDash.MoodDataManager.save(this.data);

                // Update URL
                window.history.replaceState({}, '', `mood-entry.html?id=${savedEntry.id}`);
                this.isEditing = true;
                this.editingId = savedEntry.id;

                ClassicToast.success('Entry saved successfully!');
            }

            // Clear draft
            this.clearDraft();

            // Reset button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;

            // Show success modal
            this.showSuccessModal();

        } catch (error) {
            console.error('Error saving entry:', error);
            ClassicToast.error('Failed to save entry');

            const submitBtn = this.elements.form.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="ri-check-double-line"></i> Save Mood Entry';
        }
    }

    showSuccessModal() {
        const modal = document.getElementById('successModal');
        if (modal) {
            modal.classList.add('active');

            // Setup modal buttons
            const addAnotherBtn = modal.querySelector('.btn-secondary');
            const viewAllBtn = modal.querySelector('.btn-primary');

            if (addAnotherBtn) {
                addAnotherBtn.onclick = () => {
                    modal.classList.remove('active');
                    this.resetForm();
                    window.history.replaceState({}, '', 'mood-entry.html');
                };
            }

            if (viewAllBtn) {
                viewAllBtn.onclick = () => {
                    window.location.href = 'mood-tracker.html';
                };
            }
        }
    }

    resetForm() {
        // Reset data
        this.isEditing = false;
        this.editingId = null;
        this.data = {
            id: null,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toTimeString().split(' ')[0].substring(0, 5),
            title: '',
            location: null,
            weather: '',
            temperature: null,
            season: '',
            mood: null,
            moodValue: null,
            energy: 5,
            stress: 5,
            anxiety: 5,
            productivity: 5,
            focus: 5,
            social: 5,
            motivation: 5,
            factors: [],
            activities: [],
            sleepQuality: 0,
            sleepHours: null,
            waterIntake: null,
            mealsCount: null,
            exerciseDuration: null,
            screenTime: null,
            caffeine: null,
            symptoms: [],
            notes: '',
            gratitude: '',
            photos: [],
            tags: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Reset form
        this.elements.form.reset();

        // Reset date/time
        document.getElementById('entryDate').value = this.data.date;
        document.getElementById('entryTime').value = this.data.time;

        // Clear selections
        document.querySelectorAll('.selected').forEach(el => el.classList.remove('selected'));
        document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);

        // Reset sliders
        ['energy', 'stress', 'anxiety', 'productivity', 'focus', 'social', 'motivation'].forEach(key => {
            this.setSliderValue(`${key}Slider`, 5);
        });

        // Clear images
        document.getElementById('photosPreview').innerHTML = '';

        // Clear tags
        document.querySelectorAll('#tagsContainer .tag').forEach(tag => tag.remove());

        // Reset char count
        document.getElementById('charCount').textContent = '0';

        // Clear draft
        this.clearDraft();

        ClassicToast.success('Form cleared - ready for new entry');

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ==================== AUTO-SAVE & DRAFT ====================

    startAutoSave() {
        this.autoSaveInterval = setInterval(() => {
            this.saveDraft(false);
        }, 10000); // Every 10 seconds
    }

    stopAutoSave() {
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
        }
    }

    saveDraft(showNotification = false) {
        try {
            const draftData = {
                ...this.data,
                savedAt: new Date().toISOString()
            };

            LifeDash.LocalStorage.set(this.draftKey, draftData);

            // Update auto-save indicator
            const autoSaveStatus = document.getElementById('autoSaveStatus');
            if (autoSaveStatus) {
                const time = new Date().toLocaleTimeString();
                autoSaveStatus.textContent = `Last saved: ${time}`;
            }

            if (showNotification) {
                ClassicToast.info('Draft saved');
            }
        } catch (error) {
            console.error('Error saving draft:', error);
        }
    }

    loadDraft() {
        try {
            const draft = LifeDash.LocalStorage.get(this.draftKey);

            if (draft) {
                const savedAt = new Date(draft.savedAt);
                const hoursSince = (new Date() - savedAt) / (1000 * 60 * 60);

                if (hoursSince < 24) {
                    if (confirm('Found a recent draft.Continue from where you left off?')) {
                        this.data = { ...this.data, ...draft };
                        this.populateFormWithData();
                        ClassicToast.success('Draft loaded');
                    } else {
                        this.clearDraft();
                    }
                } else {
                    this.clearDraft();
                }
            }
        } catch (error) {
            console.error('Error loading draft:', error);
        }
    }

    clearDraft() {
        LifeDash.LocalStorage.remove(this.draftKey);
    }

    // ==================== UTILITIES ====================

    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');

        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            icon.className = isDark ? 'ri-sun-line' : 'ri-moon-line';
        }

        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                const icon = themeToggle.querySelector('i');
                icon.className = 'ri-sun-line';
            }
        }
    }

    async loadTemplate() {
        const templates = [
            {
                name: 'Morning Check-in',
                data: {
                    title: 'Morning Check-in',
                    energy: 7,
                    motivation: 8,
                    factors: ['sleep', 'exercise'],
                    activities: ['workout', 'meditation']
                }
            },
            {
                name: 'Evening Reflection',
                data: {
                    title: 'Evening Reflection',
                    stress: 4,
                    productivity: 7,
                    factors: ['work', 'relationships'],
                    activities: ['reading', 'socializing']
                }
            }
        ];

        const choice = prompt('Templates:\n1.Morning Check-in\n2.Evening Reflection\n\nEnter number:');

        if (choice === '1' || choice === '2') {
            const template = templates[parseInt(choice) - 1];
            this.data = { ...this.data, ...template.data };
            await this.populateFormWithData();
            ClassicToast.success(`"${template.name}" loaded`);
        }
    }

    async autoFillFromRecent() {
        try {
            const entries = await LifeDash.MoodDataManager.getAll({ limit: 1, sortBy: 'date', sortOrder: 'desc' });

            if (entries.length > 0) {
                const recent = entries[0];

                this.data.factors = [...recent.factors];
                this.data.activities = [...recent.activities];
                this.data.tags = [...recent.tags];

                await this.populateFormWithData();
                ClassicToast.success('Auto-filled from recent entry');
            } else {
                ClassicToast.info('No recent entries found');
            }
        } catch (error) {
            console.error('Error auto-filling:', error);
            ClassicToast.error('Failed to auto-fill');
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Don't trigger if typing
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                if (e.ctrlKey && e.key === 's') {
                    e.preventDefault();
                    this.saveDraft(true);
                }
                return;
            }

            const ctrl = e.ctrlKey || e.metaKey;

            if (ctrl && e.key === 's') {
                e.preventDefault();
                this.saveDraft(true);
            } else if (e.key === 'Escape') {
                if (confirm('Cancel?  Progress will be saved as draft.')) {
                    this.saveDraft();
                    window.location.href = 'mood-tracker.html';
                }
            } else if (ctrl && e.key === 'Enter') {
                e.preventDefault();
                this.elements.form.dispatchEvent(new Event('submit'));
            }
        });
    }

    setupBeforeUnload() {
        window.addEventListener('beforeunload', (e) => {
            if (this.data.mood && !this.isEditing) {
                e.preventDefault();
                e.returnValue = '';
                this.saveDraft();
            }
        });
    }
}

// ==================== INITIALIZE ====================

document.addEventListener('DOMContentLoaded', async () => {
    const moodEntry = new MoodEntry();
    await moodEntry.init();

    // Make globally accessible
    window.moodEntry = moodEntry;
});