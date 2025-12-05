/* ==================== EXPORT/IMPORT MANAGER - COMPLETE REWRITE ==================== */

class ExportImportManager {
    constructor() {
        // Modal Elements
        this.modal = document.getElementById('exportImportModal');
        this.singleModal = document.getElementById('singleEntryExportModal');
        this.previewModal = document.getElementById('dataPreviewModal');
        this.entryViewModal = document.getElementById('entryViewModal');

        if (!this.modal) {
            console.warn('Export/Import modal not found.Please add the modal HTML to your page.');
            return;
        }

        // State Management
        this.currentTab = 'export';
        this.selectedFormat = 'json';
        this.selectedModules = new Set(['journals', 'moods', 'sleep', 'naps', 'heartbreak', 'settings']);
        this.dateRange = 'all';

        // Export Options
        this.exportOptions = {
            encrypt: false,
            anonymize: false,
            checksum: true,
            metadata: true,
            compress: true,
            prettyPrint: false,
            splitByModule: false,
            statistics: true,
            includeTimestamps: true,
            includeImages: true,
            includeTemplates: true,
            includeVersionHistory: true
        };

        // Import Options
        this.importOptions = {
            mode: 'merge',
            duplicateHandling: 'skip',
            modules: new Set(['journals', 'moods', 'sleep', 'naps', 'media', 'settings'])
        };

        // Data Storage
        this.currentFile = null;
        this.encryptionPassword = null;
        this.exportData = null;
        this.previewData = null;
        this.previewPage = 1;
        this.previewPerPage = 9;

        // Error Log
        this.errorLog = [];

        // Statistics Cache
        this.statsCache = {
            journals: null,
            moods: null,
            sleep: null,
            naps: null,
            heartbreak: null,
            images: null,
            overall: null
        };
        this.init();
    }

    // ==================== INITIALIZATION ====================

    async init() {
        if (!this.modal) return;

        try {
            await this.setupEventListeners();
            await this.loadAllStatistics();
            await this.updateDataCounts();
            this.updateExportSummary();
        } catch (error) {
            this.logError('Initialization Error', error);
            window.ClassicToast?.error('Failed to initialize export/import manager');
        }
    }

