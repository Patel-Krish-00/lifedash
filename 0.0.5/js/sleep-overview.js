class SleepOverview {
    constructor() {
        // Data
        this.allEntries = [];
        this.filteredEntries = [];
        this.sleepEntries = [];
        this.napEntries = [];
        this.timeRange = 30; // Default: last 30 days
        this.currentFilters = {
            entryType: 'all',
            quality: '',
            duration: ''
        };

        // Chart instances
        this.charts = {
            durationTrend: null,
            quality: null,
            sleepVsNap: null,
            timePattern: null,
            efficiency: null,
            ratings: null,
            factors: null,
            napAnalysis: null,
            dreamTypes: null,
            dreamEmotions: null,
            dreamVividness: null,
            environment: null,
            dayOfWeek: null,
            monthlyComparison: null,
            sleepDebt: null,
            consistencyScore: null,
            correlation: null
        };

        // Stats
        this.stats = {};
        this.goals = [];
        this.achievements = [];
    }

    async init() {
        try {
            await this.loadData();
            this.setupEventListeners();
            this.applyTimeRange();
            this.updateAllStats();
            this.renderAllCharts();
            this.generateRecommendations();
            this.loadAchievements();
            this.loadGoals();
        } catch (error) {
            console.error('Error initializing overview:', error);
            window.ClassicToast.error('Failed to initialize analytics');
        }
    }

    async loadData() {
        try {
            const sleepData = await window.LifeDash.SleepManager.getAll();
            const napData = await window.LifeDash.NapManager.getAll();

            console.log('Raw Sleep Data:', sleepData);
            console.log('Raw Nap Data:', napData);

            // Map sleep entries - handle both formats
            this.sleepEntries = sleepData.map(entry => {
                // If entry already has entryType, use it as is
                if (entry.entryType === 'sleep') {
                    return entry;
                }
                // Otherwise, create proper structure
                return {
                    ...entry,
                    entryType: 'sleep',
                    // Ensure sleep data is at root if it exists
                    sleep: entry.sleep || {
                        date: entry.date || entry.createdAt,
                        bedtime: entry.bedtime,
                        sleepTime: entry.sleepTime,
                        wakeTime: entry.wakeTime,
                        outOfBed: entry.outOfBed,
                        ratings: entry.ratings,
                        factors: entry.factors,
                        notes: entry.notes
                    }
                };
            });

            // Map nap entries - handle both formats
            this.napEntries = napData.map(entry => {
                // If entry already has entryType, use it as is
                if (entry.entryType === 'nap') {
                    return entry;
                }
                // Otherwise, create proper structure
                return {
                    ...entry,
                    entryType: 'nap',
                    // Ensure nap data is at root if it exists
                    nap: entry.nap || {
                        date: entry.date || entry.createdAt,
                        napType: entry.napType,
                        startTime: entry.startTime,
                        endTime: entry.endTime,
                        duration: entry.duration,
                        refreshedLevel: entry.refreshedLevel,
                        sleepDepth: entry.sleepDepth,
                        notes: entry.notes
                    }
                };
            });

            this.allEntries = [...this.sleepEntries, ...this.napEntries];

            console.log('Processed All Entries:', this.allEntries);

            // Sort by date descending
            this.allEntries.sort((a, b) => {
                const dateA = new Date(a.sleep?.date || a.nap?.date || a.createdAt);
                const dateB = new Date(b.sleep?.date || b.nap?.date || b.createdAt);
                return dateB - dateA;
            });

            console.log('Final sorted entries:', this.allEntries.length);

        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }

    setupEventListeners() {
        // Time range filter
        const timeRange = document.getElementById('timeRange');
        if (timeRange) {
            timeRange.addEventListener('change', (e) => {
                if (e.target.value === 'custom') {
                    document.getElementById('customDateRange').style.display = 'flex';
                } else {
                    document.getElementById('customDateRange').style.display = 'none';
                    this.timeRange = e.target.value === 'all' ? Infinity : parseInt(e.target.value);
                    this.applyTimeRange();
                }
            });
        }

        // Custom date range
        const applyDateRange = document.getElementById('applyDateRange');
        if (applyDateRange) {
            applyDateRange.addEventListener('click', () => this.applyCustomDateRange());
        }

        // Analytics filters
        const entryTypeFilter = document.getElementById('entryTypeFilter');
        const qualityFilter = document.getElementById('qualityFilter');
        const durationFilter = document.getElementById('durationFilter');

        if (entryTypeFilter) {
            entryTypeFilter.addEventListener('change', (e) => {
                this.currentFilters.entryType = e.target.value;
            });
        }

        if (qualityFilter) {
            qualityFilter.addEventListener('change', (e) => {
                this.currentFilters.quality = e.target.value;
            });
        }

        if (durationFilter) {
            durationFilter.addEventListener('change', (e) => {
                this.currentFilters.duration = e.target.value;
            });
        }

        // Apply filters button
        const applyFilters = document.getElementById('applyFilters');
        if (applyFilters) {
            applyFilters.addEventListener('click', () => this.applyFilters());
        }

        // Clear filters button
        const clearFilters = document.getElementById('clearFilters');
        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearFilters());
        }

        // Chart type changes
        this.setupChartTypeListeners();

        // Export & Print
        const exportBtn = document.getElementById('exportAnalytics');
        const printBtn = document.getElementById('printReport');

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportAnalytics());
        }

        if (printBtn) {
            printBtn.addEventListener('click', () => window.print());
        }

        // Heatmap period
        const heatmapPeriod = document.getElementById('heatmapPeriod');
        if (heatmapPeriod) {
            heatmapPeriod.addEventListener('change', () => this.renderHeatmap());
        }

        // Goals
        const addGoalBtn = document.getElementById('addGoal');
        if (addGoalBtn) {
            addGoalBtn.addEventListener('click', () => this.showGoalModal());
        }

        // Modal controls
        this.setupModalListeners();

        // Keyboard shortcuts
        this.setupKeyboardShortcuts();

        // Refresh buttons
        document.querySelectorAll('[id^="refresh"]').forEach(btn => {
            btn.addEventListener('click', () => this.refreshData());
        });
    }

    setupChartTypeListeners() {
        const chartTypeSelects = {
            'durationChartType': () => {
                // Just re-render, instance will be reused
                this.renderDurationTrendChart();
            },
            'qualityChartType': () => {
                this.renderQualityChart();
            },
            'comparisonChartType': () => {
                this.renderSleepVsNapChart();
            },
            'timeChartType': () => {
                this.renderTimePatternChart();
            },
            'ratingsChartType': () => {
                this.renderRatingsChart();
            },
            'napChartType': () => {
                this.renderNapAnalysisChart();
            },
            'environmentChartType': () => {
                this.renderEnvironmentChart();
            },
            'dayOfWeekChartType': () => {
                this.renderDayOfWeekChart();
            },
            'correlationMetric': () => {
                this.renderCorrelationChart();
            }
        };

        Object.keys(chartTypeSelects).forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.addEventListener('change', chartTypeSelects[selectId]);
            }
        });
    }

    setupModalListeners() {
        // Goal Modal
        const goalModal = document.getElementById('goalModal');
        const closeGoalModal = document.getElementById('closeGoalModal');
        const cancelGoal = document.getElementById('cancelGoal');
        const saveGoal = document.getElementById('saveGoal');

        if (closeGoalModal) closeGoalModal.addEventListener('click', () => this.closeModal(goalModal));
        if (cancelGoal) cancelGoal.addEventListener('click', () => this.closeModal(goalModal));
        if (saveGoal) saveGoal.addEventListener('click', () => this.saveGoal());

        // Shortcuts Modal
        const keyboardShortcuts = document.getElementById('keyboardShortcuts');
        const shortcutsModal = document.getElementById('shortcutsModal');
        const closeShortcutsModal = document.getElementById('closeShortcutsModal');

        if (keyboardShortcuts) keyboardShortcuts.addEventListener('click', () => this.showModal(shortcutsModal));
        if (closeShortcutsModal) closeShortcutsModal.addEventListener('click', () => this.closeModal(shortcutsModal));

        // Settings Modal
        const settings = document.getElementById('settings');
        const settingsModal = document.getElementById('settingsModal');
        const closeSettingsModal = document.getElementById('closeSettingsModal');

        if (settings) settings.addEventListener('click', () => this.showModal(settingsModal));
        if (closeSettingsModal) closeSettingsModal.addEventListener('click', () => this.closeModal(settingsModal));

        // Close on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeModal(modal);
            });
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                window.location.href = 'sleep-tracker.html';
            }

            if (e.ctrlKey && e.key === 'd') {
                e.preventDefault();
                window.location.href = 'sleep-tracker-dashboard.html';
            }

            if (e.ctrlKey && e.key === 'p') {
                e.preventDefault();
                window.print();
            }

            if (!e.ctrlKey && !e.shiftKey && !e.altKey) {
                if (e.key === 'e' || e.key === 'E') {
                    this.exportAnalytics();
                } else if (e.key === 'r' || e.key === 'R') {
                    this.refreshData();
                } else if (e.key === '? ') {
                    this.showModal(document.getElementById('shortcutsModal'));
                }
            }
        });
    }

    applyTimeRange() {
        const now = new Date();
        const cutoffDate = new Date(now.getTime() - this.timeRange * 24 * 60 * 60 * 1000);

        this.filteredEntries = this.allEntries.filter(entry => {
            const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;
            const entryDate = new Date(data?.date || entry.createdAt);
            return this.timeRange === Infinity || entryDate >= cutoffDate;
        });

        this.updateAllStats();
        this.renderAllCharts();
    }

    applyCustomDateRange() {
        const startDate = document.getElementById('startDate')?.value;
        const endDate = document.getElementById('endDate')?.value;

        if (!startDate || !endDate) {
            window.ClassicToast.warning('Please select both start and end dates');
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        this.filteredEntries = this.allEntries.filter(entry => {
            const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;
            const entryDate = new Date(data?.date || entry.createdAt);
            return entryDate >= start && entryDate <= end;
        });

        this.updateAllStats();
        this.renderAllCharts();
        window.ClassicToast.success('Custom date range applied');
    }

    applyFilters() {
        let filtered = [...this.filteredEntries];

        // Entry type filter
        if (this.currentFilters.entryType !== 'all') {
            filtered = filtered.filter(e => e.entryType === this.currentFilters.entryType);
        }

        // Quality filter
        if (this.currentFilters.quality) {
            const quality = parseInt(this.currentFilters.quality);
            filtered = filtered.filter(e => {
                if (e.entryType === 'sleep') {
                    return e.sleep?.ratings?.overall === quality;
                }
                return false;
            });
        }

        // Duration filter
        if (this.currentFilters.duration) {
            filtered = filtered.filter(e => {
                const duration = this.calculateDuration(e);
                const hours = duration / 60;

                switch (this.currentFilters.duration) {
                    case 'short': return hours < 6;
                    case 'normal': return hours >= 6 && hours <= 8;
                    case 'long': return hours > 8;
                    default: return true;
                }
            });
        }

        this.filteredEntries = filtered;
        this.updateAllStats();
        this.renderAllCharts();
        window.ClassicToast.success('Filters applied');
    }

    clearFilters() {
        this.currentFilters = {
            entryType: 'all',
            quality: '',
            duration: ''
        };

        const entryTypeFilter = document.getElementById('entryTypeFilter');
        const qualityFilter = document.getElementById('qualityFilter');
        const durationFilter = document.getElementById('durationFilter');

        if (entryTypeFilter) entryTypeFilter.value = 'all';
        if (qualityFilter) qualityFilter.value = '';
        if (durationFilter) durationFilter.value = '';

        this.applyTimeRange();
        window.ClassicToast.success('Filters cleared');
    }

    async refreshData() {
        try {
            await this.loadData();
            this.applyTimeRange();
            window.ClassicToast.success('Data refreshed');
        } catch (error) {
            console.error('Error refreshing data:', error);
            window.ClassicToast.error('Failed to refresh data');
        }
    }

    // ==================== STATS CALCULATIONS ====================

    updateAllStats() {
        this.calculateBasicStats();
        this.calculateStreakStats();
        this.calculateConsistencyStats();
        this.calculateDreamStats();
        this.calculateEnvironmentStats();
        this.updateQuickStats();
        this.updateOverviewStats();
    }

    calculateBasicStats() {
        const sleepEntries = this.filteredEntries.filter(e => e.entryType === 'sleep');
        const napEntries = this.filteredEntries.filter(e => e.entryType === 'nap');

        // Total entries
        this.stats.totalSleepEntries = sleepEntries.length;
        this.stats.totalNapEntries = napEntries.length;

        // Total sleep time
        let totalSleepMinutes = 0;
        sleepEntries.forEach(entry => {
            totalSleepMinutes += this.calculateDuration(entry);
        });
        this.stats.totalSleepTime = this.formatDuration(totalSleepMinutes);

        // Average sleep duration
        const avgSleepMinutes = sleepEntries.length > 0 ? totalSleepMinutes / sleepEntries.length : 0;
        this.stats.avgSleepDuration = this.formatDuration(Math.round(avgSleepMinutes));

        // Average sleep quality
        let totalQuality = 0;
        let qualityCount = 0;
        sleepEntries.forEach(entry => {
            if (entry.sleep?.ratings?.overall) {
                totalQuality += entry.sleep.ratings.overall;
                qualityCount++;
            }
        });
        this.stats.avgSleepQuality = qualityCount > 0 ? (totalQuality / qualityCount).toFixed(1) : '0';

        // Sleep efficiency (simplified: sleep time / 8 hours * 100)
        const avgHours = avgSleepMinutes / 60;
        this.stats.avgSleepEfficiency = Math.min(Math.round((avgHours / 8) * 100), 100) + '%';

        // Tracking days
        const uniqueDates = new Set();
        this.filteredEntries.forEach(entry => {
            const data = entry.entryType === 'sleep' ? entry.sleep : entry.nap;
            const date = new Date(data?.date || entry.createdAt);
            uniqueDates.add(date.toDateString());
        });
        this.stats.trackingDays = uniqueDates.size;
    }

    calculateStreakStats() {
        const sleepEntries = this.filteredEntries.filter(e => e.entryType === 'sleep');

        if (sleepEntries.length === 0) {
            this.stats.currentStreak = 0;
            this.stats.longestStreak = 0;
            return;
        }

        const dates = sleepEntries
            .map(entry => new Date(entry.sleep?.date || entry.createdAt))
            .sort((a, b) => b - a);

        // Current streak
        let currentStreak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < dates.length; i++) {
            const entryDate = new Date(dates[i]);
            entryDate.setHours(0, 0, 0, 0);
            const expectedDate = new Date(today);
            expectedDate.setDate(today.getDate() - currentStreak);

            if (entryDate.getTime() === expectedDate.getTime()) {
                currentStreak++;
            } else if (entryDate < expectedDate) {
                break;
            }
        }

        // Longest streak
        let longestStreak = 0;
        let tempStreak = 1;

        for (let i = 0; i < dates.length - 1; i++) {
            const current = new Date(dates[i]);
            const next = new Date(dates[i + 1]);
            current.setHours(0, 0, 0, 0);
            next.setHours(0, 0, 0, 0);

            const diffDays = Math.round((current - next) / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                tempStreak++;
                longestStreak = Math.max(longestStreak, tempStreak);
            } else {
                tempStreak = 1;
            }
        }

        this.stats.currentStreak = currentStreak;
        this.stats.longestStreak = Math.max(longestStreak, currentStreak);
    }

    calculateConsistencyStats() {
        const sleepEntries = this.filteredEntries.filter(e => e.entryType === 'sleep' && e.sleep);

        if (sleepEntries.length === 0) {
            this.stats.consistencyScore = 0;
            this.stats.bedtimeConsistency = 0;
            this.stats.waketimeConsistency = 0;
            this.stats.durationConsistency = 0;
            return;
        }

        // Bedtime consistency
        const bedtimes = sleepEntries
            .filter(e => e.sleep.bedtime)
            .map(e => this.timeToMinutes(e.sleep.bedtime));

        const bedtimeStdDev = this.calculateStdDev(bedtimes);
        const bedtimeConsistency = Math.max(0, 100 - (bedtimeStdDev / 60 * 10));

        // Wake time consistency
        const waketimes = sleepEntries
            .filter(e => e.sleep.wakeTime)
            .map(e => this.timeToMinutes(e.sleep.wakeTime));

        const waketimeStdDev = this.calculateStdDev(waketimes);
        const waketimeConsistency = Math.max(0, 100 - (waketimeStdDev / 60 * 10));

        // Duration consistency
        const durations = sleepEntries.map(e => this.calculateDuration(e));
        const durationStdDev = this.calculateStdDev(durations);
        const durationConsistency = Math.max(0, 100 - (durationStdDev / 60 * 10));

        this.stats.bedtimeConsistency = Math.round(bedtimeConsistency);
        this.stats.waketimeConsistency = Math.round(waketimeConsistency);
        this.stats.durationConsistency = Math.round(durationConsistency);
        this.stats.consistencyScore = Math.round((bedtimeConsistency + waketimeConsistency + durationConsistency) / 3);
    }

    calculateDreamStats() {
        const entriesWithDreams = this.filteredEntries.filter(e =>
            e.dream && Object.keys(e.dream).length > 0
        );

        this.stats.totalDreams = entriesWithDreams.length;

        if (entriesWithDreams.length === 0) {
            this.stats.avgVividness = 0;
            this.stats.mostCommonEmotion = 'N/A';
            this.stats.mostCommonDreamType = 'N/A';
            return;
        }

        // Average vividness
        let totalVividness = 0;
        let vividnessCount = 0;
        entriesWithDreams.forEach(entry => {
            if (entry.dream.vividness) {
                totalVividness += entry.dream.vividness;
                vividnessCount++;
            }
        });
        this.stats.avgVividness = vividnessCount > 0 ? (totalVividness / vividnessCount).toFixed(1) : '0';

        // Most common emotion
        const emotions = {};
        entriesWithDreams.forEach(entry => {
            if (entry.dream.emotion) {
                emotions[entry.dream.emotion] = (emotions[entry.dream.emotion] || 0) + 1;
            }
        });
        this.stats.mostCommonEmotion = Object.keys(emotions).length > 0
            ? Object.keys(emotions).reduce((a, b) => emotions[a] > emotions[b] ? a : b)
            : 'N/A';

        // Most common dream type
        const types = {};
        entriesWithDreams.forEach(entry => {
            if (entry.dream.type) {
                types[entry.dream.type] = (types[entry.dream.type] || 0) + 1;
            }
        });
        this.stats.mostCommonDreamType = Object.keys(types).length > 0
            ? Object.keys(types).reduce((a, b) => types[a] > types[b] ? a : b)
            : 'N/A';
    }

    calculateEnvironmentStats() {
        const entriesWithEnv = this.filteredEntries.filter(e =>
            e.environment && Object.keys(e.environment).length > 0
        );

        if (entriesWithEnv.length === 0) {
            this.stats.avgTemperature = '0';
            this.stats.avgHumidity = '0';
            this.stats.avgLight = '0';
            this.stats.avgNoise = '0';
            return;
        }

        let totalTemp = 0, tempCount = 0;
        let totalHumidity = 0, humidityCount = 0;
        let totalLight = 0, lightCount = 0;
        let totalNoise = 0, noiseCount = 0;

        entriesWithEnv.forEach(entry => {
            const env = entry.environment;
            if (env.temperature) { totalTemp += env.temperature; tempCount++; }
            if (env.humidity) { totalHumidity += env.humidity; humidityCount++; }
            if (env.lightLevel !== undefined) { totalLight += env.lightLevel; lightCount++; }
            if (env.noiseLevel !== undefined) { totalNoise += env.noiseLevel; noiseCount++; }
        });

        this.stats.avgTemperature = tempCount > 0 ? (totalTemp / tempCount).toFixed(1) : '0';
        this.stats.avgHumidity = humidityCount > 0 ? Math.round(totalHumidity / humidityCount) : '0';
        this.stats.avgLight = lightCount > 0 ? Math.round(totalLight / lightCount) : '0';
        this.stats.avgNoise = noiseCount > 0 ? Math.round(totalNoise / noiseCount) : '0';
    }

    updateQuickStats() {
        this.updateElement('quickTotalEntries', this.filteredEntries.length);
        this.updateElement('quickAvgSleep', this.stats.avgSleepDuration);
        this.updateElement('quickAvgQuality', this.stats.avgSleepQuality);
        this.updateElement('quickStreak', this.stats.currentStreak);
    }

    updateOverviewStats() {
        // Basic stats
        this.updateElement('totalSleepEntries', this.stats.totalSleepEntries);
        this.updateElement('totalNapEntries', this.stats.totalNapEntries);
        this.updateElement('totalSleepTime', this.stats.totalSleepTime);
        this.updateElement('avgSleepDuration', this.stats.avgSleepDuration);
        this.updateElement('avgSleepQuality', this.stats.avgSleepQuality);
        this.updateElement('avgSleepEfficiency', this.stats.avgSleepEfficiency);

        // Streak stats
        this.updateElement('currentStreak', this.stats.currentStreak);
        this.updateElement('longestStreak', this.stats.longestStreak);
        this.updateElement('consistencyScore', this.stats.consistencyScore + '%');

        // Dream stats
        this.updateElement('totalDreams', this.stats.totalDreams);
        this.updateElement('totalDreamsInsight', this.stats.totalDreams);
        this.updateElement('avgVividness', this.stats.avgVividness);
        this.updateElement('mostCommonEmotion', this.stats.mostCommonEmotion);
        this.updateElement('mostCommonDreamType', this.stats.mostCommonDreamType);

        // Environment stats
        this.updateElement('avgTemperature', this.stats.avgTemperature + '°C');
        this.updateElement('envAvgTemp', this.stats.avgTemperature + '°C');
        this.updateElement('envAvgHumidity', this.stats.avgHumidity + '%');
        this.updateElement('envAvgLight', this.stats.avgLight + '%');
        this.updateElement('envAvgNoise', this.stats.avgNoise + 'dB');

        // Tracking days
        this.updateElement('trackingDays', this.stats.trackingDays);

        // Consistency bars
        this.updateConsistencyBar('bedtimeConsistencyBar', 'bedtimeConsistency', this.stats.bedtimeConsistency);
        this.updateConsistencyBar('waketimeConsistencyBar', 'waketimeConsistency', this.stats.waketimeConsistency);
        this.updateConsistencyBar('durationConsistencyBar', 'durationConsistency', this.stats.durationConsistency);
    }

    updateConsistencyBar(barId, valueId, percentage) {
        const bar = document.getElementById(barId);
        const value = document.getElementById(valueId);

        if (bar) {
            bar.style.width = percentage + '%';
        }

        if (value) {
            value.textContent = percentage + '%';
        }
    }

    // ==================== CHART RENDERING ====================

    renderAllCharts() {
        this.renderDurationTrendChart();
        this.renderQualityChart();
        this.renderSleepVsNapChart();
        this.renderHeatmap();
        this.renderTimePatternChart();
        this.renderEfficiencyChart();
        this.renderRatingsChart();
        this.renderFactorsChart();
        this.renderNapAnalysisChart();
        this.renderDreamCharts();
        this.renderEnvironmentChart();
        this.renderDayOfWeekChart();
        this.renderMonthlyComparisonChart();
        this.renderSleepDebtChart();
        this.renderConsistencyScoreChart();
        this.renderCorrelationChart();
    }

    renderDurationTrendChart() {
        const canvas = document.getElementById('durationTrendChart');
        if (!canvas) return;

        const chartType = document.getElementById('durationChartType')?.value || 'line';
        const sleepEntries = this.filteredEntries
            .filter(e => e.entryType === 'sleep')
            .sort((a, b) => {
                const dateA = new Date(a.sleep?.date || a.createdAt);
                const dateB = new Date(b.sleep?.date || b.createdAt);
                return dateA - dateB;
            });

        const labels = sleepEntries.map(entry => {
            const date = new Date(entry.sleep?.date || entry.createdAt);
            return window.LifeDash.formatDate(date);
        });

        const durations = sleepEntries.map(entry => {
            const duration = this.calculateDuration(entry);
            return (duration / 60).toFixed(2);
        });

        const data = {
            labels: labels,
            datasets: [{
                label: 'Sleep Duration (hours)',
                data: durations,
                backgroundColor: chartType === 'bar' ? '#3b82f6' : 'rgba(59, 130, 246, 0.2)',
                borderColor: '#3b82f6',
                borderWidth: 2,
                fill: chartType === 'area',
                tension: 0.4
            }, {
                label: 'Recommended (7-9h)',
                data: labels.map(() => 8),
                borderColor: '#10b981',
                borderWidth: 2,
                borderDash: [5, 5],
                fill: false,
                pointRadius: 0
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Hours'
                    },
                    ticks: {
                        callback: (value) => value + 'h'
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: (context) => {
                            return `${context.dataset.label}: ${context.parsed.y}h`;
                        }
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.durationTrend) {
            this.charts.durationTrend = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'area') {
            this.charts.durationTrend.renderLineChart(data, options);
        } else if (chartType === 'bar') {
            this.charts.durationTrend.renderBarChart(data, options);
        } else {
            this.charts.durationTrend.renderLineChart(data, options);
        }
    }

    renderQualityChart() {
        const canvas = document.getElementById('qualityChart');
        if (!canvas) return;

        const chartType = document.getElementById('qualityChartType')?.value || 'doughnut';
        const sleepEntries = this.filteredEntries.filter(e =>
            e.entryType === 'sleep' && e.sleep?.ratings?.overall
        );

        const qualityDistribution = {
            1: 0, 2: 0, 3: 0, 4: 0, 5: 0
        };

        sleepEntries.forEach(entry => {
            const quality = entry.sleep.ratings.overall;
            qualityDistribution[quality]++;
        });

        const labels = Object.keys(qualityDistribution).map(q => '⭐'.repeat(parseInt(q)));
        const values = Object.values(qualityDistribution);

        const data = {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981'],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    textColor: '#ffffff',
                    textSize: 14,
                    minPercentage: 5
                }
            }
        };

        // Create instance only once
        if (!this.charts.quality) {
            this.charts.quality = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'doughnut') {
            this.charts.quality.renderDoughnutChart(data, options);
        } else if (chartType === 'pie') {
            this.charts.quality.renderPieChart(data, options);
        } else if (chartType === 'polarArea') {
            this.charts.quality.renderPolarAreaChart(data, options);
        } else if (chartType === 'bar') {
            this.charts.quality.renderBarChart(data, options);
        }

        // Update insights
        const mostCommon = Object.keys(qualityDistribution).reduce((a, b) =>
            qualityDistribution[a] > qualityDistribution[b] ? a : b
        );
        this.updateElement('mostCommonQuality', '⭐'.repeat(parseInt(mostCommon)));
        this.updateElement('bestQuality', '⭐⭐⭐⭐⭐');
        this.updateElement('qualityScore', this.stats.avgSleepQuality + '/5');
    }
    renderSleepVsNapChart() {
        const canvas = document.getElementById('sleepVsNapChart');
        if (!canvas) return;

        const chartType = document.getElementById('comparisonChartType')?.value || 'doughnut';

        const sleepCount = this.filteredEntries.filter(e => e.entryType === 'sleep').length;
        const napCount = this.filteredEntries.filter(e => e.entryType === 'nap').length;

        const data = {
            labels: ['Sleep', 'Naps'],
            datasets: [{
                data: [sleepCount, napCount],
                backgroundColor: ['#3b82f6', '#ec4899'],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    textColor: '#ffffff',
                    textSize: 16
                }
            }
        };

        // Create instance only once
        if (!this.charts.sleepVsNap) {
            this.charts.sleepVsNap = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'doughnut') {
            this.charts.sleepVsNap.renderDoughnutChart(data, options);
        } else if (chartType === 'pie') {
            this.charts.sleepVsNap.renderPieChart(data, options);
        } else if (chartType === 'bar') {
            this.charts.sleepVsNap.renderBarChart(data, options);
        }

        // Update stats
        this.updateElement('compSleepEntries', sleepCount);
        this.updateElement('compNapEntries', napCount);
        this.updateElement('compTotalTime', this.stats.totalSleepTime);
    }

    // ==================== ALL CHART RENDERING METHODS - FIXED ====================

    renderHeatmap() {
        const container = document.getElementById('sleepHeatmap');
        if (!container) return;

        const period = document.getElementById('heatmapPeriod')?.value || 'year';
        const sleepEntries = this.filteredEntries.filter(e => e.entryType === 'sleep');

        // Create heatmap data structure
        const heatmapData = {};
        sleepEntries.forEach(entry => {
            const date = new Date(entry.sleep?.date || entry.createdAt);
            const dateKey = date.toISOString().split('T')[0];
            const duration = this.calculateDuration(entry);
            heatmapData[dateKey] = duration;
        });

        // Generate heatmap HTML
        let html = '<div class="heatmap-wrapper">';

        // Get date range based on period
        const now = new Date();
        let startDate;

        if (period === 'month') {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        } else if (period === 'quarter') {
            const quarter = Math.floor(now.getMonth() / 3);
            startDate = new Date(now.getFullYear(), quarter * 3, 1);
        } else {
            startDate = new Date(now.getFullYear(), 0, 1);
        }

        // Generate cells
        html += '<div class="heatmap-year-wrapper">';
        html += '<div class="heatmap-day-labels">';
        ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
            html += `<div class="heatmap-day-label">${day}</div>`;
        });
        html += '</div>';

        html += '<div class="heatmap-year">';

        const currentDate = new Date(startDate);
        while (currentDate <= now) {
            const dateKey = currentDate.toISOString().split('T')[0];
            const duration = heatmapData[dateKey] || 0;

            let level = 0;
            if (duration > 0) {
                const hours = duration / 60;
                if (hours >= 8) level = 4;
                else if (hours >= 7) level = 3;
                else if (hours >= 6) level = 2;
                else level = 1;
            }

            const title = `${dateKey}: ${this.formatDuration(duration)}`;
            html += `<div class="heatmap-cell level-${level}" title="${title}" data-date="${dateKey}"></div>`;

            currentDate.setDate(currentDate.getDate() + 1);
        }

        html += '</div>';
        html += '</div>';
        html += '</div>';

        container.innerHTML = html;
    }

    renderTimePatternChart() {
        const canvas = document.getElementById('timePatternChart');
        if (!canvas) return;

        const chartType = document.getElementById('timeChartType')?.value || 'line';
        const sleepEntries = this.filteredEntries
            .filter(e => e.entryType === 'sleep' && e.sleep?.bedtime && e.sleep?.wakeTime)
            .sort((a, b) => {
                const dateA = new Date(a.sleep?.date || a.createdAt);
                const dateB = new Date(b.sleep?.date || b.createdAt);
                return dateA - dateB;
            });

        const labels = sleepEntries.map(entry => {
            const date = new Date(entry.sleep?.date || entry.createdAt);
            return window.LifeDash.formatDate(date);
        });

        const bedtimes = sleepEntries.map(entry => {
            return this.timeToMinutes(entry.sleep.bedtime) / 60;
        });

        const waketimes = sleepEntries.map(entry => {
            return this.timeToMinutes(entry.sleep.wakeTime) / 60;
        });

        const data = {
            labels: labels,
            datasets: [{
                label: 'Bedtime',
                data: bedtimes,
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                borderColor: '#8b5cf6',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }, {
                label: 'Wake Time',
                data: waketimes,
                backgroundColor: 'rgba(251, 191, 36, 0.2)',
                borderColor: '#fbbf24',
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: false,
                    min: 0,
                    max: 24,
                    ticks: {
                        callback: (value) => {
                            const hours = Math.floor(value);
                            return hours + ':00';
                        }
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.timePattern) {
            this.charts.timePattern = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'scatter') {
            this.charts.timePattern.renderScatterChart(data, options);
        } else {
            this.charts.timePattern.renderLineChart(data, options);
        }

        // Calculate averages
        if (bedtimes.length > 0 && waketimes.length > 0) {
            const avgBedtime = bedtimes.reduce((a, b) => a + b, 0) / bedtimes.length;
            const avgWaketime = waketimes.reduce((a, b) => a + b, 0) / waketimes.length;

            this.updateElement('avgBedtime', this.minutesToTime(Math.round(avgBedtime * 60)));
            this.updateElement('avgWakeTime', this.minutesToTime(Math.round(avgWaketime * 60)));
        }
    }

    renderEfficiencyChart() {
        const canvas = document.getElementById('efficiencyChart');
        if (!canvas) return;

        const sleepEntries = this.filteredEntries
            .filter(e => e.entryType === 'sleep')
            .sort((a, b) => {
                const dateA = new Date(a.sleep?.date || a.createdAt);
                const dateB = new Date(b.sleep?.date || b.createdAt);
                return dateA - dateB;
            });

        const labels = sleepEntries.map(entry => {
            const date = new Date(entry.sleep?.date || entry.createdAt);
            return window.LifeDash.formatDate(date);
        });

        const efficiencies = sleepEntries.map(entry => {
            const duration = this.calculateDuration(entry);
            const hours = duration / 60;
            return Math.min((hours / 8) * 100, 100);
        });

        const data = {
            labels: labels,
            datasets: [{
                label: 'Sleep Efficiency (%)',
                data: efficiencies,
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                borderColor: '#10b981',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: (value) => value + '%'
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.efficiency) {
            this.charts.efficiency = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.efficiency.renderLineChart(data, options);
    }

    renderRatingsChart() {
        const canvas = document.getElementById('ratingsChart');
        if (!canvas) return;

        const chartType = document.getElementById('ratingsChartType')?.value || 'bar';
        const sleepEntries = this.filteredEntries.filter(e =>
            e.entryType === 'sleep' && e.sleep?.ratings
        );

        const ratingCategories = ['overall', 'comfort', 'restfulness', 'energy'];
        const averages = {};

        ratingCategories.forEach(category => {
            let total = 0;
            let count = 0;
            sleepEntries.forEach(entry => {
                if (entry.sleep.ratings[category]) {
                    total += entry.sleep.ratings[category];
                    count++;
                }
            });
            averages[category] = count > 0 ? (total / count).toFixed(1) : 0;
        });

        const data = {
            labels: ratingCategories.map(c => c.charAt(0).toUpperCase() + c.slice(1)),
            datasets: [{
                label: 'Average Rating',
                data: Object.values(averages),
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899'],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5,
                    ticks: {
                        callback: (value) => '⭐'.repeat(Math.floor(value))
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.ratings) {
            this.charts.ratings = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'radar') {
            this.charts.ratings.renderRadarChart(data, options);
        } else if (chartType === 'line') {
            this.charts.ratings.renderLineChart(data, options);
        } else {
            this.charts.ratings.renderBarChart(data, options);
        }

        // Update summary
        this.updateElement('ratingOverall', averages.overall || 0);
        this.updateElement('ratingComfort', averages.comfort || 0);
        this.updateElement('ratingRestfulness', averages.restfulness || 0);
        this.updateElement('ratingEnergy', averages.energy || 0);
    }

    renderFactorsChart() {
        const canvas = document.getElementById('factorsChart');
        if (!canvas) return;

        const sleepEntries = this.filteredEntries.filter(e =>
            e.entryType === 'sleep' && e.sleep?.factors
        );

        const factorsCount = {};
        sleepEntries.forEach(entry => {
            if (Array.isArray(entry.sleep.factors)) {
                entry.sleep.factors.forEach(factor => {
                    factorsCount[factor] = (factorsCount[factor] || 0) + 1;
                });
            }
        });

        const sortedFactors = Object.entries(factorsCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        const labels = sortedFactors.map(f => f[0]);
        const values = sortedFactors.map(f => f[1]);

        const data = {
            labels: labels,
            datasets: [{
                label: 'Factor Frequency',
                data: values,
                backgroundColor: '#8b5cf6',
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        };

        // Create instance only once
        if (!this.charts.factors) {
            this.charts.factors = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.factors.renderBarChart(data, options);

        // Update factors list
        const factorsList = document.getElementById('factorsList');
        if (factorsList) {
            factorsList.innerHTML = sortedFactors.map(([name, count]) => `
            <div class="factor-item">
                <span class="factor-name">${name}</span>
                <span class="factor-count">${count}</span>
            </div>
        `).join('');
        }
    }

    renderNapAnalysisChart() {
        const canvas = document.getElementById('napAnalysisChart');
        if (!canvas) return;

        const chartType = document.getElementById('napChartType')?.value || 'doughnut';
        const napEntries = this.filteredEntries.filter(e => e.entryType === 'nap' && e.nap?.napType);

        const napTypes = {};
        napEntries.forEach(entry => {
            const type = entry.nap.napType;
            napTypes[type] = (napTypes[type] || 0) + 1;
        });

        const labels = Object.keys(napTypes);
        const values = Object.values(napTypes);

        const data = {
            labels: labels.map(t => t.charAt(0).toUpperCase() + t.slice(1)),
            datasets: [{
                data: values,
                backgroundColor: ['#fbbf24', '#3b82f6', '#8b5cf6'],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    textColor: '#ffffff',
                    textSize: 14
                }
            }
        };

        // Create instance only once
        if (!this.charts.napAnalysis) {
            this.charts.napAnalysis = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'doughnut') {
            this.charts.napAnalysis.renderDoughnutChart(data, options);
        } else {
            this.charts.napAnalysis.renderBarChart(data, options);
        }

        // Calculate stats
        const totalNaps = napEntries.length;
        let totalDuration = 0;
        napEntries.forEach(entry => {
            totalDuration += entry.nap.duration || 0;
        });
        const avgDuration = totalNaps > 0 ? Math.round(totalDuration / totalNaps) : 0;
        const mostCommon = labels.length > 0
            ? labels[values.indexOf(Math.max(...values))].charAt(0).toUpperCase() + labels[values.indexOf(Math.max(...values))].slice(1)
            : 'N/A';

        this.updateElement('totalNaps', totalNaps);
        this.updateElement('avgNapDuration', avgDuration + 'm');
        this.updateElement('mostCommonNapType', mostCommon);
    }

    renderDreamCharts() {
        this.renderDreamTypesChart();
        this.renderDreamEmotionsChart();
        this.renderDreamVividnessChart();
    }

    renderDreamTypesChart() {
        const canvas = document.getElementById('dreamTypesChart');
        if (!canvas) return;

        const entriesWithDreams = this.filteredEntries.filter(e => e.dream?.type);
        const types = {};
        entriesWithDreams.forEach(entry => {
            types[entry.dream.type] = (types[entry.dream.type] || 0) + 1;
        });

        const data = {
            labels: Object.keys(types).map(t => t.charAt(0).toUpperCase() + t.slice(1)),
            datasets: [{
                data: Object.values(types),
                backgroundColor: ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    textColor: '#ffffff',
                    textSize: 12
                }
            }
        };

        // Create instance only once
        if (!this.charts.dreamTypes) {
            this.charts.dreamTypes = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.dreamTypes.renderDoughnutChart(data, options);
    }

    renderDreamEmotionsChart() {
        const canvas = document.getElementById('dreamEmotionsChart');
        if (!canvas) return;

        const entriesWithDreams = this.filteredEntries.filter(e => e.dream?.emotion);
        const emotions = {};
        entriesWithDreams.forEach(entry => {
            emotions[entry.dream.emotion] = (emotions[entry.dream.emotion] || 0) + 1;
        });

        const data = {
            labels: Object.keys(emotions).map(e => e.charAt(0).toUpperCase() + e.slice(1)),
            datasets: [{
                data: Object.values(emotions),
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    textColor: '#ffffff',
                    textSize: 12
                }
            }
        };

        // Create instance only once
        if (!this.charts.dreamEmotions) {
            this.charts.dreamEmotions = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.dreamEmotions.renderDoughnutChart(data, options);
    }

    renderDreamVividnessChart() {
        const canvas = document.getElementById('dreamVividnessChart');
        if (!canvas) return;

        const entriesWithDreams = this.filteredEntries.filter(e => e.dream?.vividness);
        const vividness = {};
        entriesWithDreams.forEach(entry => {
            const level = Math.floor(entry.dream.vividness / 2) * 2; // Group by 2s
            vividness[level] = (vividness[level] || 0) + 1;
        });

        const data = {
            labels: Object.keys(vividness).map(v => `${v}-${parseInt(v) + 1}`),
            datasets: [{
                label: 'Vividness Distribution',
                data: Object.values(vividness),
                backgroundColor: '#8b5cf6',
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        };

        // Create instance only once
        if (!this.charts.dreamVividness) {
            this.charts.dreamVividness = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.dreamVividness.renderBarChart(data, options);
    }

    renderEnvironmentChart() {
        const canvas = document.getElementById('environmentChart');
        if (!canvas) return;

        const chartType = document.getElementById('environmentChartType')?.value || 'line';
        const entriesWithEnv = this.filteredEntries
            .filter(e => e.environment && Object.keys(e.environment).length > 0)
            .sort((a, b) => {
                const dateA = new Date(a.sleep?.date || a.nap?.date || a.createdAt);
                const dateB = new Date(b.sleep?.date || b.nap?.date || b.createdAt);
                return dateA - dateB;
            });

        const labels = entriesWithEnv.map(entry => {
            const date = new Date(entry.sleep?.date || entry.nap?.date || entry.createdAt);
            return window.LifeDash.formatDate(date);
        });

        const temperatures = entriesWithEnv.map(e => e.environment.temperature || null);
        const humidity = entriesWithEnv.map(e => e.environment.humidity || null);

        const data = {
            labels: labels,
            datasets: [
                {
                    label: 'Temperature (°C)',
                    data: temperatures,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    borderWidth: 2,
                    yAxisID: 'y',
                    tension: 0.4
                },
                {
                    label: 'Humidity (%)',
                    data: humidity,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderWidth: 2,
                    yAxisID: 'y1',
                    tension: 0.4
                }
            ]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Temperature (°C)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Humidity (%)'
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.environment) {
            this.charts.environment = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'bar') {
            this.charts.environment.renderBarChart(data, options);
        } else {
            this.charts.environment.renderLineChart(data, options);
        }
    }

    renderDayOfWeekChart() {
        const canvas = document.getElementById('dayOfWeekChart');
        if (!canvas) return;

        const chartType = document.getElementById('dayOfWeekChartType')?.value || 'bar';
        const sleepEntries = this.filteredEntries.filter(e => e.entryType === 'sleep');

        const dayData = {
            0: { count: 0, totalDuration: 0 }, // Sunday
            1: { count: 0, totalDuration: 0 },
            2: { count: 0, totalDuration: 0 },
            3: { count: 0, totalDuration: 0 },
            4: { count: 0, totalDuration: 0 },
            5: { count: 0, totalDuration: 0 },
            6: { count: 0, totalDuration: 0 }
        };

        sleepEntries.forEach(entry => {
            const date = new Date(entry.sleep?.date || entry.createdAt);
            const day = date.getDay();
            const duration = this.calculateDuration(entry);
            dayData[day].count++;
            dayData[day].totalDuration += duration;
        });

        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const averages = Object.values(dayData).map(d =>
            d.count > 0 ? (d.totalDuration / d.count / 60).toFixed(2) : 0
        );

        const data = {
            labels: days,
            datasets: [{
                label: 'Average Sleep (hours)',
                data: averages,
                backgroundColor: '#3b82f6',
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => value + 'h'
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.dayOfWeek) {
            this.charts.dayOfWeek = new ChartFusionJS(canvas, options);
        }

        // Render based on type
        if (chartType === 'radar') {
            this.charts.dayOfWeek.renderRadarChart(data, options);
        } else {
            this.charts.dayOfWeek.renderBarChart(data, options);
        }

        // Find best and worst days
        const maxAvg = Math.max(...averages.filter(a => a > 0));
        const minAvg = Math.min(...averages.filter(a => a > 0));
        const bestDay = days[averages.indexOf(maxAvg)];
        const worstDay = days[averages.indexOf(minAvg)];

        this.updateElement('bestSleepDay', bestDay);
        this.updateElement('worstSleepDay', worstDay);
    }

    renderMonthlyComparisonChart() {
        const canvas = document.getElementById('monthlyComparisonChart');
        if (!canvas) return;

        const sleepEntries = this.filteredEntries.filter(e => e.entryType === 'sleep');

        const monthData = {};
        sleepEntries.forEach(entry => {
            const date = new Date(entry.sleep?.date || entry.createdAt);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!monthData[monthKey]) {
                monthData[monthKey] = { count: 0, totalDuration: 0 };
            }

            monthData[monthKey].count++;
            monthData[monthKey].totalDuration += this.calculateDuration(entry);
        });

        const sortedMonths = Object.keys(monthData).sort();
        const labels = sortedMonths.map(m => {
            const [year, month] = m.split('-');
            const date = new Date(year, month - 1);
            return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        });

        const averages = sortedMonths.map(m => {
            const data = monthData[m];
            return data.count > 0 ? (data.totalDuration / data.count / 60).toFixed(2) : 0;
        });

        const data = {
            labels: labels,
            datasets: [{
                label: 'Average Sleep (hours)',
                data: averages,
                backgroundColor: '#3b82f6',
                borderColor: '#3b82f6',
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => value + 'h'
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.monthlyComparison) {
            this.charts.monthlyComparison = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.monthlyComparison.renderBarChart(data, options);

        // Find best month
        if (averages.length > 0) {
            const maxAvg = Math.max(...averages);
            const bestMonthIndex = averages.indexOf(maxAvg);
            const bestMonth = labels[bestMonthIndex];
            this.updateElement('bestMonth', bestMonth);

            // Calculate improvement
            if (averages.length > 1) {
                const firstMonth = parseFloat(averages[0]);
                const lastMonth = parseFloat(averages[averages.length - 1]);
                const improvement = ((lastMonth - firstMonth) / firstMonth * 100).toFixed(0);
                this.updateElement('monthlyImprovement', (improvement > 0 ? '+' : '') + improvement + '%');
            }
        }
    }

    renderSleepDebtChart() {
        const canvas = document.getElementById('sleepDebtChart');
        if (!canvas) return;

        const sleepEntries = this.filteredEntries
            .filter(e => e.entryType === 'sleep')
            .sort((a, b) => {
                const dateA = new Date(a.sleep?.date || a.createdAt);
                const dateB = new Date(b.sleep?.date || b.createdAt);
                return dateA - dateB;
            });

        const labels = [];
        const debtData = [];
        let cumulativeDebt = 0;

        sleepEntries.forEach(entry => {
            const date = new Date(entry.sleep?.date || entry.createdAt);
            const duration = this.calculateDuration(entry);
            const hours = duration / 60;

            // Calculate debt (assuming 8 hours is optimal)
            const dailyDebt = 8 - hours;
            cumulativeDebt += dailyDebt;

            labels.push(window.LifeDash.formatDate(date));
            debtData.push(cumulativeDebt.toFixed(2));
        });

        const data = {
            labels: labels,
            datasets: [{
                label: 'Cumulative Sleep Debt (hours)',
                data: debtData,
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                borderColor: '#ef4444',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    ticks: {
                        callback: (value) => value + 'h'
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.sleepDebt) {
            this.charts.sleepDebt = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.sleepDebt.renderLineChart(data, options);

        // Update debt summary
        const currentDebt = debtData.length > 0 ? parseFloat(debtData[debtData.length - 1]) : 0;
        const weeklyAvg = debtData.length >= 7
            ? (debtData.slice(-7).reduce((a, b) => parseFloat(a) + parseFloat(b), 0) / 7).toFixed(1)
            : currentDebt.toFixed(1);

        let status = 'Good';
        if (Math.abs(currentDebt) > 10) status = 'High Debt';
        else if (Math.abs(currentDebt) > 5) status = 'Moderate Debt';
        else if (currentDebt < -5) status = 'Surplus';

        this.updateElement('currentDebt', currentDebt.toFixed(1) + 'h');
        this.updateElement('weeklyDebt', weeklyAvg + 'h');
        this.updateElement('debtStatus', status);
    }

    renderConsistencyScoreChart() {
        const canvas = document.getElementById('consistencyScoreChart');
        if (!canvas) return;

        const data = {
            labels: ['Bedtime', 'Wake Time', 'Duration'],
            datasets: [{
                label: 'Consistency Score',
                data: [
                    this.stats.bedtimeConsistency || 0,
                    this.stats.waketimeConsistency || 0,
                    this.stats.durationConsistency || 0
                ],
                backgroundColor: ['#8b5cf6', '#fbbf24', '#10b981'],
                borderWidth: 2
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        callback: (value) => value + '%'
                    }
                }
            }
        };

        // Create instance only once
        if (!this.charts.consistencyScore) {
            this.charts.consistencyScore = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.consistencyScore.renderRadarChart(data, options);
    }

    renderCorrelationChart() {
        const canvas = document.getElementById('correlationChart');
        if (!canvas) return;

        const metric = document.getElementById('correlationMetric')?.value || 'duration';
        const sleepEntries = this.filteredEntries.filter(e =>
            e.entryType === 'sleep' && e.sleep?.ratings?.overall
        );

        let xData = [];
        let yData = [];
        let xLabel = '';

        if (metric === 'duration') {
            xLabel = 'Sleep Duration (hours)';
            sleepEntries.forEach(entry => {
                const duration = this.calculateDuration(entry) / 60;
                const quality = entry.sleep.ratings.overall;
                xData.push(duration);
                yData.push(quality);
            });
        } else if (metric === 'temperature') {
            xLabel = 'Temperature (°C)';
            sleepEntries.forEach(entry => {
                if (entry.environment?.temperature) {
                    xData.push(entry.environment.temperature);
                    yData.push(entry.sleep.ratings.overall);
                }
            });
        } else if (metric === 'bedtime') {
            xLabel = 'Bedtime (hour)';
            sleepEntries.forEach(entry => {
                if (entry.sleep.bedtime) {
                    const hour = this.timeToMinutes(entry.sleep.bedtime) / 60;
                    xData.push(hour);
                    yData.push(entry.sleep.ratings.overall);
                }
            });
        }

        const scatterData = xData.map((x, i) => ({ x, y: yData[i] }));

        const data = {
            datasets: [{
                label: 'Sleep Quality vs ' + xLabel,
                data: scatterData,
                backgroundColor: '#3b82f6',
                borderColor: '#3b82f6',
                borderWidth: 1,
                pointRadius: 5
            }]
        };

        const options = {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: xLabel
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Sleep Quality (1-5)'
                    },
                    min: 0,
                    max: 5
                }
            }
        };

        // Create instance only once
        if (!this.charts.correlation) {
            this.charts.correlation = new ChartFusionJS(canvas, options);
        }

        // Render
        this.charts.correlation.renderScatterChart(data, options);

        // Calculate correlation coefficient
        if (xData.length > 0) {
            const correlation = this.calculateCorrelation(xData, yData);
            const strength = Math.abs(correlation) > 0.7 ? 'Strong' :
                Math.abs(correlation) > 0.4 ? 'Moderate' : 'Weak';

            this.updateElement('correlationValue', correlation > 0 ? '+' + correlation.toFixed(2) : correlation.toFixed(2));
            this.updateElement('correlationStrength', strength);
        }
    }

    // ==================== RECOMMENDATIONS & INSIGHTS ====================

    generateRecommendations() {
        const container = document.getElementById('recommendationsGrid');
        if (!container) return;

        const recommendations = [];

        // Sleep duration recommendation
        if (this.stats.avgSleepDuration) {
            const hours = this.parseDuration(this.stats.avgSleepDuration);
            if (hours < 6) {
                recommendations.push({
                    icon: 'ri-alarm-warning-line',
                    title: 'Increase Sleep Duration',
                    text: `You're averaging ${this.stats.avgSleepDuration} of sleep.Try to aim for 7-9 hours for optimal health.`,
                    priority: 'high'
                });
            } else if (hours > 9) {
                recommendations.push({
                    icon: 'ri-time-line',
                    title: 'Monitor Excessive Sleep',
                    text: `You're sleeping over 9 hours regularly.Consider checking if this affects your daily energy levels.`,
                    priority: 'medium'
                });
            } else {
                recommendations.push({
                    icon: 'ri-checkbox-circle-line',
                    title: 'Great Sleep Duration! ',
                    text: `You're getting ${this.stats.avgSleepDuration} on average, which is within the recommended range.`,
                    priority: 'low'
                });
            }
        }

        // Consistency recommendation
        if (this.stats.consistencyScore < 70) {
            recommendations.push({
                icon: 'ri-calendar-check-line',
                title: 'Improve Sleep Consistency',
                text: `Your consistency score is ${this.stats.consistencyScore}%.Try going to bed and waking up at the same time daily.`,
                priority: 'high'
            });
        }

        // Quality recommendation
        const avgQuality = parseFloat(this.stats.avgSleepQuality);
        if (avgQuality < 3) {
            recommendations.push({
                icon: 'ri-star-line',
                title: 'Enhance Sleep Quality',
                text: `Your average sleep quality is ${avgQuality}/5.Consider optimizing your sleep environment and bedtime routine.`,
                priority: 'high'
            });
        }

        // Streak encouragement
        if (this.stats.currentStreak > 7) {
            recommendations.push({
                icon: 'ri-fire-line',
                title: 'Amazing Streak!',
                text: `You've been tracking for ${this.stats.currentStreak} days straight! Keep up the great work.`,
                priority: 'low'
            });
        } else if (this.stats.currentStreak === 0) {
            recommendations.push({
                icon: 'ri-calendar-line',
                title: 'Start a Tracking Streak',
                text: `Log your sleep daily to build insights and improve your sleep patterns over time.`,
                priority: 'medium'
            });
        }

        // Environment recommendations
        if (this.stats.avgTemperature) {
            const temp = parseFloat(this.stats.avgTemperature);
            if (temp < 16 || temp > 22) {
                recommendations.push({
                    icon: 'ri-temp-hot-line',
                    title: 'Optimize Room Temperature',
                    text: `Your average room temperature is ${temp}°C.The ideal range is 16-22°C (60-67°F) for better sleep.`,
                    priority: 'medium'
                });
            }
        }

        // Dream tracking
        if (this.stats.totalDreams < this.stats.totalSleepEntries * 0.3) {
            recommendations.push({
                icon: 'ri-foggy-line',
                title: 'Track Your Dreams',
                text: `You've only logged dreams for ${Math.round(this.stats.totalDreams / this.stats.totalSleepEntries * 100)}% of your entries. Dream journaling can provide valuable insights.`,
                priority: 'low'
            });
        }

        // Nap recommendation
        if (this.stats.totalNapEntries > this.stats.totalSleepEntries * 0.5) {
            recommendations.push({
                icon: 'ri-zzz-line',
                title: 'Balance Naps with Night Sleep',
                text: `You're taking a lot of naps. Make sure they're not interfering with your nighttime sleep quality.`,
                priority: 'medium'
            });
        }

        // Render recommendations
        container.innerHTML = recommendations.map(rec => `
            <div class="recommendation-item">
                <div class="recommendation-icon">
                    <i class="${rec.icon}"></i>
                </div>
                <div class="recommendation-title">${rec.title}</div>
                <div class="recommendation-text">${rec.text}</div>
                <span class="recommendation-priority ${rec.priority}">${rec.priority.toUpperCase()}</span>
            </div>
        `).join('');
    }

    // ==================== ACHIEVEMENTS ====================

    loadAchievements() {
        const container = document.getElementById('achievementsGrid');
        if (!container) return;

        const achievements = [
            {
                id: 'first_entry',
                title: 'First Entry',
                description: 'Log your first sleep entry',
                icon: 'ri-flag-line',
                earned: this.allEntries.length > 0
            },
            {
                id: 'week_streak',
                title: '7 Day Streak',
                description: 'Track sleep for 7 days in a row',
                icon: 'ri-fire-line',
                earned: this.stats.currentStreak >= 7
            },
            {
                id: 'month_streak',
                title: '30 Day Streak',
                description: 'Track sleep for 30 days in a row',
                icon: 'ri-trophy-line',
                earned: this.stats.currentStreak >= 30
            },
            {
                id: 'perfect_week',
                title: 'Perfect Week',
                description: 'Sleep 7-9 hours every day for a week',
                icon: 'ri-star-line',
                earned: this.checkPerfectWeek()
            },
            {
                id: 'dream_journaler',
                title: 'Dream Journaler',
                description: 'Log 10 dreams',
                icon: 'ri-foggy-line',
                earned: this.stats.totalDreams >= 10
            },
            {
                id: 'consistency_master',
                title: 'Consistency Master',
                description: 'Achieve 80% consistency score',
                icon: 'ri-pulse-line',
                earned: this.stats.consistencyScore >= 80
            },
            {
                id: 'early_bird',
                title: 'Early Bird',
                description: 'Wake up before 6 AM for 7 days',
                icon: 'ri-sun-line',
                earned: this.checkEarlyBird()
            },
            {
                id: 'night_owl',
                title: 'Night Owl',
                description: 'Sleep after midnight for 7 days',
                icon: 'ri-moon-line',
                earned: this.checkNightOwl()
            },
            {
                id: 'quality_sleep',
                title: 'Quality Sleeper',
                description: 'Get 5-star quality 10 times',
                icon: 'ri-star-smile-line',
                earned: this.checkQualitySleep()
            },
            {
                id: 'hundred_entries',
                title: 'Century Club',
                description: 'Log 100 sleep entries',
                icon: 'ri-medal-line',
                earned: this.stats.totalSleepEntries >= 100
            }
        ];

        this.achievements = achievements;

        const earnedCount = achievements.filter(a => a.earned).length;
        this.updateElement('achievementCount', `${earnedCount}/${achievements.length}`);

        container.innerHTML = achievements.map(achievement => `
            <div class="achievement-item ${achievement.earned ? 'earned' : ''}">
                <div class="achievement-icon">
                    <i class="${achievement.icon}"></i>
                </div>
                <div class="achievement-content">
                    <div class="achievement-title">${achievement.title}</div>
                    <div class="achievement-description">${achievement.description}</div>
                </div>
            </div>
        `).join('');
    }

    checkPerfectWeek() {
        const last7Days = this.filteredEntries
            .filter(e => e.entryType === 'sleep')
            .slice(0, 7);

        if (last7Days.length < 7) return false;

        return last7Days.every(entry => {
            const duration = this.calculateDuration(entry) / 60;
            return duration >= 7 && duration <= 9;
        });
    }

    checkEarlyBird() {
        const sleepEntries = this.filteredEntries
            .filter(e => e.entryType === 'sleep' && e.sleep?.wakeTime)
            .slice(0, 7);

        if (sleepEntries.length < 7) return false;

        return sleepEntries.every(entry => {
            const wakeMinutes = this.timeToMinutes(entry.sleep.wakeTime);
            return wakeMinutes <= 360; // 6 AM
        });
    }

    checkNightOwl() {
        const sleepEntries = this.filteredEntries
            .filter(e => e.entryType === 'sleep' && e.sleep?.bedtime)
            .slice(0, 7);

        if (sleepEntries.length < 7) return false;

        return sleepEntries.every(entry => {
            const bedMinutes = this.timeToMinutes(entry.sleep.bedtime);
            return bedMinutes === 0 || bedMinutes >= 1440; // After midnight
        });
    }

    checkQualitySleep() {
        const fiveStarEntries = this.filteredEntries.filter(e =>
            e.entryType === 'sleep' && e.sleep?.ratings?.overall === 5
        );
        return fiveStarEntries.length >= 10;
    }

    // ==================== GOALS ====================

    loadGoals() {
        const savedGoals = window.LifeDash.LocalStorage.get('sleepGoals') || [];
        this.goals = savedGoals;
        this.renderGoals();
    }

    renderGoals() {
        const container = document.getElementById('goalsGrid');
        if (!container) return;

        if (this.goals.length === 0) {
            container.innerHTML = `
                <div class="goal-item" style="text-align: center; padding: 40px;">
                    <i class="ri-target-line" style="font-size: 48px; color: #9ca3af; margin-bottom: 16px;"></i>
                    <p style="color: #6b7280;">No goals set yet. Click "Add Goal" to create your first sleep goal!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.goals.map((goal, index) => {
            const progress = this.calculateGoalProgress(goal);
            const percentage = Math.min(Math.round((progress / goal.target) * 100), 100);

            return `
                <div class="goal-item">
                    <div class="goal-header">
                        <div class="goal-title">${goal.title}</div>
                        <div class="goal-actions">
                            <button class="btn btn-icon btn-sm" onclick="sleepOverview.deleteGoal(${index})" title="Delete">
                                <i class="ri-delete-bin-line"></i>
                            </button>
                        </div>
                    </div>
                    <div class="goal-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${percentage}%"></div>
                        </div>
                        <div class="progress-text">${percentage}%</div>
                    </div>
                    <div class="goal-details">
                        <span>Current: ${progress.toFixed(1)} / ${goal.target}</span>
                        <span>Deadline: ${new Date(goal.deadline).toLocaleDateString()}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    calculateGoalProgress(goal) {
        switch (goal.type) {
            case 'duration':
                const avgHours = this.parseDuration(this.stats.avgSleepDuration);
                return avgHours;
            case 'quality':
                return parseFloat(this.stats.avgSleepQuality);
            case 'consistency':
                return this.stats.consistencyScore;
            case 'streak':
                return this.stats.currentStreak;
            default:
                return 0;
        }
    }

    showGoalModal() {
        const modal = document.getElementById('goalModal');
        this.showModal(modal);
    }

    saveGoal() {
        const title = document.getElementById('goalTitle')?.value;
        const type = document.getElementById('goalType')?.value;
        const target = parseFloat(document.getElementById('goalTarget')?.value);
        const deadline = document.getElementById('goalDeadline')?.value;

        if (!title || !type || !target || !deadline) {
            window.ClassicToast.warning('Please fill in all fields');
            return;
        }

        const goal = {
            id: Date.now(),
            title,
            type,
            target,
            deadline,
            createdAt: new Date().toISOString()
        };

        this.goals.push(goal);
        window.LifeDash.LocalStorage.set('sleepGoals', this.goals);

        this.renderGoals();
        this.closeModal(document.getElementById('goalModal'));
        window.ClassicToast.success('Goal created successfully!');

        // Clear form
        document.getElementById('goalTitle').value = '';
        document.getElementById('goalTarget').value = '';
        document.getElementById('goalDeadline').value = '';
    }

    deleteGoal(index) {
        if (confirm('Are you sure you want to delete this goal?')) {
            this.goals.splice(index, 1);
            window.LifeDash.LocalStorage.set('sleepGoals', this.goals);
            this.renderGoals();
            window.ClassicToast.success('Goal deleted');
        }
    }

    // ==================== UTILITY FUNCTIONS ====================

    calculateDuration(entry) {
        try {
            if (entry.entryType === 'sleep') {
                // Try to get sleep data from different possible locations
                const sleepData = entry.sleep || entry;
                const sleepTime = sleepData.sleepTime;
                const wakeTime = sleepData.wakeTime;

                if (sleepTime && wakeTime) {
                    const sleep = new Date(`2000-01-01 ${sleepTime}`);
                    let wake = new Date(`2000-01-01 ${wakeTime}`);

                    if (wake < sleep) {
                        wake = new Date(`2000-01-02 ${wakeTime}`);
                    }

                    const diffMs = wake - sleep;
                    return Math.floor(diffMs / (1000 * 60)); // minutes
                }
            } else if (entry.entryType === 'nap') {
                // Try to get nap data from different possible locations
                const napData = entry.nap || entry;
                return napData.duration || 0;
            }
        } catch (error) {
            console.error('Error calculating duration for entry:', entry, error);
        }

        return 0;
    }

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

    parseDuration(durationString) {
        if (!durationString) return 0;

        const match = durationString.match(/(\d+)h\s*(\d+)? m? /);
        if (match) {
            const hours = parseInt(match[1]) || 0;
            const mins = parseInt(match[2]) || 0;
            return hours + (mins / 60);
        }
        return 0;
    }

    timeToMinutes(timeString) {
        if (!timeString) return 0;
        const [hours, minutes] = timeString.split(':').map(Number);
        return hours * 60 + minutes;
    }

    minutesToTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    }

    calculateStdDev(values) {
        if (values.length === 0) return 0;

        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        return Math.sqrt(variance);
    }

    calculateCorrelation(x, y) {
        if (x.length !== y.length || x.length === 0) return 0;

        const n = x.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
        const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

        return denominator === 0 ? 0 : numerator / denominator;
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            element.style.animation = 'none';
            setTimeout(() => {
                element.style.animation = 'countUp 0.5s ease-out';
            }, 10);
        }
    }

    destroyChart(chartName) {
        if (this.charts[chartName]) {
            try {
                this.charts[chartName].destroy();
                this.charts[chartName] = null;
            } catch (error) {
                console.error(`Error destroying chart ${chartName}:`, error);
                this.charts[chartName] = null;
            }
        }
    }

    showModal(modal) {
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeModal(modal) {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    async exportAnalytics() {
        try {
            const analyticsData = {
                stats: this.stats,
                filteredEntries: this.filteredEntries,
                goals: this.goals,
                achievements: this.achievements,
                timeRange: this.timeRange,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };

            const json = JSON.stringify(analyticsData, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `sleep-analytics-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            URL.revokeObjectURL(url);

            window.ClassicToast.success('Analytics exported successfully');
        } catch (error) {
            console.error('Error exporting analytics:', error);
            window.ClassicToast.error('Failed to export analytics');
        }
    }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', async () => {
    const overview = new SleepOverview();
    await overview.init();

    // Store instance globally for debugging and modal callbacks
    window.sleepOverview = overview;
});