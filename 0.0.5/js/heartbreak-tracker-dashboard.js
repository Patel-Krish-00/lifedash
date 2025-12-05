// ============================================
// Heartbreak Tracker Dashboard - Complete JavaScript
// Using Class Structure with Data Manager Integration
// ============================================

class HeartbreakDashboard {
    constructor() {
        // State
        this.entries = [];
        this.filteredEntries = [];
        this.currentView = 'grid';
        this.currentFilter = 'all';
        this.currentPage = 1;
        this.entriesPerPage = 12;
        this.searchQuery = '';
        this.filters = {
            dateRange: '',
            intensity: '',
            category: '',
            emotion: '',
            coping: '',
            breakthrough: '',
            sort: 'date-desc',
            daysSince: ''
        };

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
            this.setupEventListeners();
            await this.loadEntries();
            this.updateAllStats();
            this.renderEntries();

            console.log('✅ HeartbreakDashboard initialized');
        } catch (error) {
            console.error('❌ Initialization error:', error);
            ClassicToast.error('Failed to initialize dashboard');
        }
    }

    // ============================================
    // DOM CACHING
    // ============================================
    cacheDOM() {
        // View buttons
        this.elements.viewBtns = document.querySelectorAll('.view-btn');

        // Type tabs
        this.elements.typeTabs = document.querySelectorAll('.type-tab');

        // Search & Filters
        this.elements.searchInput = document.getElementById('searchInput');
        this.elements.searchBtn = document.getElementById('searchBtn');
        this.elements.searchClear = document.getElementById('searchClear');
        this.elements.advancedSearchToggle = document.getElementById('advancedSearchToggle');
        this.elements.advancedSearch = document.getElementById('advancedSearch');

        // Filter elements
        this.elements.dateRangeFilter = document.getElementById('dateRangeFilter');
        this.elements.intensityFilter = document.getElementById('intensityFilter');
        this.elements.categoryFilter = document.getElementById('categoryFilter');
        this.elements.emotionFilter = document.getElementById('emotionFilter');
        this.elements.copingFilter = document.getElementById('copingFilter');
        this.elements.breakthroughFilter = document.getElementById('breakthroughFilter');
        this.elements.sortFilter = document.getElementById('sortFilter');
        this.elements.daysSinceFilter = document.getElementById('daysSinceFilter');
        this.elements.customDateRange = document.getElementById('customDateRange');
        this.elements.startDate = document.getElementById('startDate');
        this.elements.endDate = document.getElementById('endDate');

        // Filter actions
        this.elements.clearFilters = document.getElementById('clearFilters');
        this.elements.applyFilters = document.getElementById('applyFilters');

        // Results
        this.elements.resultsCount = document.getElementById('resultsCount');
        this.elements.filterInfo = document.getElementById('filterInfo');
        this.elements.entriesPerPage = document.getElementById('entriesPerPage');

        // Content
        this.elements.entriesContainer = document.getElementById('entriesContainer');
        this.elements.emptyState = document.getElementById('emptyState');
        this.elements.emptyStateMessage = document.getElementById('emptyStateMessage');

        // Pagination
        this.elements.pagination = document.getElementById('pagination');
        this.elements.prevPage = document.getElementById('prevPage');
        this.elements.nextPage = document.getElementById('nextPage');
        this.elements.pageInfo = document.getElementById('pageInfo');

        // Quick Stats elements
        this.elements.totalEntries = document.getElementById('totalEntries');
        this.elements.avgPainLevel = document.getElementById('avgPainLevel');
        this.elements.goodDays = document.getElementById('goodDays');
        this.elements.currentStreak = document.getElementById('currentStreak');
        this.elements.breakthroughs = document.getElementById('breakthroughs');
        this.elements.healingScore = document.getElementById('healingScore');

        // Tab counts
        this.elements.allCount = document.getElementById('allCount');
        this.elements.lowCount = document.getElementById('lowCount');
        this.elements.moderateCount = document.getElementById('moderateCount');
        this.elements.difficultCount = document.getElementById('difficultCount');
        this.elements.breakthroughCount = document.getElementById('breakthroughCount');

        // Detailed stats elements
        this.elements.totalEntriesDetailed = document.getElementById('totalEntriesDetailed');
        this.elements.trackingDays = document.getElementById('trackingDays');
        this.elements.avgEntriesPerWeek = document.getElementById('avgEntriesPerWeek');
        this.elements.avgPainLevelDetailed = document.getElementById('avgPainLevelDetailed');
        this.elements.highestPain = document.getElementById('highestPain');
        this.elements.lowestPain = document.getElementById('lowestPain');
        this.elements.goodDaysDetailed = document.getElementById('goodDaysDetailed');
        this.elements.difficultDays = document.getElementById('difficultDays');
        this.elements.goodDaysPercentage = document.getElementById('goodDaysPercentage');
        this.elements.currentStreakDetailed = document.getElementById('currentStreakDetailed');
        this.elements.longestStreak = document.getElementById('longestStreak');
        this.elements.consistencyScore = document.getElementById('consistencyScore');
        this.elements.healingScoreDetailed = document.getElementById('healingScoreDetailed');
        this.elements.progressTrend = document.getElementById('progressTrend');
        this.elements.recoveryRate = document.getElementById('recoveryRate');

        // Action buttons
        this.elements.refreshStats = document.getElementById('refreshStats');
        this.elements.refreshOverview = document.getElementById('refreshOverview');
        this.elements.exportData = document.getElementById('exportData');
        this.elements.importData = document.getElementById('importData');
        this.elements.exportOverview = document.getElementById('exportOverview');

        // Modals
        this.elements.viewEntryModal = document.getElementById('viewEntryModal');
        this.elements.deleteModal = document.getElementById('deleteModal');
        this.elements.shortcutsModal = document.getElementById('shortcutsModal');
        this.elements.settingsModal = document.getElementById('settingsModal');
        this.elements.keyboardShortcuts = document.getElementById('keyboardShortcuts');
        this.elements.settingsBtn = document.getElementById('settingsBtn');
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================
    setupEventListeners() {
        // View toggle
        this.elements.viewBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleViewChange(e));
        });

        // Type tabs
        this.elements.typeTabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.handleTypeTabChange(e));
        });

        // Search
        this.elements.searchInput?.addEventListener('input', () => this.handleSearch());
        this.elements.searchBtn?.addEventListener('click', () => this.handleSearch());
        this.elements.searchClear?.addEventListener('click', () => this.clearSearch());
        this.elements.advancedSearchToggle?.addEventListener('click', () => this.toggleAdvancedSearch());

        // Filter changes
        this.elements.dateRangeFilter?.addEventListener('change', (e) => this.handleDateRangeChange(e));
        this.elements.sortFilter?.addEventListener('change', () => this.applyFilters());

        // Filter actions
        this.elements.clearFilters?.addEventListener('click', () => this.clearAllFilters());
        this.elements.applyFilters?.addEventListener('click', () => this.applyFilters());

        // Entries per page
        this.elements.entriesPerPage?.addEventListener('change', (e) => this.handleEntriesPerPageChange(e));

        // Pagination
        this.elements.prevPage?.addEventListener('click', () => this.previousPage());
        this.elements.nextPage?.addEventListener('click', () => this.nextPage());

        // Export/Import
        this.elements.exportData?.addEventListener('click', () => this.exportData());
        this.elements.importData?.addEventListener('click', () => this.importData());
        this.elements.exportOverview?.addEventListener('click', () => this.exportOverviewStats());

        // Refresh buttons
        this.elements.refreshStats?.addEventListener('click', () => this.refreshAllStats());
        this.elements.refreshOverview?.addEventListener('click', () => this.refreshAllStats());

        // Modal triggers
        this.elements.keyboardShortcuts?.addEventListener('click', () => this.showShortcutsModal());
        this.elements.settingsBtn?.addEventListener('click', () => this.showSettingsModal());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    }

    // ============================================
    // DATA LOADING
    // ============================================
    async loadEntries() {
        try {
            this.entries = await LifeDash.HeartbreakDataManager.getAll();
            this.filteredEntries = [...this.entries];
            console.log(`✅ Loaded ${this.entries.length} entries`);
        } catch (error) {
            console.error('Error loading entries:', error);
            ClassicToast.error('Failed to load entries');
            this.entries = [];
            this.filteredEntries = [];
        }
    }

    // ============================================
    // STATISTICS CALCULATION - COMPLETE
    // ============================================
    updateAllStats() {
        this.updateQuickStats();
        this.updateDetailedStats();
        this.updateTabCounts();
    }

    updateQuickStats() {
        const stats = this.calculateQuickStats();

        if (this.elements.totalEntries) {
            this.animateNumber(this.elements.totalEntries, stats.totalEntries);
        }
        if (this.elements.avgPainLevel) {
            this.animateNumber(this.elements.avgPainLevel, stats.avgPainLevel);
        }
        if (this.elements.goodDays) {
            this.animateNumber(this.elements.goodDays, stats.goodDays);
        }
        if (this.elements.currentStreak) {
            this.animateNumber(this.elements.currentStreak, stats.currentStreak);
        }
        if (this.elements.breakthroughs) {
            this.animateNumber(this.elements.breakthroughs, stats.breakthroughs);
        }
        if (this.elements.healingScore) {
            this.animateNumber(this.elements.healingScore, stats.healingScore);
        }
    }

    calculateQuickStats() {
        const entries = this.entries;

        if (entries.length === 0) {
            return {
                totalEntries: 0,
                avgPainLevel: 0,
                goodDays: 0,
                currentStreak: 0,
                breakthroughs: 0,
                healingScore: 0
            };
        }

        // Total entries
        const totalEntries = entries.length;

        // Average pain level
        const avgPain = entries.reduce((sum, e) => sum + (e.intensity || 0), 0) / entries.length;
        const avgPainLevel = avgPain.toFixed(1);

        // Good days (pain <= 4)
        const goodDays = entries.filter(e => e.intensity <= 4).length;

        // Current streak
        const currentStreak = this.calculateCurrentStreak(entries);

        // Breakthroughs
        const breakthroughs = entries.filter(e => e.breakthrough).length;

        // Healing score (0-100)
        const healingScore = this.calculateHealingScore(entries);

        return {
            totalEntries,
            avgPainLevel,
            goodDays,
            currentStreak,
            breakthroughs,
            healingScore
        };
    }

    async updateDetailedStats() {
        try {
            // Get comprehensive stats from HeartbreakDataManager
            const stats = await LifeDash.HeartbreakDataManager.getStats({
                entries: this.entries
            });

            // Row 1: Entry Stats
            if (this.elements.totalEntriesDetailed) {
                this.animateNumber(this.elements.totalEntriesDetailed, stats.totalEntries);
            }

            if (this.elements.trackingDays) {
                const dates = this.entries.map(e => new Date(e.date || e.timestamp).toDateString());
                const uniqueDates = [...new Set(dates)];
                this.animateNumber(this.elements.trackingDays, uniqueDates.length);
            }

            if (this.elements.avgEntriesPerWeek) {
                if (this.entries.length > 0) {
                    const oldestEntry = new Date(Math.min(...this.entries.map(e => new Date(e.date || e.timestamp))));
                    const newestEntry = new Date(Math.max(...this.entries.map(e => new Date(e.date || e.timestamp))));
                    const daysDiff = Math.max(1, Math.ceil((newestEntry - oldestEntry) / (1000 * 60 * 60 * 24)));
                    const weeks = Math.max(1, daysDiff / 7);
                    const avgPerWeek = (this.entries.length / weeks).toFixed(1);
                    this.animateNumber(this.elements.avgEntriesPerWeek, avgPerWeek);
                }
            }

            // Row 2: Pain Metrics
            if (this.elements.avgPainLevelDetailed) {
                this.animateNumber(this.elements.avgPainLevelDetailed, stats.averagePain);
            }
            if (this.elements.highestPain) {
                this.animateNumber(this.elements.highestPain, stats.highestPain);
            }
            if (this.elements.lowestPain) {
                this.animateNumber(this.elements.lowestPain, stats.lowestPain);
            }

            // Row 3: Days Analysis
            if (this.elements.goodDaysDetailed) {
                this.animateNumber(this.elements.goodDaysDetailed, stats.goodDays);
            }
            if (this.elements.difficultDays) {
                this.animateNumber(this.elements.difficultDays, stats.difficultDays);
            }
            if (this.elements.goodDaysPercentage) {
                const percentage = stats.totalEntries > 0
                    ? ((stats.goodDays / stats.totalEntries) * 100).toFixed(0)
                    : 0;
                this.animateNumber(this.elements.goodDaysPercentage, percentage, '%');
            }

            // Row 4: Streaks & Progress
            if (this.elements.currentStreakDetailed) {
                this.animateNumber(this.elements.currentStreakDetailed, stats.currentStreak);
            }
            if (this.elements.longestStreak) {
                this.animateNumber(this.elements.longestStreak, stats.longestStreak);
            }
            if (this.elements.consistencyScore) {
                this.animateNumber(this.elements.consistencyScore, stats.consistencyScore, '%');
            }

            // Row 5: Healing Progress
            if (this.elements.healingScoreDetailed) {
                this.animateNumber(this.elements.healingScoreDetailed, stats.healingScore);
            }

            if (this.elements.progressTrend) {
                const trend = stats.progressTrend;
                const trendText = trend.charAt(0).toUpperCase() + trend.slice(1);
                this.elements.progressTrend.textContent = trendText;

                // Add trend indicator with icon
                let trendIcon = '';
                let trendClass = '';

                if (trend === 'improving') {
                    trendIcon = '↗️';
                    trendClass = 'trend-up';
                    this.elements.progressTrend.style.color = 'var(--success-color)';
                } else if (trend === 'declining') {
                    trendIcon = '↘️';
                    trendClass = 'trend-down';
                    this.elements.progressTrend.style.color = 'var(--danger-color)';
                } else {
                    trendIcon = '➡️';
                    trendClass = 'trend-stable';
                    this.elements.progressTrend.style.color = 'var(--text-secondary)';
                }

                this.elements.progressTrend.innerHTML = `${trendIcon} ${trendText}`;
                this.elements.progressTrend.className = `stat-value ${trendClass}`;
            }

            if (this.elements.recoveryRate) {
                this.animateNumber(this.elements.recoveryRate, stats.recoveryRate, '%');
            }

            // Add detailed tooltips/info cards
            this.enhanceStatsWithTooltips(stats);

        } catch (error) {
            console.error('Error updating detailed stats:', error);
        }
    }

    enhanceStatsWithTooltips(stats) {
        // Add rich information to stat cards
        const statCards = document.querySelectorAll('.stats-row .stat-card');

        statCards.forEach(card => {
            const value = card.querySelector('.stat-value');
            const label = card.querySelector('.stat-label');

            if (!value || !label) return;

            const labelText = label.textContent.trim();
            let tooltipContent = '';

            switch (labelText) {
                case 'Total Entries':
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Entry Breakdown:</strong>
                            <ul>
                                <li>Good Days: ${stats.goodDays}</li>
                                <li>Difficult Days: ${stats.difficultDays}</li>
                                <li>Breakthroughs: ${stats.breakthroughCount}</li>
                                <li>Crisis Episodes: ${stats.crisisCount || 0}</li>
                            </ul>
                        </div>
                    `;
                    break;

                case 'Days Tracked':
                    const dates = this.entries.map(e => new Date(e.date || e.timestamp).toDateString());
                    const uniqueDates = [...new Set(dates)];
                    const totalDays = uniqueDates.length;
                    const firstEntry = this.entries.length > 0
                        ? new Date(Math.min(...this.entries.map(e => new Date(e.date || e.timestamp))))
                        : null;
                    const lastEntry = this.entries.length > 0
                        ? new Date(Math.max(...this.entries.map(e => new Date(e.date || e.timestamp))))
                        : null;

                    if (firstEntry && lastEntry) {
                        tooltipContent = `
                            <div class="stat-tooltip-content">
                                <strong>Tracking Period:</strong>
                                <ul>
                                    <li>First Entry: ${firstEntry.toLocaleDateString()}</li>
                                    <li>Latest Entry: ${lastEntry.toLocaleDateString()}</li>
                                    <li>Total Days: ${totalDays}</li>
                                </ul>
                            </div>
                        `;
                    }
                    break;

                case 'Entries/Week':
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Tracking Frequency:</strong>
                            <p>You're logging an average of ${value.textContent} entries per week.</p>
                            <p>${parseFloat(value.textContent) >= 3 ? '✅ Great consistency!' : '💡 Try to log more regularly'}</p>
                        </div>
                    `;
                    break;

                case 'Avg Pain Level':
                    const avgPain = parseFloat(value.textContent);
                    let painFeedback = '';
                    if (avgPain <= 3) painFeedback = '🎉 Excellent! You\'re doing great!';
                    else if (avgPain <= 5) painFeedback = '💪 Good progress, keep going!';
                    else if (avgPain <= 7) painFeedback = '🌟 Hang in there, healing takes time';
                    else painFeedback = '💙 You\'re not alone, consider seeking support';

                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Pain Level Analysis:</strong>
                            <p>${painFeedback}</p>
                            <ul>
                                <li>Highest: ${stats.highestPain}/10</li>
                                <li>Lowest: ${stats.lowestPain}/10</li>
                                <li>Range: ${stats.highestPain - stats.lowestPain} points</li>
                            </ul>
                        </div>
                    `;
                    break;

                case 'Good Days %':
                    const percentage = parseFloat(value.textContent);
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Recovery Progress:</strong>
                            <p>${percentage >= 50 ? '🎉 You\'re having more good days!' : '💙 Every day is a step forward'}</p>
                            <ul>
                                <li>Good Days: ${stats.goodDays}</li>
                                <li>Total Days: ${stats.totalEntries}</li>
                                <li>Ratio: ${percentage}%</li>
                            </ul>
                        </div>
                    `;
                    break;

                case 'Current Streak':
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Tracking Streak:</strong>
                            <p>${stats.currentStreak > 0 ? `🔥 ${stats.currentStreak} consecutive days! ` : '💡 Start a new streak today!'}</p>
                            <p>Longest streak: ${stats.longestStreak} days</p>
                        </div>
                    `;
                    break;

                case 'Longest Streak':
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Best Streak Record:</strong>
                            <p>🏆 Your longest tracking streak! </p>
                            <p>${stats.longestStreak >= 7 ? 'Amazing dedication!  🌟' : 'Keep building your consistency!  💪'}</p>
                        </div>
                    `;
                    break;

                case 'Consistency':
                    const consistency = stats.consistencyScore;
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>30-Day Consistency:</strong>
                            <p>${consistency >= 70 ? '⭐ Excellent tracking!' : consistency >= 50 ? '👍 Good progress!' : '💡 Try logging more regularly'}</p>
                            <p>You tracked ${Math.round(consistency * 0.3)} out of 30 days</p>
                        </div>
                    `;
                    break;

                case 'Healing Score':
                    const healingScore = stats.healingScore;
                    let scoreMessage = '';
                    if (healingScore >= 80) scoreMessage = '🎉 Outstanding progress! ';
                    else if (healingScore >= 60) scoreMessage = '💪 Great improvement!';
                    else if (healingScore >= 40) scoreMessage = '🌱 Steady growth!';
                    else scoreMessage = '💙 Keep going, healing takes time';

                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Overall Healing Score:</strong>
                            <p>${scoreMessage}</p>
                            <ul>
                                <li>Based on pain levels, breakthroughs, and good days</li>
                                <li>Score: ${healingScore}/100</li>
                            </ul>
                        </div>
                    `;
                    break;

                case 'Progress Trend':
                    const trend = stats.progressTrend;
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Recent Trend Analysis:</strong>
                            <p>${trend === 'improving' ? '📈 Pain levels are decreasing!' : trend === 'declining' ? '📉 Pain levels increasing - consider support' : '➡️ Stable progress'}</p>
                            <p>Based on recent vs.older entries</p>
                        </div>
                    `;
                    break;

                case 'Recovery Rate':
                    tooltipContent = `
                        <div class="stat-tooltip-content">
                            <strong>Recovery Speed:</strong>
                            <p>${parseFloat(stats.recoveryRate) > 0 ? '📈 Positive recovery trend!' : parseFloat(stats.recoveryRate) < 0 ? '💙 Temporary setback - stay strong' : '➡️ Maintaining current level'}</p>
                            <p>Compares last 7 days vs previous 7</p>
                        </div>
                    `;
                    break;
            }

            if (tooltipContent) {
                card.setAttribute('data-tooltip-html', tooltipContent);
                card.classList.add('has-detailed-tooltip');
            }
        });
    }

    calculateCurrentStreak(entries) {
        if (entries.length === 0) return 0;

        const entryDates = new Set();
        entries.forEach(entry => {
            const date = new Date(entry.date || entry.timestamp);
            date.setHours(0, 0, 0, 0);
            entryDates.add(date.getTime());
        });

        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        while (entryDates.has(currentDate.getTime())) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        }

        return streak;
    }

    calculateHealingScore(entries) {
        if (entries.length === 0) return 0;

        // Factors for healing score
        const goodDaysRatio = entries.filter(e => e.intensity <= 4).length / entries.length;
        const breakthroughRatio = entries.filter(e => e.breakthrough).length / entries.length;
        const avgPain = entries.reduce((sum, e) => sum + e.intensity, 0) / entries.length;
        const painScore = (10 - avgPain) / 10; // Inverse pain score

        const score = (goodDaysRatio * 40 + breakthroughRatio * 30 + painScore * 30) * 100;

        return Math.round(Math.min(100, Math.max(0, score)));
    }

    updateTabCounts() {
        const all = this.entries.length;
        const low = this.entries.filter(e => e.intensity <= 3).length;
        const moderate = this.entries.filter(e => e.intensity >= 4 && e.intensity <= 6).length;
        const difficult = this.entries.filter(e => e.intensity >= 7).length;
        const breakthrough = this.entries.filter(e => e.breakthrough).length;

        if (this.elements.allCount) this.elements.allCount.textContent = all;
        if (this.elements.lowCount) this.elements.lowCount.textContent = low;
        if (this.elements.moderateCount) this.elements.moderateCount.textContent = moderate;
        if (this.elements.difficultCount) this.elements.difficultCount.textContent = difficult;
        if (this.elements.breakthroughCount) this.elements.breakthroughCount.textContent = breakthrough;
    }

    // ============================================
    // ANIMATION HELPERS
    // ============================================
    animateNumber(element, target, suffix = '') {
        if (!element) return;

        const start = parseFloat(element.textContent) || 0;
        const end = parseFloat(target);
        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const easeOutQuad = progress * (2 - progress);
            const current = start + (end - start) * easeOutQuad;

            element.textContent = suffix
                ? `${Math.round(current)}${suffix}`
                : current % 1 === 0 ? Math.round(current) : current.toFixed(1);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    refreshAllStats() {
        // Add refreshing animation
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach(card => card.classList.add('refreshing'));

        setTimeout(() => {
            this.updateAllStats();
            statCards.forEach(card => card.classList.remove('refreshing'));
            ClassicToast.success('Statistics refreshed');
        }, 500);
    }

    // ============================================
    // VIEW MANAGEMENT
    // ============================================
    handleViewChange(e) {
        const btn = e.currentTarget;
        const view = btn.dataset.view;

        this.elements.viewBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        this.currentView = view;
        this.updateEntriesView();
    }

    updateEntriesView() {
        this.elements.entriesContainer.className = `entries-container view-${this.currentView}`;
        this.renderEntries();
    }

    // ============================================
    // TYPE TAB MANAGEMENT
    // ============================================
    handleTypeTabChange(e) {
        const tab = e.currentTarget;
        const type = tab.dataset.type;

        this.elements.typeTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        this.currentFilter = type;
        this.currentPage = 1;
        this.applyFilters();
    }

    // ============================================
    // SEARCH & FILTER
    // ============================================
    handleSearch() {
        this.searchQuery = this.elements.searchInput.value.toLowerCase().trim();

        if (this.searchQuery) {
            this.elements.searchClear.style.display = 'flex';
        } else {
            this.elements.searchClear.style.display = 'none';
        }

        this.applyFilters();
    }

    clearSearch() {
        this.elements.searchInput.value = '';
        this.searchQuery = '';
        this.elements.searchClear.style.display = 'none';
        this.applyFilters();
    }

    toggleAdvancedSearch() {
        const isVisible = this.elements.advancedSearch.style.display !== 'none';
        this.elements.advancedSearch.style.display = isVisible ? 'none' : 'block';
    }

    handleDateRangeChange(e) {
        const value = e.target.value;

        if (value === 'custom') {
            this.elements.customDateRange.style.display = 'block';
        } else {
            this.elements.customDateRange.style.display = 'none';
        }
    }

    applyFilters() {
        this.filters.dateRange = this.elements.dateRangeFilter?.value || '';
        this.filters.intensity = this.elements.intensityFilter?.value || '';
        this.filters.category = this.elements.categoryFilter?.value || '';
        this.filters.emotion = this.elements.emotionFilter?.value || '';
        this.filters.coping = this.elements.copingFilter?.value || '';
        this.filters.breakthrough = this.elements.breakthroughFilter?.value || '';
        this.filters.sort = this.elements.sortFilter?.value || 'date-desc';
        this.filters.daysSince = this.elements.daysSinceFilter?.value || '';

        let filtered = [...this.entries];

        // Apply type filter
        if (this.currentFilter !== 'all') {
            switch (this.currentFilter) {
                case 'low':
                    filtered = filtered.filter(e => e.intensity <= 3);
                    break;
                case 'moderate':
                    filtered = filtered.filter(e => e.intensity >= 4 && e.intensity <= 6);
                    break;
                case 'difficult':
                    filtered = filtered.filter(e => e.intensity >= 7);
                    break;
                case 'breakthrough':
                    filtered = filtered.filter(e => e.breakthrough);
                    break;
            }
        }

        // Apply search
        if (this.searchQuery) {
            filtered = filtered.filter(e => {
                const searchText = `
                    ${e.notes || ''} 
                    ${e.breakthroughNotes || ''}
                    ${(e.triggers || []).join(' ')}
                    ${(e.emotions || []).join(' ')}
                `.toLowerCase();
                return searchText.includes(this.searchQuery);
            });
        }

        // Apply intensity filter
        if (this.filters.intensity) {
            const [min, max] = this.filters.intensity.split('-').map(Number);
            filtered = filtered.filter(e => e.intensity >= min && e.intensity <= max);
        }

        // Apply category filter
        if (this.filters.category) {
            filtered = filtered.filter(e => e.category === this.filters.category);
        }

        // Apply emotion filter
        if (this.filters.emotion) {
            filtered = filtered.filter(e => e.emotions && e.emotions.includes(this.filters.emotion));
        }

        // Apply coping filter
        if (this.filters.coping === 'healthy') {
            filtered = filtered.filter(e => e.coping && e.coping.some(c => this.isHealthyCoping(c)));
        } else if (this.filters.coping === 'unhealthy') {
            filtered = filtered.filter(e => e.coping && e.coping.some(c => !this.isHealthyCoping(c)));
        }

        // Apply breakthrough filter
        if (this.filters.breakthrough === 'yes') {
            filtered = filtered.filter(e => e.breakthrough);
        } else if (this.filters.breakthrough === 'no') {
            filtered = filtered.filter(e => !e.breakthrough);
        }

        // Apply date range filter
        if (this.filters.dateRange) {
            filtered = this.filterByDateRange(filtered, this.filters.dateRange);
        }

        // Apply sorting
        filtered = this.sortEntries(filtered, this.filters.sort);

        this.filteredEntries = filtered;
        this.currentPage = 1;
        this.renderEntries();
    }

    isHealthyCoping(coping) {
        const healthyStrategies = [
            'exercise', 'meditation', 'journaling', 'friends',
            'therapy', 'creative', 'nature', 'breathing',
            'talk-friend', 'talk-family', 'hobbies', 'self-care',
            'music', 'reading', 'gratitude', 'volunteer'
        ];
        return healthyStrategies.includes(coping);
    }

    filterByDateRange(entries, range) {
        const now = new Date();
        let startDate = new Date(0);

        switch (range) {
            case 'today':
                startDate = new Date(now.setHours(0, 0, 0, 0));
                break;
            case 'yesterday':
                startDate = new Date(now.setDate(now.getDate() - 1));
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                startDate = new Date(now.setMonth(now.getMonth() - 1));
                break;
            case 'quarter':
                startDate = new Date(now.setMonth(now.getMonth() - 3));
                break;
            case 'year':
                startDate = new Date(now.setFullYear(now.getFullYear() - 1));
                break;
            case 'custom':
                if (this.elements.startDate.value && this.elements.endDate.value) {
                    startDate = new Date(this.elements.startDate.value);
                    const endDate = new Date(this.elements.endDate.value);
                    return entries.filter(e => {
                        const entryDate = new Date(e.date || e.timestamp);
                        return entryDate >= startDate && entryDate <= endDate;
                    });
                }
                return entries;
            default:
                return entries;
        }

        return entries.filter(e => new Date(e.date || e.timestamp) >= startDate);
    }

    sortEntries(entries, sortBy) {
        const sorted = [...entries];

        switch (sortBy) {
            case 'date-desc':
                return sorted.sort((a, b) => new Date(b.date || b.timestamp) - new Date(a.date || a.timestamp));
            case 'date-asc':
                return sorted.sort((a, b) => new Date(a.date || a.timestamp) - new Date(b.date || b.timestamp));
            case 'pain-desc':
                return sorted.sort((a, b) => b.intensity - a.intensity);
            case 'pain-asc':
                return sorted.sort((a, b) => a.intensity - b.intensity);
            case 'breakthrough':
                return sorted.sort((a, b) => (b.breakthrough ? 1 : 0) - (a.breakthrough ? 1 : 0));
            default:
                return sorted;
        }
    }

    clearAllFilters() {
        // Reset filter values
        if (this.elements.dateRangeFilter) this.elements.dateRangeFilter.value = '';
        if (this.elements.intensityFilter) this.elements.intensityFilter.value = '';
        if (this.elements.categoryFilter) this.elements.categoryFilter.value = '';
        if (this.elements.emotionFilter) this.elements.emotionFilter.value = '';
        if (this.elements.copingFilter) this.elements.copingFilter.value = '';
        if (this.elements.breakthroughFilter) this.elements.breakthroughFilter.value = '';
        if (this.elements.sortFilter) this.elements.sortFilter.value = 'date-desc';
        if (this.elements.daysSinceFilter) this.elements.daysSinceFilter.value = '';

        // Hide custom date range
        if (this.elements.customDateRange) this.elements.customDateRange.style.display = 'none';

        // Clear search
        this.clearSearch();

        // Reset type tab to all
        this.currentFilter = 'all';
        this.elements.typeTabs.forEach(t => t.classList.remove('active'));
        this.elements.typeTabs[0]?.classList.add('active');

        // Apply empty filters
        this.applyFilters();

        ClassicToast.success('Filters cleared');
    }

    // ============================================
    // RENDERING
    // ============================================
    renderEntries() {
        const start = (this.currentPage - 1) * this.entriesPerPage;
        const end = this.entriesPerPage === 'all' ? this.filteredEntries.length : start + this.entriesPerPage;
        const entriesToShow = this.filteredEntries.slice(start, end);

        if (entriesToShow.length === 0) {
            this.showEmptyState();
            return;
        }

        this.elements.emptyState.style.display = 'none';
        this.elements.entriesContainer.innerHTML = '';

        entriesToShow.forEach((entry, index) => {
            const card = this.createEntryCard(entry);
            card.style.animationDelay = `${index * 0.05}s`;
            this.elements.entriesContainer.appendChild(card);
        });

        this.updateResultsInfo();
        this.updatePagination();
    }

    createEntryCard(entry) {
        const card = document.createElement('div');
        card.className = 'entry-card';
        card.dataset.id = entry.id;

        const date = new Date(entry.date || entry.timestamp);
        const formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const intensityClass = entry.intensity <= 3 ? 'low' :
            entry.intensity <= 6 ? 'moderate' : 'high';

        const triggers = entry.triggers && entry.triggers.length > 0
            ? entry.triggers.slice(0, 3).map(t =>
                `<span class="entry-trigger-tag">${this.formatTriggerName(t)}</span>`
            ).join('')
            : '<span class="entry-trigger-tag">No triggers</span>';

        const emotions = entry.emotions && entry.emotions.length > 0
            ? entry.emotions.slice(0, 5).map(e =>
                `<span class="entry-emotion">${this.getEmotionEmoji(e)}</span>`
            ).join('')
            : '<span class="entry-emotion">😐</span>';

        const breakthroughBadge = entry.breakthrough
            ? `<div class="entry-breakthrough-badge">
                <i class="ri-lightbulb-flash-line"></i>
                Breakthrough
            </div>`
            : '';

        const notes = entry.notes || 'No notes recorded';

        // Add coping strategies count
        const copingCount = entry.coping ? entry.coping.length : 0;
        const copingBadge = copingCount > 0
            ? `<span class="entry-coping-badge" title="${copingCount} coping strategies">
                <i class="ri-shield-check-line"></i> ${copingCount}
            </span>`
            : '';

        card.innerHTML = `
            <div class="entry-header">
                <div class="entry-date">
                    <i class="ri-calendar-line"></i>
                    ${formattedDate}
                </div>
                <div class="entry-intensity ${intensityClass}">
                    ${entry.intensity}/10
                </div>
            </div>
            <div class="entry-content">
                <div class="entry-triggers">${triggers}</div>
                <div class="entry-emotions">${emotions}</div>
                <div class="entry-notes">${notes}</div>
                ${copingCount > 0 ? `<div class="entry-meta">${copingBadge}</div>` : ''}
            </div>
            <div class="entry-footer">
                ${breakthroughBadge}
                <div class="entry-actions">
                    <button class="entry-action-btn view" data-id="${entry.id}" title="View">
                        <i class="ri-eye-line"></i>
                    </button>
                    <button class="entry-action-btn edit" data-id="${entry.id}" title="Edit">
                        <i class="ri-edit-line"></i>
                    </button>
                    <button class="entry-action-btn delete" data-id="${entry.id}" title="Delete">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </div>
            </div>
        `;

        // Event listeners
        card.querySelector('.view')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.viewEntry(entry.id);
        });

        card.querySelector('.edit')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.editEntry(entry.id);
        });

        card.querySelector('.delete')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteEntry(entry.id);
        });

        card.addEventListener('click', () => this.viewEntry(entry.id));

        return card;
    }

    formatTriggerName(trigger) {
        return trigger
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    getEmotionEmoji(emotion) {
        const emojiMap = {
            'sadness': '😢',
            'anger': '😡',
            'loneliness': '😔',
            'anxiety': '😰',
            'confusion': '😕',
            'grief': '💔',
            'regret': '😞',
            'betrayal': '😤',
            'hope': '🌟',
            'acceptance': '🕊️',
            'peace': '☮️',
            'relief': '😌',
            'gratitude': '🙏',
            'love': '❤️',
            'joy': '😊',
            'calm': '😇'
        };
        return emojiMap[emotion] || '😐';
    }

    showEmptyState() {
        this.elements.entriesContainer.innerHTML = '';
        this.elements.emptyState.style.display = 'flex';

        if (this.searchQuery || Object.values(this.filters).some(f => f && f !== 'date-desc')) {
            this.elements.emptyStateMessage.textContent = 'No entries match your filters. Try adjusting your search criteria.';
        } else {
            this.elements.emptyStateMessage.textContent = 'Start your healing journey by creating your first entry';
        }

        this.updateResultsInfo();
        this.elements.pagination.style.display = 'none';
    }

    updateResultsInfo() {
        const total = this.filteredEntries.length;
        const start = (this.currentPage - 1) * this.entriesPerPage + 1;
        const end = Math.min(start + this.entriesPerPage - 1, total);

        if (this.elements.resultsCount) {
            if (total === 0) {
                this.elements.resultsCount.textContent = 'No entries found';
            } else if (this.entriesPerPage === 'all') {
                this.elements.resultsCount.textContent = `${total} ${total === 1 ? 'entry' : 'entries'} found`;
            } else {
                this.elements.resultsCount.textContent = `Showing ${start}-${end} of ${total} entries`;
            }
        }

        // Show filter info if filters are active
        if (this.elements.filterInfo) {
            const hasFilters = this.searchQuery ||
                Object.values(this.filters).some(f => f && f !== 'date-desc') ||
                this.currentFilter !== 'all';

            if (hasFilters) {
                this.elements.filterInfo.textContent = '(Filtered)';
                this.elements.filterInfo.style.display = 'inline';
            } else {
                this.elements.filterInfo.style.display = 'none';
            }
        }
    }

    updatePagination() {
        if (this.entriesPerPage === 'all' || this.filteredEntries.length === 0) {
            this.elements.pagination.style.display = 'none';
            return;
        }

        this.elements.pagination.style.display = 'flex';

        const totalPages = Math.ceil(this.filteredEntries.length / this.entriesPerPage);

        this.elements.pageInfo.textContent = `Page ${this.currentPage} of ${totalPages}`;

        this.elements.prevPage.disabled = this.currentPage === 1;
        this.elements.nextPage.disabled = this.currentPage === totalPages;
    }

    // ============================================
    // PAGINATION
    // ============================================
    handleEntriesPerPageChange(e) {
        const value = e.target.value;
        this.entriesPerPage = value === 'all' ? 'all' : parseInt(value);
        this.currentPage = 1;
        this.renderEntries();
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderEntries();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    nextPage() {
        const totalPages = Math.ceil(this.filteredEntries.length / this.entriesPerPage);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.renderEntries();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // ============================================
    // ENTRY ACTIONS
    // ============================================
    viewEntry(id) {
        window.location.href = `Healing-Journey-Entry-view.html?id=${id}`;
    }

    editEntry(id) {
        // Updated to use the correct filename
        window.location.href = `Healing-Journey-Entry.html?id=${id}`;
    }

    async deleteEntry(id) {
        const entry = this.entries.find(e => e.id === id);
        if (!entry) return;

        const date = new Date(entry.date || entry.timestamp).toLocaleDateString();
        const confirmed = confirm(
            `Are you sure you want to delete this entry from ${date}?\n` +
            `Pain Level: ${entry.intensity}/10\n\n` +
            `This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await LifeDash.HeartbreakDataManager.delete(id);
            ClassicToast.success('Entry deleted successfully');

            await this.loadEntries();
            this.updateAllStats();
            this.applyFilters();
        } catch (error) {
            console.error('Error deleting entry:', error);
            ClassicToast.error('Failed to delete entry');
        }
    }

    // ============================================
    // EXPORT/IMPORT
    // ============================================
    async exportData() {
        try {
            const stats = await LifeDash.HeartbreakDataManager.getStats({
                entries: this.entries
            });

            const data = {
                entries: this.entries,
                statistics: stats,
                exportDate: new Date().toISOString(),
                version: '1.0.0',
                totalEntries: this.entries.length
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `heartbreak-tracker-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);

            ClassicToast.success('Data exported successfully');
        } catch (error) {
            console.error('Export error:', error);
            ClassicToast.error('Failed to export data');
        }
    }

    async exportOverviewStats() {
        try {
            const stats = await LifeDash.HeartbreakDataManager.getStats({
                entries: this.entries
            });

            const statsText = `
HEALING JOURNEY STATISTICS
Generated: ${new Date().toLocaleDateString()}

═══════════════════════════════════════════

OVERVIEW
--------
Total Entries: ${stats.totalEntries}
Days Tracked: ${this.elements.trackingDays.textContent}
Average Pain Level: ${stats.averagePain}/10

PAIN METRICS
------------
Highest Pain: ${stats.highestPain}/10
Lowest Pain: ${stats.lowestPain}/10
Good Days: ${stats.goodDays}
Difficult Days: ${stats.difficultDays}

PROGRESS
--------
Healing Score: ${stats.healingScore}/100
Progress Trend: ${stats.progressTrend}
Recovery Rate: ${stats.recoveryRate}%
Current Streak: ${stats.currentStreak} days
Longest Streak: ${stats.longestStreak} days
Consistency: ${stats.consistencyScore}%

MILESTONES
----------
Breakthrough Moments: ${stats.breakthroughCount}
Crisis Episodes: ${stats.crisisCount || 0}

═══════════════════════════════════════════
            `.trim();

            const blob = new Blob([statsText], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `healing-stats-${new Date().toISOString().split('T')[0]}.txt`;
            a.click();
            URL.revokeObjectURL(url);

            ClassicToast.success('Statistics exported successfully');
        } catch (error) {
            console.error('Export stats error:', error);
            ClassicToast.error('Failed to export statistics');
        }
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const text = await file.text();
                const data = JSON.parse(text);

                if (!data.entries || !Array.isArray(data.entries)) {
                    throw new Error('Invalid data format');
                }

                const confirmed = confirm(
                    `Import ${data.entries.length} entries?\n\n` +
                    `This will add to your existing data.\n` +
                    `Export Date: ${new Date(data.exportDate).toLocaleDateString()}`
                );
                if (!confirmed) return;

                for (const entry of data.entries) {
                    await LifeDash.HeartbreakDataManager.save(entry);
                }

                await this.loadEntries();
                this.updateAllStats();
                this.renderEntries();

                ClassicToast.success(`Successfully imported ${data.entries.length} entries`);
            } catch (error) {
                console.error('Import error:', error);
                ClassicToast.error('Failed to import data. Please check the file format.');
            }
        };

        input.click();
    }

    // ============================================
    // MODAL MANAGEMENT
    // ============================================
    showShortcutsModal() {
        this.elements.shortcutsModal?.classList.add('show');

        const closeBtn = document.getElementById('closeShortcutsModal');
        const overlay = document.getElementById('shortcutsModalOverlay');

        const closeModal = () => {
            this.elements.shortcutsModal?.classList.remove('show');
        };

        closeBtn?.addEventListener('click', closeModal);
        overlay?.addEventListener('click', closeModal);
    }

    showSettingsModal() {
        this.elements.settingsModal?.classList.add('show');

        const closeBtn = document.getElementById('closeSettingsModal');
        const overlay = document.getElementById('settingsModalOverlay');

        const closeModal = () => {
            this.elements.settingsModal?.classList.remove('show');
        };

        closeBtn?.addEventListener('click', closeModal);
        overlay?.addEventListener('click', closeModal);
    }

    // ============================================
    // KEYBOARD SHORTCUTS
    // ============================================
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + N: New entry
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            window.location.href = 'Healing-Journey-Entry.html';
        }

        // Ctrl/Cmd + F: Search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            this.elements.searchInput?.focus();
        }

        // Ctrl/Cmd + Shift + F: Advanced filters
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'F') {
            e.preventDefault();
            this.toggleAdvancedSearch();
        }

        // Ctrl/Cmd + R: Clear filters
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            this.clearAllFilters();
        }

        // G: Grid view
        if (e.key === 'g' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.elements.viewBtns[0]?.click();
        }

        // L: List view
        if (e.key === 'l' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.elements.viewBtns[1]?.click();
        }

        // T: Timeline view
        if (e.key === 't' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.elements.viewBtns[2]?.click();
        }

        // C: Calendar view
        if (e.key === 'c' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.elements.viewBtns[3]?.click();
        }

        // E: Export
        if (e.key === 'e' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.exportData();
        }

        // I: Import
        if (e.key === 'i' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.importData();
        }

        // ?: Show shortcuts
        if (e.key === '?' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.showShortcutsModal();
        }
    }














    // ============================================
    // VIEW ENTRY MODAL - COMPLETE IMPLEMENTATION
    // ============================================
    async viewEntry(id) {
        try {
            const entry = await LifeDash.HeartbreakDataManager.getById(id);

            if (!entry) {
                ClassicToast.error('Entry not found');
                return;
            }

            this.currentViewingEntry = entry;
            console.log(entry);

            this.renderEntryModal(entry);
            this.showEntryModal();

        } catch (error) {
            console.error('Error viewing entry:', error);
            ClassicToast.error('Failed to load entry');
        }
    }

    renderEntryModal(entry) {
        const content = document.getElementById('viewEntryContent');
        if (!content) return;

        const date = new Date(entry.date || entry.timestamp);
        const formattedDate = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const formattedTime = date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });

        // Intensity classification
        const intensityClass = entry.intensity <= 3 ? 'low' :
            entry.intensity <= 6 ? 'moderate' : 'high';

        const intensityLabel = entry.intensity <= 3 ? 'Low Pain' :
            entry.intensity <= 6 ? 'Moderate Pain' : 'High Pain';

        const intensityEmoji = entry.intensity <= 3 ? '😊' :
            entry.intensity <= 6 ? '😔' : '😢';

        // Build HTML
        let html = `
        <!-- Entry Header -->
        <div class="view-entry-header">
            <div class="view-entry-meta">
                <div class="view-entry-date">
                    <i class="ri-calendar-line"></i>
                    ${formattedDate}
                </div>
                <div class="view-entry-time">${formattedTime}</div>
            </div>
            <div class="view-entry-intensity-large">
                <span class="intensity-value-large ${intensityClass}">${entry.intensity}</span>
                <span class="intensity-label-large ${intensityClass}">${intensityLabel}</span>
                <span class="intensity-emoji-large">${intensityEmoji}</span>
            </div>
        </div>
    `;

        // Crisis Section
        if (entry.intensity >= 8 && entry.crisisFactors && entry.crisisFactors.length > 0) {
            html += `
            <div class="view-section crisis">
                <div class="view-section-header">
                    <i class="ri-alert-line"></i>
                    <h4>Crisis Indicators</h4>
                </div>
                <div class="crisis-factors">
                    ${entry.crisisFactors.map(factor => `
                        <div class="crisis-factor-item">
                            <i class="ri-close-circle-line"></i>
                            <span>${this.formatCrisisFactor(factor)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        }

        // Triggers Section
        if (entry.triggers && entry.triggers.length > 0) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-flashlight-line"></i>
                    <h4>Triggers (${entry.triggers.length})</h4>
                </div>
                <div class="view-tags">
                    ${entry.triggers.map(trigger => `
                        <span class="view-tag trigger">
                            <i class="ri-alert-line"></i>
                            ${this.formatTriggerName(trigger)}
                        </span>
                    `).join('')}
                </div>
            </div>
        `;
        }

        // Emotions Section
        if (entry.emotions && entry.emotions.length > 0) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-emotion-line"></i>
                    <h4>Emotions (${entry.emotions.length})</h4>
                </div>
                <div class="view-tags">
                    ${entry.emotions.map(emotion => `
                        <span class="view-tag emotion">
                            ${this.getEmotionEmoji(emotion)}
                            ${this.formatTriggerName(emotion)}
                        </span>
                    `).join('')}
                </div>
            </div>
        `;
        }

        // Coping Strategies Section
        if (entry.coping && entry.coping.length > 0) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-shield-check-line"></i>
                    <h4>Coping Strategies (${entry.coping.length})</h4>
                </div>
                <div class="view-tags">
                    ${entry.coping.map(coping => {
                const isHealthy = this.isHealthyCoping(coping);
                return `
                            <span class="view-tag coping ${isHealthy ? '' : 'unhealthy'}">
                                <i class="${isHealthy ? 'ri-check-line' : 'ri-error-warning-line'}"></i>
                                ${this.formatTriggerName(coping)}
                            </span>
                        `;
            }).join('')}
                </div>
            </div>
        `;
        }

        // Symptoms Section
        if (entry.symptoms && entry.symptoms.length > 0) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-stethoscope-line"></i>
                    <h4>Physical Symptoms (${entry.symptoms.length})</h4>
                </div>
                <div class="view-tags">
                    ${entry.symptoms.map(symptom => `
                        <span class="view-tag symptom">
                            <i class="ri-pulse-line"></i>
                            ${this.formatTriggerName(symptom)}
                        </span>
                    `).join('')}
                </div>
            </div>
        `;
        }

        // Context Section
        if (entry.context && Object.values(entry.context).some(v => v)) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-map-pin-line"></i>
                    <h4>Context & Environment</h4>
                </div>
                <div class="view-context-grid">
                    ${entry.context.location ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Location</div>
                            <div class="view-context-value">${this.formatContextValue(entry.context.location)}</div>
                        </div>
                    ` : ''}
                    ${entry.context.company ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Company</div>
                            <div class="view-context-value">${this.formatContextValue(entry.context.company)}</div>
                        </div>
                    ` : ''}
                    ${entry.context.timeOfDay ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Time of Day</div>
                            <div class="view-context-value">${this.formatContextValue(entry.context.timeOfDay)}</div>
                        </div>
                    ` : ''}
                    ${entry.context.energy ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Energy Level</div>
                            <div class="view-context-value">${this.formatContextValue(entry.context.energy)}</div>
                        </div>
                    ` : ''}
                    ${entry.context.sleep ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Sleep Quality</div>
                            <div class="view-context-value">${this.formatContextValue(entry.context.sleep)}</div>
                        </div>
                    ` : ''}
                    ${entry.context.weather ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Weather</div>
                            <div class="view-context-value">${this.formatContextValue(entry.context.weather)}</div>
                        </div>
                    ` : ''}
                    ${entry.context.daysSince ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Days Since Breakup</div>
                            <div class="view-context-value">${entry.context.daysSince} days</div>
                        </div>
                    ` : ''}
                    ${entry.context.lastContact ? `
                        <div class="view-context-item">
                            <div class="view-context-label">Last Contact</div>
                            <div class="view-context-value">${this.formatContextValue(entry.context.lastContact)}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        }

        // Notes Section
        if (entry.notes) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-file-text-line"></i>
                    <h4>Personal Notes</h4>
                </div>
                <div class="view-notes-text">${this.escapeHtml(entry.notes)}</div>
            </div>
        `;
        }

        // Breakthrough Section
        if (entry.breakthrough) {
            html += `
            <div class="view-section breakthrough">
                <div class="view-section-header">
                    <i class="ri-lightbulb-flash-line"></i>
                    <h4>✨ Breakthrough Moment</h4>
                </div>
                
                ${entry.breakthroughTypes && entry.breakthroughTypes.length > 0 ? `
                    <div class="breakthrough-types">
                        ${entry.breakthroughTypes.map(type => `
                            <span class="breakthrough-type-badge">
                                <i class="ri-star-line"></i>
                                ${this.formatBreakthroughType(type)}
                            </span>
                        `).join('')}
                    </div>
                ` : ''}

                ${entry.breakthroughNotes ? `
                    <div class="view-notes-text">${this.escapeHtml(entry.breakthroughNotes)}</div>
                ` : ''}

                ${entry.breakthroughImpact ? `
                    <div class="breakthrough-impact">
                        <div class="breakthrough-impact-label">Impact Level</div>
                        <div class="breakthrough-impact-value">${entry.breakthroughImpact}/5</div>
                        <div class="breakthrough-impact-stars">
                            ${'⭐'.repeat(entry.breakthroughImpact)}${'☆'.repeat(5 - entry.breakthroughImpact)}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
        }

        // Self-Care Section
        if (entry.selfCare && entry.selfCare.length > 0) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-heart-add-line"></i>
                    <h4>Self-Care Commitments</h4>
                </div>
                <div class="view-list">
                    ${entry.selfCare.map(item => `
                        <div class="view-list-item checked">
                            <i class="ri-checkbox-circle-line"></i>
                            ${this.formatTriggerName(item)}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        }

        // Support Section
        if (entry.support && entry.support.length > 0) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-user-heart-line"></i>
                    <h4>Support Received</h4>
                </div>
                <div class="view-list">
                    ${entry.support.map(item => `
                        <div class="view-list-item">
                            <i class="ri-heart-pulse-line"></i>
                            ${this.formatTriggerName(item)}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        }

        // Goals Section
        if (entry.goals && entry.goals.length > 0) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-flag-line"></i>
                    <h4>Healing Goals</h4>
                </div>
                <div class="view-list">
                    ${entry.goals.map(goal => `
                        <div class="view-list-item">
                            <i class="ri-arrow-right-circle-line"></i>
                            ${this.formatTriggerName(goal)}
                        </div>
                    `).join('')}
                    ${entry.customGoal ? `
                        <div class="view-list-item">
                            <i class="ri-edit-circle-line"></i>
                            ${this.escapeHtml(entry.customGoal)}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
        }

        // Privacy Section
        if (entry.privacy) {
            html += `
            <div class="view-section">
                <div class="view-section-header">
                    <i class="ri-shield-line"></i>
                    <h4>Privacy Settings</h4>
                </div>
                <div class="view-privacy">
                    ${entry.privacy.private !== false ? `
                        <span class="view-privacy-badge">
                            <i class="ri-lock-line"></i>
                            Private Entry
                        </span>
                    ` : ''}
                    ${entry.privacy.anonymous ? `
                        <span class="view-privacy-badge">
                            <i class="ri-user-unfollow-line"></i>
                            Anonymous Data
                        </span>
                    ` : ''}
                    ${entry.privacy.encrypted ? `
                        <span class="view-privacy-badge">
                            <i class="ri-shield-keyhole-line"></i>
                            Encrypted
                        </span>
                    ` : ''}
                </div>
            </div>
        `;
        }

        content.innerHTML = html;
    }

    showEntryModal() {
        this.elements.viewEntryModal?.classList.add('active');
        console.log(this.elements.viewEntryModal);


        // Setup modal close handlers
        const closeBtn = document.getElementById('closeViewModal');
        const closeBtnFooter = document.getElementById('closeViewModalBtn');
        const overlay = document.getElementById('viewEntryModalOverlay');
        const editBtn = document.getElementById('editFromViewBtn');
        const deleteBtn = document.getElementById('deleteFromViewBtn');

        const closeModal = () => {
            this.elements.viewEntryModal?.classList.remove('active');
            this.currentViewingEntry = null;
        };

        closeBtn?.addEventListener('click', closeModal);
        closeBtnFooter?.addEventListener('click', closeModal);
        overlay?.addEventListener('click', closeModal);

        editBtn?.addEventListener('click', () => {
            if (this.currentViewingEntry) {
                window.location.href = `Healing-Journey-Entry.html?id=${this.currentViewingEntry.id}`;
            }
        });

        deleteBtn?.addEventListener('click', async () => {
            if (this.currentViewingEntry) {
                closeModal();
                await this.deleteEntry(this.currentViewingEntry.id);
            }
        });

        // Keyboard ESC to close
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                closeModal();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }

    // Helper formatting methods
    formatCrisisFactor(factor) {
        const map = {
            'suicidal-thoughts': 'Suicidal Thoughts',
            'self-harm': 'Self-Harm Urges',
            'panic-attack': 'Panic Attack',
            'substance': 'Substance Use',
            'isolation': 'Extreme Isolation',
            'cant-function': 'Unable to Function'
        };
        return map[factor] || this.formatTriggerName(factor);
    }

    formatBreakthroughType(type) {
        const map = {
            'realization': '💡 Realization',
            'acceptance': '🕊️ Acceptance',
            'forgiveness': '🙏 Forgiveness',
            'clarity': '✨ Clarity',
            'growth': '🌱 Personal Growth',
            'hope': '🌟 Renewed Hope',
            'closure': '🔒 Closure',
            'understanding': '🧠 Understanding'
        };
        return map[type] || this.formatTriggerName(type);
    }

    formatContextValue(value) {
        return value
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ============================================
    // CLEANUP
    // ============================================
    destroy() {
        console.log('✅ HeartbreakDashboard destroyed');
    }
}

// ============================================
// INITIALIZE ON DOM READY
// ============================================
let dashboard;

document.addEventListener('DOMContentLoaded', async () => {
    dashboard = new HeartbreakDashboard();
    await dashboard.init();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (dashboard) {
        dashboard.destroy();
    }
});

// Export for global access
window.HeartbreakDashboard = HeartbreakDashboard;