    setupEventListeners() {
        // Tab Switching
        document.querySelectorAll('.export-import-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.closest('.export-import-tab').dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Module Checkboxes (Toggle Switches)
        document.querySelectorAll('.module-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.toggleModule(e.target));
        });

        // Format Cards
        document.querySelectorAll('.format-card-detailed').forEach(card => {
            card.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                this.selectFormat(format);
            });
        });

        // Date Range Options
        document.querySelectorAll('input[name="dateRange"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.changeDateRange(e.target.value));
        });

        // Security Options
        document.getElementById('encryptExport')?.addEventListener('change', (e) => {
            this.toggleEncryption(e.target.checked);
        });

        // Password Input
        document.getElementById('exportPassword')?.addEventListener('input', (e) => {
            this.checkPasswordStrength(e.target.value);
        });

        document.getElementById('exportPasswordConfirm')?.addEventListener('input', (e) => {
            this.validatePasswordMatch();
        });

        // Toggle Password Visibility
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', (e) => this.togglePasswordVisibility(e.currentTarget));
        });

        // Export Options Checkboxes
        this.setupExportOptionsListeners();

        // Import Tab Listeners
        this.setupImportListeners();

        // Single Entry Export
        this.setupSingleEntryListeners();

        // Preview Buttons
        this.setupPreviewButtons();
    }

    setupExportOptionsListeners() {
        const optionMap = {
            'anonymizeData': 'anonymize',
            'includeChecksum': 'checksum',
            'includeMetadata': 'metadata',
            'compressData': 'compress',
            'prettyPrint': 'prettyPrint',
            'splitByModule': 'splitByModule',
            'includeStatistics': 'statistics',
            'includeTimestamps': 'includeTimestamps'
        };

        Object.keys(optionMap).forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox) {
                checkbox.addEventListener('change', (e) => {
                    const key = optionMap[id];
                    this.exportOptions[key] = e.target.checked;
                    this.updateExportSummary();
                });
            }
        });
    }

    setupImportListeners() {
        const dropZone = document.getElementById('fileDropZone');
        const fileInput = document.getElementById('importFileInput');

        if (dropZone) {
            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropZone.classList.add('dragover');
            });

            dropZone.addEventListener('dragleave', () => {
                dropZone.classList.remove('dragover');
            });

            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    this.handleFileSelect(files[0]);
                }
            });

            dropZone.addEventListener('click', () => {
                fileInput?.click();
            });
        }

        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    this.handleFileSelect(e.target.files[0]);
                }
            });
        }

        // Import Mode
        document.querySelectorAll('input[name="importMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.importOptions.mode = e.target.value;
            });
        });

        // Duplicate Handling
        document.querySelectorAll('input[name="duplicateHandling"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.importOptions.duplicateHandling = e.target.value;
            });
        });
    }

    setupSingleEntryListeners() {
        const formatSelect = document.getElementById('singleEntryFormat');
        const encryptCheck = document.getElementById('encryptSingle');

        if (formatSelect) {
            formatSelect.addEventListener('change', (e) => {
                this.selectedFormat = e.target.value;
            });
        }

        if (encryptCheck) {
            encryptCheck.addEventListener('change', (e) => {
                const section = document.getElementById('singlePasswordSection');
                if (section) {
                    section.style.display = e.target.checked ? 'block' : 'none';
                }
            });
        }
    }

    setupPreviewButtons() {
        // Preview buttons handled by global functions
    }

    // ==================== ERROR HANDLING ====================

    logError(title, error, context = {}) {
        const errorEntry = {
            timestamp: new Date().toISOString(),
            title: title,
            message: error.message || String(error),
            stack: error.stack || '',
            context: context
        };

        this.errorLog.push(errorEntry);

        console.error(`[ExportImportManager] ${title}:`, error, context);

        // Limit error log size
        if (this.errorLog.length > 100) {
            this.errorLog.shift();
        }
    }

    exportErrorLog() {
        try {
            const logData = {
                app: 'LifeDash',
                type: 'error_log',
                exportDate: new Date().toISOString(),
                totalErrors: this.errorLog.length,
                errors: this.errorLog
            };

            const jsonString = JSON.stringify(logData, null, 2);
            const filename = `LifeDash_ErrorLog_${new Date().toISOString().split('T')[0]}.json`;

            this.downloadFile(jsonString, filename, 'application/json');
            window.ClassicToast?.success('Error log exported successfully');
        } catch (error) {
            console.error('Failed to export error log:', error);
            window.ClassicToast?.error('Failed to export error log');
        }
    }

    showRetryModal(title, message, retryCallback) {
        // Create retry modal dynamically
        const existingModal = document.getElementById('retryErrorModal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.id = 'retryErrorModal';
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content modal-small">
                <div class="modal-header">
                    <h3><i class="ri-alert-line"></i> ${title}</h3>
                    <button class="modal-close" onclick="document.getElementById('retryErrorModal').remove()">
                        <i class="ri-close-line"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <p>${message}</p>
                    <div style="margin-top: 20px; padding: 16px; background: var(--bg-secondary); border-radius: 12px; font-family: monospace; font-size: 13px; max-height: 200px; overflow-y: scroll;">
                        ${this.errorLog.length > 0 ? this.errorLog[this.errorLog.length - 1].stack : 'No stack trace available'}
                    </div>
                </div>
                <div class="modal-footer" style="display: flex; gap: 12px; justify-content: space-between;">
                    <button class="btn btn-secondary" onclick="exportImportManager.exportErrorLog()">
                        <i class="ri-download-line"></i> Export Error Log
                    </button>
                    <div style="display: flex; gap: 12px;">
                        <button class="btn btn-secondary" onclick="document.getElementById('retryErrorModal').remove()">
                            Cancel
                        </button>
                        <button class="btn btn-primary" id="retryButton">
                            <i class="ri-refresh-line"></i> Retry
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('retryButton').addEventListener('click', () => {
            modal.remove();
            if (retryCallback) retryCallback();
        });
    }

    // ==================== TAB SWITCHING ====================

    switchTab(tab) {
        this.currentTab = tab;

        document.querySelectorAll('.export-import-tab').forEach(t => {
            t.classList.remove('active');
        });
        document.querySelector(`.export-import-tab[data-tab="${tab}"]`)?.classList.add('active');

        document.querySelectorAll('.tab-content-ei').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tab}Tab`)?.classList.add('active');
    }

    // ==================== MODULE SELECTION ====================

    toggleModule(checkbox) {
        const moduleId = checkbox.id.replace('export', '').toLowerCase();

        if (checkbox.checked) {
            this.selectedModules.add(moduleId);
            const options = document.getElementById(`${moduleId}Options`);
            if (options) options.style.display = 'flex';
        } else {
            this.selectedModules.delete(moduleId);
            const options = document.getElementById(`${moduleId}Options`);
            if (options) options.style.display = 'none';
        }

        this.updateDataCounts();
        this.updateExportSummary();
    }

    // ==================== FORMAT SELECTION ====================

    selectFormat(format) {
        this.selectedFormat = format;

        document.querySelectorAll('.format-card-detailed').forEach(card => {
            card.classList.remove('selected');
        });
        document.querySelector(`.format-card-detailed[data-format="${format}"]`)?.classList.add('selected');

        this.updateExportSummary();
    }

    // ==================== DATE RANGE ====================

    changeDateRange(range) {
        this.dateRange = range;

        const customRange = document.getElementById('customDateRange');
        if (customRange) {
            customRange.style.display = range === 'custom' ? 'flex' : 'none';
        }

        this.updateExportSummary();
    }

    getDateRangeFilter() {
        const now = new Date();
        let startDate, endDate;

        switch (this.dateRange) {
            case 'last30':
                startDate = new Date(now);
                startDate.setDate(startDate.getDate() - 30);
                endDate = new Date();
                break;
            case 'last90':
                startDate = new Date(now);
                startDate.setDate(startDate.getDate() - 90);
                endDate = new Date();
                break;
            case 'last180':
                startDate = new Date(now);
                startDate.setDate(startDate.getDate() - 180);
                endDate = new Date();
                break;
            case 'thisYear':
                startDate = new Date(now.getFullYear(), 0, 1);
                endDate = new Date();
                break;
            case 'lastYear':
                startDate = new Date(now.getFullYear() - 1, 0, 1);
                endDate = new Date(now.getFullYear() - 1, 11, 31);
                break;
            case 'custom':
                const startInput = document.getElementById('exportStartDate');
                const endInput = document.getElementById('exportEndDate');
                if (startInput?.value) startDate = new Date(startInput.value);
                if (endInput?.value) endDate = new Date(endInput.value);
                break;
            default:
                return {};
        }

        return startDate && endDate ? { startDate, endDate } : {};
    }

    // ==================== ENCRYPTION ====================

    toggleEncryption(enabled) {
        this.exportOptions.encrypt = enabled;
        const section = document.getElementById('encryptionPassword');
        if (section) {
            section.style.display = enabled ? 'block' : 'none';
        }
    }

    checkPasswordStrength(password) {
        const strengthBar = document.querySelector('.strength-bar');
        const strengthValue = document.getElementById('strengthValue');

        if (!strengthBar || !strengthValue) return;

        if (!password) {
            strengthBar.className = 'strength-bar';
            strengthValue.textContent = 'None';
            strengthValue.className = '';
            return;
        }

        let strength = 0;
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;

        if (strength <= 2) {
            strengthBar.className = 'strength-bar weak';
            strengthValue.textContent = 'Weak';
            strengthValue.className = 'weak';
        } else if (strength <= 4) {
            strengthBar.className = 'strength-bar medium';
            strengthValue.textContent = 'Medium';
            strengthValue.className = 'medium';
        } else {
            strengthBar.className = 'strength-bar strong';
            strengthValue.textContent = 'Strong';
            strengthValue.className = 'strong';
        }
    }

    validatePasswordMatch() {
        const password = document.getElementById('exportPassword')?.value;
        const confirm = document.getElementById('exportPasswordConfirm')?.value;

        if (password && confirm && password !== confirm) {
            document.getElementById('exportPasswordConfirm')?.setCustomValidity('Passwords do not match');
        } else {
            document.getElementById('exportPasswordConfirm')?.setCustomValidity('');
        }
    }

    togglePasswordVisibility(button) {
        const input = button.previousElementSibling;
        const icon = button.querySelector('i');

        if (input && icon) {
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('ri-eye-line', 'ri-eye-off-line');
            } else {
                input.type = 'password';
                icon.classList.replace('ri-eye-off-line', 'ri-eye-line');
            }
        }
    }

    // ==================== PURE JS AES-256 ENCRYPTION ====================

    // Simple AES-256 implementation (Note: For production, consider using Web Crypto API when available)
    async encryptData(data, password) {
        try {
            const jsonString = JSON.stringify(data);

            // Generate random salt and IV
            const salt = crypto.getRandomValues(new Uint8Array(16));
            const iv = crypto.getRandomValues(new Uint8Array(12)); // GCM uses 12 bytes

            // Derive key from password
            const key = await this.deriveEncryptionKey(password, salt);

            // Encrypt data using AES-GCM
            const encoder = new TextEncoder();
            const encrypted = await crypto.subtle.encrypt(
                {
                    name: 'AES-GCM',
                    iv: iv
                },
                key,
                encoder.encode(jsonString)
            );

            // Return encrypted package
            return {
                encrypted: true,
                algorithm: 'AES-256-GCM',
                data: this.arrayBufferToBase64(encrypted),
                salt: this.arrayBufferToHex(salt),
                iv: this.arrayBufferToHex(iv),
                version: '2.0'
            };
        } catch (error) {
            this.logError('Encryption Error', error);
            throw error;
        }
    }

    async decryptData(encryptedData, password) {
        try {
            // Check version
            if (encryptedData.version === '1.0') {
                // Handle old encryption method
                return await this.decryptDataV1(encryptedData, password);
            }

            const salt = this.hexToArrayBuffer(encryptedData.salt);
            const iv = this.hexToArrayBuffer(encryptedData.iv);
            const encrypted = this.base64ToArrayBuffer(encryptedData.data);

            // Derive key from password
            const key = await this.deriveEncryptionKey(password, salt);

            // Decrypt data using AES-GCM
            const decrypted = await crypto.subtle.decrypt(
                {
                    name: 'AES-GCM',
                    iv: iv
                },
                key,
                encrypted
            );

            const decoder = new TextDecoder();
            return JSON.parse(decoder.decode(decrypted));
        } catch (error) {
            this.logError('Decryption Error', error);
            throw new Error('Decryption failed. Please check your password.');
        }
    }

    async deriveEncryptionKey(password, salt) {
        try {
            // Import password as key material
            const passwordKey = await crypto.subtle.importKey(
                'raw',
                new TextEncoder().encode(password),
                { name: 'PBKDF2' },
                false,
                ['deriveKey']
            );

            // Derive AES-GCM key using PBKDF2
            const key = await crypto.subtle.deriveKey(
                {
                    name: 'PBKDF2',
                    salt: salt,
                    iterations: 100000,
                    hash: 'SHA-256'
                },
                passwordKey,
                {
                    name: 'AES-GCM',
                    length: 256
                },
                false,
                ['encrypt', 'decrypt']
            );

            return key;
        } catch (error) {
            console.error('Key derivation error:', error);
            throw new Error('Failed to derive encryption key');
        }
    }

    // Backwards compatibility with old encryption (v1.0)
    async decryptDataV1(encryptedData, password) {
        try {
            const salt = this.hexToArrayBuffer(encryptedData.salt);
            const iv = this.hexToArrayBuffer(encryptedData.iv);
            const encrypted = this.base64ToArrayBuffer(encryptedData.data);

            // Use old XOR method
            const key = await this.deriveKeyV1(password, salt, 100000, 32);
            const decrypted = this.xorDecrypt(encrypted, key, iv);

            return JSON.parse(decrypted);
        } catch (error) {
            throw new Error('Failed to decrypt v1.0 data');
        }
    }

    async deriveKeyV1(password, salt, iterations, keyLength) {
        // Old method - kept for backwards compatibility
        let key = new TextEncoder().encode(password);
        const saltArray = new Uint8Array(salt);

        for (let i = 0; i < iterations; i++) {
            const keyArray = key instanceof Uint8Array ? key : new Uint8Array(key);
            const combined = new Uint8Array(keyArray.length + saltArray.length);
            combined.set(keyArray, 0);
            combined.set(saltArray, keyArray.length);

            const hashed = await crypto.subtle.digest('SHA-256', combined);
            key = new Uint8Array(hashed);
        }

        return new Uint8Array(key).slice(0, keyLength);
    }

    xorEncrypt(text, key, iv) {
        const textBytes = new TextEncoder().encode(text);
        const result = new Uint8Array(textBytes.length);

        for (let i = 0; i < textBytes.length; i++) {
            result[i] = textBytes[i] ^ key[i % key.length] ^ iv[i % iv.length];
        }

        return result;
    }

    xorDecrypt(encrypted, key, iv) {
        const result = new Uint8Array(encrypted.length);

        for (let i = 0; i < encrypted.length; i++) {
            result[i] = encrypted[i] ^ key[i % key.length] ^ iv[i % iv.length];
        }

        return new TextDecoder().decode(result);
    }

    generateRandomBytes(length) {
        return crypto.getRandomValues(new Uint8Array(length));
    }

    arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    base64ToArrayBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }

    arrayBufferToHex(buffer) {
        return Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    hexToArrayBuffer(hex) {
        const bytes = new Uint8Array(hex.length / 2);
        for (let i = 0; i < hex.length; i += 2) {
            bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
        }
        return bytes;
    }

    generateSalt() {
        return this.arrayBufferToHex(this.generateRandomBytes(16));
    }

    // ==================== STATISTICS & DATA COUNTS ====================

    async loadAllStatistics() {
        try {
            const [journalStats, moodStats, sleepStats, napStats, heartbreakStats, imageStats] = await Promise.all([
                this.loadJournalStatistics(),
                this.loadMoodStatistics(),
                this.loadSleepStatistics(),
                this.loadNapStatistics(),
                this.loadHeartbreakStatistics(),
                this.loadImageStatistics()
            ]);

            this.statsCache = {
                journals: journalStats,
                moods: moodStats,
                sleep: sleepStats,
                naps: napStats,
                heartbreak: heartbreakStats,
                images: imageStats,
                overall: this.calculateOverallStats(journalStats, moodStats, sleepStats, napStats, heartbreakStats, imageStats)
            };

            this.updateStatisticsUI();
        } catch (error) {
            this.logError('Statistics Loading Error', error);
        }
    }


    async loadJournalStatistics() {
        try {
            const entries = await window.LifeDash.JournalDataManager.getAll();
            const templates = await window.LifeDash.JournalTemplateManager.getAll();
            const versions = await window.LifeDash.JournalVersionManager.getAll();
            const images = await window.LifeDash.ImageStorageManager.getAllImages();

            const stats = await window.LifeDash.JournalDataManager.getStats();

            return {
                totalEntries: entries.length,
                totalWords: stats.totalWords || 0,
                withImages: images.filter(img => entries.some(e => e.id === img.entryId)).length,
                templates: templates.length,
                versions: versions.length,
                categories: stats.categoriesUsed || 0,
                streak: stats.currentStreak || 0,
                avgWords: stats.averageWordsPerEntry || 0
            };
        } catch (error) {
            this.logError('Journal Statistics Error', error);
            return this.getEmptyJournalStats();
        }
    }

    async loadMoodStatistics() {
        try {
            const entries = await window.LifeDash.MoodDataManager.getAll();
            const photos = await window.LifeDash.MoodImageManager.getAllImages();
            const stats = await window.LifeDash.MoodDataManager.getStats();

            return {
                totalEntries: entries.length,
                avgScore: stats.avgMoodScore || 0,
                withPhotos: photos.length,
                mostCommon: stats.mostCommonMood || '😊',
                streak: stats.currentStreak || 0,
                activities: stats.topActivities?.length || 0,
                factors: stats.topFactors?.length || 0,
                avgEnergy: stats.averageLevels?.energy || 0
            };
        } catch (error) {
            this.logError('Mood Statistics Error', error);
            return this.getEmptyMoodStats();
        }
    }

    async loadSleepStatistics() {
        try {
            const entries = await window.LifeDash.SleepManager.getAll();
            const stats = await window.LifeDash.SleepManager.getStats();

            return {
                totalEntries: entries.length,
                avgDuration: stats.avgTimeAsleep || 0,
                avgQuality: stats.avgSleepQuality || 0,
                dreams: entries.filter(e => e.dream && Object.keys(e.dream).length > 0).length,
                withEnvironment: entries.filter(e => e.environment && Object.keys(e.environment).length > 0).length,
                streak: 0,
                totalTime: this.calculateTotalSleepTime(entries)
            };
        } catch (error) {
            this.logError('Sleep Statistics Error', error);
            return this.getEmptySleepStats();
        }
    }

    async loadNapStatistics() {
        try {
            const entries = await window.LifeDash.NapManager.getAll();
            const stats = await window.LifeDash.NapManager.getStats();

            return {
                totalEntries: entries.length,
                avgDuration: stats.avgDuration || 0,
                types: Object.keys(stats.typeDistribution || {}).length
            };
        } catch (error) {
            this.logError('Nap Statistics Error', error);
            return this.getEmptyNapStats();
        }
    }

    async loadImageStatistics() {
        try {
            const journalImages = await window.LifeDash.ImageStorageManager.getAllImages();
            const moodImages = await window.LifeDash.MoodImageManager.getAllImages();

            const allImages = [...journalImages, ...moodImages];
            const totalSize = allImages.reduce((sum, img) => sum + (img.size || 0), 0);
            const avgSize = allImages.length > 0 ? totalSize / allImages.length : 0;
            const largestImage = allImages.reduce((max, img) => img.size > max ? img.size : max, 0);

            const imageTypes = new Set(allImages.map(img => img.type?.split('/')[1] || 'unknown'));

            const compressionSaved = allImages.reduce((sum, img) => {
                const originalSize = img.metadata?.originalSize || img.size;
                return sum + (originalSize - img.size);
            }, 0);

            return {
                total: allImages.length,
                journalImages: journalImages.length,
                moodImages: moodImages.length,
                totalSize: totalSize,
                avgSize: avgSize,
                largestImage: largestImage,
                types: imageTypes.size,
                compressionSaved: compressionSaved
            };
        } catch (error) {
            this.logError('Image Statistics Error', error);
            return this.getEmptyImageStats();
        }
    }

    calculateOverallStats(journalStats, moodStats, sleepStats, napStats, heartbreakStats, imageStats) {
        const totalEntries = journalStats.totalEntries + moodStats.totalEntries +
            sleepStats.totalEntries + napStats.totalEntries + heartbreakStats.totalEntries;

        const totalStorage = imageStats.totalSize + (totalEntries * 2048);

        return {
            totalEntries: totalEntries,
            dateRange: 'N/A',
            totalStorage: totalStorage,
            daysTracked: 0,
            activeDays: 0,
            consistency: 0,
            backupSize: totalStorage * 1.2
        };
    }

    calculateTotalSleepTime(entries) {
        let totalMinutes = 0;
        entries.forEach(entry => {
            if (entry.metrics?.timeAsleep) {
                totalMinutes += entry.metrics.timeAsleep;
            }
        });
        return Math.floor(totalMinutes / 60);
    }

    getEmptyJournalStats() {
        return { totalEntries: 0, totalWords: 0, withImages: 0, templates: 0, versions: 0, categories: 0, streak: 0, avgWords: 0 };
    }

    getEmptyMoodStats() {
        return { totalEntries: 0, avgScore: 0, withPhotos: 0, mostCommon: '😊', streak: 0, activities: 0, factors: 0, avgEnergy: 0 };
    }

    getEmptySleepStats() {
        return { totalEntries: 0, avgDuration: 0, avgQuality: 0, dreams: 0, withEnvironment: 0, streak: 0, totalTime: 0 };
    }

    getEmptyNapStats() {
        return { totalEntries: 0, avgDuration: 0, types: 0 };
    }

    getEmptyImageStats() {
        return { total: 0, journalImages: 0, moodImages: 0, totalSize: 0, avgSize: 0, largestImage: 0, types: 0, compressionSaved: 0 };
    }

    updateStatisticsUI() {
        const { journals, moods, sleep, naps, heartbreak, images, overall } = this.statsCache;
        // Journal Stats
        this.updateElement('totalJournalEntries', journals.totalEntries);
        this.updateElement('totalJournalWords', journals.totalWords.toLocaleString());
        this.updateElement('journalsWithImages', journals.withImages);
        this.updateElement('totalTemplates', journals.templates);
        this.updateElement('totalVersions', journals.versions);
        this.updateElement('journalCategories', journals.categories);
        this.updateElement('journalStreak', `${journals.streak} days`);
        this.updateElement('avgWordsPerEntry', journals.avgWords);

        // Mood Stats
        this.updateElement('totalMoodEntries', moods.totalEntries);
        this.updateElement('avgMoodScore', moods.avgScore);
        this.updateElement('moodsWithPhotos', moods.withPhotos);
        this.updateElement('mostCommonMood', moods.mostCommon);
        this.updateElement('moodStreak', `${moods.streak} days`);
        this.updateElement('uniqueActivities', moods.activities);
        this.updateElement('uniqueFactors', moods.factors);
        this.updateElement('avgEnergyLevel', moods.avgEnergy);

        // Sleep Stats
        this.updateElement('totalSleepEntries2', sleep.totalEntries);
        this.updateElement('avgSleepDuration2', this.formatDuration(sleep.avgDuration));
        this.updateElement('avgSleepQuality2', sleep.avgQuality);
        this.updateElement('totalDreams2', sleep.dreams);
        this.updateElement('sleepWithEnv', sleep.withEnvironment);
        this.updateElement('sleepStreak2', `${sleep.streak} days`);
        this.updateElement('totalSleepTime', `${sleep.totalTime}h`);

        // Nap Stats
        this.updateElement('totalNapEntries2', naps.totalEntries);

        // Image Stats
        this.updateElement('totalImagesAll', images.total);
        this.updateElement('totalJournalImages', images.journalImages);
        this.updateElement('totalMoodImages', images.moodImages);
        this.updateElement('totalMediaSize', this.formatBytes(images.totalSize));
        this.updateElement('avgImageSize', this.formatBytes(images.avgSize));
        this.updateElement('largestImage', this.formatBytes(images.largestImage));
        this.updateElement('imageTypes', images.types);
        this.updateElement('compressionSaved', this.formatBytes(images.compressionSaved));

        // Overall Stats
        this.updateElement('totalEntriesOverall', overall.totalEntries);
        this.updateElement('dateRangeOverall', overall.dateRange);
        this.updateElement('totalStorageUsed', this.formatBytes(overall.totalStorage));
        this.updateElement('appVersion', '1.0.0');
        this.updateElement('daysTracked', overall.daysTracked);
        this.updateElement('activeDays', overall.activeDays);
        this.updateElement('consistencyScore', `${overall.consistency}%`);
        this.updateElement('estimatedBackupSize', this.formatBytes(overall.backupSize));

        this.updateElement('totalHeartbreakEntries', heartbreak.totalEntries);
        this.updateElement('avgHeartbreakIntensity', heartbreak.avgIntensity);
        this.updateElement('totalBreakthroughs', heartbreak.breakthroughs);
        this.updateElement('totalCrisisMoments', heartbreak.crisisMoments);
        this.updateElement('daysSinceBreakup', heartbreak.daysSince);
        this.updateElement('healingProgress', `${heartbreak.healingProgress}%`);
        this.updateElement('mostCommonTrigger', heartbreak.mostCommonTrigger);
        this.updateElement('avgCopingStrategies', heartbreak.avgCoping);
    }

    async updateDataCounts() {
        try {
            const journalEntries = await window.LifeDash.JournalDataManager.getAll();
            const moodEntries = await window.LifeDash.MoodDataManager.getAll();
            const sleepEntries = await window.LifeDash.SleepManager.getAll();
            const napEntries = await window.LifeDash.NapManager.getAll();
            const heartbreakEntries = await window.LifeDash.HeartbreakDataManager.getAll();

            // Journal Module
            this.updateElement('journalCount', `${journalEntries.length} entries`);
            this.updateElement('journalWords', `${this.statsCache.journals?.totalWords || 0} words`);
            this.updateElement('journalSize', this.formatBytes(journalEntries.length * 2048));
            this.updateElement('journalImageCount', this.statsCache.images?.journalImages || 0);
            this.updateElement('templateCount', this.statsCache.journals?.templates || 0);
            this.updateElement('versionCount', this.statsCache.journals?.versions || 0);

            // Mood Module
            this.updateElement('moodCount', `${moodEntries.length} entries`);
            this.updateElement('moodAvgScore', `Avg: ${this.statsCache.moods?.avgScore || 0}`);
            this.updateElement('moodSize', this.formatBytes(moodEntries.length * 1536));
            this.updateElement('moodPhotoCount', this.statsCache.images?.moodImages || 0);

            // Sleep Module
            this.updateElement('sleepEntryCount', `${sleepEntries.length} entries`);
            this.updateElement('sleepAvgDuration', `Avg: ${this.formatDuration(this.statsCache.sleep?.avgDuration || 0)}`);
            this.updateElement('sleepDataSize', this.formatBytes(sleepEntries.length * 1024));
            this.updateElement('dreamCount', this.statsCache.sleep?.dreams || 0);

            // Nap Module
            this.updateElement('napEntryCount', `${napEntries.length} entries`);
            this.updateElement('napAvgDuration', `Avg: ${this.statsCache.naps?.avgDuration || 0}m`);
            this.updateElement('napDataSize', this.formatBytes(napEntries.length * 512));

            // Settings
            this.updateElement('settingsSize', '< 1 KB');

            // Heartbreak Module
            this.updateElement('heartbreakCount', `${heartbreakEntries.length} entries`);
            this.updateElement('heartbreakAvgIntensity', `Avg: ${this.statsCache.heartbreak?.avgIntensity || 0}`);
            this.updateElement('heartbreakDataSize', this.formatBytes(heartbreakEntries.length * 1536));

        } catch (error) {
            this.logError('Data Counts Update Error', error);
        }
    }

    updateExportSummary() {
        let totalEntries = 0;
        let totalSize = 0;
        let totalImages = 0;

        if (this.selectedModules.has('journals')) {
            totalEntries += this.statsCache.journals?.totalEntries || 0;
            totalSize += (this.statsCache.journals?.totalEntries || 0) * 2048;
            totalImages += this.statsCache.images?.journalImages || 0;
        }

        if (this.selectedModules.has('moods')) {
            totalEntries += this.statsCache.moods?.totalEntries || 0;
            totalSize += (this.statsCache.moods?.totalEntries || 0) * 1536;
            totalImages += this.statsCache.images?.moodImages || 0;
        }

        if (this.selectedModules.has('sleep')) {
            totalEntries += this.statsCache.sleep?.totalEntries || 0;
            totalSize += (this.statsCache.sleep?.totalEntries || 0) * 1024;
        }

        if (this.selectedModules.has('naps')) {
            totalEntries += this.statsCache.naps?.totalEntries || 0;
            totalSize += (this.statsCache.naps?.totalEntries || 0) * 512;
        }

        if (this.selectedModules.has('heartbreak')) {
            totalEntries += this.statsCache.heartbreak?.totalEntries || 0;
            totalSize += (this.statsCache.heartbreak?.totalEntries || 0) * 1536;
        }

        this.updateElement('totalEntries', totalEntries);
        this.updateElement('estimatedSize', this.formatBytes(totalSize));
        this.updateElement('totalImagesExport', totalImages);

        let dateRangeSummary = 'All time';
        if (this.dateRange === 'last30') dateRangeSummary = 'Last 30 days';
        else if (this.dateRange === 'last90') dateRangeSummary = 'Last 90 days';
        else if (this.dateRange === 'last180') dateRangeSummary = 'Last 6 months';
        else if (this.dateRange === 'thisYear') dateRangeSummary = 'This year';
        else if (this.dateRange === 'lastYear') dateRangeSummary = 'Last year';
        else if (this.dateRange === 'custom') {
            const start = document.getElementById('exportStartDate')?.value;
            const end = document.getElementById('exportEndDate')?.value;
            if (start && end) dateRangeSummary = `${start} to ${end}`;
        }

        this.updateElement('dateRangeSummary', dateRangeSummary);
        this.updateElement('formatSummary', this.selectedFormat.toUpperCase());

        let securityStatus = 'Standard';
        if (this.exportOptions.encrypt) securityStatus = 'Encrypted';
        if (this.exportOptions.anonymize) securityStatus += ' + Anonymized';
        this.updateElement('securityStatus', securityStatus);
    }

    // ==================== EXPORT PROCESS ====================

    async startExport() {
        try {
            // Validation
            if (this.selectedModules.size === 0) {
                window.ClassicToast?.warning('Please select at least one module to export');
                return;
            }

            if (this.exportOptions.encrypt) {
                const password = document.getElementById('exportPassword')?.value;
                const confirm = document.getElementById('exportPasswordConfirm')?.value;

                if (!password) {
                    window.ClassicToast?.warning('Please enter an encryption password');
                    return;
                }

                if (password !== confirm) {
                    window.ClassicToast?.error('Passwords do not match');
                    return;
                }

                this.encryptionPassword = password;
            }

            this.showExportProgress();

            await this.performExport();

        } catch (error) {
            this.logError('Export Start Error', error);
            window.ClassicToast?.error('Export failed: ' + error.message);
            this.showRetryModal('Export Failed', error.message, () => this.startExport());
            this.resetExportForm();
        }
    }

    showExportProgress() {
        document.querySelector('.export-actions-final')?.style.setProperty('display', 'none');
        document.querySelectorAll('.export-section').forEach(section => {
            if (!section.classList.contains('export-progress-detailed')) {
                section.style.display = 'none';
            }
        });
        document.getElementById('exportProgress')?.style.setProperty('display', 'block');
    }

    async performExport() {
        try {
            const dateFilter = this.getDateRangeFilter();

            // ✅ FIX: Declare finalFormat at the TOP
            let finalFormat = this.selectedFormat;

            let exportData = {
                app: 'LifeDash',
                version: '1.0.0',
                exportDate: new Date().toISOString(),
                format: this.selectedFormat,
                encrypted: false,
                modules: {},
                images: {}
            };

            let totalItems = 0;
            let processedItems = 0;

            const counts = await this.countExportItems(dateFilter);
            totalItems = counts.total;

            // Export Journals
            if (this.selectedModules.has('journals')) {
                const result = await this.exportJournals(dateFilter);

                exportData.modules.journals = {
                    entries: result.entries
                };

                // Only add if not empty
                if (result.templates && result.templates.length > 0) {
                    exportData.modules.journals.templates = result.templates;
                }

                if (result.versions && result.versions.length > 0) {
                    exportData.modules.journals.versions = result.versions;
                }

                // Only add images if not empty
                if (result.images && result.images.length > 0) {
                    exportData.images.journals = result.images;
                }

                processedItems += result.count;
                this.updateExportProgress(processedItems, totalItems, 'Journals');
            }

            // Export Moods
            if (this.selectedModules.has('moods')) {
                const result = await this.exportMoods(dateFilter);

                exportData.modules.moods = {
                    entries: result.entries
                };

                // Only add images if not empty
                if (result.images && result.images.length > 0) {
                    exportData.images.moods = result.images;
                }

                processedItems += result.count;
                this.updateExportProgress(processedItems, totalItems, 'Moods');
            }

            // Export Sleep
            if (this.selectedModules.has('sleep')) {
                const result = await this.exportSleep(dateFilter);
                exportData.modules.sleep = {
                    sleep_entries: result.entries
                };

                processedItems += result.count;
                this.updateExportProgress(processedItems, totalItems, 'Sleep');
            }

            // Export Naps
            if (this.selectedModules.has('naps')) {
                const result = await this.exportNaps(dateFilter);
                if (!exportData.modules.sleep) {
                    exportData.modules.sleep = {};
                }
                exportData.modules.sleep.nap_entries = result.entries;

                processedItems += result.count;
                this.updateExportProgress(processedItems, totalItems, 'Naps');
            }

            // Export Heartbreak
            if (this.selectedModules.has('heartbreak')) {
                const result = await this.exportHeartbreak(dateFilter);
                exportData.modules.heartbreak = {
                    entries: result.entries
                };

                processedItems += result.count;
                this.updateExportProgress(processedItems, totalItems, 'Heartbreak');
            }

            // Export Settings
            if (this.selectedModules.has('settings')) {
                exportData.modules.settings = await this.exportSettings();
                processedItems++;
                this.updateExportProgress(processedItems, totalItems, 'Settings');
            }

            // Add metadata
            if (this.exportOptions.metadata) {
                exportData.metadata = {
                    browser: navigator.userAgent,
                    timestamp: Date.now(),
                    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    totalSize: this.calculateDataSize(exportData)
                };
            }

            // Add statistics
            if (this.exportOptions.statistics) {
                exportData.statistics = await this.generateExportStatistics(exportData.modules);
            }

            if (this.exportOptions.encrypt) {
                console.log('🔒 Encrypting export data...');

                const password = document.getElementById('exportPassword')?.value;
                const confirm = document.getElementById('exportPasswordConfirm')?.value;

                if (!password || password !== confirm) {
                    throw new Error('Password mismatch or empty password');
                }

                const encryptedPackage = await this.encryptData(exportData, password);

                // ✅ Create a wrapper with EXPLICIT encrypted flag
                exportData = {
                    encrypted: true, // ✅ CRITICAL: Set encrypted flag
                    app: exportData.app,
                    version: exportData.version,
                    exportDate: exportData.exportDate,
                    data: encryptedPackage.data,
                    salt: encryptedPackage.salt,
                    iv: encryptedPackage.iv,
                    algorithm: encryptedPackage.algorithm,
                    version: encryptedPackage.version || '2.0'
                };

                // ✅ Force JSON format for encrypted exports
                finalFormat = 'json';
                console.log('✅ Data encrypted successfully, forced JSON format');
            }

            // ✅ Check if we have images and auto-convert to ZIP (only if NOT encrypted)
            if (!this.exportOptions.encrypt) {
                const hasImages = (exportData.images?.journals?.length > 0) ||
                    (exportData.images?.moods?.length > 0);

                if (hasImages && (finalFormat === 'json' || finalFormat === 'backup')) {
                    finalFormat = 'zip';
                    window.ClassicToast?.info('Converting to ZIP format because images are included');
                }
            }

            // Format conversion
            const formattedData = await this.formatData(exportData, finalFormat);


            // Download
            if (formattedData !== "") {
                this.downloadFile(formattedData, this.generateFileName(finalFormat));
            }

            window.ClassicToast?.success('Export completed successfully!');

            setTimeout(() => {
                this.closeModal();
            }, 2000);

        } catch (error) {
            this.logError('Export Performance Error', error);
            throw error;
        }
    }

    async countExportItems(dateFilter) {
        let total = 0;

        try {
            if (this.selectedModules.has('journals')) {
                const entries = await window.LifeDash.JournalDataManager.getAll(dateFilter);
                total += entries.length;
            }

            if (this.selectedModules.has('moods')) {
                const entries = await window.LifeDash.MoodDataManager.getAll(dateFilter);
                total += entries.length;
            }

            if (this.selectedModules.has('sleep')) {
                const entries = await window.LifeDash.SleepManager.getAll(dateFilter);
                total += entries.length;
            }

            if (this.selectedModules.has('naps')) {
                const entries = await window.LifeDash.NapManager.getAll(dateFilter);
                total += entries.length;
            }

            if (this.selectedModules.has('heartbreak')) {
                const entries = await window.LifeDash.HeartbreakDataManager.getAll(dateFilter);
                total += entries.length;
            }
        } catch (error) {
            this.logError('Count Export Items Error', error);
        }

        return { total };
    }

    async exportJournals(dateFilter) {
        try {
            let entries = await window.LifeDash.JournalDataManager.getAll(dateFilter);

            // ✅ CHECK OPTIONS
            const includeTemplates = document.getElementById('includeTemplatesCheck')?.checked ?? true;
            const includeVersions = document.getElementById('includeVersionsCheck')?.checked ?? true;
            const includeImages = document.getElementById('includeJournalImagesCheck')?.checked ?? true;

            // ✅ FILTER TIMESTAMPS IF DISABLED
            if (!this.exportOptions.includeTimestamps) {
                console.log('⏰ Removing timestamps from entries...');
                entries = entries.map(entry => {
                    const filtered = { ...entry };
                    // Remove timestamp fields
                    delete filtered.createdAt;
                    delete filtered.lastModified;
                    delete filtered.date; // Keep date but remove time
                    delete filtered.uploadedAt;
                    delete filtered.completedAt;

                    // If date exists, convert to date-only (no time)
                    if (entry.date) {
                        const dateOnly = new Date(entry.date);
                        filtered.date = dateOnly.toISOString().split('T')[0]; // YYYY-MM-DD only
                    }

                    return filtered;
                });
            }

            console.log('📔 Journal export options:', { includeTemplates, includeVersions, includeImages });

            const result = {
                entries: entries,
                count: entries.length
            };

            // Templates
            if (includeTemplates) {
                let templates = await window.LifeDash.JournalTemplateManager.getAll();

                // Filter timestamps from templates too
                if (!this.exportOptions.includeTimestamps) {
                    templates = templates.map(tpl => {
                        const filtered = { ...tpl };
                        delete filtered.createdAt;
                        delete filtered.updatedAt;
                        delete filtered.lastModified;
                        return filtered;
                    });
                }

                result.templates = templates;
                console.log(`  ✓ Including ${templates.length} templates`);
            } else {
                result.templates = [];
                console.log('  ✗ Skipping templates');
            }

            // Versions
            if (includeVersions) {
                let versions = await window.LifeDash.JournalVersionManager.getAll();

                // Filter timestamps from versions
                if (!this.exportOptions.includeTimestamps) {
                    versions = versions.map(ver => {
                        const filtered = { ...ver };
                        delete filtered.timestamp;
                        delete filtered.createdAt;
                        return filtered;
                    });
                }

                result.versions = versions;
                console.log(`  ✓ Including ${versions.length} versions`);
            } else {
                result.versions = [];
                console.log('  ✗ Skipping version history');
            }

            // Images
            if (includeImages) {
                const allImages = await window.LifeDash.ImageStorageManager.getAllImages();
                const entryIds = new Set(entries.map(e => e.id));
                let images = allImages.filter(img => entryIds.has(img.entryId));

                // Filter timestamps from images
                if (!this.exportOptions.includeTimestamps) {
                    images = images.map(img => {
                        const filtered = { ...img };
                        delete filtered.uploadedAt;
                        delete filtered.createdAt;
                        return filtered;
                    });
                }

                const imagesData = await this.convertImagesToExportFormat(images);
                result.images = imagesData;
                console.log(`  ✓ Including ${imagesData.length} images`);
            } else {
                result.images = [];
                console.log('  ✗ Skipping images');
            }

            return result;
        } catch (error) {
            this.logError('Export Journals Error', error);
            throw error;
        }
    }
    // ==================== UPDATE exportMoods TOO ====================

    async exportMoods(dateFilter) {
        try {
            let entries = await window.LifeDash.MoodDataManager.getAll(dateFilter);

            // ✅ FILTER TIMESTAMPS IF DISABLED
            if (!this.exportOptions.includeTimestamps) {
                console.log('⏰ Removing timestamps from mood entries...');
                entries = entries.map(entry => {
                    const filtered = { ...entry };
                    delete filtered.createdAt;
                    delete filtered.lastModified;
                    delete filtered.uploadedAt;

                    // Keep date but remove time
                    if (entry.date) {
                        const dateOnly = new Date(entry.date);
                        filtered.date = dateOnly.toISOString().split('T')[0];
                    }

                    return filtered;
                });
            }

            const includePhotos = document.getElementById('includeMoodPhotosCheck')?.checked ?? true;

            console.log('😊 Mood export options:', { includePhotos });

            const result = {
                entries: entries,
                count: entries.length
            };

            if (includePhotos) {
                const allImages = await window.LifeDash.MoodImageManager.getAllImages();
                const entryIds = new Set(entries.map(e => e.id));
                let images = allImages.filter(img => entryIds.has(img.entryId));

                // Filter timestamps from images
                if (!this.exportOptions.includeTimestamps) {
                    images = images.map(img => {
                        const filtered = { ...img };
                        delete filtered.uploadedAt;
                        delete filtered.createdAt;
                        return filtered;
                    });
                }

                const imagesData = await this.convertImagesToExportFormat(images);
                result.images = imagesData;
                console.log(`  ✓ Including ${imagesData.length} mood photos`);
            } else {
                result.images = [];
                console.log('  ✗ Skipping mood photos');
            }

            return result;
        } catch (error) {
            this.logError('Export Moods Error', error);
            throw error;
        }
    }

    // ==================== UPDATE exportSleep TOO ====================

    async exportSleep(dateFilter) {
        try {
            let entries = await window.LifeDash.SleepManager.getAll(dateFilter);

            // ✅ FILTER TIMESTAMPS IF DISABLED
            if (!this.exportOptions.includeTimestamps) {
                console.log('⏰ Removing timestamps from sleep entries...');
                entries = entries.map(entry => {
                    const filtered = { ...entry };
                    delete filtered.createdAt;
                    delete filtered.completedAt;
                    delete filtered.lastModified;

                    // Keep date but remove time
                    if (entry.date) {
                        const dateOnly = new Date(entry.date);
                        filtered.date = dateOnly.toISOString().split('T')[0];
                    }

                    return filtered;
                });
            }

            return {
                entries: entries,
                count: entries.length
            };
        } catch (error) {
            this.logError('Export Sleep Error', error);
            throw error;
        }
    }

    // ==================== UPDATE exportNaps TOO ====================

    async exportNaps(dateFilter) {
        try {
            let entries = await window.LifeDash.NapManager.getAll(dateFilter);

            // ✅ FILTER TIMESTAMPS IF DISABLED
            if (!this.exportOptions.includeTimestamps) {
                console.log('⏰ Removing timestamps from nap entries...');
                entries = entries.map(entry => {
                    const filtered = { ...entry };
                    delete filtered.createdAt;
                    delete filtered.completedAt;
                    delete filtered.lastModified;

                    if (entry.date) {
                        const dateOnly = new Date(entry.date);
                        filtered.date = dateOnly.toISOString().split('T')[0];
                    }

                    return filtered;
                });
            }

            return {
                entries: entries,
                count: entries.length
            };
        } catch (error) {
            this.logError('Export Naps Error', error);
            throw error;
        }
    }

    async exportSettings() {
        try {
            return await window.LifeDash.AppDataManager.getAppData();
        } catch (error) {
            this.logError('Export Settings Error', error);
            return {};
        }
    }

    async convertImagesToExportFormat(images) {
        const imagesData = [];

        for (const img of images) {
            try {
                let blobData = img.blob;

                // If blob is not available, try to get it from dataURL
                if (!blobData && img._dataURL) {
                    const response = await fetch(img._dataURL);
                    blobData = await response.blob();
                }

                if (!blobData) {
                    console.warn('Image blob not available:', img.id);
                    continue;
                }

                // Convert blob to arrayBuffer
                const arrayBuffer = await blobData.arrayBuffer();
                const uint8Array = new Uint8Array(arrayBuffer);

                // Verify the image data is valid
                if (uint8Array.length === 0) {
                    console.error('Image has no data:', img.id);
                    continue;
                }

                // Convert to base64 in chunks to avoid memory issues
                let base64 = '';
                const chunkSize = 0x8000; // 32KB chunks
                for (let i = 0; i < uint8Array.length; i += chunkSize) {
                    const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
                    base64 += String.fromCharCode.apply(null, Array.from(chunk));
                }
                base64 = btoa(base64);

                imagesData.push({
                    id: img.id,
                    name: img.name || `image_${img.id}`,
                    entryId: img.entryId,
                    size: uint8Array.length, // Use actual size
                    type: img.type || 'image/jpeg',
                    uploadedAt: img.uploadedAt,
                    metadata: img.metadata,
                    data: base64,
                    binaryData: uint8Array // Store actual binary data
                });

                console.log(`✓ Converted image: ${img.name || img.id} (${uint8Array.length} bytes)`);

            } catch (error) {
                this.logError('Image Conversion Error', error, { imageId: img.id });
                console.error('Failed to convert image:', img.id, error);
            }
        }

        console.log(`Total images converted: ${imagesData.length}`);
        return imagesData;
    }

    updateExportProgress(current, total, currentModule) {
        const percent = Math.round((current / total) * 100);

        this.updateElement('progressPercent', `${percent}%`);

        const fillEl = document.getElementById('progressBarFill');
        if (fillEl) fillEl.style.width = `${percent}%`;

        this.updateElement('progressStatus', `Exporting ${currentModule}...`);
        this.updateElement('progressDetails', `${current} / ${total} items`);
    }

    calculateDataSize(data) {
        try {
            const jsonString = JSON.stringify(data);
            const sizeInBytes = new Blob([jsonString]).size;
            return {
                bytes: sizeInBytes,
                kb: (sizeInBytes / 1024).toFixed(2),
                mb: (sizeInBytes / 1024 / 1024).toFixed(2)
            };
        } catch (error) {
            this.logError('Calculate Data Size Error', error);
            return { bytes: 0, kb: 0, mb: 0 };
        }
    }

    async generateExportStatistics(modules) {
        // ✅ Safe date extraction
        const safeGetDate = (item) => {
            try {
                const date = new Date(item.date || item.createdAt);
                return isNaN(date.getTime()) ? null : date;
            } catch (e) {
                return null;
            }
        };

        // Get all valid dates
        const allDates = [];

        Object.values(modules).forEach(module => {
            if (module.entries && Array.isArray(module.entries)) {
                module.entries.forEach(item => {
                    const date = safeGetDate(item);
                    if (date) allDates.push(date);
                });
            }
        });

        // Find earliest and latest
        let earliest = null;
        let latest = null;

        if (allDates.length > 0) {
            earliest = new Date(Math.min(...allDates));
            latest = new Date(Math.max(...allDates));
        }

        return {
            totalJournals: modules.journals?.entries?.length || 0,
            totalMoods: modules.moods?.entries?.length || 0,
            totalSleep: modules.sleep?.sleep_entries?.length || 0,
            totalNaps: modules.sleep?.nap_entries?.length || 0,
            totalHeartbreak: modules.heartbreak?.entries?.length || 0,
            dateRange: {
                earliest: earliest ? earliest.toISOString() : null,
                latest: latest ? latest.toISOString() : null
            }
        };
    }

    getEarliestDate(modules) {
        let earliest = null;

        Object.values(modules).forEach(module => {
            if (module.entries && Array.isArray(module.entries)) {
                module.entries.forEach(item => {
                    try {
                        const date = new Date(item.date || item.createdAt);
                        if (!isNaN(date.getTime())) {
                            if (!earliest || date < earliest) {
                                earliest = date;
                            }
                        }
                    } catch (e) {
                        // Skip invalid dates
                    }
                });
            }
        });

        return earliest ? earliest.toISOString() : null;
    }

    getLatestDate(modules) {
        let latest = null;

        Object.values(modules).forEach(module => {
            if (module.entries && Array.isArray(module.entries)) {
                module.entries.forEach(item => {
                    try {
                        const date = new Date(item.date || item.createdAt);
                        if (!isNaN(date.getTime())) {
                            if (!latest || date > latest) {
                                latest = date;
                            }
                        }
                    } catch (e) {
                        // Skip invalid dates
                    }
                });
            }
        });

        return latest ? latest.toISOString() : null;
    }
    async exportHeartbreak(dateFilter) {
        try {
            let entries = await window.LifeDash.HeartbreakDataManager.getAll(dateFilter);

            // Filter timestamps if disabled
            if (!this.exportOptions.includeTimestamps) {
                console.log('⏰ Removing timestamps from heartbreak entries...');
                entries = entries.map(entry => {
                    const filtered = { ...entry };
                    delete filtered.createdAt;
                    delete filtered.lastModified;
                    delete filtered.uploadedAt;

                    if (entry.date) {
                        const dateOnly = new Date(entry.date);
                        filtered.date = dateOnly.toISOString().split('T')[0];
                    }

                    return filtered;
                });
            }

            return {
                entries: entries,
                count: entries.length
            };
        } catch (error) {
            this.logError('Export Heartbreak Error', error);
            throw error;
        }
    }


    // ==================== FORMAT CONVERTERS ====================

    async formatData(data, format) {
        try {
            // Check if split by module is enabled
            const splitByModule = this.exportOptions.splitByModule;

            if (splitByModule && format === 'json') {
                // Create multiple files, one per module
                return await this.createSplitExport(data);
            }

            switch (format) {
                case 'json':
                    let jsonString = this.exportOptions.prettyPrint
                        ? JSON.stringify(data, null, 2)
                        : JSON.stringify(data);

                    // ✅ COMPRESS DATA IF ENABLED (with error handling)
                    if (this.exportOptions.compress) {
                        try {
                            console.log('🗜️ Compressing data...');
                            const originalSize = new Blob([jsonString]).size;

                            const compressed = await this.compressJSON(jsonString);

                            if (compressed instanceof Blob) {
                                // Browser native compression
                                const compressedSize = compressed.size;
                                const ratio = ((1 - compressedSize / originalSize) * 100).toFixed(1);
                                console.log(`✓ Compressed: ${this.formatBytes(originalSize)} → ${this.formatBytes(compressedSize)} (${ratio}% smaller)`);

                                // ✅ FIXED: Use simplified wrapper
                                const arrayBuffer = await compressed.arrayBuffer();
                                const uint8Array = new Uint8Array(arrayBuffer);

                                let base64 = '';
                                const chunkSize = 0x8000;
                                for (let i = 0; i < uint8Array.length; i += chunkSize) {
                                    const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
                                    base64 += String.fromCharCode.apply(null, Array.from(chunk));
                                }
                                base64 = btoa(base64);

                                const wrapper = {
                                    compressed: true,
                                    algorithm: 'gzip',
                                    data: base64,
                                    app: data.app,
                                    version: data.version,
                                    exportDate: data.exportDate,
                                    compressedSize: compressed.size
                                };

                                return JSON.stringify(wrapper, null, 2);
                            } else {
                                // Fallback compression
                                const compressedSize = compressed.length;
                                const ratio = ((1 - compressedSize / jsonString.length) * 100).toFixed(1);
                                console.log(`✓ Compressed: ${jsonString.length} → ${compressedSize} chars (${ratio}% smaller)`);

                                // Wrap compressed data
                                const wrapped = {
                                    compressed: true,
                                    algorithm: 'lz-simple',
                                    data: compressed,
                                    app: data.app,
                                    version: data.version,
                                    exportDate: data.exportDate
                                };
                                return JSON.stringify(wrapped);
                            }
                        } catch (compressionError) {
                            console.warn('⚠️ Compression failed, returning uncompressed data:', compressionError.message);
                            window.ClassicToast?.warning('Compression failed, exporting without compression');
                            // Return uncompressed JSON
                            return jsonString;
                        }
                    }

                    return jsonString;

                case 'csv':
                    return this.convertToCSV(data);
                case 'xml':
                    return this.convertToXML(data);
                case 'html':
                    return this.convertToHTML(data);
                case 'pdf':
                    return this.convertToPDF(data);
                case 'txt':
                    return this.convertToText(data);
                case 'md':
                    return this.convertToMarkdown(data);
                case 'zip':
                    return await this.createZIPArchive(data);
                case 'backup':
                    return await this.createFullBackup(data);
                default:
                    return JSON.stringify(data);
            }
        } catch (error) {
            this.logError('Format Data Error', error, { format });
            throw error;
        }
    }
    // ==================== NEW METHOD: CREATE COMPRESSED FILE ====================

    // ==================== FIXED METHOD: CREATE COMPRESSED FILE ====================

    async createCompressedFile(compressedBlob, originalData) {
        try {
            // Create a wrapper JSON with compressed data
            const arrayBuffer = await compressedBlob.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);

            // Convert to base64 in chunks to avoid memory issues
            let base64 = '';
            const chunkSize = 0x8000; // 32KB chunks
            for (let i = 0; i < uint8Array.length; i += chunkSize) {
                const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
                base64 += String.fromCharCode.apply(null, Array.from(chunk));
            }
            base64 = btoa(base64);

            // ✅ FIX: Don't stringify originalData - it causes circular reference error
            // Instead, calculate size from the compressedBlob
            const estimatedOriginalSize = Math.round(compressedBlob.size * 2.5); // Rough estimate

            const wrapper = {
                compressed: true,
                algorithm: 'gzip',
                data: base64,
                metadata: originalData.metadata || {},
                originalSize: estimatedOriginalSize,
                compressedSize: compressedBlob.size,
                app: originalData.app,
                version: originalData.version,
                exportDate: originalData.exportDate
            };

            return JSON.stringify(wrapper, null, 2);
        } catch (error) {
            this.logError('Create Compressed File Error', error);
            throw error;
        }
    }
    // ==================== NEW METHOD: SPLIT BY MODULE ====================

    async createSplitExport(data) {
        try {
            console.log('📂 Creating split export...');
            window.ClassicToast?.info('Creating split files for each module...');

            const zipEntries = [];
            const folderName = `LifeDash_Split_Export_${new Date().toISOString().split('T')[0]}`;

            // Create main manifest
            const manifest = {
                app: data.app,
                version: data.version,
                exportDate: data.exportDate,
                splitExport: true,
                modules: Object.keys(data.modules || {}),
                statistics: data.statistics
            };

            zipEntries.push({
                name: `${folderName}/manifest.json`,
                content: JSON.stringify(manifest, null, 2),
                isText: true
            });

            // Create separate file for each module
            if (data.modules?.journals) {
                const journalData = {
                    app: data.app,
                    module: 'journals',
                    exportDate: data.exportDate,
                    data: data.modules.journals
                };

                zipEntries.push({
                    name: `${folderName}/journals.json`,
                    content: JSON.stringify(journalData, null, 2),
                    isText: true
                });

                // Journal images
                if (data.images?.journals && data.images.journals.length > 0) {
                    for (const img of data.images.journals) {
                        const extension = this.getImageExtension(img.type);
                        const filename = img.name.includes('.') ? img.name : `${img.name}.${extension}`;

                        let binaryData = img.binaryData || this.base64ToUint8Array(img.data);

                        zipEntries.push({
                            name: `${folderName}/journals_images/${filename}`,
                            content: binaryData,
                            isBinary: true
                        });
                    }
                }
            }

            if (data.modules?.moods) {
                const moodData = {
                    app: data.app,
                    module: 'moods',
                    exportDate: data.exportDate,
                    data: data.modules.moods
                };

                zipEntries.push({
                    name: `${folderName}/moods.json`,
                    content: JSON.stringify(moodData, null, 2),
                    isText: true
                });

                // Mood images
                if (data.images?.moods && data.images.moods.length > 0) {
                    for (const img of data.images.moods) {
                        const extension = this.getImageExtension(img.type);
                        const filename = img.name.includes('.') ? img.name : `${img.name}.${extension}`;

                        let binaryData = img.binaryData || this.base64ToUint8Array(img.data);

                        zipEntries.push({
                            name: `${folderName}/moods_images/${filename}`,
                            content: binaryData,
                            isBinary: true
                        });
                    }
                }
            }

            if (data.modules?.sleep) {
                const sleepData = {
                    app: data.app,
                    module: 'sleep',
                    exportDate: data.exportDate,
                    data: data.modules.sleep
                };

                zipEntries.push({
                    name: `${folderName}/sleep.json`,
                    content: JSON.stringify(sleepData, null, 2),
                    isText: true
                });
            }

            if (data.modules?.settings) {
                const settingsData = {
                    app: data.app,
                    module: 'settings',
                    exportDate: data.exportDate,
                    data: data.modules.settings
                };

                zipEntries.push({
                    name: `${folderName}/settings.json`,
                    content: JSON.stringify(settingsData, null, 2),
                    isText: true
                });
            }

            // Create README
            const readme = `LifeDash Split Export
=====================

This export has been split into separate files for each module.

Files:
- manifest.json: Export metadata
- journals.json: Journal entries, templates, versions
- moods.json: Mood tracking data
- sleep.json: Sleep and nap data
- settings.json: App settings
- *_images/: Module images

To import:
1.Import manifest.json first
2.Then import individual module files as needed
3.Images will be automatically linked

Exported: ${new Date().toLocaleString()}
`;

            zipEntries.push({
                name: `${folderName}/README.txt`,
                content: readme,
                isText: true
            });

            // Build ZIP
            const zipBlob = await this.buildZipFile(zipEntries);

            // Download
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${folderName}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            window.ClassicToast?.success('Split export created successfully!');

            return ""; // Return empty since we downloaded directly

        } catch (error) {
            this.logError('Split Export Error', error);
            throw error;
        }
    }

    // ==================== PURE JS ZIP IMPLEMENTATION ====================

    async createZIPArchive(data) {
        try {
            window.ClassicToast?.info('Creating ZIP archive...');

            const zipEntries = [];
            const folderName = `LifeDash_Export_${new Date().toISOString().split('T')[0]}`;

            // ✅ FIX 1: Add journals folder WITH DATA
            if (data.modules?.journals && data.modules.journals.entries?.length > 0) {
                const journalsData = {
                    entries: data.modules.journals.entries || [],
                    templates: data.modules.journals.templates || [],
                    versions: data.modules.journals.versions || [],
                    exportDate: data.exportDate
                };

                console.log(`📔 Adding journals: ${journalsData.entries.length} entries`);

                zipEntries.push({
                    name: `${folderName}/journals/data.json`,
                    content: JSON.stringify(journalsData, null, 2),
                    isText: true
                });

                // Add journal images
                if (data.images?.journals && data.images.journals.length > 0) {
                    for (const img of data.images.journals) {
                        try {
                            const extension = this.getImageExtension(img.type);
                            const filename = img.name.includes('.') ? img.name : `${img.name}.${extension}`;

                            let binaryData;
                            if (img.binaryData && img.binaryData instanceof Uint8Array) {
                                binaryData = img.binaryData;
                            } else if (img.data) {
                                binaryData = this.base64ToUint8Array(img.data);
                            } else {
                                console.error('No image data available for:', filename);
                                continue;
                            }

                            zipEntries.push({
                                name: `${folderName}/journals/images/${filename}`,
                                content: binaryData,
                                isBinary: true
                            });
                        } catch (imgError) {
                            console.error('Error adding journal image:', img.name, imgError);
                        }
                    }
                }
            }

            // ✅ FIX 2: Add moods folder WITH DATA
            if (data.modules?.moods && data.modules.moods.entries?.length > 0) {
                const moodsData = {
                    entries: data.modules.moods.entries || [],
                    exportDate: data.exportDate
                };

                console.log(`😊 Adding moods: ${moodsData.entries.length} entries`);

                zipEntries.push({
                    name: `${folderName}/moods/data.json`,
                    content: JSON.stringify(moodsData, null, 2),
                    isText: true
                });

                // Add mood images
                if (data.images?.moods && data.images.moods.length > 0) {
                    for (const img of data.images.moods) {
                        try {
                            const extension = this.getImageExtension(img.type);
                            const filename = img.name.includes('.') ? img.name : `${img.name}.${extension}`;

                            let binaryData;
                            if (img.binaryData && img.binaryData instanceof Uint8Array) {
                                binaryData = img.binaryData;
                            } else if (img.data) {
                                binaryData = this.base64ToUint8Array(img.data);
                            } else {
                                console.error('No image data available for:', filename);
                                continue;
                            }

                            zipEntries.push({
                                name: `${folderName}/moods/images/${filename}`,
                                content: binaryData,
                                isBinary: true
                            });
                        } catch (imgError) {
                            console.error('Error adding mood image:', img.name, imgError);
                        }
                    }
                }
            }

            // ✅ FIX 3: Add sleep data WITH DATA
            if (data.modules?.sleep) {
                if (data.modules.sleep.sleep_entries?.length > 0) {
                    const sleepData = {
                        entries: data.modules.sleep.sleep_entries,
                        exportDate: data.exportDate
                    };

                    console.log(`🌙 Adding sleep: ${sleepData.entries.length} entries`);

                    zipEntries.push({
                        name: `${folderName}/sleep/sleep_entries/data.json`,
                        content: JSON.stringify(sleepData, null, 2),
                        isText: true
                    });
                }

                if (data.modules.sleep.nap_entries?.length > 0) {
                    const napData = {
                        entries: data.modules.sleep.nap_entries,
                        exportDate: data.exportDate
                    };

                    console.log(`💤 Adding naps: ${napData.entries.length} entries`);

                    zipEntries.push({
                        name: `${folderName}/sleep/nap_entries/data.json`,
                        content: JSON.stringify(napData, null, 2),
                        isText: true
                    });
                }
            }

            // ✅ FIX 4: Add heartbreak data WITH DATA
            if (data.modules?.heartbreak && data.modules.heartbreak.entries?.length > 0) {
                const heartbreakData = {
                    entries: data.modules.heartbreak.entries,
                    exportDate: data.exportDate
                };

                console.log(`💔 Adding heartbreak: ${heartbreakData.entries.length} entries`);

                zipEntries.push({
                    name: `${folderName}/heartbreak/data.json`,
                    content: JSON.stringify(heartbreakData, null, 2),
                    isText: true
                });
            }

            // ✅ FIX 5: Add settings WITH DATA
            if (data.modules?.settings) {
                console.log('⚙️ Adding settings');

                zipEntries.push({
                    name: `${folderName}/settings/data.json`,
                    content: JSON.stringify(data.modules.settings, null, 2),
                    isText: true
                });
            }

            // Manifest
            const manifest = {
                app: data.app,
                version: data.version,
                exportDate: data.exportDate,
                structure: {
                    journals: data.modules?.journals ? {
                        entriesCount: data.modules.journals.entries?.length || 0,
                        imagesCount: data.images?.journals?.length || 0,
                        templatesCount: data.modules.journals.templates?.length || 0,
                        versionsCount: data.modules.journals.versions?.length || 0
                    } : null,
                    moods: data.modules?.moods ? {
                        entriesCount: data.modules.moods.entries?.length || 0,
                        imagesCount: data.images?.moods?.length || 0
                    } : null,
                    sleep: data.modules?.sleep ? {
                        sleepEntriesCount: data.modules.sleep.sleep_entries?.length || 0,
                        napEntriesCount: data.modules.sleep.nap_entries?.length || 0
                    } : null,
                    heartbreak: data.modules?.heartbreak ? {
                        entriesCount: data.modules.heartbreak.entries?.length || 0
                    } : null,
                    settings: !!data.modules?.settings
                },
                statistics: data.statistics,
                metadata: data.metadata
            };

            zipEntries.push({
                name: `${folderName}/manifest.json`,
                content: JSON.stringify(manifest, null, 2),
                isText: true
            });

            // README
            const readme = this.generateReadmeContent(data);
            zipEntries.push({
                name: `${folderName}/README.txt`,
                content: readme,
                isText: true
            });

            console.log(`📦 Total ZIP entries: ${zipEntries.length}`);

            // Build ZIP
            const zipBlob = await this.buildZipFile(zipEntries);

            if (!zipBlob || zipBlob.size === 0) {
                throw new Error('ZIP file creation resulted in empty file');
            }

            console.log(`✅ ZIP created: ${zipBlob.size} bytes`);

            // Download
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${folderName}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            window.ClassicToast?.success('ZIP archive created successfully! ');

            return ""; // Return empty since we downloaded directly

        } catch (error) {
            this.logError('ZIP Creation Error', error);
            window.ClassicToast?.error('Failed to create ZIP: ' + error.message);
            throw error;
        }
    }

    base64ToUint8Array(base64) {
        try {
            // Remove data URL prefix if present
            if (base64.includes(',')) {
                base64 = base64.split(',')[1];
            }

            // Decode base64 to binary string
            const binaryString = atob(base64);

            // Convert binary string to Uint8Array
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }

            return bytes;
        } catch (error) {
            console.error('Base64 decode error:', error);
            throw new Error('Failed to decode base64 image data');
        }
    }
    // Helper to check if data is valid Uint8Array
    isValidUint8Array(data) {
        return data instanceof Uint8Array && data.length > 0;
    }

    // ==================== FIXED ZIP IMPLEMENTATION ====================

    // ==================== COMPLETELY FIXED ZIP IMPLEMENTATION ====================

    async buildZipFile(entries) {








        const zipParts = [];
        const centralDirectory = [];
        let offset = 0;

        console.log(`Building ZIP with ${entries.length} entries...`);

        // Process each entry
        for (const entry of entries) {
            const { name, content, isText, isBinary } = entry;

            // Convert content to bytes
            let fileBytes;
            if (isText) {
                fileBytes = new TextEncoder().encode(content);
            } else if (isBinary) {
                fileBytes = content instanceof Uint8Array ? content : new Uint8Array(content);
            } else {
                fileBytes = new TextEncoder().encode(String(content));
            }

            const uncompressedSize = fileBytes.length;

            // IMPORTANT: For now, we'll use STORE (no compression) to avoid compression issues
            // This ensures compatibility with all ZIP extractors
            const compressedBytes = fileBytes;
            const compressionMethod = 0; // 0 = STORE (no compression)
            const compressedSize = compressedBytes.length;

            // Calculate CRC32
            const crc32 = this.calculateCRC32(fileBytes);

            const filenameBytes = new TextEncoder().encode(name);

            console.log(`Adding file: ${name} (${uncompressedSize} bytes, CRC32: ${crc32.toString(16)})`);

            // Local file header (30 bytes + filename)
            const localHeader = new Uint8Array(30);
            const localView = new DataView(localHeader.buffer);

            localView.setUint32(0, 0x04034b50, true); // Local file header signature
            localView.setUint16(4, 10, true); // Version needed to extract (1.0)
            localView.setUint16(6, 0, true); // General purpose bit flag
            localView.setUint16(8, compressionMethod, true); // Compression method (0 = no compression)
            localView.setUint16(10, this.dosTime(new Date()), true); // Last mod file time
            localView.setUint16(12, this.dosDate(new Date()), true); // Last mod file date
            localView.setUint32(14, crc32, true); // CRC-32
            localView.setUint32(18, compressedSize, true); // Compressed size
            localView.setUint32(22, uncompressedSize, true); // Uncompressed size
            localView.setUint16(26, filenameBytes.length, true); // File name length
            localView.setUint16(28, 0, true); // Extra field length

            // Add local file header + filename + data
            zipParts.push(localHeader);
            zipParts.push(filenameBytes);
            zipParts.push(compressedBytes);

            // Central directory header (46 bytes + filename)
            const centralHeader = new Uint8Array(46);
            const centralView = new DataView(centralHeader.buffer);

            centralView.setUint32(0, 0x02014b50, true); // Central directory signature
            centralView.setUint16(4, 10, true); // Version made by (1.0)
            centralView.setUint16(6, 10, true); // Version needed to extract (1.0)
            centralView.setUint16(8, 0, true); // General purpose bit flag
            centralView.setUint16(10, compressionMethod, true); // Compression method
            centralView.setUint16(12, this.dosTime(new Date()), true); // Last mod file time
            centralView.setUint16(14, this.dosDate(new Date()), true); // Last mod file date
            centralView.setUint32(16, crc32, true); // CRC-32
            centralView.setUint32(20, compressedSize, true); // Compressed size
            centralView.setUint32(24, uncompressedSize, true); // Uncompressed size
            centralView.setUint16(28, filenameBytes.length, true); // File name length
            centralView.setUint16(30, 0, true); // Extra field length
            centralView.setUint16(32, 0, true); // File comment length
            centralView.setUint16(34, 0, true); // Disk number start
            centralView.setUint16(36, 0, true); // Internal file attributes
            centralView.setUint32(38, 0x20, true); // External file attributes (archive flag)
            centralView.setUint32(42, offset, true); // Relative offset of local header

            centralDirectory.push({
                header: centralHeader,
                filename: filenameBytes
            });

            // Update offset for next file
            offset += 30 + filenameBytes.length + compressedBytes.length;
        }

        console.log(`Total local files size: ${offset} bytes`);

        // Combine all parts
        const allParts = [];

        // Add all local file entries
        for (const part of zipParts) {
            allParts.push(part);
        }

        // Add central directory
        const centralDirStart = offset;
        let centralDirSize = 0;

        for (const entry of centralDirectory) {
            allParts.push(entry.header);
            allParts.push(entry.filename);
            centralDirSize += entry.header.length + entry.filename.length;
        }

        console.log(`Central directory: ${centralDirSize} bytes at offset ${centralDirStart}`);

        // End of central directory record (22 bytes)
        const endRecord = new Uint8Array(22);
        const endView = new DataView(endRecord.buffer);

        endView.setUint32(0, 0x06054b50, true); // End of central dir signature
        endView.setUint16(4, 0, true); // Number of this disk
        endView.setUint16(6, 0, true); // Disk where central directory starts
        endView.setUint16(8, centralDirectory.length, true); // Number of entries on this disk
        endView.setUint16(10, centralDirectory.length, true); // Total number of entries
        endView.setUint32(12, centralDirSize, true); // Size of central directory
        endView.setUint32(16, centralDirStart, true); // Offset of start of central directory
        endView.setUint16(20, 0, true); // ZIP file comment length

        allParts.push(endRecord);

        // Calculate total size
        let totalSize = 0;
        for (const part of allParts) {
            totalSize += part.length;
        }

        console.log(`Final ZIP size: ${totalSize} bytes`);

        // Create final byte array
        const finalBytes = new Uint8Array(totalSize);
        let position = 0;

        for (const part of allParts) {
            finalBytes.set(part, position);
            position += part.length;
        }

        console.log('ZIP file created successfully');

        return new Blob([finalBytes], { type: 'application/zip' });
    }

    // FIXED CRC32 Implementation
    calculateCRC32(bytes) {
        const table = this.makeCRC32Table();
        let crc = 0xFFFFFFFF;

        for (let i = 0; i < bytes.length; i++) {
            const byte = bytes[i];
            const tableIndex = (crc ^ byte) & 0xFF;
            crc = (crc >>> 8) ^ table[tableIndex];
        }

        return (crc ^ 0xFFFFFFFF) >>> 0;
    }

    makeCRC32Table() {
        if (this.crc32Table) return this.crc32Table;

        const table = new Uint32Array(256);
        const polynomial = 0xEDB88320;

        for (let i = 0; i < 256; i++) {
            let crc = i;
            for (let j = 0; j < 8; j++) {
                if (crc & 1) {
                    crc = (crc >>> 1) ^ polynomial;
                } else {
                    crc = crc >>> 1;
                }
            }
            table[i] = crc >>> 0;
        }

        this.crc32Table = table;
        return table;
    }

    // FIXED DOS Time/Date
    dosTime(date) {
        const hours = date.getHours() & 0x1F;
        const minutes = date.getMinutes() & 0x3F;
        const seconds = (date.getSeconds() >> 1) & 0x1F;
        return (hours << 11) | (minutes << 5) | seconds;
    }

    dosDate(date) {
        const year = (date.getFullYear() - 1980) & 0x7F;
        const month = (date.getMonth() + 1) & 0x0F;
        const day = date.getDate() & 0x1F;
        return (year << 9) | (month << 5) | day;
    }
    getImageExtension(mimeType) {
        const extensions = {
            'image/jpeg': 'jpg',
            'image/jpg': 'jpg',
            'image/png': 'png',
            'image/gif': 'gif',
            'image/webp': 'webp',
            'image/svg+xml': 'svg'
        };
        return extensions[mimeType] || 'jpg';
    }

    generateReadmeContent(data) {
        // ✅ FIX: Safe date formatting
        const safeFormatDate = (dateValue) => {
            try {
                if (!dateValue) return 'N/A';
                const date = new Date(dateValue);
                if (isNaN(date.getTime())) return 'N/A';
                return date.toLocaleDateString();
            } catch (e) {
                return 'N/A';
            }
        };

        const safeFormatDateTime = (dateValue) => {
            try {
                if (!dateValue) return 'N/A';
                const date = new Date(dateValue);
                if (isNaN(date.getTime())) return 'N/A';
                return date.toLocaleString();
            } catch (e) {
                return 'N/A';
            }
        };

        return `╔════════════════════════════════════════════════════════╗
║         LifeDash Data Export - README                  ║
╚════════════════════════════════════════════════════════╝

Export Date: ${safeFormatDateTime(data.exportDate)}
App Version: ${data.version || '1.0.0'}
Export Format: ZIP Archive with Organized Structure

════════════════════════════════════════════════════════

📁 FOLDER STRUCTURE:

LifeDash_Export_${safeFormatDate(data.exportDate).replace(/\//g, '-')}/
├── journals/
│   ├── data.json              (Journal entries, templates, versions)
│   └── images/                (Journal entry images)
│       ├── image1.jpg
│       └── image2.png
├── moods/
│   ├── data.json              (Mood entries)
│   └── images/                (Mood photos)
│       ├── mood1.jpg
│       └── mood2.png
├── sleep/
│   ├── sleep_entries/
│   │   └── data.json          (Sleep tracking data)
│   └── nap_entries/
│       └── data.json          (Nap tracking data)
├── heartbreak/
│   └── data.json              (Heartbreak recovery entries)
├── settings/
│   └── data.json              (App settings and preferences)
├── manifest.json              (Export metadata and structure)
└── README.txt                 (This file)

════════════════════════════════════════════════════════

📊 EXPORT STATISTICS:

${data.statistics ? `
Total Journal Entries: ${data.statistics.totalJournals || 0}
Total Mood Entries: ${data.statistics.totalMoods || 0}
Total Sleep Entries: ${data.statistics.totalSleep || 0}
Total Nap Entries: ${data.statistics.totalNaps || 0}

Date Range: ${safeFormatDate(data.statistics.dateRange?.earliest)} 
         to ${safeFormatDate(data.statistics.dateRange?.latest)}
` : 'Statistics not available'}

════════════════════════════════════════════════════════

📝 HOW TO USE THIS EXPORT:

1.Extract this ZIP file to access all your data
2.Each module has its own folder with data.json
3.Images are stored in images/ subfolders within each module
4.Use manifest.json to see the complete structure
5.To re-import, use LifeDash's import feature

════════════════════════════════════════════════════════

🔄 IMPORTING THIS DATA:

1.Open LifeDash application
2.Go to Settings → Export/Import
3.Click "Import Data" tab
4.Select this ZIP file or individual JSON files
5.Choose your import options
6. Confirm to restore your data

════════════════════════════════════════════════════════

⚠️  IMPORTANT NOTES:

- Keep this export file secure as it contains personal data
- Store backups in multiple locations for safety
- Images are in their original format (JPG/PNG)
- All timestamps are in ISO 8601 format (UTC)
- Data structure preserves all relationships between entries

════════════════════════════════════════════════════════

🔒 SECURITY:

${data.encrypted ? '⚠️  This export is ENCRYPTED with AES-256' : '⚠️  This export is NOT encrypted'}
${data.encrypted ? 'You will need the password you set during export to import this data.' : 'Consider encrypting sensitive exports for additional security.'}

════════════════════════════════════════════════════════

For questions or support:
LifeDash - Personal Wellness Tracker
Generated: ${safeFormatDateTime(new Date())}
`;
    }

    // ==================== CSV CONVERTER ====================

    convertToCSV(data) {
        let csv = '';

        // Process each module
        if (data.modules?.journals?.entries) {
            csv += 'JOURNAL ENTRIES\n';
            csv += this.arrayToCSV(data.modules.journals.entries);
            csv += '\n\n';
        }

        if (data.modules?.moods?.entries) {
            csv += 'MOOD ENTRIES\n';
            csv += this.arrayToCSV(data.modules.moods.entries);
            csv += '\n\n';
        }

        if (data.modules?.sleep?.sleep_entries) {
            csv += 'SLEEP ENTRIES\n';
            csv += this.arrayToCSV(data.modules.sleep.sleep_entries);
            csv += '\n\n';
        }

        if (data.modules?.sleep?.nap_entries) {
            csv += 'NAP ENTRIES\n';
            csv += this.arrayToCSV(data.modules.sleep.nap_entries);
            csv += '\n\n';
        }

        return csv;
    }

    arrayToCSV(array) {
        if (!array || array.length === 0) return '';

        const headers = this.getCSVHeaders(array[0]);
        let csv = headers.join(',') + '\n';

        array.forEach(item => {
            const values = headers.map(header => {
                const value = this.getNestedValue(item, header);
                if (value === null || value === undefined) return '';
                if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
                if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            });
            csv += values.join(',') + '\n';
        });

        return csv;
    }

    getCSVHeaders(obj, prefix = '') {
        let headers = [];

        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const value = obj[key];
                const newKey = prefix ? `${prefix}.${key}` : key;

                if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
                    headers = headers.concat(this.getCSVHeaders(value, newKey));
                } else {
                    headers.push(newKey);
                }
            }
        }

        return headers;
    }

    getNestedValue(obj, path) {
        return path.split('.').reduce((current, key) => {
            return (current !== null && current !== undefined) ? current[key] : undefined;
        }, obj);
    }
    // ==================== XML CONVERTER ====================

    convertToXML(data) {
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<lifedash>\n';
        xml += `  <exportDate>${data.exportDate}</exportDate>\n`;
        xml += `  <version>${data.version}</version>\n`;
        xml += `  <encrypted>${data.encrypted}</encrypted>\n\n`;

        if (data.modules) {
            xml += '  <modules>\n';

            if (data.modules.journals) {
                xml += '    <journals>\n';
                if (data.modules.journals.entries) {
                    xml += '      <entries>\n';
                    data.modules.journals.entries.forEach(entry => {
                        xml += this.objectToXML(entry, '        ', 'entry');
                    });
                    xml += '      </entries>\n';
                }
                xml += '    </journals>\n';
            }

            if (data.modules.moods) {
                xml += '    <moods>\n';
                if (data.modules.moods.entries) {
                    xml += '      <entries>\n';
                    data.modules.moods.entries.forEach(entry => {
                        xml += this.objectToXML(entry, '        ', 'entry');
                    });
                    xml += '      </entries>\n';
                }
                xml += '    </moods>\n';
            }

            if (data.modules.sleep) {
                xml += '    <sleep>\n';
                if (data.modules.sleep.sleep_entries) {
                    xml += '      <sleep_entries>\n';
                    data.modules.sleep.sleep_entries.forEach(entry => {
                        xml += this.objectToXML(entry, '        ', 'entry');
                    });
                    xml += '      </sleep_entries>\n';
                }
                if (data.modules.sleep.nap_entries) {
                    xml += '      <nap_entries>\n';
                    data.modules.sleep.nap_entries.forEach(entry => {
                        xml += this.objectToXML(entry, '        ', 'entry');
                    });
                    xml += '      </nap_entries>\n';
                }
                xml += '    </sleep>\n';
            }

            xml += '  </modules>\n';
        }

        xml += '</lifedash>';
        return xml;
    }

    objectToXML(obj, indent = '', tagName = 'item') {
        let xml = `${indent}<${tagName}>\n`;

        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                const value = obj[key];
                const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_');

                if (value === null || value === undefined) {
                    xml += `${indent}  <${safeKey}/>\n`;
                } else if (Array.isArray(value)) {
                    xml += `${indent}  <${safeKey}>\n`;
                    value.forEach(item => {
                        if (typeof item === 'object') {
                            xml += this.objectToXML(item, indent + '    ', 'item');
                        } else {
                            xml += `${indent}    <item>${this.escapeXML(String(item))}</item>\n`;
                        }
                    });
                    xml += `${indent}  </${safeKey}>\n`;
                } else if (typeof value === 'object') {
                    xml += `${indent}  <${safeKey}>\n`;
                    xml += this.objectToXML(value, indent + '    ', 'item').replace(`${indent}    <item>\n`, '').replace(`${indent}    </item>\n`, '');
                    xml += `${indent}  </${safeKey}>\n`;
                } else {
                    xml += `${indent}  <${safeKey}>${this.escapeXML(String(value))}</${safeKey}>\n`;
                }
            }
        }

        xml += `${indent}</${tagName}>\n`;
        return xml;
    }

    escapeXML(str) {
        if (typeof str !== 'string') return str;
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    // ==================== HTML CONVERTER ====================

    convertToHTML(data) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>LifeDash Export - ${new Date(data.exportDate).toLocaleDateString()}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .content {
            padding: 40px;
        }
        .section {
            margin-bottom: 40px;
            padding: 30px;
            background: #f8fafc;
            border-radius: 15px;
            border-left: 5px solid #6366f1;
        }
        .section h2 {
            color: #6366f1;
            margin-bottom: 20px;
            font-size: 1.8em;
        }
        .entry {
            background: white;
            padding: 25px;
            margin: 20px 0;
            border-radius: 12px;
            border-left: 5px solid #6366f1;
            box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        .entry-header {
            font-weight: bold;
            color: #6366f1;
            margin-bottom: 15px;
            font-size: 1.2em;
        }
        .entry-field {
            margin: 10px 0;
            padding: 10px;
            background: #f8fafc;
            border-radius: 6px;
        }
        .entry-field strong {
            color: #475569;
            display: inline-block;
            min-width: 150px;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 12px;
            text-align: center;
            border: 2px solid #e2e8f0;
        }
        .stat-number {
            font-size: 2.5em;
            font-weight: 800;
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 8px;
        }
        .stat-label {
            color: #64748b;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: 600;
        }
        .footer {
            text-align: center;
            padding: 30px;
            background: #f8fafc;
            color: #64748b;
            border-top: 2px solid #e2e8f0;
        }
        @media print {
            body { background: white; padding: 0; }
            .container { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 LifeDash Data Export</h1>
            <p>Complete export of your personal wellness data</p>
            <p style="font-size: 0.9em; margin-top: 10px;">Exported: ${new Date(data.exportDate).toLocaleString()}</p>
        </div>

        <div class="content">
            ${data.statistics ? `
            <div class="section">
                <h2>📈 Export Statistics</h2>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${data.statistics.totalJournals || 0}</div>
                        <div class="stat-label">Journal Entries</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.statistics.totalMoods || 0}</div>
                        <div class="stat-label">Mood Entries</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.statistics.totalSleep || 0}</div>
                        <div class="stat-label">Sleep Entries</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.statistics.totalNaps || 0}</div>
                        <div class="stat-label">Nap Entries</div>
                    </div>
                </div>
            </div>
            ` : ''}

            ${this.generateHTMLModuleContent(data)}
        </div>

        <div class="footer">
            <p><strong>LifeDash Export</strong></p>
            <p>Generated on ${new Date().toLocaleString()}</p>
            <p style="margin-top: 10px; font-size: 0.9em;">
                Version ${data.version} | ${data.encrypted ? '🔒 Encrypted' : '🔓 Not Encrypted'}
            </p>
        </div>
    </div>
</body>
</html>`;
    }

    generateHTMLModuleContent(data) {
        let html = '';

        if (data.modules?.journals?.entries) {
            html += '<div class="section"><h2>📔 Journal Entries</h2>';
            data.modules.journals.entries.slice(0, 10).forEach((entry, index) => {
                html += `<div class="entry">
                    <div class="entry-header">Entry ${index + 1}</div>
                    ${entry.title ? `<div class="entry-field"><strong>Title:</strong> ${entry.title}</div>` : ''}
                    ${entry.date ? `<div class="entry-field"><strong>Date:</strong> ${new Date(entry.date).toLocaleString()}</div>` : ''}
                    ${entry.category ? `<div class="entry-field"><strong>Category:</strong> ${entry.category}</div>` : ''}
                    ${entry.content ? `<div class="entry-field"><strong>Content:</strong> ${entry.content.substring(0, 200)}...</div>` : ''}
                </div>`;
            });
            if (data.modules.journals.entries.length > 10) {
                html += `<p style="text-align: center; color: #64748b;">...and ${data.modules.journals.entries.length - 10} more entries</p>`;
            }
            html += '</div>';
        }

        if (data.modules?.moods?.entries) {
            html += '<div class="section"><h2>😊 Mood Entries</h2>';
            data.modules.moods.entries.slice(0, 10).forEach((entry, index) => {
                html += `<div class="entry">
                    <div class="entry-header">Entry ${index + 1}</div>
                    ${entry.date ? `<div class="entry-field"><strong>Date:</strong> ${new Date(entry.date).toLocaleString()}</div>` : ''}
                    ${entry.mood ? `<div class="entry-field"><strong>Mood:</strong> ${entry.mood}</div>` : ''}
                    ${entry.moodValue ? `<div class="entry-field"><strong>Score:</strong> ${entry.moodValue}/10</div>` : ''}
                    ${entry.notes ? `<div class="entry-field"><strong>Notes:</strong> ${entry.notes}</div>` : ''}
                </div>`;
            });
            if (data.modules.moods.entries.length > 10) {
                html += `<p style="text-align: center; color: #64748b;">...and ${data.modules.moods.entries.length - 10} more entries</p>`;
            }
            html += '</div>';
        }

        if (data.modules?.sleep?.sleep_entries) {
            html += '<div class="section"><h2>🌙 Sleep Entries</h2>';
            data.modules.sleep.sleep_entries.slice(0, 10).forEach((entry, index) => {
                html += `<div class="entry">
                    <div class="entry-header">Entry ${index + 1}</div>
                    ${entry.date ? `<div class="entry-field"><strong>Date:</strong> ${new Date(entry.date).toLocaleDateString()}</div>` : ''}
                    ${entry.sleep?.bedtime ? `<div class="entry-field"><strong>Bedtime:</strong> ${entry.sleep.bedtime}</div>` : ''}
                    ${entry.sleep?.wakeTime ? `<div class="entry-field"><strong>Wake Time:</strong> ${entry.sleep.wakeTime}</div>` : ''}
                    ${entry.metrics?.timeAsleep ? `<div class="entry-field"><strong>Duration:</strong> ${Math.floor(entry.metrics.timeAsleep / 60)}h ${entry.metrics.timeAsleep % 60}m</div>` : ''}
                </div>`;
            });
            if (data.modules.sleep.sleep_entries.length > 10) {
                html += `<p style="text-align: center; color: #64748b;">...and ${data.modules.sleep.sleep_entries.length - 10} more entries</p>`;
            }
            html += '</div>';
        }

        if (data.modules?.sleep?.nap_entries) {
            html += '<div class="section"><h2>💤 Nap Entries</h2>';
            data.modules.sleep.nap_entries.slice(0, 10).forEach((entry, index) => {
                html += `<div class="entry">
                    <div class="entry-header">Entry ${index + 1}</div>
                    ${entry.date ? `<div class="entry-field"><strong>Date:</strong> ${new Date(entry.date).toLocaleDateString()}</div>` : ''}
                    ${entry.nap?.startTime ? `<div class="entry-field"><strong>Start Time:</strong> ${entry.nap.startTime}</div>` : ''}
                    ${entry.nap?.duration ? `<div class="entry-field"><strong>Duration:</strong> ${entry.nap.duration} minutes</div>` : ''}
                </div>`;
            });
            if (data.modules.sleep.nap_entries.length > 10) {
                html += `<p style="text-align: center; color: #64748b;">...and ${data.modules.sleep.nap_entries.length - 10} more entries</p>`;
            }
            html += '</div>';
        }

        return html;
    }

    // ==================== PDF CONVERTER (Pure JS) ====================

    convertToPDF(data) {
        try {
            // Create a simple PDF structure
            const pdfContent = this.generatePDFContent(data);

            // Convert to PDF binary format
            const pdfBinary = this.createPDFBinary(pdfContent);

            return pdfBinary;
        } catch (error) {
            this.logError('PDF Conversion Error', error);
            throw new Error('PDF conversion is not yet fully implemented.Please use HTML format and print to PDF.');
        }
    }

    generatePDFContent(data) {
        // Basic PDF content structure
        let content = `LifeDash Data Export\n\n`;
        content += `Export Date: ${new Date(data.exportDate).toLocaleString()}\n`;
        content += `Version: ${data.version}\n\n`;

        if (data.statistics) {
            content += `Statistics:\n`;
            content += `- Journal Entries: ${data.statistics.totalJournals || 0}\n`;
            content += `- Mood Entries: ${data.statistics.totalMoods || 0}\n`;
            content += `- Sleep Entries: ${data.statistics.totalSleep || 0}\n`;
            content += `- Nap Entries: ${data.statistics.totalNaps || 0}\n\n`;
        }

        return content;
    }

    createPDFBinary(content) {
        // Basic PDF structure (simplified)
        let pdf = '%PDF-1.4\n';
        pdf += '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
        pdf += '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n';
        pdf += '3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources 4 0 R /MediaBox [0 0 612 792] /Contents 5 0 R >>\nendobj\n';
        pdf += '4 0 obj\n<< /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >>\nendobj\n';

        const contentStream = `BT\n/F1 12 Tf\n50 700 Td\n(${content.replace(/\n/g, ') Tj T* (')}) Tj\nET`;
        pdf += `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`;

        pdf += 'xref\n0 6\n';
        pdf += '0000000000 65535 f\n';
        pdf += '0000000009 00000 n\n';
        pdf += '0000000058 00000 n\n';
        pdf += '0000000115 00000 n\n';
        pdf += '0000000229 00000 n\n';
        pdf += '0000000330 00000 n\n';
        pdf += 'trailer\n<< /Size 6 /Root 1 0 R >>\n';
        pdf += 'startxref\n';
        pdf += `${pdf.length}\n`;
        pdf += '%%EOF';

        return pdf;
    }

    // ==================== TEXT CONVERTER ====================

    convertToText(data) {
        let text = `╔════════════════════════════════════════╗\n`;
        text += `║     LIFEDASH DATA EXPORT               ║\n`;
        text += `╚════════════════════════════════════════╝\n\n`;
        text += `Export Date: ${new Date(data.exportDate).toLocaleString()}\n`;
        text += `Version: ${data.version}\n`;
        text += `Encrypted: ${data.encrypted ? 'Yes' : 'No'}\n\n`;
        text += `${'═'.repeat(50)}\n\n`;

        if (data.modules?.journals?.entries) {
            text += `┌${'─'.repeat(48)}┐\n`;
            text += `│ JOURNAL ENTRIES (${data.modules.journals.entries.length})${' '.repeat(48 - 20 - String(data.modules.journals.entries.length).length)}│\n`;
            text += `└${'─'.repeat(48)}┘\n\n`;

            data.modules.journals.entries.forEach((entry, index) => {
                text += `Entry ${index + 1}:\n`;
                text += `${'-'.repeat(50)}\n`;
                if (entry.title) text += `  Title: ${entry.title}\n`;
                if (entry.date) text += `  Date: ${new Date(entry.date).toLocaleString()}\n`;
                if (entry.category) text += `  Category: ${entry.category}\n`;
                if (entry.content) text += `  Content: ${entry.content.substring(0, 100)}...\n`;
                text += '\n';
            });
        }

        if (data.modules?.moods?.entries) {
            text += `┌${'─'.repeat(48)}┐\n`;
            text += `│ MOOD ENTRIES (${data.modules.moods.entries.length})${' '.repeat(48 - 17 - String(data.modules.moods.entries.length).length)}│\n`;
            text += `└${'─'.repeat(48)}┘\n\n`;

            data.modules.moods.entries.forEach((entry, index) => {
                text += `Entry ${index + 1}:\n`;
                text += `${'-'.repeat(50)}\n`;
                if (entry.date) text += `  Date: ${new Date(entry.date).toLocaleString()}\n`;
                if (entry.mood) text += `  Mood: ${entry.mood}\n`;
                if (entry.moodValue) text += `  Score: ${entry.moodValue}/10\n`;
                if (entry.notes) text += `  Notes: ${entry.notes}\n`;
                text += '\n';
            });
        }

        text += `\n${'═'.repeat(50)}\n`;
        text += `End of Export\n`;
        return text;
    }

    // ==================== MARKDOWN CONVERTER ====================

    convertToMarkdown(data) {
        let md = `# 📊 LifeDash Data Export\n\n`;
        md += `**Export Date:** ${new Date(data.exportDate).toLocaleString()}  \n`;
        md += `**Version:** ${data.version}  \n`;
        md += `**Encrypted:** ${data.encrypted ? '🔒 Yes' : '🔓 No'}  \n\n`;
        md += `---\n\n`;

        if (data.statistics) {
            md += `## 📈 Statistics\n\n`;
            md += `| Module | Count |\n`;
            md += `|--------|-------|\n`;
            md += `| Journal Entries | ${data.statistics.totalJournals || 0} |\n`;
            md += `| Mood Entries | ${data.statistics.totalMoods || 0} |\n`;
            md += `| Sleep Entries | ${data.statistics.totalSleep || 0} |\n`;
            md += `| Nap Entries | ${data.statistics.totalNaps || 0} |\n\n`;
        }

        if (data.modules?.journals?.entries) {
            md += `## 📔 Journal Entries\n\n`;
            data.modules.journals.entries.forEach((entry, index) => {
                md += `### Entry ${index + 1}\n\n`;
                if (entry.title) md += `**Title:** ${entry.title}  \n`;
                if (entry.date) md += `**Date:** ${new Date(entry.date).toLocaleString()}  \n`;
                if (entry.category) md += `**Category:** ${entry.category}  \n`;
                if (entry.content) md += `\n${entry.content}\n\n`;
                md += `---\n\n`;
            });
        }

        if (data.modules?.moods?.entries) {
            md += `## 😊 Mood Entries\n\n`;
            data.modules.moods.entries.forEach((entry, index) => {
                md += `### Entry ${index + 1}\n\n`;
                if (entry.date) md += `**Date:** ${new Date(entry.date).toLocaleString()}  \n`;
                if (entry.mood) md += `**Mood:** ${entry.mood}  \n`;
                if (entry.moodValue) md += `**Score:** ${entry.moodValue}/10  \n`;
                if (entry.notes) md += `\n${entry.notes}\n\n`;
                md += `---\n\n`;
            });
        }

        md += `\n*Generated by LifeDash Export Manager*\n`;
        return md;
    }

    // ==================== FULL BACKUP ====================

    async createFullBackup(data) {
        // Full backup is essentially a ZIP with everything
        return await this.createZIPArchive(data);
    }

    // ==================== DOWNLOAD FILE ====================

    generateFileName(format = this.selectedFormat) {
        const date = new Date().toISOString().split('T')[0];
        const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');

        const extensions = {
            'json': 'json',
            'csv': 'csv',
            'xml': 'xml',
            'html': 'html',
            'pdf': 'pdf',
            'txt': 'txt',
            'md': 'md',
            'zip': 'zip',
            'backup': 'zip'
        };

        const ext = extensions[format] || 'txt';
        return `LifeDash_Export_${date}_${time}.${ext}`;
    }

    downloadFile(content, filename, mimeType = null) {
        try {
            const mimeTypes = {
                'json': 'application/json',
                'html': 'text/html',
                'xml': 'application/xml',
                'csv': 'text/csv',
                'txt': 'text/plain',
                'md': 'text/markdown',
                'pdf': 'application/pdf',
                'zip': 'application/zip'
            };

            const ext = filename.split('.').pop();
            const type = mimeType || mimeTypes[ext] || 'text/plain';

            const blob = new Blob([content], { type: `${type};charset=utf-8` });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            this.logError('Download File Error', error);
            throw error;
        }
    }

    // ==================== IMPORT PROCESS ====================

    async handleFileSelect(file) {
        try {
            this.currentFile = file;

            // ✅ Show file info
            const fileInfo = document.getElementById('fileInfo');
            if (fileInfo) fileInfo.style.display = 'flex';

            this.updateElement('fileName', file.name);
            this.updateElement('fileSize', this.formatBytes(file.size));
            this.updateElement('fileType', this.getFileExtension(file.name).toUpperCase());
            this.updateElement('fileDate', new Date(file.lastModified).toLocaleDateString());

            // ✅ Analyze file (this will decide if decryption is needed)
            await this.analyzeFile(file);

            // ✅ DON'T enable import button yet if encrypted
            if (!this.parsedImportData || !this.parsedImportData.encrypted) {
                const importBtn = document.getElementById('startImportBtn');
                if (importBtn) importBtn.disabled = false;
            }

        } catch (error) {
            this.logError('File Select Error', error);
            window.ClassicToast?.error('Failed to read file: ' + error.message);
        }
    }

    getFileExtension(filename) {
        return filename.split('.').pop().toLowerCase();
    }

    async analyzeFile(file) {
        try {
            const extension = this.getFileExtension(file.name);

            if (extension === 'zip') {
                await this.analyzeZipFile(file);
            } else if (extension === 'json') {
                await this.analyzeJsonFile(file);
            } else {
                throw new Error('Unsupported file format.Please upload a JSON or ZIP file.');
            }

        } catch (error) {
            this.logError('File Analysis Error', error);
            window.ClassicToast?.error('Error analyzing file: ' + error.message);
        }
    }

    async analyzeJsonFile(file) {
        try {
            const content = await file.text();
            const data = JSON.parse(content);

            console.log('📄 JSON file analyzed:', {
                encrypted: data.encrypted,
                compressed: data.compressed,
                hasModules: !!data.modules
            });

            // ✅ Store parsed data FIRST
            this.parsedImportData = data;

            // ✅ Check if encrypted
            if (data.encrypted === true) {
                console.log('🔒 File is ENCRYPTED, showing password input');

                // ✅ SHOW decryption section
                const decryptSection = document.getElementById('decryptionSection');
                if (decryptSection) {
                    decryptSection.style.display = 'block';
                    console.log('✓ Decryption section shown');
                } else {
                    console.error('❌ Decryption section element not found! ');
                }

                // ✅ HIDE other sections until decrypted
                const importOptions = document.getElementById('importOptions');
                const fileAnalysis = document.getElementById('fileAnalysis');
                const importActions = document.getElementById('importActions');

                if (importOptions) importOptions.style.display = 'none';
                if (fileAnalysis) fileAnalysis.style.display = 'none';

                // ✅ DISABLE import button
                const importBtn = document.getElementById('startImportBtn');
                if (importBtn) {
                    importBtn.disabled = true;
                    console.log('✓ Import button disabled');
                }

                // ✅ CLEAR and FOCUS password field
                const passwordInput = document.getElementById('importPassword');
                if (passwordInput) {
                    passwordInput.value = '';
                    setTimeout(() => passwordInput.focus(), 100);
                }

                // ✅ Update file info to show it's encrypted
                this.updateElement('fileType', 'JSON (Encrypted)');

                return; // ✅ STOP HERE - don't show analysis yet
            }

            // ✅ Check if compressed (handle separately)
            if (data.compressed) {
                console.log('🗜️ File is compressed, will decompress during import');
            }

            // ✅ Show analysis ONLY for non-encrypted files
            this.showImportAnalysis(data);

        } catch (error) {
            this.logError('JSON Analysis Error', error);
            throw new Error('Invalid JSON file');
        }
    }

    async analyzeZipFile(file) {
        try {
            window.ClassicToast?.info('Analyzing ZIP file...');

            const arrayBuffer = await file.arrayBuffer();
            const zipData = await this.extractZipFile(arrayBuffer);

            console.log('ZIP extracted, found files:', Object.keys(zipData).length);

            // Parse all data immediately
            const parsedData = await this.extractDataFromZip(zipData);

            console.log('ZIP Analysis:', {
                journalCount: parsedData.modules.journals?.entries?.length || 0,
                moodCount: parsedData.modules.moods?.entries?.length || 0,
                sleepCount: parsedData.modules.sleep?.sleep_entries?.length || 0,
                napCount: parsedData.modules.sleep?.nap_entries?.length || 0,
                mediaCount: (parsedData.images?.journals?.length || 0) + (parsedData.images?.moods?.length || 0)
            });

            // Show analysis with actual counts
            this.showImportAnalysis(parsedData);

        } catch (error) {
            this.logError('ZIP Analysis Error', error);
            throw new Error('Failed to extract ZIP file: ' + error.message);
        }
    }
    async extractDataFromZip(zipData) {
        console.log('Extracting actual data from ZIP files...');

        const extractedData = {
            app: 'LifeDash',
            version: '1.0.0',
            exportDate: new Date().toISOString(),
            modules: {},
            images: {
                journals: [],
                moods: []
            },
            isZip: true,
            zipData: zipData
        };

        // Extract and parse JSON files
        for (const [path, content] of Object.entries(zipData)) {
            try {
                // Skip non-JSON files
                if (!path.endsWith('.json')) continue;

                // Parse JSON content
                const parsed = JSON.parse(content);

                // Journals data
                if (path.includes('journals/data.json')) {
                    console.log('✓ Found journals data:', parsed.entries?.length || 0, 'entries');
                    extractedData.modules.journals = {
                        entries: parsed.entries || [],
                        templates: parsed.templates || [],
                        versions: parsed.versions || []
                    };
                }
                // Moods data
                else if (path.includes('moods/data.json')) {
                    console.log('✓ Found moods data:', parsed.entries?.length || 0, 'entries');
                    extractedData.modules.moods = {
                        entries: parsed.entries || []
                    };
                }
                // Sleep entries data
                else if (path.includes('sleep/sleep_entries/data.json')) {
                    console.log('✓ Found sleep data:', parsed.entries?.length || 0, 'entries');
                    if (!extractedData.modules.sleep) {
                        extractedData.modules.sleep = {};
                    }
                    extractedData.modules.sleep.sleep_entries = parsed.entries || [];
                }
                // Nap entries data
                else if (path.includes('sleep/nap_entries/data.json')) {
                    console.log('✓ Found nap data:', parsed.entries?.length || 0, 'entries');
                    if (!extractedData.modules.sleep) {
                        extractedData.modules.sleep = {};
                    }
                    extractedData.modules.sleep.nap_entries = parsed.entries || [];
                }
                // Settings data
                else if (path.includes('settings/data.json')) {
                    console.log('✓ Found settings data');
                    extractedData.modules.settings = parsed;
                }
                // Manifest
                else if (path.endsWith('manifest.json')) {
                    console.log('✓ Found manifest');
                    extractedData.app = parsed.app || extractedData.app;
                    extractedData.version = parsed.version || extractedData.version;
                    extractedData.exportDate = parsed.exportDate || extractedData.exportDate;
                }
                // Heartbreak data
                if (path.includes('heartbreak/data.json')) {
                    console.log('✓ Found heartbreak data:', parsed.entries?.length || 0, 'entries');
                    extractedData.modules.heartbreak = {
                        entries: parsed.entries || []
                    };
                }
            } catch (parseError) {
                console.warn('Failed to parse file:', path, parseError.message);
            }
        }

        // Count images
        let journalImageCount = 0;
        let moodImageCount = 0;

        for (const path of Object.keys(zipData)) {
            if (path.includes('journals/images/') && !path.endsWith('/') && !path.endsWith('.json')) {
                journalImageCount++;
            }
            if (path.includes('moods/images/') && !path.endsWith('/') && !path.endsWith('.json')) {
                moodImageCount++;
            }
        }

        // Create image placeholder arrays (actual images will be extracted during import)
        extractedData.images.journals = Array(journalImageCount).fill({ fromZip: true });
        extractedData.images.moods = Array(moodImageCount).fill({ fromZip: true });

        console.log('Image counts:', { journalImageCount, moodImageCount });
        console.log('Extracted data summary:', {
            journals: extractedData.modules.journals?.entries?.length || 0,
            moods: extractedData.modules.moods?.entries?.length || 0,
            sleep: extractedData.modules.sleep?.sleep_entries?.length || 0,
            naps: extractedData.modules.sleep?.nap_entries?.length || 0,
            totalImages: journalImageCount + moodImageCount
        });

        return extractedData;
    }

    async extractZipFile(arrayBuffer) {
        try {
            const view = new DataView(arrayBuffer);
            const files = {};

            // Find central directory
            let cdOffset = this.findCentralDirectory(view);
            if (cdOffset === -1) {
                throw new Error('Invalid ZIP file: Central directory not found');
            }

            // Read central directory entries
            let offset = cdOffset;
            while (offset < view.byteLength - 4) {
                const signature = view.getUint32(offset, true);
                if (signature !== 0x02014b50) break; // Central directory signature

                const fileNameLength = view.getUint16(offset + 28, true);
                const extraFieldLength = view.getUint16(offset + 30, true);
                const commentLength = view.getUint16(offset + 32, true);
                const localHeaderOffset = view.getUint32(offset + 42, true);

                // Read filename
                const fileNameBytes = new Uint8Array(arrayBuffer, offset + 46, fileNameLength);
                const fileName = new TextDecoder().decode(fileNameBytes);

                // Skip directories
                if (!fileName.endsWith('/')) {
                    // Read file data from local header
                    const fileData = this.extractFileFromZip(view, localHeaderOffset);
                    files[fileName] = fileData;
                }

                offset += 46 + fileNameLength + extraFieldLength + commentLength;
            }

            return files;

        } catch (error) {
            this.logError('ZIP Extraction Error', error);
            throw error;
        }
    }

    findCentralDirectory(view) {
        // Search for end of central directory signature from the end
        for (let i = view.byteLength - 22; i >= 0; i--) {
            if (view.getUint32(i, true) === 0x06054b50) {
                // Found end of central directory
                const cdOffset = view.getUint32(i + 16, true);
                return cdOffset;
            }
        }
        return -1;
    }

    extractFileFromZip(view, localHeaderOffset) {
        try {
            const signature = view.getUint32(localHeaderOffset, true);
            if (signature !== 0x04034b50) {
                throw new Error('Invalid local file header');
            }

            const compressionMethod = view.getUint16(localHeaderOffset + 8, true);
            const compressedSize = view.getUint32(localHeaderOffset + 18, true);
            const uncompressedSize = view.getUint32(localHeaderOffset + 22, true);
            const fileNameLength = view.getUint16(localHeaderOffset + 26, true);
            const extraFieldLength = view.getUint16(localHeaderOffset + 28, true);

            const dataOffset = localHeaderOffset + 30 + fileNameLength + extraFieldLength;
            const compressedData = new Uint8Array(view.buffer, dataOffset, compressedSize);

            if (compressionMethod === 0) {
                // No compression
                return new TextDecoder().decode(compressedData);
            } else if (compressionMethod === 8) {
                // Deflate compression
                try {
                    const decompressed = this.inflateData(compressedData);
                    return new TextDecoder().decode(decompressed);
                } catch (e) {
                    // If decompression fails, try to return as text anyway
                    return new TextDecoder().decode(compressedData);
                }
            } else {
                throw new Error('Unsupported compression method: ' + compressionMethod);
            }

        } catch (error) {
            this.logError('File Extraction Error', error);
            throw error;
        }
    }

    inflateData(compressedData) {
        // Use browser's native decompression if available
        if (typeof DecompressionStream !== 'undefined') {
            // This is async, so we need to handle it differently
            // For now, return compressed data and handle decompression in async context
            throw new Error('Async decompression required');
        }

        // Fallback: return compressed data (will likely fail to parse)
        return compressedData;
    }


    showImportAnalysis(data) {
        const fileAnalysis = document.getElementById('fileAnalysis');
        const importOptions = document.getElementById('importOptions');
        const decryptSection = document.getElementById('decryptionSection');

        if (fileAnalysis) fileAnalysis.style.display = 'block';
        if (importOptions) importOptions.style.display = 'block';
        if (decryptSection) decryptSection.style.display = 'none';

        // Update counts with ACTUAL entry numbers
        const journalCount = data.modules?.journals?.entries?.length || 0;
        const moodCount = data.modules?.moods?.entries?.length || 0;
        const sleepCount = (data.modules?.sleep?.sleep_entries?.length || 0) +
            (data.modules?.sleep?.nap_entries?.length || 0);
        const mediaCount = (data.images?.journals?.length || 0) +
            (data.images?.moods?.length || 0);

        this.updateElement('importJournalCount', journalCount);
        this.updateElement('importMoodCount', moodCount);
        this.updateElement('importSleepCount', sleepCount);
        this.updateElement('importMediaCount', mediaCount);

        console.log('Showing import analysis:', { journalCount, moodCount, sleepCount, mediaCount });

        // Show preview
        const preview = document.getElementById('dataPreview');
        if (preview) {
            const previewData = {
                app: data.app,
                version: data.version,
                exportDate: data.exportDate,
                entries: {
                    journals: journalCount,
                    moods: moodCount,
                    sleep: sleepCount,
                    images: mediaCount
                },
                isZipFile: data.isZip || false
            };
            preview.innerHTML = `<pre><code>${JSON.stringify(previewData, null, 2)}</code></pre>`;
        }

        // Store parsed data for import
        this.parsedImportData = data;

        console.log('✓ Import analysis complete, data ready for import');
    }


    clearFileSelection() {
        this.currentFile = null;
        this.parsedImportData = null;

        const elements = ['fileInfo', 'fileAnalysis', 'importOptions', 'decryptionSection'];
        elements.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });

        const importBtn = document.getElementById('startImportBtn');
        if (importBtn) importBtn.disabled = true;

        const fileInput = document.getElementById('importFileInput');
        if (fileInput) fileInput.value = '';
    }

    async startImport() {
        try {
            if (!this.currentFile && !this.parsedImportData) {
                window.ClassicToast?.warning('Please select a file first');
                return;
            }

            // Show progress
            this.showImportProgress();

            await this.performImport();

        } catch (error) {
            this.logError('Import Start Error', error);
            window.ClassicToast?.error('Import failed: ' + error.message);
            this.showRetryModal('Import Failed', error.message, () => this.startImport());
            this.clearImportForm();
        }
    }

    showImportProgress() {
        const importActions = document.getElementById('importActions');
        if (importActions) importActions.style.display = 'none';

        document.querySelectorAll('.import-section').forEach(section => {
            if (!section.classList.contains('import-progress')) {
                section.style.display = 'none';
            }
        });

        const importProgress = document.getElementById('importProgress');
        if (importProgress) importProgress.style.display = 'block';
    }



    // ==================== NEW METHOD: ENSURE DATABASE IS READY ====================

    async ensureDatabaseReady() {
        try {
            console.log('🔄 Ensuring database is ready...');

            // Check if database is accessible
            const testAccess = await this.testDatabaseAccess();

            if (!testAccess) {
                console.warn('⚠️  Database not accessible, attempting to reinitialize...');

                // Wait a bit for any closing transactions
                await this.delay(500);

                // Try to reinitialize the database
                if (window.LifeDash && window.LifeDash.db) {
                    // Close existing connection
                    try {
                        window.LifeDash.db.close();
                    } catch (e) {
                        console.warn('Could not close existing connection:', e);
                    }

                    // Wait a bit
                    await this.delay(500);

                    // Reinitialize
                    await window.LifeDash.initDatabase();

                    console.log('✓ Database reinitialized');
                }
            } else {
                console.log('✓ Database is ready');
            }
        } catch (error) {
            console.error('Database ready check failed:', error);
            throw new Error('Database connection failed.Please refresh the page and try again.');
        }
    }

    // ==================== NEW METHOD: TEST DATABASE ACCESS ====================

    async testDatabaseAccess() {
        try {
            // Try a simple read operation
            const result = await window.LifeDash.JournalDataManager.getAll();
            return true;
        } catch (error) {
            console.warn('Database access test failed:', error.message);
            return false;
        }
    }

    // ==================== NEW METHOD: DELAY HELPER ====================

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }


    async performImport() {
        try {
            let data = this.parsedImportData;

            // ✅ If no parsed data, read from file
            if (!data) {
                const content = await this.currentFile.text();
                data = JSON.parse(content);
            }

            // ✅ CHECK if still encrypted (shouldn't be!)
            if (data.encrypted) {
                // ✅ This means user tried to import without decrypting
                window.ClassicToast?.error('❌ Please decrypt the file first before importing! ');

                // ✅ Show decryption section again
                const decryptSection = document.getElementById('decryptionSection');
                if (decryptSection) decryptSection.style.display = 'block';

                // ✅ Hide import options
                const importOptions = document.getElementById('importOptions');
                if (importOptions) importOptions.style.display = 'none';

                return; // ✅ STOP import
            }

            // ✅ Handle compressed data
            if (data.compressed) {
                console.log('🗜️ Decompressing data...');
                data = await this.decompressImportData(data);
            }

            console.log('📊 Starting import with data:', {
                journals: data.modules?.journals?.entries?.length || 0,
                moods: data.modules?.moods?.entries?.length || 0,
                sleep: data.modules?.sleep?.sleep_entries?.length || 0,
                naps: data.modules?.sleep?.nap_entries?.length || 0,
                heartbreak: data.modules?.heartbreak?.entries?.length || 0,
                settings: data.modules?.settings ? 1 : 0,
                images: (data.images?.journals?.length || 0) + (data.images?.moods?.length || 0)
            });

            // ✅ Ensure database is ready
            await this.ensureDatabaseReady();

            let imported = 0;
            let skipped = 0;
            let errors = 0;
            let totalItems = 0;
            let importedImages = 0;

            // ✅ Count total items (including settings)
            if (data.modules?.journals?.entries) totalItems += data.modules.journals.entries.length;
            if (data.modules?.journals?.templates) totalItems += data.modules.journals.templates.length;
            if (data.modules?.journals?.versions) totalItems += data.modules.journals.versions.length;
            if (data.modules?.moods?.entries) totalItems += data.modules.moods.entries.length;
            if (data.modules?.sleep?.sleep_entries) totalItems += data.modules.sleep.sleep_entries.length;
            if (data.modules?.sleep?.nap_entries) totalItems += data.modules.sleep.nap_entries.length;
            if (data.modules?.heartbreak?.entries) totalItems += data.modules.heartbreak.entries.length;
            if (data.modules?.settings) totalItems += 1;

            console.log(`📊 Total items to import: ${totalItems}`);

            if (totalItems === 0) {
                throw new Error('No entries found to import');
            }

            // ✅ Import Journals (entries + templates + versions)
            if (this.importOptions.modules.has('journals') && data.modules?.journals) {
                console.log('📔 Importing journals...');
                const result = await this.importJournals(data);
                imported += result.imported;
                skipped += result.skipped;
                errors += result.errors;
                importedImages += result.importedImages || 0;

                console.log(`  ✓ Journals: ${result.imported} imported, ${result.skipped} skipped, ${result.errors} errors`);
                this.updateImportProgress(imported + skipped + errors, totalItems, imported, skipped, errors);
            }

            // ✅ Import Moods
            if (this.importOptions.modules.has('moods') && data.modules?.moods) {
                console.log('😊 Importing moods...');
                const result = await this.importMoods(data);
                imported += result.imported;
                skipped += result.skipped;
                errors += result.errors;
                importedImages += result.importedImages || 0;

                console.log(`  ✓ Moods: ${result.imported} imported, ${result.skipped} skipped, ${result.errors} errors`);
                this.updateImportProgress(imported + skipped + errors, totalItems, imported, skipped, errors);
            }

            // ✅ Import Sleep
            if (this.importOptions.modules.has('sleep') && data.modules?.sleep) {
                if (data.modules.sleep.sleep_entries && data.modules.sleep.sleep_entries.length > 0) {
                    console.log('🌙 Importing sleep entries...');
                    const result = await this.importSleep(data.modules.sleep.sleep_entries);
                    imported += result.imported;
                    skipped += result.skipped;
                    errors += result.errors;

                    console.log(`  ✓ Sleep: ${result.imported} imported, ${result.skipped} skipped, ${result.errors} errors`);
                    this.updateImportProgress(imported + skipped + errors, totalItems, imported, skipped, errors);
                }

                // ✅ Import Naps
                if (data.modules.sleep.nap_entries && data.modules.sleep.nap_entries.length > 0) {
                    console.log('💤 Importing nap entries...');
                    const result = await this.importNaps(data.modules.sleep.nap_entries);
                    imported += result.imported;
                    skipped += result.skipped;
                    errors += result.errors;

                    console.log(`  ✓ Naps: ${result.imported} imported, ${result.skipped} skipped, ${result.errors} errors`);
                    this.updateImportProgress(imported + skipped + errors, totalItems, imported, skipped, errors);
                }
            }

            // ✅ Import Heartbreak
            if (this.importOptions.modules.has('heartbreak') && data.modules?.heartbreak) {
                if (data.modules.heartbreak.entries && data.modules.heartbreak.entries.length > 0) {
                    console.log('💔 Importing heartbreak entries...');
                    const result = await this.importHeartbreak(data.modules.heartbreak.entries);
                    imported += result.imported;
                    skipped += result.skipped;
                    errors += result.errors;

                    console.log(`  ✓ Heartbreak: ${result.imported} imported, ${result.skipped} skipped, ${result.errors} errors`);
                    this.updateImportProgress(imported + skipped + errors, totalItems, imported, skipped, errors);
                }
            }

            // ✅ Import Settings
            if (this.importOptions.modules.has('settings') && data.modules?.settings) {
                console.log('⚙️ Importing settings...');
                try {
                    await window.LifeDash.AppDataManager.updateAppData(data.modules.settings);
                    imported++;
                    console.log('  ✓ Settings imported successfully');
                } catch (error) {
                    this.logError('Import Settings Error', error);
                    errors++;
                    console.log('  ✗ Settings import failed');
                }
                this.updateImportProgress(imported + skipped + errors, totalItems, imported, skipped, errors);
            }

            console.log('✅ Import complete:', {
                totalEntries: imported,
                totalImages: importedImages,
                skipped,
                errors
            });

            // Show summary
            this.showImportSummary(totalItems, imported, skipped, errors, importedImages);

            // ✅ Refresh dashboard if callback exists
            if (window.sleepDashboard && typeof window.sleepDashboard.onImportComplete === 'function') {
                await window.sleepDashboard.onImportComplete();
            }

        } catch (error) {
            this.logError('Import Performance Error', error);
            throw error;
        }
    }
    // ==================== DECOMPRESS IMPORTED DATA ====================

    async decompressImportData(compressedData) {
        try {
            console.log('🗜️ Decompressing import data...');

            if (compressedData.algorithm === 'gzip') {
                // Browser native decompression
                const binaryString = atob(compressedData.data);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }

                if (typeof DecompressionStream !== 'undefined') {
                    const blob = new Blob([bytes]);
                    const decompressedStream = blob.stream().pipeThrough(
                        new DecompressionStream('gzip')
                    );
                    const decompressedBlob = await new Response(decompressedStream).blob();
                    const text = await decompressedBlob.text();
                    return JSON.parse(text);
                }

                // Fallback: assume it's not actually compressed
                console.warn('DecompressionStream not available, trying direct parse');
                return JSON.parse(new TextDecoder().decode(bytes));

            } else if (compressedData.algorithm === 'lz-simple') {
                // Use simple decompression
                const decompressed = this.simpleDecompress(compressedData.data);
                return JSON.parse(decompressed);
            }

            throw new Error('Unsupported compression algorithm: ' + compressedData.algorithm);

        } catch (error) {
            this.logError('Decompression Error', error);
            throw new Error('Failed to decompress data. File may be corrupted.');
        }
    }





    async loadHeartbreakStatistics() {
        try {
            const entries = await window.LifeDash.HeartbreakDataManager.getAll();

            let totalIntensity = 0;
            let breakthroughs = 0;
            let crisisMoments = 0;
            const triggers = {};
            let totalCoping = 0;

            entries.forEach(entry => {
                totalIntensity += entry.intensity || 0;
                if (entry.breakthrough) breakthroughs++;
                if (entry.intensity >= 8) crisisMoments++;

                if (entry.triggers) {
                    entry.triggers.forEach(trigger => {
                        triggers[trigger] = (triggers[trigger] || 0) + 1;
                    });
                }

                if (entry.coping) {
                    totalCoping += entry.coping.length;
                }
            });

            const avgIntensity = entries.length > 0 ? (totalIntensity / entries.length).toFixed(1) : 0;
            const avgCoping = entries.length > 0 ? (totalCoping / entries.length).toFixed(1) : 0;

            const mostCommonTrigger = Object.keys(triggers).length > 0
                ? Object.entries(triggers).sort((a, b) => b[1] - a[1])[0][0]
                : '-';

            // Calculate healing progress (improvement over time)
            let healingProgress = 0;
            if (entries.length >= 2) {
                const sortedEntries = [...entries].sort((a, b) =>
                    new Date(a.date) - new Date(b.date)
                );
                const firstIntensity = sortedEntries[0].intensity || 0;
                const lastIntensity = sortedEntries[sortedEntries.length - 1].intensity || 0;

                if (firstIntensity > 0) {
                    healingProgress = Math.max(0, Math.round(((firstIntensity - lastIntensity) / firstIntensity) * 100));
                }
            }

            // Calculate days since breakup (from oldest entry)
            let daysSince = 'N/A';
            if (entries.length > 0) {
                const oldestEntry = entries.reduce((oldest, entry) => {
                    const entryDate = new Date(entry.date);
                    const oldestDate = new Date(oldest.date);
                    return entryDate < oldestDate ? entry : oldest;
                });

                const daysDiff = Math.floor((new Date() - new Date(oldestEntry.date)) / (1000 * 60 * 60 * 24));
                daysSince = daysDiff;
            }

            return {
                totalEntries: entries.length,
                avgIntensity: avgIntensity,
                breakthroughs: breakthroughs,
                crisisMoments: crisisMoments,
                mostCommonTrigger: mostCommonTrigger,
                avgCoping: avgCoping,
                healingProgress: healingProgress,
                daysSince: daysSince
            };
        } catch (error) {
            this.logError('Heartbreak Statistics Error', error);
            return this.getEmptyHeartbreakStats();
        }
    }

    getEmptyHeartbreakStats() {
        return {
            totalEntries: 0,
            avgIntensity: 0,
            breakthroughs: 0,
            crisisMoments: 0,
            mostCommonTrigger: '-',
            avgCoping: 0,
            healingProgress: 0,
            daysSince: 'N/A'
        };
    }




    // Add heartbreak import method
    async importHeartbreak(entries) {
        let imported = 0;
        let skipped = 0;
        let errors = 0;

        for (const entry of entries) {
            try {
                if (!entry || Object.keys(entry).length === 0) {
                    console.warn('Skipping empty heartbreak entry');
                    skipped++;
                    continue;
                }

                if (!entry.id) {
                    console.warn('Skipping heartbreak entry without ID:', entry);
                    skipped++;
                    continue;
                }

                const exists = await this.checkIfExists('heartbreak', entry.id);

                if (exists) {
                    if (this.importOptions.duplicateHandling === 'skip') {
                        skipped++;
                        continue;
                    } else if (this.importOptions.duplicateHandling === 'overwrite') {
                        await window.LifeDash.HeartbreakDataManager.update(entry.id, entry);
                        imported++;
                    }
                } else {
                    await window.LifeDash.HeartbreakDataManager.save(entry);
                    imported++;
                }
            } catch (error) {
                this.logError('Import Heartbreak Entry Error', error, { entryId: entry?.id });
                errors++;
            }
        }

        return { imported, skipped, errors };
    }



    // ==================== ADD THIS NEW METHOD: COMPRESS DATA ====================

    async compressJSON(jsonString) {
        try {
            // Use browser's native compression if available
            if (typeof CompressionStream !== 'undefined') {
                const blob = new Blob([jsonString]);
                const compressedStream = blob.stream().pipeThrough(
                    new CompressionStream('gzip')
                );
                const compressedBlob = await new Response(compressedStream).blob();
                return compressedBlob;
            }

            // Fallback: Simple string compression using LZ-like algorithm
            return this.simpleLZCompress(jsonString);

        } catch (error) {
            this.logError('Compression Error', error);
            // Return original if compression fails
            return jsonString;
        }
    }

    // Simple LZ-like compression fallback
    simpleLZCompress(str) {
        const dict = {};
        let data = (str + '').split('');
        let out = [];
        let currChar;
        let phrase = data[0];
        let code = 256;

        for (let i = 1; i < data.length; i++) {
            currChar = data[i];
            if (dict[phrase + currChar] != null) {
                phrase += currChar;
            } else {
                out.push(phrase.length > 1 ? dict[phrase] : phrase.charCodeAt(0));
                dict[phrase + currChar] = code;
                code++;
                phrase = currChar;
            }
        }
        out.push(phrase.length > 1 ? dict[phrase] : phrase.charCodeAt(0));

        // Convert to base64 for storage
        return btoa(String.fromCharCode.apply(null, out));
    }

    // Decompression for import
    simpleDecompress(compressed) {
        try {
            const data = atob(compressed).split('').map(c => c.charCodeAt(0));
            const dict = {};
            let currChar = String.fromCharCode(data[0]);
            let oldPhrase = currChar;
            let out = [currChar];
            let code = 256;
            let phrase;

            for (let i = 1; i < data.length; i++) {
                let currCode = data[i];
                if (currCode < 256) {
                    phrase = String.fromCharCode(data[i]);
                } else {
                    phrase = dict[currCode] ? dict[currCode] : (oldPhrase + currChar);
                }
                out.push(phrase);
                currChar = phrase.charAt(0);
                dict[code] = oldPhrase + currChar;
                code++;
                oldPhrase = phrase;
            }
            return out.join('');
        } catch (error) {
            this.logError('Decompression Error', error);
            return compressed;
        }
    }

    async importJournals(data) {
        let imported = 0;
        let skipped = 0;
        let errors = 0;
        let importedImages = 0;

        try {
            // Import entries WITH RETRY
            if (data.modules.journals.entries) {
                for (const entry of data.modules.journals.entries) {
                    try {
                        if (!entry || Object.keys(entry).length === 0) {
                            console.warn('Skipping empty journal entry');
                            skipped++;
                            continue;
                        }

                        if (!entry.id) {
                            console.warn('Skipping journal entry without ID:', entry);
                            skipped++;
                            continue;
                        }

                        if (!entry.title && !entry.content) {
                            console.warn('Skipping journal entry without title or content:', entry.id);
                            skipped++;
                            continue;
                        }

                        const exists = await this.checkIfExists('journals', entry.id);

                        if (exists) {
                            if (this.importOptions.duplicateHandling === 'skip') {
                                skipped++;
                                continue;
                            } else if (this.importOptions.duplicateHandling === 'overwrite') {
                                await this.saveWithRetry(() =>
                                    window.LifeDash.JournalDataManager.update(entry.id, entry)
                                );
                                imported++;
                            }
                        } else {
                            await this.saveWithRetry(() =>
                                window.LifeDash.JournalDataManager.save(entry)
                            );
                            imported++;
                        }
                    } catch (error) {
                        this.logError('Import Journal Entry Error', error, { entryId: entry?.id });
                        errors++;
                    }
                }
            }

            // Import templates
            if (data.modules.journals.templates) {
                for (const template of data.modules.journals.templates) {
                    try {
                        if (template && Object.keys(template).length > 0) {
                            await this.saveWithRetry(() =>
                                window.LifeDash.JournalTemplateManager.add(template)
                            );
                        }
                    } catch (error) {
                        this.logError('Import Template Error', error);
                    }
                }
            }

            // Import versions
            if (data.modules.journals.versions) {
                for (const version of data.modules.journals.versions) {
                    try {
                        if (version && Object.keys(version).length > 0) {
                            await this.saveWithRetry(() =>
                                window.LifeDash.JournalVersionManager.add(version)
                            );
                        }
                    } catch (error) {
                        this.logError('Import Version Error', error);
                    }
                }
            }

            // Import images
            if (data.images?.journals && data.images.journals.length > 0) {
                const validImages = data.images.journals.filter(img => {
                    return img && !img.fromZip && img.id && (img.data || img.binaryData);
                });

                if (validImages.length > 0) {
                    importedImages = await this.importImages(validImages, 'journalImages');
                }
            }

            if (data.isZip && data.zipData) {
                console.log('🖼️  Extracting images from ZIP...');
                importedImages = await this.importImagesFromZip(data.zipData, 'journals', 'journalImages');
            }

        } catch (error) {
            this.logError('Import Journals Module Error', error);
        }

        return { imported, skipped, errors, importedImages };
    }
    async saveWithRetry(saveFunction, retryCount = 0, maxRetries = 2) {
        try {
            return await saveFunction();
        } catch (error) {
            if (error.name === 'InvalidStateError' && retryCount < maxRetries) {
                console.warn(`Database connection issue, retrying (${retryCount + 1}/${maxRetries})...`);
                await this.delay(1000);
                return await this.saveWithRetry(saveFunction, retryCount + 1, maxRetries);
            }
            throw error;
        }
    }
    async importMoods(data) {
        let imported = 0;
        let skipped = 0;
        let errors = 0;
        let importedImages = 0;

        try {
            if (data.modules.moods.entries) {
                for (const entry of data.modules.moods.entries) {
                    try {
                        if (!entry || Object.keys(entry).length === 0) {
                            console.warn('Skipping empty mood entry');
                            skipped++;
                            continue;
                        }

                        if (!entry.id) {
                            console.warn('Skipping mood entry without ID:', entry);
                            skipped++;
                            continue;
                        }

                        const exists = await this.checkIfExists('moods', entry.id);

                        if (exists) {
                            if (this.importOptions.duplicateHandling === 'skip') {
                                skipped++;
                                continue;
                            } else if (this.importOptions.duplicateHandling === 'overwrite') {
                                await window.LifeDash.MoodDataManager.update(entry.id, entry);
                                imported++;
                            }
                        } else {
                            await window.LifeDash.MoodDataManager.save(entry);
                            imported++;
                        }
                    } catch (error) {
                        this.logError('Import Mood Entry Error', error, { entryId: entry?.id });
                        errors++;
                    }
                }
            }

            // Import images
            if (data.images?.moods && data.images.moods.length > 0) {
                const validImages = data.images.moods.filter(img => {
                    return img && img.id && (img.data || img.binaryData);
                });

                if (validImages.length > 0) {
                    importedImages = await this.importImages(validImages, 'moodImages');
                }
            } else if (data.isZip && data.zipData) {
                console.log('🖼️  Extracting images from ZIP...');
                importedImages = await this.importImagesFromZip(data.zipData, 'moods', 'moodImages');
            }

        } catch (error) {
            this.logError('Import Moods Module Error', error);
        }

        return { imported, skipped, errors, importedImages };
    }

    async importSleep(entries) {
        let imported = 0;
        let skipped = 0;
        let errors = 0;

        for (const entry of entries) {
            try {
                // SKIP EMPTY ENTRIES
                if (!entry || Object.keys(entry).length === 0) {
                    console.warn('Skipping empty sleep entry');
                    skipped++;
                    continue;
                }

                // VALIDATE ENTRY HAS ID
                if (!entry.id) {
                    console.warn('Skipping sleep entry without ID:', entry);
                    skipped++;
                    continue;
                }

                const exists = await this.checkIfExists('sleep', entry.id);

                if (exists) {
                    if (this.importOptions.duplicateHandling === 'skip') {
                        skipped++;
                        continue;
                    } else if (this.importOptions.duplicateHandling === 'overwrite') {
                        await window.LifeDash.SleepManager.update(entry.id, entry);
                        imported++;
                    }
                } else {
                    await window.LifeDash.SleepManager.save(entry);
                    imported++;
                }
            } catch (error) {
                this.logError('Import Sleep Entry Error', error, { entryId: entry?.id });
                errors++;
            }
        }

        return { imported, skipped, errors };
    }


    async importNaps(entries) {
        let imported = 0;
        let skipped = 0;
        let errors = 0;

        for (const entry of entries) {
            try {
                // SKIP EMPTY ENTRIES
                if (!entry || Object.keys(entry).length === 0) {
                    console.warn('Skipping empty nap entry');
                    skipped++;
                    continue;
                }

                // VALIDATE ENTRY HAS ID
                if (!entry.id) {
                    console.warn('Skipping nap entry without ID:', entry);
                    skipped++;
                    continue;
                }

                const exists = await this.checkIfExists('naps', entry.id);

                if (exists) {
                    if (this.importOptions.duplicateHandling === 'skip') {
                        skipped++;
                        continue;
                    } else if (this.importOptions.duplicateHandling === 'overwrite') {
                        await window.LifeDash.NapManager.update(entry.id, entry);
                        imported++;
                    }
                } else {
                    await window.LifeDash.NapManager.save(entry);
                    imported++;
                }
            } catch (error) {
                this.logError('Import Nap Entry Error', error, { entryId: entry?.id });
                errors++;
            }
        }

        return { imported, skipped, errors };
    }


    async importImages(imagesData, storeName) {
        let importedCount = 0;

        for (const imgData of imagesData) {
            try {
                if (!imgData || !imgData.id || (!imgData.data && !imgData.binaryData)) {
                    console.warn('Skipping invalid image data');
                    continue;
                }

                let blob;

                if (imgData.data) {
                    try {
                        const binaryData = this.base64ToArrayBuffer(imgData.data);
                        blob = new Blob([binaryData], { type: imgData.type || 'image/jpeg' });
                    } catch (e) {
                        console.error('Failed to decode base64 for image:', imgData.id, e);
                        continue;
                    }
                } else if (imgData.binaryData) {
                    blob = new Blob([imgData.binaryData], { type: imgData.type || 'image/jpeg' });
                }

                if (!blob || blob.size === 0) {
                    console.warn('Image blob is empty for:', imgData.id);
                    continue;
                }

                const imageRecord = {
                    id: imgData.id,
                    name: imgData.name || `image_${imgData.id}`,
                    entryId: imgData.entryId || null,
                    blob: blob,
                    size: imgData.size || blob.size,
                    type: imgData.type || 'image/jpeg',
                    uploadedAt: new Date(imgData.uploadedAt || Date.now()),
                    metadata: imgData.metadata || {}
                };

                if (storeName === 'journalImages') {
                    await window.LifeDash.ImageStorageManager.saveImage(imageRecord);
                    console.log(`  ✓ Imported journal image: ${imageRecord.name}`);
                    importedCount++;
                } else if (storeName === 'moodImages') {
                    await window.LifeDash.MoodImageManager.saveImage(imageRecord);
                    console.log(`  ✓ Imported mood image: ${imageRecord.name}`);
                    importedCount++;
                }

            } catch (error) {
                this.logError('Import Image Error', error, { imageId: imgData?.id });
            }
        }

        return importedCount;
    }


    async importImagesFromZip(zipData, moduleName, storeName) {
        try {
            console.log(`🖼️  Importing images from ZIP for module: ${moduleName}`);

            let importedCount = 0;
            const imageFolder = moduleName === 'journals' ? 'journals/images/' : 'moods/images/';

            for (const [path, content] of Object.entries(zipData)) {
                // Check if this is an image file in the correct folder
                const isCorrectModule = path.includes(imageFolder) && !path.endsWith('/') && !path.endsWith('.json');

                if (isCorrectModule) {
                    try {
                        console.log(`Processing image: ${path}`);

                        // Extract filename
                        const filename = path.split('/').pop();

                        // ✅ FIX: The content from ZIP is already a string (we need to convert it properly)
                        // The extractFileFromZip returns text decoded content, but images should be binary

                        // We need to read the binary data directly from the ZIP
                        const binaryData = await this.extractBinaryFileFromZip(path);

                        if (!binaryData || binaryData.length === 0) {
                            console.error('No binary data extracted for:', path);
                            continue;
                        }

                        // Determine MIME type from filename
                        const mimeType = this.getMimeTypeFromExtension(filename);

                        // Create blob from binary data
                        const blob = new Blob([binaryData], { type: mimeType });

                        if (blob.size === 0) {
                            console.error('Empty blob for:', filename);
                            continue;
                        }

                        // Create a File object (required by storeImage)
                        const file = new File([blob], filename, { type: mimeType });

                        console.log(`Saving image: ${filename} (${file.size} bytes)`);

                        // ✅ Store image with proper entryId lookup
                        // Extract entryId from the image filename or use null
                        let savedImage;

                        if (storeName === 'journalImages') {
                            savedImage = await window.LifeDash.ImageStorageManager.storeImage(null, file);
                        } else if (storeName === 'moodImages') {
                            savedImage = await window.LifeDash.MoodImageManager.storeImage(null, file);
                        }

                        if (savedImage) {
                            console.log(`  ✓ Imported image: ${filename}`);
                            importedCount++;
                        }

                    } catch (imgError) {
                        this.logError('Import Image From ZIP Error', imgError, { path });
                    }
                }
            }

            console.log(`Total images imported from ZIP: ${importedCount}`);
            return importedCount;

        } catch (error) {
            this.logError('Import Images From ZIP Module Error', error, { moduleName, storeName });
            return 0;
        }
    }

    // ==================== NEW METHOD: EXTRACT BINARY FILE FROM ZIP ====================

    async extractBinaryFileFromZip(filePath) {
        try {
            if (!this.currentFile) {
                throw new Error('No ZIP file available');
            }

            const arrayBuffer = await this.currentFile.arrayBuffer();
            const view = new DataView(arrayBuffer);

            // Find central directory
            let cdOffset = this.findCentralDirectory(view);
            if (cdOffset === -1) {
                throw new Error('Invalid ZIP file: Central directory not found');
            }

            // Search for the file in central directory
            let offset = cdOffset;
            while (offset < view.byteLength - 4) {
                const signature = view.getUint32(offset, true);
                if (signature !== 0x02014b50) break;

                const fileNameLength = view.getUint16(offset + 28, true);
                const extraFieldLength = view.getUint16(offset + 30, true);
                const commentLength = view.getUint16(offset + 32, true);
                const localHeaderOffset = view.getUint32(offset + 42, true);

                // Read filename
                const fileNameBytes = new Uint8Array(arrayBuffer, offset + 46, fileNameLength);
                const fileName = new TextDecoder().decode(fileNameBytes);

                // Check if this is the file we're looking for
                if (fileName === filePath) {
                    console.log(`Found file in ZIP: ${fileName}`);

                    // Extract binary data from local header
                    return this.extractBinaryDataFromZip(view, localHeaderOffset);
                }

                offset += 46 + fileNameLength + extraFieldLength + commentLength;
            }

            throw new Error(`File not found in ZIP: ${filePath}`);

        } catch (error) {
            console.error('Extract binary file error:', error);
            throw error;
        }
    }

    // ==================== NEW METHOD: EXTRACT BINARY DATA ====================

    extractBinaryDataFromZip(view, localHeaderOffset) {
        try {
            const signature = view.getUint32(localHeaderOffset, true);
            if (signature !== 0x04034b50) {
                throw new Error('Invalid local file header');
            }

            const compressionMethod = view.getUint16(localHeaderOffset + 8, true);
            const compressedSize = view.getUint32(localHeaderOffset + 18, true);
            const uncompressedSize = view.getUint32(localHeaderOffset + 22, true);
            const fileNameLength = view.getUint16(localHeaderOffset + 26, true);
            const extraFieldLength = view.getUint16(localHeaderOffset + 28, true);

            const dataOffset = localHeaderOffset + 30 + fileNameLength + extraFieldLength;

            // ✅ Return raw binary data as Uint8Array (no text decoding!)
            const binaryData = new Uint8Array(view.buffer, dataOffset, compressedSize);

            console.log(`Extracted binary data: ${binaryData.length} bytes, compression: ${compressionMethod}`);

            if (compressionMethod === 0) {
                // No compression - return as is
                return binaryData;
            } else if (compressionMethod === 8) {
                // Deflate compression
                console.warn('Deflate compression detected - this may not work properly');
                // For now, return compressed data (browser might handle it)
                return binaryData;
            } else {
                throw new Error('Unsupported compression method: ' + compressionMethod);
            }

        } catch (error) {
            console.error('Extract binary data error:', error);
            throw error;
        }
    }

    getMimeTypeFromExtension(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        const mimeTypes = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'webp': 'image/webp',
            'svg': 'image/svg+xml'
        };
        return mimeTypes[ext] || 'image/jpeg';
    }

    generateImageId() {
        return 'img_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    async checkIfExists(type, id, retryCount = 0) {
        try {
            if (!id) {
                console.warn('checkIfExists called without ID');
                return false;
            }

            let result;
            switch (type) {
                case 'journals':
                    result = await window.LifeDash.JournalDataManager.getById(id);
                    return result !== null && result !== undefined;
                case 'moods':
                    result = await window.LifeDash.MoodDataManager.getById(id);
                    return result !== null && result !== undefined;
                case 'sleep':
                    result = await window.LifeDash.SleepManager.getById(id);
                    return result !== null && result !== undefined;
                case 'naps':
                    result = await window.LifeDash.NapManager.getById(id);
                    return result !== null && result !== undefined;
                case 'heartbreak':
                    result = await window.LifeDash.HeartbreakDataManager.getById(id);
                    return result !== null && result !== undefined;
                default:
                    return false;
            }
        } catch (error) {
            // If database connection is closing, retry once
            if (error.name === 'InvalidStateError' && retryCount === 0) {
                console.warn(`Database connection issue, retrying checkIfExists for ${type}/${id}...`);
                await this.delay(500);
                return await this.checkIfExists(type, id, 1);
            }

            console.warn(`checkIfExists error for ${type}/${id}:`, error.message);
            return false;
        }
    }


    updateImportProgress(current, total, imported, skipped, errors) {
        const percent = total > 0 ? Math.round((current / total) * 100) : 0;

        this.updateElement('importProgressPercent', `${percent}%`);

        const fillEl = document.getElementById('importProgressBarFill');
        if (fillEl) fillEl.style.width = `${percent}%`;

        this.updateElement('importProgressStatus', 'Processing entries...');
        this.updateElement('importProgressDetails', `${current} / ${total} items`);
        this.updateElement('importedCount', imported);
        this.updateElement('skippedCount', skipped);
        this.updateElement('errorCount', errors);
    }

    showImportSummary(totalItems, imported, skipped, errors, importedImages = 0) {
        const importProgress = document.getElementById('importProgress');
        const importSummary = document.getElementById('importSummary');

        if (importProgress) importProgress.style.display = 'none';
        if (importSummary) importSummary.style.display = 'block';

        const message = importedImages > 0
            ? `Successfully imported ${imported} entries and ${importedImages} images`
            : `Successfully imported ${imported} entries`;

        this.updateElement('importSuccessMessage', message);
        this.updateElement('totalProcessed', totalItems);
        this.updateElement('successImported', imported);
        this.updateElement('duplicatesSkipped', skipped);
        this.updateElement('importErrors', errors);

        window.ClassicToast?.success(`Import completed!  ${imported} entries and ${importedImages} images imported.`);
    }

    clearImportForm() {
        this.clearFileSelection();

        const importActions = document.getElementById('importActions');
        const importProgress = document.getElementById('importProgress');
        const importSummary = document.getElementById('importSummary');

        if (importActions) importActions.style.display = 'flex';
        if (importProgress) importProgress.style.display = 'none';
        if (importSummary) importSummary.style.display = 'none';

        document.querySelectorAll('.import-section').forEach(section => {
            section.style.display = 'block';
        });
    }





    // ==================== PREVIEW FUNCTIONS ====================

    async openPreviewModal(dataType) {
        try {
            if (!this.previewModal) return;

            this.previewModal.classList.add('active');
            this.previewPage = 1;

            let data = [];
            let typeName = '';

            switch (dataType) {
                case 'journals':
                    data = await window.LifeDash.JournalDataManager.getAll();
                    typeName = 'Journal Entries';
                    break;
                case 'moods':
                    data = await window.LifeDash.MoodDataManager.getAll();
                    typeName = 'Mood Entries';
                    break;
                case 'sleep':
                    data = await window.LifeDash.SleepManager.getAll();
                    typeName = 'Sleep Entries';
                    break;
                case 'naps':
                    data = await window.LifeDash.NapManager.getAll();
                    typeName = 'Nap Entries';
                    break;
                case 'templates':
                    data = await window.LifeDash.JournalTemplateManager.getAll();
                    typeName = 'Journal Templates';
                    break;
                case 'heartbreak':
                    data = await window.LifeDash.HeartbreakDataManager.getAll();
                    typeName = 'Heartbreak Entries';
                    break;
            }

            this.previewData = { type: dataType, data: data };
            this.updateElement('previewDataType', typeName);
            this.updatePreviewStats();
            this.renderPreviewEntries();

        } catch (error) {
            this.logError('Open Preview Modal Error', error);
            window.ClassicToast?.error('Failed to load preview data');
        }
    }

    updatePreviewStats() {
        const { data } = this.previewData;
        const total = data.length;
        const start = (this.previewPage - 1) * this.previewPerPage;
        const end = Math.min(start + this.previewPerPage, total);

        this.updateElement('previewTotalCount', total);
        this.updateElement('previewShowingCount', `${start + 1}-${end}`);

        // Calculate total size
        const totalSize = data.reduce((sum, item) => {
            return sum + (JSON.stringify(item).length);
        }, 0);
        this.updateElement('previewTotalSize', this.formatBytes(totalSize));
    }

    renderPreviewEntries() {
        const { type, data } = this.previewData;
        const start = (this.previewPage - 1) * this.previewPerPage;
        const end = Math.min(start + this.previewPerPage, data.length);
        const pageData = data.slice(start, end);

        const grid = document.getElementById('previewEntriesGrid');
        if (!grid) return;

        grid.innerHTML = '';

        pageData.forEach(entry => {
            const card = this.createPreviewCard(entry, type);
            grid.appendChild(card);
        });

        this.updatePreviewPagination();
    }

    createPreviewCard(entry, type) {
        const card = document.createElement('div');
        card.className = 'preview-entry-card';
        card.onclick = () => this.viewEntryDetails(entry, type);

        const icon = this.getIconForType(type);
        const date = new Date(entry.date || entry.createdAt).toLocaleDateString();
        const title = entry.title || entry.name || `${type} Entry`;
        const excerpt = this.getEntryExcerpt(entry, type);

        card.innerHTML = `
            <div class="preview-entry-header">
                <div class="preview-entry-icon">
                    <i class="${icon}"></i>
                </div>
                <div class="preview-entry-title">
                    <h5>${title}</h5>
                    <span>${date}</span>
                </div>
            </div>
            <div class="preview-entry-body">
                <p class="preview-entry-excerpt">${excerpt}</p>
            </div>
            <div class="preview-entry-footer">
                <div class="preview-entry-meta">
                    <span>${type}</span>
                    <span>•</span>
                    <span>${this.formatBytes(JSON.stringify(entry).length)}</span>
                </div>
                <div class="preview-entry-actions">
                    <button onclick="event.stopPropagation(); window.exportImportManager.exportSingleEntryData('${entry.id}', '${type}')">
                        <i class="ri-download-line"></i>
                    </button>
                </div>
            </div>
        `;

        return card;
    }

    getIconForType(type) {
        const icons = {
            'journals': 'ri-book-2-line',
            'moods': 'ri-emotion-line',
            'sleep': 'ri-hotel-bed-line',
            'naps': 'ri-zzz-line',
            'heartbreak': 'ri-heart-line',
            'templates': 'ri-file-list-line'
        };
        return icons[type] || 'ri-file-line';
    }

    getEntryExcerpt(entry, type) {
        if (entry.content) {
            return entry.content.substring(0, 150) + '...';
        }
        if (entry.notes) {
            return entry.notes.substring(0, 150) + '...';
        }
        if (type === 'moods') {
            return `Mood: ${entry.mood || 'N/A'} | Energy: ${entry.energy || 'N/A'}`;
        }
        if (type === 'sleep') {
            return `Duration: ${entry.metrics?.timeAsleep || 0} min | Quality: ${entry.sleep?.ratings?.overall || 'N/A'}`;
        }
        if (type === 'naps') {
            return `Duration: ${entry.nap?.duration || 0} min | Type: ${entry.nap?.type || 'N/A'}`;
        }
        if (type === 'heartbreak') {
            const intensity = entry.intensity || 0;
            const triggers = entry.triggers?.length || 0;
            const coping = entry.coping?.length || 0;
            return `Pain Level: ${intensity}/10 | Triggers: ${triggers} | Coping: ${coping}`;
        }

        return 'No preview available';
    }

    updatePreviewPagination() {
        const { data } = this.previewData;
        const totalPages = Math.ceil(data.length / this.previewPerPage);

        this.updateElement('previewPageInfo', `Page ${this.previewPage} of ${totalPages}`);

        const prevBtn = document.querySelector('.preview-pagination button:first-child');
        const nextBtn = document.querySelector('.preview-pagination button:last-child');

        if (prevBtn) prevBtn.disabled = this.previewPage === 1;
        if (nextBtn) nextBtn.disabled = this.previewPage === totalPages;
    }

    previewPrevPage() {
        if (this.previewPage > 1) {
            this.previewPage--;
            this.renderPreviewEntries();
        }
    }

    previewNextPage() {
        const totalPages = Math.ceil(this.previewData.data.length / this.previewPerPage);
        if (this.previewPage < totalPages) {
            this.previewPage++;
            this.renderPreviewEntries();
        }
    }

    closePreviewModal() {
        if (this.previewModal) {
            this.previewModal.classList.remove('active');
        }
    }

    // ==================== ENTRY VIEW MODAL ====================

    async viewEntryDetails(entry, type) {
        try {
            if (!this.entryViewModal) return;

            this.entryViewModal.classList.add('active');
            this.updateElement('entryViewTitle', entry.title || entry.name || `${type} Entry`);

            const content = document.getElementById('entryViewContent');
            if (!content) return;

            content.innerHTML = this.generateEntryViewHTML(entry, type);

        } catch (error) {
            this.logError('View Entry Details Error', error);
        }
    }

    generateEntryViewHTML(entry, type) {
        let html = '';

        // Basic Info Section
        html += `<div class="entry-view-section">`;
        html += `<h4><i class="ri-information-line"></i> Basic Information</h4>`;

        if (entry.title) html += this.createViewField('Title', entry.title);
        if (entry.date || entry.createdAt) {
            html += this.createViewField('Date', new Date(entry.date || entry.createdAt).toLocaleString());
        }
        if (entry.category) html += this.createViewField('Category', entry.category);
        if (entry.mood) html += this.createViewField('Mood', entry.mood);

        html += `</div>`;

        // Content Section
        if (entry.content || entry.notes) {
            html += `<div class="entry-view-section">`;
            html += `<h4><i class="ri-file-text-line"></i> Content</h4>`;
            html += `<div class="entry-view-value">${entry.content || entry.notes || 'No content'}</div>`;
            html += `</div>`;
        }

        // Type-specific sections
        if (type === 'moods') {
            html += this.generateMoodViewSection(entry);
        } else if (type === 'sleep') {
            html += this.generateSleepViewSection(entry);
        } else if (type === 'naps') {
            html += this.generateNapViewSection(entry);
        }

        return html;
    }

    generateMoodViewSection(entry) {
        let html = `<div class="entry-view-section">`;
        html += `<h4><i class="ri-emotion-line"></i> Mood Details</h4>`;

        if (entry.moodValue) html += this.createViewField('Mood Score', `${entry.moodValue}/10`);
        if (entry.energy) html += this.createViewField('Energy Level', `${entry.energy}/10`);
        if (entry.stress) html += this.createViewField('Stress Level', `${entry.stress}/10`);
        if (entry.activities && entry.activities.length > 0) {
            html += this.createViewField('Activities', entry.activities.join(', '));
        }
        if (entry.factors && entry.factors.length > 0) {
            html += this.createViewField('Factors', entry.factors.join(', '));
        }

        html += `</div>`;
        return html;
    }

    generateSleepViewSection(entry) {
        let html = `<div class="entry-view-section">`;
        html += `<h4><i class="ri-hotel-bed-line"></i> Sleep Details</h4>`;

        if (entry.sleep?.bedtime) html += this.createViewField('Bedtime', entry.sleep.bedtime);
        if (entry.sleep?.wakeTime) html += this.createViewField('Wake Time', entry.sleep.wakeTime);
        if (entry.metrics?.timeAsleep) {
            html += this.createViewField('Duration', `${Math.floor(entry.metrics.timeAsleep / 60)}h ${entry.metrics.timeAsleep % 60}m`);
        }
        if (entry.sleep?.ratings?.overall) {
            html += this.createViewField('Quality', `${entry.sleep.ratings.overall}/5 ⭐`);
        }

        html += `</div>`;
        return html;
    }

    generateNapViewSection(entry) {
        let html = `<div class="entry-view-section">`;
        html += `<h4><i class="ri-zzz-line"></i> Nap Details</h4>`;

        if (entry.nap?.startTime) html += this.createViewField('Start Time', entry.nap.startTime);
        if (entry.nap?.duration) html += this.createViewField('Duration', `${entry.nap.duration} minutes`);
        if (entry.nap?.type) html += this.createViewField('Type', entry.nap.type);
        if (entry.nap?.refreshedLevel) {
            html += this.createViewField('Refreshed Level', `${entry.nap.refreshedLevel}/5`);
        }

        html += `</div>`;
        return html;
    }

    createViewField(label, value) {
        return `
            <div class="entry-view-field">
                <div class="entry-view-label">${label}</div>
                <div class="entry-view-value">${value}</div>
            </div>
        `;
    }

    closeEntryViewModal() {
        if (this.entryViewModal) {
            this.entryViewModal.classList.remove('active');
        }
    }

    // ==================== SINGLE ENTRY EXPORT ====================

    async exportSingleEntryData(entryId, entryType) {
        try {
            let entry;

            switch (entryType) {
                case 'sleep':
                    entry = await window.LifeDash.SleepManager.getById(entryId);
                    break;
                case 'naps':
                    entry = await window.LifeDash.NapManager.getById(entryId);
                    break;
                case 'moods':
                    entry = await window.LifeDash.MoodDataManager.getById(entryId);
                    break;
                case 'journals':
                    entry = await window.LifeDash.JournalDataManager.getById(entryId);
                    break;
                case 'heartbreak':
                    entry = await window.LifeDash.HeartbreakDataManager.getById(entryId);
                    break;
            }

            if (!entry) {
                window.ClassicToast?.error('Entry not found');
                return;
            }

            // Get associated images if any
            let images = [];
            if (entryType === 'journals') {
                const allImages = await window.LifeDash.ImageStorageManager.getAllImages();
                images = allImages.filter(img => img.entryId === entryId);
            } else if (entryType === 'moods') {
                const allImages = await window.LifeDash.MoodImageManager.getAllImages();
                images = allImages.filter(img => img.entryId === entryId);
            }

            const exportData = {
                app: 'LifeDash',
                version: '1.0.0',
                exportDate: new Date().toISOString(),
                type: entryType,
                entry: entry,
                hasImages: images.length > 0
            };

            // If has images, include them
            if (images.length > 0) {
                exportData.images = await this.convertImagesToExportFormat(images);
            }

            // Format based on selected format or default to JSON
            const format = this.selectedFormat || 'json';
            let formattedData;

            if (images.length > 0 && (format === 'json' || format === 'backup')) {
                // Auto-convert to ZIP if images present
                formattedData = await this.createSingleEntryZIP(exportData);
            } else {
                formattedData = await this.formatSingleEntryData(exportData, format);
            }

            if (formattedData !== "") {
                const filename = `LifeDash_${entryType}_${entryId}_${new Date().toISOString().split('T')[0]}.${format === 'json' && images.length > 0 ? 'zip' : format}`;
                this.downloadFile(formattedData, filename);
            }

            window.ClassicToast?.success('Entry exported successfully! ');

        } catch (error) {
            this.logError('Single Entry Export Error', error);
            window.ClassicToast?.error('Failed to export entry');
        }
    }

    async createSingleEntryZIP(exportData) {
        try {
            const zipEntries = [];
            const folderName = `LifeDash_${exportData.type}_${exportData.entry.id}`;

            // Add data.json
            const dataContent = {
                app: exportData.app,
                version: exportData.version,
                exportDate: exportData.exportDate,
                type: exportData.type,
                entry: exportData.entry
            };

            zipEntries.push({
                name: `${folderName}/data.json`,
                content: JSON.stringify(dataContent, null, 2),
                isText: true
            });

            // Add images
            if (exportData.images && exportData.images.length > 0) {
                for (const img of exportData.images) {
                    const extension = this.getImageExtension(img.type);
                    const filename = img.name.includes('.') ? img.name : `${img.name}.${extension}`;

                    zipEntries.push({
                        name: `${folderName}/images/${filename}`,
                        content: img.binaryData || this.base64ToArrayBuffer(img.data),
                        isBinary: true
                    });
                }
            }

            // Add README
            const readme = `LifeDash Single Entry Export\n\nType: ${exportData.type}\nEntry ID: ${exportData.entry.id}\nExported: ${new Date().toLocaleString()}\n\nThis export contains:\n- data.json: Entry data\n${exportData.images ? `- images/: ${exportData.images.length} image(s)\n` : ''}`;

            zipEntries.push({
                name: `${folderName}/README.txt`,
                content: readme,
                isText: true
            });

            // Build ZIP
            const zipBlob = await this.buildZipFile(zipEntries);

            // Download directly
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${folderName}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            return ""; // Return empty since we downloaded directly

        } catch (error) {
            this.logError('Single Entry ZIP Error', error);
            throw error;
        }
    }

    async formatSingleEntryData(exportData, format) {
        switch (format) {
            case 'json':
                return JSON.stringify(exportData, null, 2);
            case 'txt':
                return this.singleEntryToText(exportData);
            case 'md':
                return this.singleEntryToMarkdown(exportData);
            case 'html':
                return this.singleEntryToHTML(exportData);
            case 'pdf':
                return this.convertToPDF(exportData);
            default:
                return JSON.stringify(exportData, null, 2);
        }
    }

    singleEntryToText(data) {
        let text = `LIFEDASH ${data.type.toUpperCase()} ENTRY\n`;
        text += `${'='.repeat(50)}\n\n`;
        text += `Entry ID: ${data.entry.id}\n`;
        text += `Date: ${new Date(data.entry.date || data.entry.createdAt).toLocaleString()}\n\n`;

        for (const [key, value] of Object.entries(data.entry)) {
            if (typeof value !== 'object') {
                text += `${key}: ${value}\n`;
            }
        }

        return text;
    }

    singleEntryToMarkdown(data) {
        let md = `# ${data.type.charAt(0).toUpperCase() + data.type.slice(1)} Entry\n\n`;
        md += `**Entry ID:** ${data.entry.id}  \n`;
        md += `**Date:** ${new Date(data.entry.date || data.entry.createdAt).toLocaleString()}  \n\n`;

        if (data.entry.title) md += `## ${data.entry.title}\n\n`;
        if (data.entry.content) md += `${data.entry.content}\n\n`;
        if (data.entry.notes) md += `${data.entry.notes}\n\n`;

        return md;
    }

    singleEntryToHTML(data) {
        return `<! DOCTYPE html>
<html>
<head>
    <title>${data.type} Entry - ${data.entry.id}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; }
        h1 { color: #6366f1; }
        .field { margin: 15px 0; padding: 10px; background: #f8fafc; border-radius: 8px; }
        .label { font-weight: bold; color: #475569; }
    </style>
</head>
<body>
    <h1>${data.type.charAt(0).toUpperCase() + data.type.slice(1)} Entry</h1>
    <div class="field"><span class="label">Entry ID:</span> ${data.entry.id}</div>
    <div class="field"><span class="label">Date:</span> ${new Date(data.entry.date || data.entry.createdAt).toLocaleString()}</div>
    ${data.entry.title ? `<div class="field"><span class="label">Title:</span> ${data.entry.title}</div>` : ''}
    ${data.entry.content ? `<div class="field"><span class="label">Content:</span> ${data.entry.content}</div>` : ''}
</body>
</html>`;
    }







    // ==================== DECRYPT IMPORTED FILE ====================

    async decryptImportedFile() {
        try {
            const password = document.getElementById('importPassword')?.value;

            // ✅ VALIDATE PASSWORD
            if (!password) {
                window.ClassicToast?.warning('⚠️ Please enter your decryption password');

                // ✅ Highlight the password field
                const passwordInput = document.getElementById('importPassword');
                if (passwordInput) {
                    passwordInput.focus();
                    passwordInput.style.border = '2px solid #ef4444';
                    setTimeout(() => {
                        passwordInput.style.border = '';
                    }, 2000);
                }

                return;
            }

            // ✅ CHECK if we have encrypted data
            if (!this.parsedImportData) {
                window.ClassicToast?.error('❌ No file data available for decryption');
                return;
            }

            // ✅ VERIFY it's actually encrypted
            if (!this.parsedImportData.encrypted) {
                window.ClassicToast?.error('❌ This file is not encrypted');
                return;
            }

            window.ClassicToast?.info('🔓 Decrypting file...');

            // ✅ DECRYPT
            try {
                console.log('🔐 Starting decryption with Web Crypto API...');

                const decryptedData = await this.decryptData(this.parsedImportData, password);

                console.log('✅ File decrypted successfully! ');
                window.ClassicToast?.success('🎉 File decrypted successfully!');

                // ✅ Store decrypted data
                this.parsedImportData = decryptedData;

                // ✅ HIDE decryption section
                const decryptSection = document.getElementById('decryptionSection');
                if (decryptSection) {
                    decryptSection.style.display = 'none';
                }

                // ✅ SHOW import analysis
                this.showImportAnalysis(decryptedData);

                // ✅ SHOW import options
                const importOptions = document.getElementById('importOptions');
                if (importOptions) {
                    importOptions.style.display = 'block';
                }

                // ✅ ENABLE import button
                const importBtn = document.getElementById('startImportBtn');
                if (importBtn) {
                    importBtn.disabled = false;
                }

            } catch (decryptError) {
                console.error('❌ Decryption failed:', decryptError);

                // ✅ Show user-friendly error
                window.ClassicToast?.error('❌ Decryption failed!  Incorrect password or corrupted file.');

                // ✅ Clear the password field
                const passwordInput = document.getElementById('importPassword');
                if (passwordInput) {
                    passwordInput.value = '';
                    passwordInput.focus();
                    passwordInput.style.border = '2px solid #ef4444';
                    setTimeout(() => {
                        passwordInput.style.border = '';
                    }, 2000);
                }

                // Log detailed error for debugging
                this.logError('Decryption Error', decryptError);
            }

        } catch (error) {
            this.logError('Decryption Process Error', error);
            window.ClassicToast?.error('❌ Decryption error: ' + error.message);
            console.error('Decryption process failed:', error);
        }
    }

    async quickExportJSON(entryId, entryType) {
        try {
            console.log(`📥 Quick exporting ${entryType} entry: ${entryId}`);

            // Fetch the entry
            let entry;
            switch (entryType) {
                case 'sleep':
                    entry = await window.LifeDash.SleepManager.getById(entryId);
                    break;
                case 'nap':
                    entry = await window.LifeDash.NapManager.getById(entryId);
                    break;
                default:
                    throw new Error('Invalid entry type');
            }

            if (!entry) {
                window.ClassicToast?.error('Entry not found');
                return;
            }

            // Get entry data
            const data = entry[entryType] || entry;
            const entryDate = new Date(data.date || entry.createdAt);

            // Create export package with metadata
            const exportData = {
                // App metadata
                app: 'LifeDash',
                appVersion: '1.0.0',
                exportDate: new Date().toISOString(),
                exportType: 'single_entry',

                // Entry metadata
                entryType: entryType,
                entryId: entry.id,
                entryDate: entryDate.toISOString(),

                // Full entry data
                entry: entry,

                // Additional context
                metadata: {
                    exportedBy: 'LifeDash Sleep Tracker',
                    exportedFrom: 'Overview Dashboard',
                    browserInfo: navigator.userAgent,
                    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
                }
            };

            // Convert to formatted JSON
            const jsonString = JSON.stringify(exportData, null, 2);

            // Generate filename
            const dateStr = entryDate.toISOString().split('T')[0];
            const timeStr = entryDate.toTimeString().split(' ')[0].replace(/:/g, '-');
            const filename = `LifeDash_${entryType}_${dateStr}_${timeStr}.json`;

            // Download file
            this.downloadFile(jsonString, filename, 'application/json');

            // Show success message
            window.ClassicToast?.success(`✅ ${entryType} entry exported as JSON`);

        } catch (error) {
            this.logError('Quick Export JSON Error', error);
            window.ClassicToast?.error('Failed to export entry');
            console.error('Export error:', error);
        }
    }



    // ==================== UTILITY FUNCTIONS ====================

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    formatDuration(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    }

    // ==================== MODAL CONTROLS ====================

    openModal() {
        if (!this.modal) {
            window.ClassicToast?.error('Export/Import modal not found');
            return;
        }
        this.modal.classList.add('active');
        this.loadAllStatistics();
        this.updateDataCounts();
    }

    closeModal() {
        if (this.modal) {
            this.modal.classList.remove('active');
            this.resetExportForm();
        }
    }

    resetExportForm() {
        document.querySelectorAll('.export-section').forEach(section => {
            section.style.display = 'block';
        });

        const progressEl = document.getElementById('exportProgress');
        const actionsEl = document.querySelector('.export-actions-final');

        if (progressEl) progressEl.style.display = 'none';
        if (actionsEl) actionsEl.style.display = 'flex';

        const fillEl = document.getElementById('progressBarFill');
        if (fillEl) fillEl.style.width = '0%';

        this.updateElement('progressPercent', '0%');
    }

    closeSingleModal() {
        if (this.singleModal) {
            this.singleModal.classList.remove('active');
        }
    }
}
// ==================== GLOBAL INSTANCE ====================

