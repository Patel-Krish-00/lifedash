/* ==================================================================================
   SLEEP TRACKER DASHBOARD - MAIN CONTROLLER
   ================================================================================== */

class SleepTrackerDashboard {
    constructor() {
        // ============================================================
        // DATA STATE
        // ============================================================
        this.allEntries = [];
        this.filteredEntries = [];
        this.currentPage = 1;
        this.entriesPerPage = 6;
        this.currentView = 'grid';
        this.currentEntryType = 'all'; // all, sleep, nap
        this.currentFilters = {};
        this.stats = {};
        this.currentEntry = null;

        // ============================================================
        // DOM ELEMENTS - CONTAINERS
        // ============================================================
        this.entriesContainer = document.getElementById('entriesContainer');
        this.emptyState = document.getElementById('emptyState');
        this.emptyStateMessage = document.getElementById('emptyStateMessage');

        // ============================================================
        // DOM ELEMENTS - VIEW CONTROLS
        // ============================================================
        this.viewBtns = document.querySelectorAll('.view-btn');
        this.typeTabs = document.querySelectorAll('.type-tab');

        // ============================================================
        // DOM ELEMENTS - SEARCH & FILTERS
        // ============================================================
        this.searchInput = document.getElementById('searchInput');
        this.searchClear = document.getElementById('searchClear');
        this.advancedSearchToggle = document.getElementById('advancedSearchToggle');
        this.advancedSearch = document.getElementById('advancedSearch');
        this.dateRangeFilter = document.getElementById('dateRangeFilter');
        this.qualityFilter = document.getElementById('qualityFilter');
        this.durationFilter = document.getElementById('durationFilter');
        this.dreamFilter = document.getElementById('dreamFilter');
        this.environmentFilter = document.getElementById('environmentFilter');
        this.sortFilter = document.getElementById('sortFilter');
        this.napTypeFilter = document.getElementById('napTypeFilter');
        this.customDateRange = document.getElementById('customDateRange');
        this.startDate = document.getElementById('startDate');
        this.endDate = document.getElementById('endDate');
        this.clearFilters = document.getElementById('clearFilters');
        this.applyFilters = document.getElementById('applyFilters');

        // ============================================================
        // DOM ELEMENTS - PAGINATION & RESULTS
        // ============================================================
        this.resultsCount = document.getElementById('resultsCount');
        this.filterInfo = document.getElementById('filterInfo');
        this.entriesPerPageSelect = document.getElementById('entriesPerPage');
        this.pagination = document.getElementById('pagination');
        this.prevPage = document.getElementById('prevPage');
        this.nextPage = document.getElementById('nextPage');
        this.pageInfo = document.getElementById('pageInfo');

        // ============================================================
        // DOM ELEMENTS - MODALS
        // ============================================================
        this.viewEntryModal = document.getElementById('viewEntryModal');
        this.deleteModal = document.getElementById('deleteModal');
        this.shortcutsModal = document.getElementById('shortcutsModal');
        this.settingsModal = document.getElementById('settingsModal');

        // ============================================================
        // EXPORT/IMPORT MANAGER INSTANCE
        // ============================================================
        this.exportImportManager = null;
    }

    /* ==================================================================================
       INITIALIZATION
       ================================================================================== */

    async init() {
        try {
            await this.loadData();
            this.applyFiltersMFn();
            this.updateStats();
            this.renderEntries();
            this.updatePagination();
            this.setupEventListeners();
            this.restoreUserPreferences();
            this.initializeExportImportManager();
        } catch (error) {
            console.error('Error initializing dashboard:', error);
            window.ClassicToast.error('Failed to initialize dashboard');
        }
    }

    /**
     * Initialize Export/Import Manager
     * - Creates a single instance of ExportImportManager
     * - All export/import logic is handled by the manager
     */
    initializeExportImportManager() {
        if (typeof ExportImportManager !== 'undefined') {
            this.exportImportManager = new ExportImportManager();
        } else {
            console.warn('ExportImportManager not loaded');
        }
    }

    /* ==================================================================================
       DATA LOADING & MANAGEMENT
       ================================================================================== */

