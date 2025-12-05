// ==================== MOOD TRACKER DASHBOARD - COMPLETE JS ====================

class MoodTrackerDashboard {
    constructor() {
        // State
        this.currentView = 'grid';
        this.currentTab = 'all';
        this.currentPage = 1;
        this.entriesPerPage = 12;
        this.allEntries = [];
        this.filteredEntries = [];
        this.displayedEntries = [];
        this.autoRefreshInterval = null;
        this.selectedEntryId = null;

        // Settings (defaults)
        this.settings = {
            moodColors: true,
            fullDetails: true,
            cardContentStyle: 'full',
            defaultViewMode: 'grid',
            visibleStats: ['totalEntries', 'avgMoodScore', 'currentStreak', 'mostCommonMood', 'avgEnergy', 'totalImages'],
            showMoodRangeTabs: true,
            defaultEntriesPerPage: 12,
            autoRefreshInterval: 0
        };

        // Filters
        this.filters = {
            search: '',
            dateRange: '',
            startDate: null,
            endDate: null,
            moodType: '',
            moodScore: '',
            energy: '',
            stress: '',
            photos: '',
            tags: '',
            factors: '',
            activities: '',
            sort: 'date-desc'
        };

        // DOM Elements
        this.elements = {};
    }

    // ==================== INITIALIZATION ====================