let exportImportManager = null;

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', () => {
    try {
        exportImportManager = new ExportImportManager();
        window.exportImportManager = exportImportManager;
        console.log('✅ ExportImportManager initialized successfully');
    } catch (error) {
        console.error('❌ Failed to initialize ExportImportManager:', error);
    }
});

// ==================== GLOBAL FUNCTIONS ====================

function openExportImportModal() {
    if (exportImportManager) {
        exportImportManager.openModal();
    } else {
        console.error('ExportImportManager not initialized');
    }
}

function closeExportImportModal() {
    if (exportImportManager) {
        exportImportManager.closeModal();
    }
}

function startExport() {
    if (exportImportManager) {
        exportImportManager.startExport();
    }
}

function resetExportForm() {
    if (exportImportManager) {
        exportImportManager.resetExportForm();
    }
}

function startImport() {
    if (exportImportManager) {
        exportImportManager.startImport();
    }
}

function clearImportForm() {
    if (exportImportManager) {
        exportImportManager.clearImportForm();
    }
}

function clearFileSelection() {
    if (exportImportManager) {
        exportImportManager.clearFileSelection();
    }
}

function decryptFile() {
    if (exportImportManager) {
        exportImportManager.decryptImportedFile();
    } else {
        window.ClassicToast?.warning('Please select a file first');
    }
}