    async loadData() {
        try {
            const sleepEntries = await window.LifeDash.SleepManager.getAll();
            const napEntries = await window.LifeDash.NapManager.getAll();

            this.allEntries = [
                ...sleepEntries.map(entry => ({ ...entry, entryType: 'sleep' })),
                ...napEntries.map(entry => ({ ...entry, entryType: 'nap' }))
            ];

            // Sort by date descending by default
            this.allEntries.sort((a, b) => {
                const dateA = new Date(a.sleep?.date || a.nap?.date || a.createdAt);
                const dateB = new Date(b.sleep?.date || b.nap?.date || b.createdAt);
                return dateB - dateA;
            });

            this.filteredEntries = [...this.allEntries];

        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }

    /* ==================================================================================
       STATISTICS CALCULATION
       ================================================================================== */

    updateStats() {
        const sleepEntries = this.allEntries.filter(e => e.entryType === 'sleep');
        const napEntries = this.allEntries.filter(e => e.entryType === 'nap');

        // Calculate stats
        const totalSleepEntries = sleepEntries.length;
        const totalNapEntries = napEntries.length;
        const avgSleepDuration = this.calculateAverageSleepDuration(sleepEntries);
        const avgSleepQuality = this.calculateAverageSleepQuality(sleepEntries);
        const sleepStreak = this.calculateStreak(sleepEntries);
        const totalDreams = this.allEntries.filter(e =>
            e.dream && Object.keys(e.dream).length > 0
        ).length;

        // Update DOM
        this.updateElement('totalSleepEntries', totalSleepEntries);
        this.updateElement('totalNapEntries', totalNapEntries);
        this.updateElement('avgSleepDuration', avgSleepDuration);
        this.updateElement('avgSleepQuality', avgSleepQuality);
        this.updateElement('sleepStreak', sleepStreak);
        this.updateElement('totalDreams', totalDreams);

        // Update tab counts
        this.updateElement('allCount', this.allEntries.length);
        this.updateElement('sleepCount', totalSleepEntries);
        this.updateElement('napCount', totalNapEntries);

        // Store stats
        this.stats = {
            totalSleepEntries,
            totalNapEntries,
            avgSleepDuration,
            avgSleepQuality,
            sleepStreak,
            totalDreams
        };
    }

    calculateAverageSleepDuration(sleepEntries) {
        let totalSleepMinutes = 0;
        let validSleepDurations = 0;

        sleepEntries.forEach(entry => {
            const duration = this.calculateSleepDuration(entry);
            if (duration > 0) {
                totalSleepMinutes += duration;
                validSleepDurations++;
            }
        });

        return validSleepDurations > 0
            ? this.formatDuration(Math.round(totalSleepMinutes / validSleepDurations))
            : '0h';
    }

    calculateAverageSleepQuality(sleepEntries) {
        let totalQuality = 0;
        let qualityCount = 0;

        sleepEntries.forEach(entry => {
            if (entry.sleep?.ratings?.overall) {
                totalQuality += entry.sleep.ratings.overall;
                qualityCount++;
            }
        });

        return qualityCount > 0
            ? (totalQuality / qualityCount).toFixed(1)
            : '0';
    }

    calculateSleepDuration(entry) {
        if (entry.entryType === 'sleep' && entry.sleep) {
            const sleepTime = entry.sleep.sleepTime;
            const wakeTime = entry.sleep.wakeTime;

            if (sleepTime && wakeTime) {
                const sleep = new Date(`2000-01-01 ${sleepTime}`);
                let wake = new Date(`2000-01-01 ${wakeTime}`);

                if (wake < sleep) {
                    wake = new Date(`2000-01-02 ${wakeTime}`);
                }

                const diffMs = wake - sleep;
                return Math.floor(diffMs / (1000 * 60)); // minutes
            }
        } else if (entry.entryType === 'nap' && entry.nap) {
            return entry.nap.duration || 0;
        }

        return 0;
    }

    calculateStreak(sleepEntries) {
        if (sleepEntries.length === 0) return 0;

        const dates = sleepEntries
            .map(entry => new Date(entry.sleep?.date || entry.createdAt))
            .sort((a, b) => b - a);

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < dates.length; i++) {
            const entryDate = new Date(dates[i]);
            entryDate.setHours(0, 0, 0, 0);

            const expectedDate = new Date(today);
            expectedDate.setDate(today.getDate() - streak);

            if (entryDate.getTime() === expectedDate.getTime()) {
                streak++;
            } else if (entryDate < expectedDate) {
                break;
            }
        }

        return streak;
    }

    /* ==================================================================================
       EVENT LISTENERS SETUP
       ================================================================================== */

    setupEventListeners() {
        this.setupViewControls();
        this.setupSearchAndFilters();
        this.setupPagination();
        this.setupActionButtons();
        this.setupModalListeners();
        this.setupKeyboardShortcuts();
    }

    /**
     * Setup View Control Listeners
     * - Grid, List, Timeline, Calendar views
     * - Entry type tabs (All, Sleep, Naps)
     */
    setupViewControls() {
        // View buttons
        this.viewBtns.forEach(btn => {
            btn.addEventListener('click', () => this.changeView(btn.dataset.view));
        });

        // Entry type tabs
        this.typeTabs.forEach(tab => {
            tab.addEventListener('click', () => this.changeEntryType(tab.dataset.type));
        });
    }