    async init() {
        try {
            // Initialize managers
            await LifeDash.MoodDataManager.init();
            await LifeDash.MoodImageManager.init();

            // Cache DOM (must happen after DOM is ready)
            this.cacheElements();

            // Load settings
            this.loadSettings();

            // Load theme
            this.loadTheme();

            // Load data
            await this.loadAllEntries();

            // Setup listeners
            this.setupEventListeners();
            this.setupKeyboardShortcuts();

            // Initial render
            this.applyFilters();
            this.renderEntries();
            this.updateStats();

            // Start auto-refresh if enabled
            if (this.settings.autoRefreshInterval > 0) {
                this.startAutoRefresh();
            }

            console.log('✅ Mood Tracker Dashboard initialized');
            ClassicToast.success('Dashboard loaded successfully');

        } catch (error) {
            console.error('❌ Error initializing dashboard:', error);
            ClassicToast.error('Failed to load dashboard: ' + error.message);

            // Show error in UI
            const container = document.getElementById('entriesContainer');
            if (container) {
                container.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="ri-error-warning-line" style="font-size: 4rem; color: #ef4444;"></i>
                    <h3 style="margin: 1rem 0;">Failed to Initialize Dashboard</h3>
                    <p style="color: #6b7280;">${error.message}</p>
                    <button class="btn btn-primary" onclick="location.reload()" style="margin-top: 1rem;">
                        <i class="ri-refresh-line"></i> Reload Page
                    </button>
                </div>
            `;
            }
        }
    }
    
    cacheElements() {
        // Stats
        this.elements.totalEntries = document.getElementById('totalEntries');
        this.elements.avgMoodScore = document.getElementById('avgMoodScore');
        this.elements.currentStreak = document.getElementById('currentStreak');
        this.elements.mostCommonMood = document.getElementById('mostCommonMood');
        this.elements.avgEnergy = document.getElementById('avgEnergy');
        this.elements.totalImages = document.getElementById('totalImages');

        // Tab counts
        this.elements.allCount = document.getElementById('allCount');
        this.elements.highCount = document.getElementById('highCount');
        this.elements.neutralCount = document.getElementById('neutralCount');
        this.elements.lowCount = document.getElementById('lowCount');

        // Search & Filters
        this.elements.searchInput = document.getElementById('searchInput');
        this.elements.searchClear = document.getElementById('searchClear');
        this.elements.advancedSearch = document.getElementById('advancedSearch');
        this.elements.customDateRange = document.getElementById('customDateRange');

        // Results
        this.elements.resultsCount = document.getElementById('resultsCount');
        this.elements.filterInfo = document.getElementById('filterInfo');
        this.elements.entriesContainer = document.getElementById('entriesContainer');
        this.elements.emptyState = document.getElementById('emptyState');
        this.elements.emptyStateMessage = document.getElementById('emptyStateMessage');

        // Pagination
        this.elements.pagination = document.getElementById('pagination');
        this.elements.pageInfo = document.getElementById('pageInfo');
        this.elements.prevPage = document.getElementById('prevPage');
        this.elements.nextPage = document.getElementById('nextPage');
        this.elements.entriesPerPageSelect = document.getElementById('entriesPerPage');

        // Modals
        this.elements.viewModal = document.getElementById('viewEntryModal');
        this.elements.viewModalTitle = document.getElementById('viewModalTitle');
        this.elements.viewEntryContent = document.getElementById('viewEntryContent');
        this.elements.deleteModal = document.getElementById('deleteModal');
        this.elements.deleteEntryInfo = document.getElementById('deleteEntryInfo');
        this.elements.settingsModal = document.getElementById('settingsModal');
        this.elements.shortcutsModal = document.getElementById('shortcutsModal');

        // Verify critical elements exist
        const criticalElements = ['entriesContainer', 'emptyState', 'pagination'];
        const missing = criticalElements.filter(key => !this.elements[key]);

        if (missing.length > 0) {
            console.error('❌ Missing critical elements:', missing);
            throw new Error(`Critical DOM elements missing: ${missing.join(', ')}`);
        }
    }

    // ==================== DATA LOADING ====================

    async loadAllEntries() {
        try {
            this.allEntries = await LifeDash.MoodDataManager.getAll({
                sortBy: 'date',
                sortOrder: 'desc'
            });

            console.log(`Loaded ${this.allEntries.length} mood entries`);

        } catch (error) {
            console.error('Error loading entries:', error);
            this.allEntries = [];
        }
    }

    async refreshData() {
        await this.loadAllEntries();
        this.applyFilters();
        this.renderEntries();
        this.updateStats();
        ClassicToast.info('Dashboard refreshed');
    }

    // ==================== EVENT LISTENERS ====================

    setupEventListeners() {
        // View controls
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchView(btn.dataset.view));
        });

        // Tab navigation
        document.querySelectorAll('.type-tab').forEach(tab => {
            tab.addEventListener('click', () => this.switchTab(tab.dataset.type));
        });

        // Search
        this.elements.searchInput?.addEventListener('input', (e) => {
            this.filters.search = e.target.value;
            this.elements.searchClear.style.display = e.target.value ? 'flex' : 'none';
        });

        document.getElementById('searchBtn')?.addEventListener('click', () => {
            this.applyFilters();
            this.renderEntries();
        });

        this.elements.searchClear?.addEventListener('click', () => {
            this.elements.searchInput.value = '';
            this.filters.search = '';
            this.elements.searchClear.style.display = 'none';
            this.applyFilters();
            this.renderEntries();
        });

        // Advanced filters toggle
        document.getElementById('advancedSearchToggle')?.addEventListener('click', () => {
            const isVisible = this.elements.advancedSearch.style.display === 'block';
            this.elements.advancedSearch.style.display = isVisible ? 'none' : 'block';
        });

        // Date range filter
        document.getElementById('dateRangeFilter')?.addEventListener('change', (e) => {
            this.filters.dateRange = e.target.value;
            this.elements.customDateRange.style.display = e.target.value === 'custom' ? 'block' : 'none';
            this.calculateDateRange();
        });

        // Custom date inputs
        document.getElementById('startDate')?.addEventListener('change', (e) => {
            this.filters.startDate = e.target.value;
        });

        document.getElementById('endDate')?.addEventListener('change', (e) => {
            this.filters.endDate = e.target.value;
        });

        // Other filters
        document.getElementById('moodTypeFilter')?.addEventListener('change', (e) => {
            this.filters.moodType = e.target.value;
        });

        document.getElementById('moodScoreFilter')?.addEventListener('change', (e) => {
            this.filters.moodScore = e.target.value;
        });

        document.getElementById('energyFilter')?.addEventListener('change', (e) => {
            this.filters.energy = e.target.value;
        });

        document.getElementById('stressFilter')?.addEventListener('change', (e) => {
            this.filters.stress = e.target.value;
        });

        document.getElementById('photosFilter')?.addEventListener('change', (e) => {
            this.filters.photos = e.target.value;
        });

        document.getElementById('tagsFilter')?.addEventListener('change', (e) => {
            this.filters.tags = e.target.value;
        });

        document.getElementById('factorsFilter')?.addEventListener('change', (e) => {
            this.filters.factors = e.target.value;
        });

        document.getElementById('activitiesFilter')?.addEventListener('change', (e) => {
            this.filters.activities = e.target.value;
        });

        document.getElementById('sortFilter')?.addEventListener('change', (e) => {
            this.filters.sort = e.target.value;
        });

        // Filter actions
        document.getElementById('applyFilters')?.addEventListener('click', () => {
            this.applyFilters();
            this.renderEntries();
            ClassicToast.success('Filters applied');
        });

        document.getElementById('clearFilters')?.addEventListener('click', () => {
            this.clearFilters();
        });

        // Entries per page
        this.elements.entriesPerPageSelect?.addEventListener('change', (e) => {
            this.entriesPerPage = e.target.value === 'all' ? 999999 : parseInt(e.target.value);
            this.currentPage = 1;
            this.renderEntries();
        });

        // Pagination
        this.elements.prevPage?.addEventListener('click', () => this.previousPage());
        this.elements.nextPage?.addEventListener('click', () => this.nextPage());

        // Header actions
        document.getElementById('viewAnalytics')?.addEventListener('click', () => {
            ClassicToast.info('Analytics page coming soon! ');
        });

        document.getElementById('exportData')?.addEventListener('click', () => this.exportData());
        document.getElementById('importData')?.addEventListener('click', () => this.importData());

        // Theme toggle
        document.getElementById('themeToggle')?.addEventListener('click', () => this.toggleTheme());

        // Modals
        document.getElementById('settings')?.addEventListener('click', () => this.openSettings());
        document.getElementById('keyboardShortcuts')?.addEventListener('click', () => this.openShortcuts());

        // Modal close buttons
        this.setupModalCloseListeners();

        // Settings
        this.setupSettingsListeners();
    }

    setupModalCloseListeners() {
        // View Modal
        document.getElementById('closeViewModal')?.addEventListener('click', () => this.closeModal('viewEntryModal'));
        document.getElementById('closeViewModalBtn')?.addEventListener('click', () => this.closeModal('viewEntryModal'));
        document.getElementById('editFromViewBtn')?.addEventListener('click', () => this.editFromView());

        // Delete Modal
        document.getElementById('closeDeleteModal')?.addEventListener('click', () => this.closeModal('deleteModal'));
        document.getElementById('cancelDelete')?.addEventListener('click', () => this.closeModal('deleteModal'));
        document.getElementById('confirmDelete')?.addEventListener('click', () => this.confirmDelete());

        // Settings Modal
        document.getElementById('closeSettingsModal')?.addEventListener('click', () => this.closeModal('settingsModal'));
        document.getElementById('cancelSettingsBtn')?.addEventListener('click', () => this.closeModal('settingsModal'));
        document.getElementById('saveSettingsBtn')?.addEventListener('click', () => this.saveSettings());

        // Shortcuts Modal
        document.getElementById('closeShortcutsModal')?.addEventListener('click', () => this.closeModal('shortcutsModal'));

        // Click outside to close
        [this.elements.viewModal, this.elements.deleteModal, this.elements.settingsModal, this.elements.shortcutsModal].forEach(modal => {
            if (modal) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        this.closeModal(modal.id);
                    }
                });
            }
        });
    }

    setupSettingsListeners() {
        // Mood colors toggle
        document.getElementById('moodColorsToggle')?.addEventListener('change', (e) => {
            this.settings.moodColors = e.target.checked;
        });

        // Full details toggle
        document.getElementById('fullDetailsToggle')?.addEventListener('change', (e) => {
            this.settings.fullDetails = e.target.checked;
        });

        // Card content style
        document.getElementById('cardContentStyle')?.addEventListener('change', (e) => {
            this.settings.cardContentStyle = e.target.value;
        });

        // Default view mode
        document.getElementById('defaultViewMode')?.addEventListener('change', (e) => {
            this.settings.defaultViewMode = e.target.value;
        });

        // Show mood range tabs
        document.getElementById('showMoodRangeTabs')?.addEventListener('change', (e) => {
            this.settings.showMoodRangeTabs = e.target.checked;
        });

        // Default entries per page
        document.getElementById('defaultEntriesPerPage')?.addEventListener('change', (e) => {
            this.settings.defaultEntriesPerPage = parseInt(e.target.value);
        });

        // Auto refresh interval
        document.getElementById('autoRefreshInterval')?.addEventListener('change', (e) => {
            this.settings.autoRefreshInterval = parseInt(e.target.value);
        });

        // Reset settings
        document.getElementById('resetSettings')?.addEventListener('click', () => {
            if (confirm('Reset all settings to default values?')) {
                this.resetSettings();
            }
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Don't trigger if typing in input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            const ctrl = e.ctrlKey || e.metaKey;
            const shift = e.shiftKey;
            const key = e.key.toLowerCase();

            // Ctrl+N - New Entry
            if (ctrl && key === 'n') {
                e.preventDefault();
                window.location.href = 'mood-entry.html';
            }

            // Ctrl+D - Dashboard
            if (ctrl && key === 'd') {
                e.preventDefault();
                window.location.href = 'dashboard.html';
            }

            // Ctrl+A - Analytics
            if (ctrl && key === 'a') {
                e.preventDefault();
                ClassicToast.info('Analytics page coming soon!');
            }

            // Ctrl+F - Search
            if (ctrl && key === 'f') {
                e.preventDefault();
                this.elements.searchInput?.focus();
            }

            // Ctrl+Shift+F - Advanced Filters
            if (ctrl && shift && key === 'f') {
                e.preventDefault();
                const isVisible = this.elements.advancedSearch.style.display === 'block';
                this.elements.advancedSearch.style.display = isVisible ? 'none' : 'block';
            }

            // Ctrl+R - Clear Filters
            if (ctrl && key === 'r') {
                e.preventDefault();
                this.clearFilters();
            }

            // View shortcuts
            if (key === 'g') {
                this.switchView('grid');
            }
            if (key === 'l') {
                this.switchView('list');
            }
            if (key === 't') {
                this.switchView('timeline');
            }
            if (key === 'c') {
                this.switchView('calendar');
            }

            // E - Export
            if (key === 'e') {
                this.exportData();
            }

            // I - Import
            if (key === 'i') {
                this.importData();
            }

            // S - Settings
            if (key === 's') {
                this.openSettings();
            }

            // ?  - Shortcuts
            if (key === '?') {
                this.openShortcuts();
            }
        });
    }

    // ==================== FILTERING & SORTING ====================

    calculateDateRange() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        switch (this.filters.dateRange) {
            case 'today':
                this.filters.startDate = today.toISOString().split('T')[0];
                this.filters.endDate = today.toISOString().split('T')[0];
                break;
            case 'yesterday':
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                this.filters.startDate = yesterday.toISOString().split('T')[0];
                this.filters.endDate = yesterday.toISOString().split('T')[0];
                break;
            case 'week':
                const weekStart = new Date(today);
                weekStart.setDate(weekStart.getDate() - weekStart.getDay());
                this.filters.startDate = weekStart.toISOString().split('T')[0];
                this.filters.endDate = today.toISOString().split('T')[0];
                break;
            case 'month':
                const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
                this.filters.startDate = monthStart.toISOString().split('T')[0];
                this.filters.endDate = today.toISOString().split('T')[0];
                break;
            case 'quarter':
                const quarter = Math.floor(today.getMonth() / 3);
                const quarterStart = new Date(today.getFullYear(), quarter * 3, 1);
                this.filters.startDate = quarterStart.toISOString().split('T')[0];
                this.filters.endDate = today.toISOString().split('T')[0];
                break;
            case 'year':
                const yearStart = new Date(today.getFullYear(), 0, 1);
                this.filters.startDate = yearStart.toISOString().split('T')[0];
                this.filters.endDate = today.toISOString().split('T')[0];
                break;
            case 'custom':
                // Use manually entered dates
                break;
            default:
                this.filters.startDate = null;
                this.filters.endDate = null;
        }
    }

    applyFilters() {
        let filtered = [...this.allEntries];

        // Tab filter (mood range)
        if (this.currentTab !== 'all') {
            filtered = filtered.filter(entry => {
                if (this.currentTab === 'high') return entry.moodValue >= 7;
                if (this.currentTab === 'neutral') return entry.moodValue >= 4 && entry.moodValue <= 6;
                if (this.currentTab === 'low') return entry.moodValue <= 3;
                return true;
            });
        }

        // Search
        if (this.filters.search) {
            const search = this.filters.search.toLowerCase();
            filtered = filtered.filter(entry =>
                entry.title?.toLowerCase().includes(search) ||
                entry.notes?.toLowerCase().includes(search) ||
                entry.gratitude?.toLowerCase().includes(search) ||
                entry.tags?.some(tag => tag.toLowerCase().includes(search))
            );
        }

        // Date range
        if (this.filters.startDate) {
            filtered = filtered.filter(entry => {
                const entryDate = new Date(entry.date);
                const startDate = new Date(this.filters.startDate);
                return entryDate >= startDate;
            });
        }

        if (this.filters.endDate) {
            filtered = filtered.filter(entry => {
                const entryDate = new Date(entry.date);
                const endDate = new Date(this.filters.endDate);
                endDate.setHours(23, 59, 59, 999);
                return entryDate <= endDate;
            });
        }

        // Mood type
        if (this.filters.moodType) {
            filtered = filtered.filter(entry => entry.mood === this.filters.moodType);
        }

        // Mood score range
        if (this.filters.moodScore) {
            filtered = filtered.filter(entry => {
                if (this.filters.moodScore === 'high') return entry.moodValue >= 7;
                if (this.filters.moodScore === 'neutral') return entry.moodValue >= 4 && entry.moodValue <= 6;
                if (this.filters.moodScore === 'low') return entry.moodValue <= 3;
                return true;
            });
        }

        // Energy level
        if (this.filters.energy) {
            filtered = filtered.filter(entry => {
                if (this.filters.energy === 'high') return entry.energy >= 7;
                if (this.filters.energy === 'medium') return entry.energy >= 4 && entry.energy <= 6;
                if (this.filters.energy === 'low') return entry.energy <= 3;
                return true;
            });
        }

        // Stress level
        if (this.filters.stress) {
            filtered = filtered.filter(entry => {
                if (this.filters.stress === 'low') return entry.stress <= 3;
                if (this.filters.stress === 'medium') return entry.stress >= 4 && entry.stress <= 6;
                if (this.filters.stress === 'high') return entry.stress >= 7;
                return true;
            });
        }

        // Photos
        if (this.filters.photos) {
            filtered = filtered.filter(entry => {
                const hasPhotos = entry.photos && entry.photos.length > 0;
                return this.filters.photos === 'yes' ? hasPhotos : !hasPhotos;
            });
        }

        // Tags
        if (this.filters.tags) {
            filtered = filtered.filter(entry => {
                const hasTags = entry.tags && entry.tags.length > 0;
                return this.filters.tags === 'yes' ? hasTags : !hasTags;
            });
        }

        // Factors
        if (this.filters.factors) {
            filtered = filtered.filter(entry =>
                entry.factors && entry.factors.includes(this.filters.factors)
            );
        }

        // Activities
        if (this.filters.activities) {
            filtered = filtered.filter(entry =>
                entry.activities && entry.activities.includes(this.filters.activities)
            );
        }

        // Sorting
        filtered.sort((a, b) => {
            switch (this.filters.sort) {
                case 'date-desc':
                    return new Date(b.date) - new Date(a.date);
                case 'date-asc':
                    return new Date(a.date) - new Date(b.date);
                case 'mood-desc':
                    return b.moodValue - a.moodValue;
                case 'mood-asc':
                    return a.moodValue - b.moodValue;
                case 'energy-desc':
                    return b.energy - a.energy;
                case 'energy-asc':
                    return a.energy - b.energy;
                default:
                    return new Date(b.date) - new Date(a.date);
            }
        });

        this.filteredEntries = filtered;
        this.currentPage = 1;
        this.updateResultsInfo();
        this.updateTabCounts();
    }

    clearFilters() {
        // Reset filter object
        this.filters = {
            search: '',
            dateRange: '',
            startDate: null,
            endDate: null,
            moodType: '',
            moodScore: '',
            energy: '',
            stress: '',
            photos: '',
            tags: '',
            factors: '',
            activities: '',
            sort: 'date-desc'
        };

        // Reset UI
        this.elements.searchInput.value = '';
        this.elements.searchClear.style.display = 'none';

        document.getElementById('dateRangeFilter').value = '';
        document.getElementById('moodTypeFilter').value = '';
        document.getElementById('moodScoreFilter').value = '';
        document.getElementById('energyFilter').value = '';
        document.getElementById('stressFilter').value = '';
        document.getElementById('photosFilter').value = '';
        document.getElementById('tagsFilter').value = '';
        document.getElementById('factorsFilter').value = '';
        document.getElementById('activitiesFilter').value = '';
        document.getElementById('sortFilter').value = 'date-desc';

        this.elements.customDateRange.style.display = 'none';

        // Reapply
        this.applyFilters();
        this.renderEntries();

        ClassicToast.success('Filters cleared');
    }

    updateResultsInfo() {
        const total = this.filteredEntries.length;
        this.elements.resultsCount.textContent = `${total} ${total === 1 ? 'entry' : 'entries'} found`;

        // Update filter info
        const activeFilters = [];
        if (this.filters.search) activeFilters.push('Search');
        if (this.filters.dateRange) activeFilters.push('Date Range');
        if (this.filters.moodType) activeFilters.push('Mood Type');
        if (this.filters.moodScore) activeFilters.push('Mood Score');
        if (this.filters.energy) activeFilters.push('Energy');
        if (this.filters.stress) activeFilters.push('Stress');
        if (this.filters.photos) activeFilters.push('Photos');
        if (this.filters.tags) activeFilters.push('Tags');
        if (this.filters.factors) activeFilters.push('Factors');
        if (this.filters.activities) activeFilters.push('Activities');

        if (activeFilters.length > 0) {
            this.elements.filterInfo.textContent = ` (${activeFilters.join(', ')})`;
        } else {
            this.elements.filterInfo.textContent = '';
        }
    }

    updateTabCounts() {
        const all = this.allEntries.length;
        const high = this.allEntries.filter(e => e.moodValue >= 7).length;
        const neutral = this.allEntries.filter(e => e.moodValue >= 4 && e.moodValue <= 6).length;
        const low = this.allEntries.filter(e => e.moodValue <= 3).length;

        this.elements.allCount.textContent = all;
        this.elements.highCount.textContent = high;
        this.elements.neutralCount.textContent = neutral;
        this.elements.lowCount.textContent = low;
    }

    // ==================== RENDERING ====================

    renderEntries() {
        // Verify container exists
        if (!this.elements.entriesContainer) {
            console.error('❌ Entries container not found');
            ClassicToast.error('Failed to render entries - container missing');
            return;
        }

        // Calculate pagination
        const startIndex = (this.currentPage - 1) * this.entriesPerPage;
        const endIndex = startIndex + this.entriesPerPage;
        this.displayedEntries = this.filteredEntries.slice(startIndex, endIndex);

        // Clear container
        this.elements.entriesContainer.innerHTML = '';

        // Show empty state if no entries
        if (this.displayedEntries.length === 0) {
            if (this.elements.emptyState) {
                this.elements.emptyState.style.display = 'block';
            }
            if (this.elements.pagination) {
                this.elements.pagination.style.display = 'none';
            }

            if (this.allEntries.length === 0) {
                if (this.elements.emptyStateMessage) {
                    this.elements.emptyStateMessage.textContent = 'Start tracking your mood by creating your first entry';
                }
            } else {
                if (this.elements.emptyStateMessage) {
                    this.elements.emptyStateMessage.textContent = 'No entries match your filters.  Try adjusting your search criteria.';
                }
            }
            return;
        }

        if (this.elements.emptyState) {
            this.elements.emptyState.style.display = 'none';
        }
        if (this.elements.pagination) {
            this.elements.pagination.style.display = 'flex';
        }

        // Render based on view mode
        try {
            switch (this.currentView) {
                case 'grid':
                    this.renderGridView();
                    break;
                case 'list':
                    this.renderListView();
                    break;
                case 'timeline':
                    this.renderTimelineView();
                    break;
                case 'calendar':
                    this.renderCalendarView();
                    break;
                default:
                    this.renderGridView();
            }

            // Update pagination
            this.updatePagination();

        } catch (error) {
            console.error('❌ Error rendering entries:', error);
            ClassicToast.error('Failed to render entries');
        }
    }

    renderGridView() {
        this.elements.entriesContainer.className = 'entries-container';

        this.displayedEntries.forEach(entry => {
            const card = this.createEntryCard(entry);
            this.elements.entriesContainer.appendChild(card);
        });
    }

    renderListView() {
        this.elements.entriesContainer.className = 'entries-container list-view';

        this.displayedEntries.forEach(entry => {
            const card = this.createEntryCard(entry);
            this.elements.entriesContainer.appendChild(card);
        });
    }

    renderTimelineView() {
        this.elements.entriesContainer.className = 'entries-container timeline-view';

        this.displayedEntries.forEach(entry => {
            const card = this.createEntryCard(entry);
            this.elements.entriesContainer.appendChild(card);
        });
    }

    renderCalendarView() {
        this.elements.entriesContainer.className = 'entries-container calendar-view';

        // Create calendar grid
        const calendarGrid = document.createElement('div');
        calendarGrid.className = 'calendar-grid';

        // Get current month
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();

        // Create day cells
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];

            // Find entries for this day
            const dayEntries = this.filteredEntries.filter(e =>
                e.date.split('T')[0] === dateStr
            );

            const dayCell = document.createElement('div');
            dayCell.className = 'calendar-day';
            if (dayEntries.length > 0) {
                dayCell.classList.add('has-entry');
            }

            const dayNumber = document.createElement('div');
            dayNumber.className = 'calendar-day-number';
            dayNumber.textContent = day;

            dayCell.appendChild(dayNumber);

            if (dayEntries.length > 0) {
                const avgMood = dayEntries.reduce((sum, e) => sum + e.moodValue, 0) / dayEntries.length;
                const moodEmoji = this.getMoodEmoji(Math.round(avgMood));

                const dayMood = document.createElement('div');
                dayMood.className = 'calendar-day-mood';
                dayMood.textContent = moodEmoji;

                dayCell.appendChild(dayMood);

                dayCell.addEventListener('click', () => {
                    // Show entries for this day
                    this.filters.dateRange = 'custom';
                    this.filters.startDate = dateStr;
                    this.filters.endDate = dateStr;
                    this.applyFilters();
                    this.switchView('grid');
                    this.renderEntries();
                });
            }

            calendarGrid.appendChild(dayCell);
        }

        this.elements.entriesContainer.appendChild(calendarGrid);
    }

    createEntryCard(entry) {
        const card = document.createElement('div');
        card.className = 'mood-entry-card';
        card.dataset.entryId = entry.id;

        // Apply mood-based color if enabled
        if (this.settings.moodColors) {
            if (entry.moodValue >= 7) card.classList.add('mood-high');
            else if (entry.moodValue >= 4) card.classList.add('mood-neutral');
            else card.classList.add('mood-low');
        }

        // Get mood emoji
        const moodEmoji = this.getMoodEmoji(entry.moodValue);

        // Card content based on style setting
        const contentStyle = this.settings.cardContentStyle;

        let cardHTML = `
            <div class="card-header">
                <div class="mood-display">
                    <div class="mood-emoji">${moodEmoji}</div>
                    <div class="mood-info">
                        <div class="mood-name">${this.capitalize(entry.mood || 'Unknown')}</div>
                        <div class="mood-score">${entry.moodValue}/10</div>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="card-action-btn view" title="View">
                        <i class="ri-eye-line"></i>
                    </button>
                    <button class="card-action-btn edit" title="Edit">
                        <i class="ri-edit-line"></i>
                    </button>
                    <button class="card-action-btn delete" title="Delete">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </div>
            </div>
            
            <div class="card-meta">
                <div class="card-date">
                    <i class="ri-calendar-line"></i>
                    ${this.formatDate(entry.date)} - ${entry.time || 'No time'}
                </div>
                ${entry.title ? `<div class="card-title">${entry.title}</div>` : ''}
            </div>
        `;

        if (contentStyle === 'full' || contentStyle === 'compact') {
            cardHTML += `
                <div class="card-details">
                    <div class="detail-row">
                        <span class="detail-label">
                            <i class="ri-flashlight-line"></i>
                            Energy
                        </span>
                        <span class="detail-value">${this.renderLevelBar(entry.energy)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">
                            <i class="ri-pulse-line"></i>
                            Stress
                        </span>
                        <span class="detail-value">${this.renderLevelBar(entry.stress)}</span>
                    </div>
                </div>
            `;
        }

        if (contentStyle === 'full') {
            const topFactors = entry.factors?.slice(0, 3) || [];
            const topTags = entry.tags?.slice(0, 3) || [];

            cardHTML += `<div class="card-footer">`;

            if (topFactors.length > 0) {
                cardHTML += `
                    <div class="card-factors">
                        ${topFactors.map(f => `<span class="factor-badge"><i class="ri-bookmark-line"></i> ${f}</span>`).join('')}
                    </div>
                `;
            }

            if (topTags.length > 0) {
                cardHTML += `
                    <div class="card-tags">
                        ${topTags.map(t => `<span class="tag-badge">#${t}</span>`).join('')}
                    </div>
                `;
            }

            if (entry.photos && entry.photos.length > 0) {
                cardHTML += `
                    <div class="card-photos">
                        <i class="ri-image-line"></i>
                        ${entry.photos.length} ${entry.photos.length === 1 ? 'photo' : 'photos'}
                    </div>
                `;
            }

            cardHTML += `</div>`;
        }

        card.innerHTML = cardHTML;

        // Add event listeners
        card.querySelector('.view')?.addEventListener('click', () => this.viewEntry(entry.id));
        card.querySelector('.edit')?.addEventListener('click', () => this.editEntry(entry.id));
        card.querySelector('.delete')?.addEventListener('click', () => this.deleteEntry(entry.id));

        return card;
    }

    renderLevelBar(level) {
        const dots = [];
        for (let i = 0; i < 10; i++) {
            dots.push(`<span class="level-dot ${i < level ? 'filled' : ''}"></span>`);
        }
        return `<div class="level-bar">${dots.join('')}</div>`;
    }

    // ==================== STATS ====================

    async updateStats() {
        try {
            const stats = await LifeDash.MoodDataManager.getStats();

            this.elements.totalEntries.textContent = stats.totalEntries || 0;
            this.elements.avgMoodScore.textContent = stats.avgMoodScore || '0.0';
            this.elements.currentStreak.textContent = stats.currentStreak || 0;
            this.elements.mostCommonMood.textContent = this.getMoodEmoji(stats.mostCommonMood) || '😊';
            this.elements.avgEnergy.textContent = stats.averageLevels?.energy || '5.0';
            this.elements.totalImages.textContent = stats.totalImages || 0;

        } catch (error) {
            console.error('Error updating stats:', error);
        }
    }

    // ==================== VIEW SWITCHING ====================

    switchView(view) {
        this.currentView = view;

        // Update UI
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        // Re-render
        this.renderEntries();
    }

    switchTab(tab) {
        this.currentTab = tab;

        // Update UI
        document.querySelectorAll('.type-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.type === tab);
        });

        // Apply filters and re-render
        this.applyFilters();
        this.renderEntries();
    }

    // ==================== PAGINATION ====================

    updatePagination() {
        const totalPages = Math.ceil(this.filteredEntries.length / this.entriesPerPage);

        this.elements.pageInfo.textContent = `Page ${this.currentPage} of ${totalPages}`;

        this.elements.prevPage.disabled = this.currentPage === 1;
        this.elements.nextPage.disabled = this.currentPage === totalPages || totalPages === 0;
    }

    nextPage() {
        const totalPages = Math.ceil(this.filteredEntries.length / this.entriesPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.renderEntries();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderEntries();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // ==================== ENTRY ACTIONS ====================

    async viewEntry(entryId) {
        try {
            const entry = await LifeDash.MoodDataManager.getById(entryId);

            if (!entry) {
                ClassicToast.error('Entry not found');
                return;
            }

            this.selectedEntryId = entryId;

            // Build modal content
            let content = '';

            // Basic Info Section
            content += `
                <div class="view-section">
                    <h4><i class="ri-information-line"></i> Basic Information</h4>
                    <div class="view-grid">
                        <div class="view-item">
                            <span class="view-label">Date</span>
                            <span class="view-value">${this.formatDate(entry.date)}</span>
                        </div>
                        <div class="view-item">
                            <span class="view-label">Time</span>
                            <span class="view-value">${entry.time || 'Not specified'}</span>
                        </div>
                        <div class="view-item">
                            <span class="view-label">Mood</span>
                            <span class="view-value">${this.getMoodEmoji(entry.moodValue)} ${this.capitalize(entry.mood)} (${entry.moodValue}/10)</span>
                        </div>
                        ${entry.location ? `
                            <div class="view-item">
                                <span class="view-label">Location</span>
                                <span class="view-value">${entry.location.address || 'Unknown'}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;

            // Levels Section (if full details)
            if (this.settings.fullDetails) {
                content += `
                    <div class="view-section">
                        <h4><i class="ri-bar-chart-line"></i> Energy & Feelings</h4>
                        <div class="view-grid">
                            <div class="view-item">
                                <span class="view-label">Energy</span>
                                <span class="view-value">${entry.energy}/10</span>
                            </div>
                            <div class="view-item">
                                <span class="view-label">Stress</span>
                                <span class="view-value">${entry.stress}/10</span>
                            </div>
                            <div class="view-item">
                                <span class="view-label">Anxiety</span>
                                <span class="view-value">${entry.anxiety}/10</span>
                            </div>
                            <div class="view-item">
                                <span class="view-label">Productivity</span>
                                <span class="view-value">${entry.productivity}/10</span>
                            </div>
                            <div class="view-item">
                                <span class="view-label">Focus</span>
                                <span class="view-value">${entry.focus}/10</span>
                            </div>
                            <div class="view-item">
                                <span class="view-label">Social</span>
                                <span class="view-value">${entry.social}/10</span>
                            </div>
                            <div class="view-item">
                                <span class="view-label">Motivation</span>
                                <span class="view-value">${entry.motivation}/10</span>
                            </div>
                        </div>
                    </div>
                `;
            }

            // Factors & Activities
            if (entry.factors?.length > 0 || entry.activities?.length > 0) {
                content += `<div class="view-section">`;

                if (entry.factors?.length > 0) {
                    content += `
                        <h4><i class="ri-bookmark-line"></i> Contributing Factors</h4>
                        <div class="card-factors">
                            ${entry.factors.map(f => `<span class="factor-badge">${f}</span>`).join('')}
                        </div>
                    `;
                }

                if (entry.activities?.length > 0) {
                    content += `
                        <h4><i class="ri-list-check"></i> Activities</h4>
                        <div class="card-factors">
                            ${entry.activities.map(a => `<span class="factor-badge">${a}</span>`).join('')}
                        </div>
                    `;
                }

                content += `</div>`;
            }

            // Health Metrics (if full details)
            if (this.settings.fullDetails) {
                content += `
                    <div class="view-section">
                        <h4><i class="ri-heart-line"></i> Health Metrics</h4>
                        <div class="view-grid">
                            ${entry.sleepHours ? `
                                <div class="view-item">
                                    <span class="view-label">Sleep Hours</span>
                                    <span class="view-value">${entry.sleepHours}h</span>
                                </div>
                            ` : ''}
                            ${entry.waterIntake ? `
                                <div class="view-item">
                                    <span class="view-label">Water Intake</span>
                                    <span class="view-value">${entry.waterIntake} glasses</span>
                                </div>
                            ` : ''}
                            ${entry.exerciseDuration ? `
                                <div class="view-item">
                                    <span class="view-label">Exercise</span>
                                    <span class="view-value">${entry.exerciseDuration} min</span>
                                </div>
                            ` : ''}
                            ${entry.caffeine ? `
                                <div class="view-item">
                                    <span class="view-label">Caffeine</span>
                                    <span class="view-value">${entry.caffeine} cups</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            }

            // Notes
            if (entry.notes) {
                content += `
                    <div class="view-section">
                        <h4><i class="ri-file-text-line"></i> Notes</h4>
                        <div class="view-notes">
                            <p>${entry.notes}</p>
                        </div>
                    </div>
                `;
            }

            // Gratitude
            if (entry.gratitude) {
                content += `
                    <div class="view-section">
                        <h4><i class="ri-heart-3-line"></i> Gratitude</h4>
                        <div class="view-notes">
                            <p>${entry.gratitude}</p>
                        </div>
                    </div>
                `;
            }

            // Tags
            if (entry.tags?.length > 0) {
                content += `
                    <div class="view-section">
                        <h4><i class="ri-price-tag-3-line"></i> Tags</h4>
                        <div class="card-tags">
                            ${entry.tags.map(t => `<span class="tag-badge">#${t}</span>`).join('')}
                        </div>
                    </div>
                `;
            }

            // Photos
            if (entry.photos?.length > 0) {
                content += `
                    <div class="view-section">
                        <h4><i class="ri-image-line"></i> Photos</h4>
                        <div class="view-photos-grid" id="viewPhotosGrid">
                            <!-- Photos will be loaded here -->
                        </div>
                    </div>
                `;
            }

            this.elements.viewEntryContent.innerHTML = content;

            // Load photos if any
            if (entry.photos?.length > 0) {
                this.loadEntryPhotos(entry.photos);
            }

            this.openModal('viewEntryModal');

        } catch (error) {
            console.error('Error viewing entry:', error);
            ClassicToast.error('Failed to load entry details');
        }
    }

    async loadEntryPhotos(photoIds) {
        const photosGrid = document.getElementById('viewPhotosGrid');
        if (!photosGrid) return;

        for (const photoId of photoIds) {
            try {
                const imageData = await LifeDash.MoodImageManager.getImageById(photoId);
                if (imageData) {
                    const photoDiv = document.createElement('div');
                    photoDiv.className = 'view-photo';
                    photoDiv.innerHTML = `<img src="${imageData.url}" alt="Mood photo" loading="lazy">`;
                    photosGrid.appendChild(photoDiv);
                }
            } catch (error) {
                console.error('Error loading photo:', error);
            }
        }
    }

    editEntry(entryId) {
        window.location.href = `mood-entry.html?id=${entryId}`;
    }

    editFromView() {
        if (this.selectedEntryId) {
            this.editEntry(this.selectedEntryId);
        }
    }

    deleteEntry(entryId) {
        const entry = this.allEntries.find(e => e.id === entryId);

        if (!entry) {
            ClassicToast.error('Entry not found');
            return;
        }

        this.selectedEntryId = entryId;

        // Show preview in delete modal
        this.elements.deleteEntryInfo.innerHTML = `
            <p><strong>Date:</strong> ${this.formatDate(entry.date)}</p>
            <p><strong>Mood:</strong> ${this.getMoodEmoji(entry.moodValue)} ${this.capitalize(entry.mood)} (${entry.moodValue}/10)</p>
            ${entry.title ? `<p><strong>Title:</strong> ${entry.title}</p>` : ''}
        `;

        this.openModal('deleteModal');
    }

    async confirmDelete() {
        try {
            await LifeDash.MoodDataManager.delete(this.selectedEntryId);

            // Delete associated images
            const entry = this.allEntries.find(e => e.id === this.selectedEntryId);
            if (entry?.photos) {
                for (const photoId of entry.photos) {
                    await LifeDash.MoodImageManager.deleteImageById(photoId);
                }
            }

            this.closeModal('deleteModal');

            // Refresh data
            await this.refreshData();

            ClassicToast.success('Entry deleted successfully');

        } catch (error) {
            console.error('Error deleting entry:', error);
            ClassicToast.error('Failed to delete entry');
        }
    }

    // ==================== EXPORT / IMPORT ====================

    async exportData() {
        try {
            const data = {
                entries: this.allEntries,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `mood-tracker-export-${new Date().toISOString().split('T')[0]}.json`;
            a.click();

            URL.revokeObjectURL(url);

            ClassicToast.success('Data exported successfully');

        } catch (error) {
            console.error('Error exporting data:', error);
            ClassicToast.error('Failed to export data');
        }
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = async (e) => {
            try {
                const file = e.target.files[0];
                if (!file) return;

                const text = await file.text();
                const data = JSON.parse(text);

                if (!data.entries || !Array.isArray(data.entries)) {
                    throw new Error('Invalid data format');
                }

                // Confirm import
                if (!confirm(`Import ${data.entries.length} entries? This will not overwrite existing entries.`)) {
                    return;
                }

                // Import entries
                for (const entry of data.entries) {
                    try {
                        await LifeDash.MoodDataManager.save(entry);
                    } catch (error) {
                        console.error('Error importing entry:', error);
                    }
                }

                // Refresh
                await this.refreshData();

                ClassicToast.success(`Imported ${data.entries.length} entries`);

            } catch (error) {
                console.error('Error importing data:', error);
                ClassicToast.error('Failed to import data');
            }
        };

        input.click();
    }

    // ==================== SETTINGS ====================

    openSettings() {
        // Populate current settings
        document.getElementById('moodColorsToggle').checked = this.settings.moodColors;
        document.getElementById('fullDetailsToggle').checked = this.settings.fullDetails;
        document.getElementById('cardContentStyle').value = this.settings.cardContentStyle;
        document.getElementById('defaultViewMode').value = this.settings.defaultViewMode;
        document.getElementById('showMoodRangeTabs').checked = this.settings.showMoodRangeTabs;
        document.getElementById('defaultEntriesPerPage').value = this.settings.defaultEntriesPerPage;
        document.getElementById('autoRefreshInterval').value = this.settings.autoRefreshInterval;

        this.openModal('settingsModal');
    }

    saveSettings() {
        // Collect settings
        this.settings.moodColors = document.getElementById('moodColorsToggle').checked;
        this.settings.fullDetails = document.getElementById('fullDetailsToggle').checked;
        this.settings.cardContentStyle = document.getElementById('cardContentStyle').value;
        this.settings.defaultViewMode = document.getElementById('defaultViewMode').value;
        this.settings.showMoodRangeTabs = document.getElementById('showMoodRangeTabs').checked;
        this.settings.defaultEntriesPerPage = parseInt(document.getElementById('defaultEntriesPerPage').value);
        this.settings.autoRefreshInterval = parseInt(document.getElementById('autoRefreshInterval').value);

        // Save to localStorage
        LifeDash.LocalStorage.set('moodTrackerSettings', this.settings);

        // Apply settings
        this.applySettings();

        this.closeModal('settingsModal');

        ClassicToast.success('Settings saved successfully');
    }

    loadSettings() {
        const saved = LifeDash.LocalStorage.get('moodTrackerSettings');
        if (saved) {
            this.settings = { ...this.settings, ...saved };
        }
        this.applySettings();
    }

    applySettings() {
        // Apply view mode
        this.switchView(this.settings.defaultViewMode);

        // Apply entries per page
        this.entriesPerPage = this.settings.defaultEntriesPerPage;
        this.elements.entriesPerPageSelect.value = this.settings.defaultEntriesPerPage;

        // Toggle tabs visibility
        const tabs = document.querySelectorAll('.type-tab[data-type="high"], .type-tab[data-type="neutral"], .type-tab[data-type="low"]');
        tabs.forEach(tab => {
            tab.style.display = this.settings.showMoodRangeTabs ? 'flex' : 'none';
        });

        // Auto refresh
        if (this.settings.autoRefreshInterval > 0) {
            this.startAutoRefresh();
        } else {
            this.stopAutoRefresh();
        }

        // Re-render to apply card style and colors
        this.renderEntries();
    }

    resetSettings() {
        this.settings = {
            moodColors: true,
            fullDetails: true,
            cardContentStyle: 'full',
            defaultViewMode: 'grid',
            visibleStats: ['totalEntries', 'avgMoodScore', 'currentStreak', 'mostCommonMood', 'avgEnergy', 'totalImages'],
            showMoodRangeTabs: true,
            defaultEntriesPerPage: 12,
            autoRefreshInterval: 0
        };

        LifeDash.LocalStorage.set('moodTrackerSettings', this.settings);
        this.applySettings();
        this.closeModal('settingsModal');

        ClassicToast.success('Settings reset to defaults');
    }

    // ==================== AUTO REFRESH ====================

    startAutoRefresh() {
        this.stopAutoRefresh(); // Clear any existing interval

        if (this.settings.autoRefreshInterval > 0) {
            this.autoRefreshInterval = setInterval(() => {
                this.refreshData();
            }, this.settings.autoRefreshInterval * 1000);
        }
    }

    stopAutoRefresh() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }

    // ==================== MODAL MANAGEMENT ====================

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    }

    openShortcuts() {
        this.openModal('shortcutsModal');
    }

    // ==================== THEME ====================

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

    // ==================== UTILITIES ====================

    formatDate(dateStr) {
        const date = new Date(dateStr);
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    getMoodEmoji(moodValue) {
        if (typeof moodValue === 'string') return moodValue; // Already an emoji

        const moodMap = {
            10: '🤩', 9: '😄', 8: '😊', 7: '😌', 6: '😐',
            5: '😑', 4: '😕', 3: '😢', 2: '😰', 1: '😭'
        };

        return moodMap[moodValue] || '😊';
    }
}

// ==================== INITIALIZE ====================

document.addEventListener('DOMContentLoaded', async () => {
    const dashboard = new MoodTrackerDashboard();
    await dashboard.init();

    // Make globally accessible
    window.moodTrackerDashboard = dashboard;
});