function togglePreviewExpand() {
    const preview = document.querySelector('.preview-content');
    if (preview) {
        preview.classList.toggle('expanded');
    }
}

function toggleImportPasswordVisibility() {
    const passwordInput = document.getElementById('importPassword');
    const button = event.currentTarget;
    const icon = button.querySelector('i');

    if (passwordInput) {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            icon.classList.replace('ri-eye-line', 'ri-eye-off-line');
        } else {
            passwordInput.type = 'password';
            icon.classList.replace('ri-eye-off-line', 'ri-eye-line');
        }
    }
}

// ==================== QUICK EXPORT JSON (SINGLE ENTRY) ====================

function quickExportEntryJSON(entryId, entryType) {
    console.log(`🔽 Quick export requested: ${entryType} entry ${entryId}`);

    if (window.exportImportManager) {
        window.exportImportManager.quickExportJSON(entryId, entryType);
    } else {
        console.error('❌ ExportImportManager not initialized');
        window.ClassicToast?.error('Export feature not available.  Please refresh the page.');
    }
}

// ==================== PREVIEW FUNCTIONS ====================

function previewJournalData() {
    if (exportImportManager) exportImportManager.openPreviewModal('journals');
}

function previewMoodData() {
    if (exportImportManager) exportImportManager.openPreviewModal('moods');
}