    /**
     * Setup Search and Filter Listeners
     */
    setupSearchAndFilters() {
        // Search input
        if (this.searchInput) {
            this.searchInput.addEventListener('input', () =>
                this.debounce(() => this.handleSearch(), 300)
            );
            this.searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') this.clearSearch();
            });
        }

        if (this.searchClear) {
            this.searchClear.addEventListener('click', () => this.clearSearch());
        }

        if (this.advancedSearchToggle) {
            this.advancedSearchToggle.addEventListener('click', () => this.toggleAdvancedSearch());
        }

        // Filters
        const filterElements = [
            this.dateRangeFilter,
            this.qualityFilter,
            this.durationFilter,
            this.dreamFilter,
            this.environmentFilter,
            this.sortFilter,
            this.napTypeFilter
        ];

        filterElements.forEach(element => {
            if (element) {
                element.addEventListener('change', () => this.handleFilterChange());
            }
        });

        // Custom date range
        if (this.dateRangeFilter) {
            this.dateRangeFilter.addEventListener('change', (e) => {
                this.customDateRange.style.display = e.target.value === 'custom' ? 'block' : 'none';
            });
        }

        if (this.startDate && this.endDate) {
            this.startDate.addEventListener('change', () => this.handleFilterChange());
            this.endDate.addEventListener('change', () => this.handleFilterChange());
        }

        // Filter action buttons
        if (this.clearFilters) {
            this.clearFilters.addEventListener('click', () => this.clearAllFilters());
        }

        if (this.applyFilters) {
            this.applyFilters.addEventListener('click', () => this.applyFiltersMFn());
        }
    }

    /**
     * Setup Pagination Listeners
     */
    setupPagination() {
        if (this.entriesPerPageSelect) {
            this.entriesPerPageSelect.addEventListener('change', () => this.handleEntriesPerPageChange());
        }

        if (this.prevPage) {
            this.prevPage.addEventListener('click', () => this.changePage(this.currentPage - 1));
        }

        if (this.nextPage) {
            this.nextPage.addEventListener('click', () => this.changePage(this.currentPage + 1));
        }
    }

    /**
     * Setup Action Buttons
     * - Export/Import buttons delegate to ExportImportManager
     * - Analytics button navigates to overview page
     */
    setupActionButtons() {
        const exportBtn = document.getElementById('exportData');
        const importBtn = document.getElementById('importData');
        const analyticsBtn = document.getElementById('viewAnalytics');

        // Export/Import - Delegate to manager
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.openExportImportModal());
        }

        if (importBtn) {
            importBtn.addEventListener('click', () => this.openExportImportModal());
        }

        // Analytics navigation
        if (analyticsBtn) {
            analyticsBtn.addEventListener('click', () => {
                window.location.href = 'sleep-overview.html';
            });
        }
    }

    setupModalListeners() {
        // View Modal
        const closeViewModal = document.getElementById('closeViewModal');
        const closeViewModalBtn = document.getElementById('closeViewModalBtn');
        const editFromViewBtn = document.getElementById('editFromViewBtn');

        if (closeViewModal) {
            closeViewModal.addEventListener('click', () => this.closeModal(this.viewEntryModal));
        }

        if (closeViewModalBtn) {
            closeViewModalBtn.addEventListener('click', () => this.closeModal(this.viewEntryModal));
        }

        if (editFromViewBtn) {
            editFromViewBtn.addEventListener('click', () => this.editEntryFromView());
        }

        // Delete Modal
        const closeDeleteModal = document.getElementById('closeDeleteModal');
        const cancelDelete = document.getElementById('cancelDelete');
        const confirmDelete = document.getElementById('confirmDelete');

        if (closeDeleteModal) {
            closeDeleteModal.addEventListener('click', () => this.closeModal(this.deleteModal));
        }

        if (cancelDelete) {
            cancelDelete.addEventListener('click', () => this.closeModal(this.deleteModal));
        }

        if (confirmDelete) {
            confirmDelete.addEventListener('click', () => this.confirmDeleteEntry());
        }

        // Shortcuts Modal
        const keyboardShortcuts = document.getElementById('keyboardShortcuts');
        const closeShortcutsModal = document.getElementById('closeShortcutsModal');

        if (keyboardShortcuts) {
            keyboardShortcuts.addEventListener('click', () => this.showModal(this.shortcutsModal));
        }

        if (closeShortcutsModal) {
            closeShortcutsModal.addEventListener('click', () => this.closeModal(this.shortcutsModal));
        }

        // Settings Modal
        const settings = document.getElementById('settings');
        const closeSettingsModal = document.getElementById('closeSettingsModal');

        if (settings) {
            settings.addEventListener('click', () => this.showModal(this.settingsModal));
        }

        if (closeSettingsModal) {
            closeSettingsModal.addEventListener('click', () => this.closeModal(this.settingsModal));
        }

        // Close modals on outside click
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeModal(modal);
            });
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+N - New Entry
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                window.location.href = 'sleep-tracker.html';
            }

            // Ctrl+F - Search
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                this.searchInput?.focus();
            }

            // Ctrl+Shift+F - Advanced Filters
            if (e.ctrlKey && e.shiftKey && e.key === 'F') {
                e.preventDefault();
                this.toggleAdvancedSearch();
            }

            // Ctrl+R - Clear Filters
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.clearAllFilters();
            }

            // View shortcuts (without modifiers)
            if (!e.ctrlKey && !e.shiftKey && !e.altKey) {
                if (e.key === 'g' || e.key === 'G') {
                    this.changeView('grid');
                } else if (e.key === 'l' || e.key === 'L') {
                    this.changeView('list');
                } else if (e.key === 't' || e.key === 'T') {
                    this.changeView('timeline');
                } else if (e.key === 'c' || e.key === 'C') {
                    this.changeView('calendar');
                } else if (e.key === '? ') {
                    this.showModal(this.shortcutsModal);
                }
            }
        });
    }

    /* ==================================================================================
       EXPORT/IMPORT DELEGATION
       ================================================================================== */

    /**
     * Open Export/Import Modal
     * - Delegates to ExportImportManager instance
     * - All export/import logic is handled by the manager
     */
    openExportImportModal() {
        if (this.exportImportManager) {
            this.exportImportManager.openModal();
        } else {
            window.ClassicToast.warning('Export/Import feature is not available');
        }
    }

    /**
     * Callback after successful import
     * - Reloads data and refreshes UI
     */
    async onImportComplete() {
        try {
            await this.loadData();
            this.applyFiltersMFn();
            this.updateStats();
            this.renderEntries();
            this.updatePagination();
            window.ClassicToast.success('Data imported successfully! ');
        } catch (error) {
            console.error('Error refreshing after import:', error);
            window.ClassicToast.error('Data imported but failed to refresh display');
        }
    }

    /* ==================================================================================
       VIEW MANAGEMENT
       ================================================================================== */

    changeView(view) {
        this.currentView = view;

        // Update active button
        this.viewBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        this.renderEntries();
        window.LifeDash.LocalStorage.set('sleepDashboardView', this.currentView);
    }

    changeEntryType(type) {
        this.currentEntryType = type;

        // Update active tab
        this.typeTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.type === type);
        });

        this.currentPage = 1;
        this.applyFiltersMFn();
    }

    /* ==================================================================================
       SEARCH & FILTERS
       ================================================================================== */

    handleSearch() {
        const query = this.searchInput?.value.trim() || '';

        if (this.searchClear) {
            this.searchClear.style.display = query ? 'block' : 'none';
        }

        this.currentFilters.search = query;
        this.applyFiltersMFn();
    }

    clearSearch() {
        if (this.searchInput) {
            this.searchInput.value = '';
            this.searchClear.style.display = 'none';
            this.handleSearch();
        }
    }

    toggleAdvancedSearch() {
        if (this.advancedSearch) {
            const isVisible = this.advancedSearch.style.display !== 'none';
            this.advancedSearch.style.display = isVisible ? 'none' : 'block';

            if (this.advancedSearchToggle) {
                const icon = this.advancedSearchToggle.querySelector('i');
                if (icon) {
                    icon.className = isVisible ? 'ri-filter-3-line' : 'ri-filter-3-fill';
                }
            }
        }
    }

    handleFilterChange() {
        this.currentFilters = {
            search: this.searchInput?.value.trim() || '',
            dateRange: this.dateRangeFilter?.value || '',
            quality: this.qualityFilter?.value || '',
            duration: this.durationFilter?.value || '',
            dream: this.dreamFilter?.value || '',
            environment: this.environmentFilter?.value || '',
            sort: this.sortFilter?.value || 'date-desc',
            napType: this.napTypeFilter?.value || '',
            startDate: this.startDate?.value || '',
            endDate: this.endDate?.value || ''
        };

        this.applyFiltersMFn();
        this.saveFilters();
    }

    applyFiltersMFn() {
        let filtered = [...this.allEntries];

        // Filter by entry type
        if (this.currentEntryType !== 'all') {
            filtered = filtered.filter(entry => entry.entryType === this.currentEntryType);
        }

        // Search filter
        if (this.currentFilters.search) {
            const query = this.currentFilters.search.toLowerCase();
            filtered = filtered.filter(entry => {
                const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;
                const notes = data?.notes || '';
                const dreamContent = entry.dream?.content || '';

                return notes.toLowerCase().includes(query) ||
                    dreamContent.toLowerCase().includes(query);
            });
        }

        // Date range filter
        if (this.currentFilters.dateRange) {
            filtered = this.filterByDateRange(filtered);
        }

        // Quality filter
        if (this.currentFilters.quality) {
            const quality = parseInt(this.currentFilters.quality);
            filtered = filtered.filter(entry => {
                if (entry.entryType === 'sleep') {
                    return entry.sleep?.ratings?.overall === quality;
                }
                return false;
            });
        }

        // Duration filter
        if (this.currentFilters.duration) {
            filtered = filtered.filter(entry => {
                const duration = this.calculateSleepDuration(entry);
                const hours = duration / 60;

                switch (this.currentFilters.duration) {
                    case 'short': return hours < 6;
                    case 'normal': return hours >= 6 && hours <= 8;
                    case 'long': return hours > 8;
                    default: return true;
                }
            });
        }

        // Dream filter
        if (this.currentFilters.dream) {
            filtered = filtered.filter(entry => {
                const hasDream = entry.dream && Object.keys(entry.dream).length > 0;
                return this.currentFilters.dream === 'yes' ? hasDream : !hasDream;
            });
        }

        // Environment filter
        if (this.currentFilters.environment) {
            filtered = filtered.filter(entry => {
                const hasEnvironment = entry.environment && Object.keys(entry.environment).length > 0;
                return this.currentFilters.environment === 'yes' ? hasEnvironment : !hasEnvironment;
            });
        }

        // Nap type filter
        if (this.currentFilters.napType) {
            filtered = filtered.filter(entry => {
                if (entry.entryType === 'nap') {
                    return entry.nap?.napType === this.currentFilters.napType;
                }
                return false;
            });
        }

        // Sorting
        filtered = this.sortEntries(filtered);

        this.filteredEntries = filtered;
        this.currentPage = 1;
        this.renderEntries();
        this.updateResultsInfo();
        this.updatePagination();
    }

    filterByDateRange(entries) {
        const now = new Date();
        let startDate, endDate;

        switch (this.currentFilters.dateRange) {
            case 'today':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
                break;
            case 'yesterday':
                endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
                break;
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                endDate = now;
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                endDate = now;
                break;
            case 'quarter':
                const quarter = Math.floor(now.getMonth() / 3);
                startDate = new Date(now.getFullYear(), quarter * 3, 1);
                endDate = now;
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                endDate = now;
                break;
            case 'custom':
                if (this.currentFilters.startDate) startDate = new Date(this.currentFilters.startDate);
                if (this.currentFilters.endDate) endDate = new Date(this.currentFilters.endDate);
                break;
        }

        if (startDate || endDate) {
            return entries.filter(entry => {
                const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;
                const entryDate = new Date(data?.date || entry.createdAt);
                return (!startDate || entryDate >= startDate) &&
                    (!endDate || entryDate <= endDate);
            });
        }

        return entries;
    }

    sortEntries(entries) {
        const sortBy = this.currentFilters.sort || 'date-desc';

        return entries.sort((a, b) => {
            const dataA = a.entryType === 'sleep' ? a.sleep : a.nap;
            const dataB = b.entryType === 'sleep' ? b.sleep : b.nap;

            switch (sortBy) {
                case 'date-asc':
                    return new Date(dataA?.date || a.createdAt) - new Date(dataB?.date || b.createdAt);
                case 'date-desc':
                    return new Date(dataB?.date || b.createdAt) - new Date(dataA?.date || a.createdAt);
                case 'quality-desc':
                    return (dataB?.ratings?.overall || 0) - (dataA?.ratings?.overall || 0);
                case 'quality-asc':
                    return (dataA?.ratings?.overall || 0) - (dataB?.ratings?.overall || 0);
                case 'duration-desc':
                    return this.calculateSleepDuration(b) - this.calculateSleepDuration(a);
                case 'duration-asc':
                    return this.calculateSleepDuration(a) - this.calculateSleepDuration(b);
                default:
                    return new Date(dataB?.date || b.createdAt) - new Date(dataA?.date || a.createdAt);
            }
        });
    }

    clearAllFilters() {
        // Reset all filter inputs
        if (this.searchInput) this.searchInput.value = '';
        if (this.dateRangeFilter) this.dateRangeFilter.value = '';
        if (this.qualityFilter) this.qualityFilter.value = '';
        if (this.durationFilter) this.durationFilter.value = '';
        if (this.dreamFilter) this.dreamFilter.value = '';
        if (this.environmentFilter) this.environmentFilter.value = '';
        if (this.sortFilter) this.sortFilter.value = 'date-desc';
        if (this.napTypeFilter) this.napTypeFilter.value = '';
        if (this.startDate) this.startDate.value = '';
        if (this.endDate) this.endDate.value = '';
        if (this.customDateRange) this.customDateRange.style.display = 'none';
        if (this.searchClear) this.searchClear.style.display = 'none';

        this.currentFilters = {};
        this.applyFiltersMFn();
        this.saveFilters();

        window.ClassicToast.success('All filters cleared');
    }

    saveFilters() {
        window.LifeDash.LocalStorage.set('sleepDashboardFilters', this.currentFilters);
    }

    /* ==================================================================================
       ENTRY RENDERING
       ================================================================================== */

    renderEntries() {
        if (!this.entriesContainer) return;

        const startIndex = (this.currentPage - 1) * this.entriesPerPage;
        const endIndex = this.entriesPerPage === this.filteredEntries.length ?
            this.filteredEntries.length :
            startIndex + this.entriesPerPage;
        const entriesToShow = this.filteredEntries.slice(startIndex, endIndex);

        if (entriesToShow.length === 0) {
            this.showEmptyState();
            return;
        }

        this.entriesContainer.style.display = 'grid';
        if (this.emptyState) this.emptyState.style.display = 'none';

        this.entriesContainer.className = `entries-container ${this.currentView}-view`;
        this.entriesContainer.innerHTML = entriesToShow.map(entry => this.createEntryCard(entry)).join('');

        this.attachCardListeners();
    }

    showEmptyState() {
        this.entriesContainer.style.display = 'none';
        if (this.emptyState) {
            this.emptyState.style.display = 'block';
            if (this.emptyStateMessage) {
                const hasFilters = Object.keys(this.currentFilters).some(key => this.currentFilters[key]);
                this.emptyStateMessage.textContent = hasFilters ?
                    'No entries match your current filters. Try adjusting your search criteria.' :
                    'Start tracking your sleep by creating your first entry';
            }
        }
    }

    createEntryCard(entry) {
        const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;
        const entryDate = new Date(data?.date || entry.createdAt);
        const dayMonth = window.LifeDash.formatDayMonth(entryDate);
        const formattedDate = window.LifeDash.formatDate(entryDate);
        const timeAgo = this.getTimeAgo(entryDate);

        const duration = this.calculateSleepDuration(entry);
        const formattedDuration = this.formatDuration(duration);

        const hasDream = entry.dream && Object.keys(entry.dream).length > 0;
        const hasEnvironment = entry.environment && Object.keys(entry.environment).length > 0;

        let qualityStars = '';
        if (entry.entryType === 'sleep' && data?.ratings?.overall) {
            const quality = data.ratings.overall;
            qualityStars = '⭐'.repeat(quality);
        }

        let timeInfo = '';
        if (entry.entryType === 'sleep' && data) {
            timeInfo = `
                <div class="entry-time-info">
                    ${data.bedtime ? `<div class="time-item"><i class="ri-moon-line"></i> Bedtime: ${data.bedtime}</div>` : ''}
                    ${data.wakeTime ? `<div class="time-item"><i class="ri-sun-line"></i> Wake: ${data.wakeTime}</div>` : ''}
                </div>
            `;
        } else if (entry.entryType === 'nap' && data) {
            timeInfo = `
                <div class="entry-time-info">
                    ${data.startTime ? `<div class="time-item"><i class="ri-time-line"></i> Start: ${data.startTime}</div>` : ''}
                    ${data.endTime ? `<div class="time-item"><i class="ri-time-line"></i> End: ${data.endTime}</div>` : ''}
                </div>
            `;
        }

        let additionalClasses = '';
        if (hasDream) additionalClasses += ' has-dream';
        if (hasEnvironment) additionalClasses += ' has-environment';

        return `
            <div class="entry-card ${entry.entryType}-entry${additionalClasses} slide-up" data-entry-id="${entry.id}">
                <div class="entry-header">
                    <div class="entry-type-badge ${entry.entryType}">
                        <i class="ri-${entry.entryType === 'sleep' ? 'hotel-bed' : 'zzz'}-line"></i>
                        ${entry.entryType}
                    </div>
                    <div class="entry-date-badge">
                        <div class="date-day">${dayMonth.day}</div>
                        <div class="date-month">${dayMonth.month}</div>
                    </div>
                </div>
                <div class="entry-body">
                    ${timeInfo}
                    ${qualityStars ? `
                        <div class="entry-quality">
                            <span class="quality-label">Quality:</span>
                            <div class="quality-stars">${qualityStars}</div>
                        </div>
                    ` : ''}
                    <div class="entry-stats">
                        <div class="stat-badge">
                            <i class="ri-time-line"></i>
                            <span class="stat-badge-label">Duration:</span>
                            <span class="stat-badge-value">${formattedDuration}</span>
                        </div>
                        ${entry.entryType === 'nap' && data?.napType ? `
                            <div class="stat-badge">
                                <i class="ri-information-line"></i>
                                <span class="stat-badge-label">Type:</span>
                                <span class="stat-badge-value">${data.napType}</span>
                            </div>
                        ` : ''}
                    </div>
                    ${(hasDream || hasEnvironment) ? `
                        <div class="entry-tags">
                            ${hasDream ? '<span class="entry-tag dream"><i class="ri-foggy-line"></i> Dream</span>' : ''}
                            ${hasEnvironment ? '<span class="entry-tag environment"><i class="ri-temp-hot-line"></i> Environment</span>' : ''}
                        </div>
                    ` : ''}
                </div>
                <div class="entry-footer">
                    <div class="entry-meta">${timeAgo} • ${formattedDate}</div>
                    <div class="entry-actions">
                        <button class="action-btn view-btn" data-action="view" data-entry-id="${entry.id}" title="View Details">
                            <i class="ri-eye-line"></i>
                        </button>
                        <button class="action-btn edit-btn" data-action="edit" data-entry-id="${entry.id}" title="Edit">
                            <i class="ri-edit-line"></i>
                        </button>
                        <button class="action-btn delete-btn delete" data-action="delete" data-entry-id="${entry.id}" title="Delete">
                            <i class="ri-delete-bin-line"></i>
                        </button>
                        <button class="action-btn download-btn" 
            data-action="download" 
            data-entry-id="${entry.id}" 
            data-entry-type="${entry.entryType}"
            title="Download as JSON"
            onclick="event.stopPropagation(); quickExportEntryJSON('${entry.id}', '${entry.entryType}')">
        <i class="ri-download-line"></i>
    </button>
                    </div>
                </div>
            </div>
        `;
    }

    attachCardListeners() {
        // Card click to view
        const cards = this.entriesContainer.querySelectorAll('.entry-card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.action-btn')) {
                    const entryId = card.dataset.entryId;
                    this.viewEntry(entryId);
                }
            });
        });

        // Action buttons
        const actionButtons = this.entriesContainer.querySelectorAll('.action-btn');
        actionButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                const entryId = btn.dataset.entryId;
                this.handleEntryAction(action, entryId);
            });
        });
    }

    handleEntryAction(action, entryId) {
        switch (action) {
            case 'view':
                this.viewEntry(entryId);
                break;
            case 'edit':
                this.editEntry(entryId);
                break;
            case 'delete':
                this.showDeleteModal(entryId);
                break;
        }
    }

    /* ==================================================================================
       ENTRY ACTIONS
       ================================================================================== */

    viewEntry(entryId) {
        const entry = this.allEntries.find(e => e.id === entryId);
        if (!entry) return;

        this.currentEntry = entry;
        const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;

        // Update modal title
        const modalTitle = document.getElementById('viewModalTitle');
        if (modalTitle) {
            modalTitle.innerHTML = `<i class="ri-${entry.entryType === 'sleep' ? 'hotel-bed' : 'zzz'}-line"></i> ${entry.entryType === 'sleep' ? 'Sleep' : 'Nap'} Entry Details`;
        }

        // Build content
        const viewContent = document.getElementById('viewEntryContent');
        if (!viewContent) return;

        viewContent.innerHTML = this.generateEntryViewHTML(entry, data);
        this.showModal(this.viewEntryModal);
    }

    generateEntryViewHTML(entry, data) {
        let html = '';

        // Basic Info Section
        html += `
            <div class="view-section">
                <div class="view-section-title">
                    <i class="ri-information-line"></i>
                    Basic Information
                </div>
                <div class="view-grid">
                    <div class="view-item">
                        <div class="view-item-label">Date</div>
                        <div class="view-item-value">${window.LifeDash.formatDate(new Date(data?.date || entry.createdAt))}</div>
                    </div>
                    <div class="view-item">
                        <div class="view-item-label">Type</div>
                        <div class="view-item-value">${entry.entryType === 'sleep' ? 'Sleep' : 'Nap'}</div>
                    </div>
                    <div class="view-item">
                        <div class="view-item-label">Duration</div>
                        <div class="view-item-value">${this.formatDuration(this.calculateSleepDuration(entry))}</div>
                    </div>
                    ${entry.entryType === 'sleep' && data?.ratings?.overall ? `
                        <div class="view-item">
                            <div class="view-item-label">Quality</div>
                            <div class="view-item-value">${'⭐'.repeat(data.ratings.overall)}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        // Sleep/Nap Details
        if (entry.entryType === 'sleep' && data) {
            html += this.generateSleepDetailsHTML(data);
        } else if (entry.entryType === 'nap' && data) {
            html += this.generateNapDetailsHTML(data);
        }

        // Dream Section
        if (entry.dream && Object.keys(entry.dream).length > 0) {
            html += this.generateDreamSectionHTML(entry.dream);
        }

        // Environment Section
        if (entry.environment && Object.keys(entry.environment).length > 0) {
            html += this.generateEnvironmentSectionHTML(entry.environment);
        }

        return html;
    }

    generateSleepDetailsHTML(data) {
        return `
            <div class="view-section">
                <div class="view-section-title">
                    <i class="ri-hotel-bed-line"></i>
                    Sleep Details
                </div>
                <div class="view-grid">
                    ${data.bedtime ? `
                        <div class="view-item">
                            <div class="view-item-label">Bedtime</div>
                            <div class="view-item-value">${data.bedtime}</div>
                        </div>
                    ` : ''}
                    ${data.sleepTime ? `
                        <div class="view-item">
                            <div class="view-item-label">Sleep Time</div>
                            <div class="view-item-value">${data.sleepTime}</div>
                        </div>
                    ` : ''}
                    ${data.wakeTime ? `
                        <div class="view-item">
                            <div class="view-item-label">Wake Time</div>
                            <div class="view-item-value">${data.wakeTime}</div>
                        </div>
                    ` : ''}
                    ${data.outOfBed ? `
                        <div class="view-item">
                            <div class="view-item-label">Out of Bed</div>
                            <div class="view-item-value">${data.outOfBed}</div>
                        </div>
                    ` : ''}
                </div>
                ${data.ratings ? `
                    <div class="view-grid" style="margin-top: 16px;">
                        ${Object.entries(data.ratings).map(([key, value]) => `
                            <div class="view-item">
                                <div class="view-item-label">${key.charAt(0).toUpperCase() + key.slice(1)} Rating</div>
                                <div class="view-item-value">${'⭐'.repeat(value)}</div>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
                ${data.factors && data.factors.length > 0 ? `
                    <div style="margin-top: 16px;">
                        <div class="view-item-label">Factors</div>
                        <div class="entry-tags" style="margin-top: 8px;">
                            ${data.factors.map(factor => `<span class="entry-tag">${factor}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
                ${data.notes ? `
                    <div style="margin-top: 16px;">
                        <div class="view-item-label">Notes</div>
                        <div class="view-item-value" style="margin-top: 8px;">${data.notes}</div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    generateNapDetailsHTML(data) {
        return `
            <div class="view-section">
                <div class="view-section-title">
                    <i class="ri-zzz-line"></i>
                    Nap Details
                </div>
                <div class="view-grid">
                    ${data.napType ? `
                        <div class="view-item">
                            <div class="view-item-label">Nap Type</div>
                            <div class="view-item-value">${data.napType}</div>
                        </div>
                    ` : ''}
                    ${data.startTime ? `
                        <div class="view-item">
                            <div class="view-item-label">Start Time</div>
                            <div class="view-item-value">${data.startTime}</div>
                        </div>
                    ` : ''}
                    ${data.endTime ? `
                        <div class="view-item">
                            <div class="view-item-label">End Time</div>
                            <div class="view-item-value">${data.endTime}</div>
                        </div>
                    ` : ''}
                    ${data.refreshedLevel ? `
                        <div class="view-item">
                            <div class="view-item-label">Refreshed Level</div>
                            <div class="view-item-value">${data.refreshedLevel}</div>
                        </div>
                    ` : ''}
                    ${data.sleepDepth ? `
                        <div class="view-item">
                            <div class="view-item-label">Sleep Depth</div>
                            <div class="view-item-value">${data.sleepDepth}</div>
                        </div>
                    ` : ''}
                </div>
                ${data.notes ? `
                    <div style="margin-top: 16px;">
                        <div class="view-item-label">Notes</div>
                        <div class="view-item-value" style="margin-top: 8px;">${data.notes}</div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    generateDreamSectionHTML(dream) {
        return `
            <div class="view-section">
                <div class="view-section-title">
                    <i class="ri-foggy-line"></i>
                    Dream Journal
                </div>
                ${dream.title ? `
                    <div class="view-item" style="margin-bottom: 12px;">
                        <div class="view-item-label">Title</div>
                        <div class="view-item-value">${dream.title}</div>
                    </div>
                ` : ''}
                <div class="view-grid">
                    ${dream.type ? `
                        <div class="view-item">
                            <div class="view-item-label">Type</div>
                            <div class="view-item-value">${dream.type}</div>
                        </div>
                    ` : ''}
                    ${dream.vividness ? `
                        <div class="view-item">
                            <div class="view-item-label">Vividness</div>
                            <div class="view-item-value">${dream.vividness}/10</div>
                        </div>
                    ` : ''}
                    ${dream.emotion ? `
                        <div class="view-item">
                            <div class="view-item-label">Emotion</div>
                            <div class="view-item-value">${dream.emotion}</div>
                        </div>
                    ` : ''}
                </div>
                ${dream.content ? `
                    <div style="margin-top: 16px;">
                        <div class="view-item-label">Content</div>
                        <div class="view-item-value" style="margin-top: 8px;">${dream.content}</div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    generateEnvironmentSectionHTML(env) {
        return `
            <div class="view-section">
                <div class="view-section-title">
                    <i class="ri-temp-hot-line"></i>
                    Environment Data
                </div>
                <div class="view-grid">
                    ${env.temperature ? `
                        <div class="view-item">
                            <div class="view-item-label">Temperature</div>
                            <div class="view-item-value">${env.temperature}°C</div>
                        </div>
                    ` : ''}
                    ${env.humidity ? `
                        <div class="view-item">
                            <div class="view-item-label">Humidity</div>
                            <div class="view-item-value">${env.humidity}%</div>
                        </div>
                    ` : ''}
                    ${env.lightLevel !== undefined ? `
                        <div class="view-item">
                            <div class="view-item-label">Light Level</div>
                            <div class="view-item-value">${env.lightLevel}%</div>
                        </div>
                    ` : ''}
                    ${env.noiseLevel !== undefined ? `
                        <div class="view-item">
                            <div class="view-item-label">Noise Level</div>
                            <div class="view-item-value">${env.noiseLevel}dB</div>
                        </div>
                    ` : ''}
                    ${env.airQuality ? `
                        <div class="view-item">
                            <div class="view-item-label">Air Quality</div>
                            <div class="view-item-value">${env.airQuality}</div>
                        </div>
                    ` : ''}
                    ${env.temperatureFeeling ? `
                        <div class="view-item">
                            <div class="view-item-label">Temperature Feeling</div>
                            <div class="view-item-value">${env.temperatureFeeling}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    editEntry(entryId) {
        window.location.href = `sleep-tracker.html?id=${entryId}`;
    }

    editEntryFromView() {
        if (this.currentEntry) {
            this.editEntry(this.currentEntry.id);
        }
    }

    showDeleteModal(entryId) {
        const entry = this.allEntries.find(e => e.id === entryId);
        if (!entry) return;

        this.currentEntry = entry;
        const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;
        const entryDate = window.LifeDash.formatDate(new Date(data?.date || entry.createdAt));

        const deleteInfo = document.getElementById('deleteEntryInfo');
        if (deleteInfo) {
            deleteInfo.innerHTML = `
                <p><strong>Type:</strong> ${entry.entryType === 'sleep' ? 'Sleep' : 'Nap'} Entry</p>
                <p><strong>Date:</strong> ${entryDate}</p>
                <p><strong>Duration:</strong> ${this.formatDuration(this.calculateSleepDuration(entry))}</p>
            `;
        }

        this.showModal(this.deleteModal);
    }

    async confirmDeleteEntry() {
        if (!this.currentEntry) return;

        try {
            const manager = this.currentEntry.entryType === 'sleep'
                ? window.LifeDash.SleepManager
                : window.LifeDash.NapManager;

            await manager.delete(this.currentEntry.id);

            this.closeModal(this.deleteModal);
            window.ClassicToast.success('Entry deleted successfully');

            await this.loadData();
            this.applyFiltersMFn();
            this.updateStats();
        } catch (error) {
            console.error('Error deleting entry:', error);
            window.ClassicToast.error('Failed to delete entry');
        }
    }

    /* ==================================================================================
       PAGINATION
       ================================================================================== */

    handleEntriesPerPageChange() {
        const value = this.entriesPerPageSelect?.value;
        if (value === 'all') {
            this.entriesPerPage = this.filteredEntries.length;
        } else {
            this.entriesPerPage = parseInt(value, 10);
        }

        this.currentPage = 1;
        this.renderEntries();
        this.updatePagination();
    }

    updatePagination() {
        if (!this.pagination) return;

        const totalPages = Math.ceil(this.filteredEntries.length / this.entriesPerPage);

        if (totalPages <= 1) {
            this.pagination.style.display = 'none';
            return;
        }

        this.pagination.style.display = 'flex';

        if (this.prevPage) {
            this.prevPage.disabled = this.currentPage === 1;
        }

        if (this.nextPage) {
            this.nextPage.disabled = this.currentPage === totalPages;
        }

        if (this.pageInfo) {
            this.pageInfo.textContent = `Page ${this.currentPage} of ${totalPages}`;
        }
    }

    changePage(page) {
        const totalPages = Math.ceil(this.filteredEntries.length / this.entriesPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderEntries();
            this.updatePagination();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    updateResultsInfo() {
        if (this.resultsCount) {
            const count = this.filteredEntries.length;
            this.resultsCount.textContent = `${count} ${count === 1 ? 'entry' : 'entries'} found`;
        }

        if (this.filterInfo) {
            const activeFilters = Object.keys(this.currentFilters).filter(key => this.currentFilters[key]);
            if (activeFilters.length > 0) {
                this.filterInfo.textContent = ` (${activeFilters.length} filter${activeFilters.length > 1 ? 's' : ''} active)`;
            } else {
                this.filterInfo.textContent = '';
            }
        }
    }

    /* ==================================================================================
       MODAL CONTROLS
       ================================================================================== */

    showModal(modal) {
        if (modal) {
            modal.classList.add('active');
        }
    }

    closeModal(modal) {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'scroll';
        }
    }

    /* ==================================================================================
       USER PREFERENCES
       ================================================================================== */

    restoreUserPreferences() {
        // Restore view
        const savedView = window.LifeDash.LocalStorage.get('sleepDashboardView');
        if (savedView) {
            this.changeView(savedView);
        }

        // Restore filters
        const savedFilters = window.LifeDash.LocalStorage.get('sleepDashboardFilters');
        if (savedFilters) {
            this.currentFilters = savedFilters;
            // Populate filter inputs
            if (this.dateRangeFilter && savedFilters.dateRange) this.dateRangeFilter.value = savedFilters.dateRange;
            if (this.qualityFilter && savedFilters.quality) this.qualityFilter.value = savedFilters.quality;
            if (this.durationFilter && savedFilters.duration) this.durationFilter.value = savedFilters.duration;
            if (this.dreamFilter && savedFilters.dream) this.dreamFilter.value = savedFilters.dream;
            if (this.environmentFilter && savedFilters.environment) this.environmentFilter.value = savedFilters.environment;
            if (this.sortFilter && savedFilters.sort) this.sortFilter.value = savedFilters.sort;
            if (this.napTypeFilter && savedFilters.napType) this.napTypeFilter.value = savedFilters.napType;
        }
    }

    /* ==================================================================================
       UTILITY FUNCTIONS
       ================================================================================== */

    formatDuration(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;

        if (hours > 0 && mins > 0) {
            return `${hours}h ${mins}m`;
        } else if (hours > 0) {
            return `${hours}h`;
        } else {
            return `${mins}m`;
        }
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
        return `${Math.floor(diffDays / 365)} years ago`;
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            // Add animation
            element.style.animation = 'none';
            setTimeout(() => {
                element.style.animation = 'countUp 0.5s ease-out';
            }, 10);
        }
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

/* ==================================================================================
   INITIALIZATION
   ================================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
    const dashboard = new SleepTrackerDashboard();
    await dashboard.init();

    // Store instance globally for debugging
    window.sleepDashboard = dashboard;
});