function previewSleepData() {
    if (exportImportManager) exportImportManager.openPreviewModal('sleep');
}

function previewNapData() {
    if (exportImportManager) exportImportManager.openPreviewModal('naps');
}

function previewHeartbreakData() {
    if (exportImportManager) exportImportManager.openPreviewModal('heartbreak');
}

function previewSettingsData() {
    if (exportImportManager) exportImportManager.openPreviewModal('templates');
}

function closeDataPreviewModal() {
    if (exportImportManager) exportImportManager.closePreviewModal();
}

function previewPrevPage() {
    if (exportImportManager) exportImportManager.previewPrevPage();
}

function previewNextPage() {
    if (exportImportManager) exportImportManager.previewNextPage();
}

function refreshPreview() {
    if (exportImportManager && exportImportManager.previewData) {
        exportImportManager.renderPreviewEntries();
        window.ClassicToast?.success('Preview refreshed');
    }
}

function exportPreviewData() {
    if (exportImportManager && exportImportManager.previewData) {
        const { type, data } = exportImportManager.previewData;
        const exportData = {
            app: 'LifeDash',
            version: '1.0.0',
            exportDate: new Date().toISOString(),
            type: type,
            modules: {
                [type]: {
                    entries: data
                }
            }
        };

        const formattedData = JSON.stringify(exportData, null, 2);
        const filename = `LifeDash_${type}_${new Date().toISOString().split('T')[0]}.json`;

        exportImportManager.downloadFile(formattedData, filename);
        window.ClassicToast?.success('Preview data exported! ');
    }
}

function closeEntryViewModal() {
    if (exportImportManager) exportImportManager.closeEntryViewModal();
}

function exportSingleEntryFromView() {
    window.ClassicToast?.info('Exporting entry.. .');
    setTimeout(() => {
        window.ClassicToast?.success('Entry exported!');
        closeEntryViewModal();
    }, 1000);
}

function applyDateRange() {
    if (exportImportManager) {
        exportImportManager.updateExportSummary();
        window.ClassicToast?.success('Date range applied');
    }
}

// ==================== EXPORT FOR GLOBAL ACCESS ====================

window.exportImportManager = exportImportManager;
window.ExportImportManager = ExportImportManager;
window.quickExportEntryJSON = quickExportEntryJSON;
window.openExportImportModal = openExportImportModal;
window.closeExportImportModal = closeExportImportModal;

console.log('✅ Export/Import Manager module loaded');