// ============================================
// Heartbreak/Healing Overview - Complete JavaScript
// Using ChartFusionJS Library
// FIXED: Chart sizing and responsiveness issues
// ============================================

class HeartbreakOverview {
    constructor() {
        // State
        this.entries = [];
        this.filteredEntries = [];
        this.timeRange = 30;
        this.filters = {
            painLevel: '',
            breakthrough: '',
            category: ''
        };

        // Charts
        this.charts = {};

        // DOM Elements
        this.elements = {};

        // Resize handler
        this.resizeTimeout = null;
    }

    // ============================================
    // INITIALIZATION
    // ============================================
    async init() {
        try {
            await LifeDash.HeartbreakDataManager.init();
            this.cacheDOM();
            this.setupEventListeners();
            await this.loadData();
            this.updateAllStats();

            // Initialize charts after DOM is ready
            setTimeout(() => {
                this.initializeAllCharts();
            }, 100);

            console.log('✅ HeartbreakOverview initialized');
        } catch (error) {
            console.error('❌ Initialization error:', error);
            ClassicToast.error('Failed to initialize analytics');
        }
    }

    // ============================================
    // DOM CACHING
    // ============================================
    cacheDOM() {
        // Quick stats
        this.elements.quickTotalEntries = document.getElementById('quickTotalEntries');
        this.elements.quickAvgPain = document.getElementById('quickAvgPain');
        this.elements.quickGoodDays = document.getElementById('quickGoodDays');
        this.elements.quickHealingScore = document.getElementById('quickHealingScore');

        // Overview stats
        this.elements.totalEntries = document.getElementById('totalEntries');
        this.elements.avgPainLevel = document.getElementById('avgPainLevel');
        this.elements.goodDays = document.getElementById('goodDays');
        this.elements.highestPain = document.getElementById('highestPain');
        this.elements.lowestPain = document.getElementById('lowestPain');
        this.elements.difficultDays = document.getElementById('difficultDays');
        this.elements.currentStreak = document.getElementById('currentStreak');
        this.elements.longestStreak = document.getElementById('longestStreak');
        this.elements.breakthroughs = document.getElementById('breakthroughs');
        this.elements.healingScore = document.getElementById('healingScore');
        this.elements.progressTrend = document.getElementById('progressTrend');
        this.elements.trackingDays = document.getElementById('trackingDays');

        // Filters
        this.elements.timeRange = document.getElementById('timeRange');
        this.elements.customDateRange = document.getElementById('customDateRange');
        this.elements.startDate = document.getElementById('startDate');
        this.elements.endDate = document.getElementById('endDate');
        this.elements.applyDateRange = document.getElementById('applyDateRange');
        this.elements.painLevelFilter = document.getElementById('painLevelFilter');
        this.elements.breakthroughFilter = document.getElementById('breakthroughFilter');
        this.elements.categoryFilter = document.getElementById('categoryFilter');
        this.elements.clearFilters = document.getElementById('clearFilters');
        this.elements.applyFilters = document.getElementById('applyFilters');

        // Action buttons
        this.elements.refreshOverview = document.getElementById('refreshOverview');
        this.elements.exportAnalytics = document.getElementById('exportAnalytics');
        this.elements.printReport = document.getElementById('printReport');
        this.elements.scrollToTop = document.getElementById('scrollToTop');

        // Chart type selectors
        this.elements.painTrendChartType = document.getElementById('painTrendChartType');
        this.elements.painDistChartType = document.getElementById('painDistChartType');
        this.elements.emotionsChartType = document.getElementById('emotionsChartType');
        this.elements.triggersChartType = document.getElementById('triggersChartType');
        this.elements.copingChartType = document.getElementById('copingChartType');
        this.elements.dayOfWeekChartType = document.getElementById('dayOfWeekChartType');

        // Recommendations and achievements
        this.elements.recommendationsGrid = document.getElementById('recommendationsGrid');
        this.elements.achievementsGrid = document.getElementById('achievementsGrid');
        this.elements.achievementCount = document.getElementById('achievementCount');
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================
    setupEventListeners() {
        // Time range filter
        this.elements.timeRange?.addEventListener('change', (e) => this.handleTimeRangeChange(e));
        this.elements.applyDateRange?.addEventListener('click', () => this.applyCustomDateRange());

        // Filters
        this.elements.clearFilters?.addEventListener('click', () => this.clearAllFilters());
        this.elements.applyFilters?.addEventListener('click', () => this.applyFilters());

        // Actions
        this.elements.refreshOverview?.addEventListener('click', () => this.refreshData());
        this.elements.exportAnalytics?.addEventListener('click', () => this.exportAnalytics());
        this.elements.printReport?.addEventListener('click', () => window.print());
        this.elements.scrollToTop?.addEventListener('click', () => this.scrollToTop());

        // Chart type changes
        this.elements.painTrendChartType?.addEventListener('change', () => this.updatePainTrendChart());
        this.elements.painDistChartType?.addEventListener('change', () => this.updatePainDistributionChart());
        this.elements.emotionsChartType?.addEventListener('change', () => this.updateEmotionsChart());
        this.elements.triggersChartType?.addEventListener('change', () => this.updateTriggersChart());
        this.elements.copingChartType?.addEventListener('change', () => this.updateCopingChart());
        this.elements.dayOfWeekChartType?.addEventListener('change', () => this.updateDayOfWeekChart());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // Window resize handler
        window.addEventListener('resize', () => {
            clearTimeout(this.resizeTimeout);
            this.resizeTimeout = setTimeout(() => {
                this.handleWindowResize();
            }, 250);
        });
    }

    handleWindowResize() {
        console.log('Window resized - refreshing charts');
        this.refreshAllCharts();
    }

    // ============================================
    // DATA LOADING
    // ============================================
    async loadData() {
        try {
            const allEntries = await LifeDash.HeartbreakDataManager.getAll();
            this.entries = this.filterByTimeRange(allEntries, this.timeRange);
            this.filteredEntries = [...this.entries];
            console.log(`✅ Loaded ${this.entries.length} entries`);
        } catch (error) {
            console.error('Error loading data:', error);
            ClassicToast.error('Failed to load data');
            this.entries = [];
            this.filteredEntries = [];
        }
    }

    filterByTimeRange(entries, days) {
        if (days === 'all') return entries;

        const now = new Date();
        const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

        return entries.filter(entry => {
            const entryDate = new Date(entry.date || entry.timestamp);
            return entryDate >= cutoffDate;
        });
    }

    // ============================================
    // STATISTICS CALCULATION
    // ============================================
    async updateAllStats() {
        try {
            const stats = await LifeDash.HeartbreakDataManager.getStats({
                entries: this.filteredEntries
            });

            // Quick stats
            if (this.elements.quickTotalEntries) {
                this.animateNumber(this.elements.quickTotalEntries, stats.totalEntries);
            }
            if (this.elements.quickAvgPain) {
                this.animateNumber(this.elements.quickAvgPain, stats.averagePain.toFixed(1));
            }
            if (this.elements.quickGoodDays) {
                this.animateNumber(this.elements.quickGoodDays, stats.goodDays);
            }
            if (this.elements.quickHealingScore) {
                this.animateNumber(this.elements.quickHealingScore, stats.healingScore);
            }

            // Overview stats
            if (this.elements.totalEntries) {
                this.animateNumber(this.elements.totalEntries, stats.totalEntries);
            }
            if (this.elements.avgPainLevel) {
                this.animateNumber(this.elements.avgPainLevel, stats.averagePain.toFixed(1));
            }
            if (this.elements.goodDays) {
                this.animateNumber(this.elements.goodDays, stats.goodDays);
            }
            if (this.elements.highestPain) {
                this.animateNumber(this.elements.highestPain, stats.highestPain);
            }
            if (this.elements.lowestPain) {
                this.animateNumber(this.elements.lowestPain, stats.lowestPain);
            }
            if (this.elements.difficultDays) {
                this.animateNumber(this.elements.difficultDays, stats.difficultDays);
            }
            if (this.elements.currentStreak) {
                this.animateNumber(this.elements.currentStreak, stats.currentStreak);
            }
            if (this.elements.longestStreak) {
                this.animateNumber(this.elements.longestStreak, stats.longestStreak);
            }
            if (this.elements.breakthroughs) {
                this.animateNumber(this.elements.breakthroughs, stats.breakthroughCount || 0);
            }
            if (this.elements.healingScore) {
                this.animateNumber(this.elements.healingScore, stats.healingScore);
            }

            // Progress trend
            if (this.elements.progressTrend) {
                const trend = stats.progressTrend;
                const trendText = trend.charAt(0).toUpperCase() + trend.slice(1);
                const trendIcon = trend === 'improving' ? '📈' : trend === 'declining' ? '📉' : '➡️';
                this.elements.progressTrend.innerHTML = `${trendIcon} ${trendText}`;
                this.elements.progressTrend.style.color =
                    trend === 'improving' ? 'var(--success-color)' :
                        trend === 'declining' ? 'var(--danger-color)' :
                            'var(--text-secondary)';
            }

            // Tracking days
            if (this.elements.trackingDays) {
                const dates = this.filteredEntries.map(e => new Date(e.date || e.timestamp).toDateString());
                const uniqueDates = [...new Set(dates)];
                this.animateNumber(this.elements.trackingDays, uniqueDates.length);
            }

        } catch (error) {
            console.error('Error updating stats:', error);
        }
    }

    animateNumber(element, target, suffix = '') {
        if (!element) return;

        const start = parseFloat(element.textContent) || 0;
        const end = parseFloat(target);
        const duration = 1000;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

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

    // ============================================
    // CHART HELPER METHODS (FIXED)
    // ============================================
    _initResponsiveChart(canvasId, data, chartType, customOptions = {}) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            console.error(`Canvas ${canvasId} not found`);
            return null;
        }

        // Remove any fixed dimensions
        canvas.removeAttribute('width');
        canvas.removeAttribute('height');

        // Set canvas to fill container
        canvas.style.width = '100%';
        canvas.style.height = '100%';

        // Base responsive options
        const baseOptions = {
            responsive: true,
            maintainAspectRatio: false, // CRITICAL FIX
            layout: {
                padding: {
                    top: 15,
                    right: 20,
                    bottom: 40,
                    left: 50
                },
                autoPadding: true
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(0,0,0,0.05)',
                        drawBorder: true
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        maxRotation: 45,
                        minRotation: 0,
                        autoSkip: true,
                        autoSkipPadding: 10
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(0,0,0,0.05)',
                        drawBorder: true
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: {
                            size: 12
                        },
                        padding: 10,
                        boxWidth: 12
                    }
                }
            }
        };

        // Deep merge custom options
        const finalOptions = this._deepMergeOptions(baseOptions, customOptions);

        // Create chart instance
        const chart = new ChartFusionJS(canvasId, finalOptions);

        // Render the appropriate chart type
        switch (chartType) {
            case 'line':
                chart.renderLineChart(data);
                break;
            case 'bar':
                chart.renderBarChart(data);
                break;
            case 'doughnut':
                chart.renderDoughnutChart(data);
                break;
            case 'radar':
                chart.renderRadarChart(data);
                break;
            default:
                console.error(`Unknown chart type: ${chartType}`);
        }

        return chart;
    }

    _deepMergeOptions(target, source) {
        const output = Object.assign({}, target);
        if (this._isObject(target) && this._isObject(source)) {
            Object.keys(source).forEach(key => {
                if (this._isObject(source[key])) {
                    if (!(key in target))
                        Object.assign(output, { [key]: source[key] });
                    else
                        output[key] = this._deepMergeOptions(target[key], source[key]);
                } else {
                    Object.assign(output, { [key]: source[key] });
                }
            });
        }
        return output;
    }

    _isObject(item) {
        return (item && typeof item === 'object' && !Array.isArray(item));
    }

    // ============================================
    // CHART INITIALIZATION
    // ============================================
    initializeAllCharts() {
        this.initPainTrendChart();
        this.initPainDistributionChart();
        this.initEmotionsChart();
        this.initTriggersChart();
        this.initCopingChart();
        this.initBreakthroughChart();
        this.initDayOfWeekChart();
        this.initMonthlyComparisonChart();
        this.initHealingScoreChart();
        this.initHeatmap();
        this.generateRecommendations();
        this.generateAchievements();
    }

    // ============================================
    // CHART 1: PAIN LEVEL TRENDS (FIXED)
    // ============================================
    initPainTrendChart() {
        const canvas = document.getElementById('painTrendChart');
        if (!canvas) return;

        const sortedEntries = [...this.filteredEntries].sort((a, b) =>
            new Date(a.date || a.timestamp) - new Date(b.date || b.timestamp)
        );

        const labels = sortedEntries.map(e => {
            const date = new Date(e.date || e.timestamp);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });

        const painData = sortedEntries.map(e => e.intensity || 0);
        const movingAvg = this.calculateMovingAverage(painData, 7);

        const data = {
            labels: labels,
            datasets: [
                {
                    label: 'Pain Intensity',
                    data: painData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: '7-Day Average',
                    data: movingAvg,
                    borderColor: '#f59e0b',
                    backgroundColor: 'transparent',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: false,
                    pointRadius: 0,
                    borderDash: [5, 5]
                }
            ]
        };

        const chartOptions = {
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10,
                    title: {
                        display: true,
                        text: 'Pain Level (1-10)',
                        font: {
                            size: 12,
                            weight: 'bold'
                        }
                    },
                    ticks: {
                        stepSize: 2
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Date',
                        font: {
                            size: 12,
                            weight: 'bold'
                        }
                    }
                }
            },
            animation: {
                duration: 1500,
                easing: 'easeOutQuart'
            }
        };

        this.charts.painTrend = this._initResponsiveChart('painTrendChart', data, 'line', chartOptions);
    }

    updatePainTrendChart() {
        const chartType = this.elements.painTrendChartType?.value || 'line';

        if (!this.charts.painTrend) {
            this.initPainTrendChart();
            return;
        }

        const sortedEntries = [...this.filteredEntries].sort((a, b) =>
            new Date(a.date || a.timestamp) - new Date(b.date || b.timestamp)
        );

        const labels = sortedEntries.map(e => {
            const date = new Date(e.date || e.timestamp);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });

        const painData = sortedEntries.map(e => e.intensity || 0);
        const movingAvg = this.calculateMovingAverage(painData, 7);

        let datasets = [];

        if (chartType === 'line') {
            datasets = [
                {
                    label: 'Pain Intensity',
                    data: painData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: '7-Day Average',
                    data: movingAvg,
                    borderColor: '#f59e0b',
                    backgroundColor: 'transparent',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: false,
                    pointRadius: 0,
                    borderDash: [5, 5]
                }
            ];
        } else if (chartType === 'area') {
            datasets = [
                {
                    label: 'Pain Intensity',
                    data: painData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.3)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 3,
                    pointHoverRadius: 5
                },
                {
                    label: '7-Day Average',
                    data: movingAvg,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.2)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 0
                }
            ];
        } else if (chartType === 'bar') {
            datasets = [
                {
                    label: 'Pain Intensity',
                    data: painData,
                    backgroundColor: '#ef4444',
                    borderColor: '#dc2626',
                    borderWidth: 1,
                    borderRadius: 4,
                    barPercentage: 0.8,
                    categoryPercentage: 0.9
                },
                {
                    label: '7-Day Average',
                    data: movingAvg,
                    type: 'line',
                    borderColor: '#f59e0b',
                    backgroundColor: 'transparent',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: false,
                    pointRadius: 0,
                    borderDash: [5, 5],
                    yAxisID: 'y'
                }
            ];
        }

        const data = {
            labels: labels,
            datasets: datasets
        };

        const canvas = document.getElementById('painTrendChart');
        if (canvas) {
            const options = {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10,
                        title: {
                            display: true,
                            text: 'Pain Level (1-10)',
                            font: {
                                size: 12,
                                weight: 'bold'
                            }
                        },
                        ticks: {
                            stepSize: 2
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Date',
                            font: {
                                size: 12,
                                weight: 'bold'
                            }
                        }
                    }
                }
            };

            if (chartType === 'bar') {
                this.charts.painTrend.updateChartType('bar', data);
                this.charts.painTrend.options = this._deepMergeOptions(this.charts.painTrend.options, options);
            } else {
                this.charts.painTrend.updateChartType('line', data);
                this.charts.painTrend.options = this._deepMergeOptions(this.charts.painTrend.options, options);
            }

            this.charts.painTrend.render();

            setTimeout(() => {
                if (this.charts.painTrend) {
                    this.charts.painTrend.render();
                }
            }, 50);
        }
    }

    calculateMovingAverage(data, window) {
        const result = [];
        for (let i = 0; i < data.length; i++) {
            if (i < window - 1) {
                result.push(null);
            } else {
                const sum = data.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
                result.push(sum / window);
            }
        }
        return result;
    }

    // ============================================
    // CHART 2: PAIN DISTRIBUTION (FIXED)
    // ============================================
    initPainDistributionChart() {
        const canvas = document.getElementById('painDistributionChart');
        if (!canvas) return;

        const painCounts = {
            'Low (1-3)': 0,
            'Moderate (4-6)': 0,
            'High (7-8)': 0,
            'Crisis (9-10)': 0
        };

        this.filteredEntries.forEach(entry => {
            const pain = entry.intensity || 0;
            if (pain <= 3) painCounts['Low (1-3)']++;
            else if (pain <= 6) painCounts['Moderate (4-6)']++;
            else if (pain <= 8) painCounts['High (7-8)']++;
            else painCounts['Crisis (9-10)']++;
        });

        const data = {
            labels: Object.keys(painCounts),
            datasets: [{
                data: Object.values(painCounts),
                backgroundColor: [
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#dc2626'
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        };

        const options = {
            animation: {
                duration: 1200,
                easing: 'easeOutBounce'
            },
            plugins: {
                datalabels: {
                    display: true,
                    showPercentage: true,
                    textColor: '#ffffff',
                    textSize: 14,
                    textWeight: 'bold'
                }
            }
        };

        this.charts.painDist = this._initResponsiveChart('painDistributionChart', data, 'doughnut', options);

        const mostCommon = Object.keys(painCounts).reduce((a, b) =>
            painCounts[a] > painCounts[b] ? a : b
        );
        const goodDaysPercent = this.filteredEntries.length > 0
            ? ((painCounts['Low (1-3)'] / this.filteredEntries.length) * 100).toFixed(0)
            : 0;

        const mostCommonEl = document.getElementById('mostCommonPain');
        const goodDaysPercentEl = document.getElementById('goodDaysPercent');

        if (mostCommonEl) mostCommonEl.textContent = mostCommon;
        if (goodDaysPercentEl) goodDaysPercentEl.textContent = `${goodDaysPercent}%`;
    }

    updatePainDistributionChart() {
        const chartType = this.elements.painDistChartType?.value || 'doughnut';

        if (!this.charts.painDist) {
            this.initPainDistributionChart();
            return;
        }

        const painCounts = {
            'Low (1-3)': 0,
            'Moderate (4-6)': 0,
            'High (7-8)': 0,
            'Crisis (9-10)': 0
        };

        this.filteredEntries.forEach(entry => {
            const pain = entry.intensity || 0;
            if (pain <= 3) painCounts['Low (1-3)']++;
            else if (pain <= 6) painCounts['Moderate (4-6)']++;
            else if (pain <= 8) painCounts['High (7-8)']++;
            else painCounts['Crisis (9-10)']++;
        });

        const data = {
            labels: Object.keys(painCounts),
            datasets: [{
                data: Object.values(painCounts),
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#dc2626'],
                borderColor: '#fff',
                borderWidth: 2
            }]
        };

        this.charts.painDist.updateChartType(chartType, data);
    }

    // ============================================
    // CHART 3: EMOTIONS ANALYSIS (FIXED)
    // ============================================
    initEmotionsChart() {
        const canvas = document.getElementById('emotionsChart');
        if (!canvas) return;

        const emotionCounts = {};
        const emotionEmojis = {
            'sadness': '😢',
            'anger': '😡',
            'loneliness': '😔',
            'anxiety': '😰',
            'confusion': '😕',
            'grief': '💔',
            'hope': '🌟',
            'acceptance': '🕊️',
            'peace': '☮️',
            'relief': '😌'
        };

        this.filteredEntries.forEach(entry => {
            if (entry.emotions && Array.isArray(entry.emotions)) {
                entry.emotions.forEach(emotion => {
                    const emoji = emotionEmojis[emotion] || '😐';
                    const label = `${emoji} ${emotion.charAt(0).toUpperCase() + emotion.slice(1)}`;
                    emotionCounts[label] = (emotionCounts[label] || 0) + 1;
                });
            }
        });

        const sortedEmotions = Object.entries(emotionCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);

        const data = {
            labels: sortedEmotions.map(e => e[0]),
            datasets: [{
                data: sortedEmotions.map(e => e[1]),
                backgroundColor: [
                    '#ef4444', '#f59e0b', '#10b981', '#3b82f6',
                    '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e'
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        };

        const options = {
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            },
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: true,
                    showPercentage: false,
                    textColor: '#ffffff'
                }
            }
        };

        this.charts.emotions = this._initResponsiveChart('emotionsChart', data, 'doughnut', options);
        this.displayEmotionsList(sortedEmotions);
    }

    displayEmotionsList(emotions) {
        const container = document.getElementById('emotionsList');
        if (!container) return;

        const total = emotions.reduce((sum, e) => sum + e[1], 0);

        container.innerHTML = emotions.map(([label, count]) => {
            const percentage = ((count / total) * 100).toFixed(0);
            return `
                <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid var(--border-color);">
                    <span style="font-size: 0.875rem;">${label}</span>
                    <span style="font-weight: 700; color: var(--healing-primary);">${count} (${percentage}%)</span>
                </div>
            `;
        }).join('');
    }

    updateEmotionsChart() {
        const chartType = this.elements.emotionsChartType?.value || 'doughnut';

        if (!this.charts.emotions) {
            this.initEmotionsChart();
            return;
        }

        const emotionCounts = {};
        const emotionEmojis = {
            'sadness': '😢', 'anger': '😡', 'loneliness': '😔',
            'anxiety': '😰', 'hope': '🌟', 'acceptance': '🕊️'
        };

        this.filteredEntries.forEach(entry => {
            if (entry.emotions && Array.isArray(entry.emotions)) {
                entry.emotions.forEach(emotion => {
                    const emoji = emotionEmojis[emotion] || '😐';
                    const label = `${emoji} ${emotion.charAt(0).toUpperCase() + emotion.slice(1)}`;
                    emotionCounts[label] = (emotionCounts[label] || 0) + 1;
                });
            }
        });

        const sortedEmotions = Object.entries(emotionCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);

        const data = {
            labels: sortedEmotions.map(e => e[0]),
            datasets: [{
                data: sortedEmotions.map(e => e[1]),
                backgroundColor: [
                    '#ef4444', '#f59e0b', '#10b981', '#3b82f6',
                    '#8b5cf6', '#ec4899', '#14b8a6', '#f43f5e'
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        };

        if (chartType === 'radar') {
            this.charts.emotions.updateChartType('radar', data);
        } else if (chartType === 'bar') {
            this.charts.emotions.updateChartType('bar', data);
        } else {
            this.charts.emotions.updateChartType('doughnut', data);
        }
    }

    // ============================================
    // CHART 4: TRIGGERS ANALYSIS (FIXED)
    // ============================================
    initTriggersChart() {
        const canvas = document.getElementById('triggersChart');
        if (!canvas) return;

        const triggerCounts = {};

        this.filteredEntries.forEach(entry => {
            if (entry.triggers && Array.isArray(entry.triggers)) {
                entry.triggers.forEach(trigger => {
                    const formatted = this.formatTriggerName(trigger);
                    triggerCounts[formatted] = (triggerCounts[formatted] || 0) + 1;
                });
            }
        });

        const sortedTriggers = Object.entries(triggerCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        const data = {
            labels: sortedTriggers.map(t => t[0]),
            datasets: [{
                label: 'Frequency',
                data: sortedTriggers.map(t => t[1]),
                backgroundColor: '#ec407a',
                borderColor: '#f06292',
                borderWidth: 2,
                borderRadius: 8
            }]
        };

        const options = {
            animation: {
                duration: 1200,
                easing: 'easeOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Frequency'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Triggers'
                    }
                }
            }
        };

        this.charts.triggers = this._initResponsiveChart('triggersChart', data, 'bar', options);
        this.displayTriggersSummary(sortedTriggers);
    }

    formatTriggerName(trigger) {
        return trigger
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    displayTriggersSummary(triggers) {
        const container = document.getElementById('triggersSummary');
        if (!container) return;

        const total = triggers.reduce((sum, t) => sum + t[1], 0);

        container.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 1rem;">
                ${triggers.slice(0, 5).map(([name, count]) => {
            const percentage = ((count / total) * 100).toFixed(0);
            return `
                        <div style="padding: 1rem; background: var(--bg-secondary); border-radius: var(--radius-md); border-left: 4px solid var(--healing-primary);">
                            <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 0.5rem;">${name}</div>
                            <div style="font-size: 1.5rem; font-weight: 700; color: var(--healing-primary);">${count}</div>
                            <div style="font-size: 0.875rem; color: var(--text-secondary);">${percentage}% of triggers</div>
                        </div>
                    `;
        }).join('')}
            </div>
        `;
    }

    updateTriggersChart() {
        const chartType = this.elements.triggersChartType?.value || 'bar';

        if (!this.charts.triggers) {
            this.initTriggersChart();
            return;
        }

        const triggerCounts = {};

        this.filteredEntries.forEach(entry => {
            if (entry.triggers && Array.isArray(entry.triggers)) {
                entry.triggers.forEach(trigger => {
                    const formatted = this.formatTriggerName(trigger);
                    triggerCounts[formatted] = (triggerCounts[formatted] || 0) + 1;
                });
            }
        });

        const sortedTriggers = Object.entries(triggerCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        const data = {
            labels: sortedTriggers.map(t => t[0]),
            datasets: [{
                label: 'Frequency',
                data: sortedTriggers.map(t => t[1]),
                backgroundColor: '#ec407a',
                borderColor: '#f06292',
                borderWidth: 2
            }]
        };

        if (chartType === 'doughnut') {
            this.charts.triggers.updateChartType('doughnut', data);
        } else if (chartType === 'radar') {
            this.charts.triggers.updateChartType('radar', data);
        } else {
            this.charts.triggers.updateChartType('bar', data);
        }
    }

    // ============================================
    // CHART 5: COPING STRATEGIES (FIXED)
    // ============================================
    initCopingChart() {
        const canvas = document.getElementById('copingChart');
        if (!canvas) return;

        const copingCounts = {};

        this.filteredEntries.forEach(entry => {
            if (entry.coping && Array.isArray(entry.coping)) {
                entry.coping.forEach(strategy => {
                    const formatted = this.formatTriggerName(strategy);
                    copingCounts[formatted] = (copingCounts[formatted] || 0) + 1;
                });
            }
        });

        const sortedCoping = Object.entries(copingCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);

        const data = {
            labels: sortedCoping.map(c => c[0]),
            datasets: [{
                label: 'Usage Frequency',
                data: sortedCoping.map(c => c[1]),
                backgroundColor: '#10b981',
                borderColor: '#059669',
                borderWidth: 2,
                borderRadius: 8
            }]
        };

        const options = {
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Frequency'
                    }
                }
            }
        };

        this.charts.coping = this._initResponsiveChart('copingChart', data, 'bar', options);
        this.displayCopingEffectiveness(sortedCoping);
    }

    displayCopingEffectiveness(strategies) {
        const container = document.getElementById('copingEffectiveness');
        if (!container) return;

        container.innerHTML = strategies.slice(0, 5).map(([name, count], index) => `
            <div style="display: flex; align-items: center; gap: 1rem; padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--radius-md); margin-bottom: 0.5rem;">
                <div style="width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: var(--success-light); border-radius: var(--radius-full); font-weight: 700; color: var(--success-color);">${index + 1}</div>
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: var(--text-primary);">${name}</div>
                    <div style="font-size: 0.875rem; color: var(--text-secondary);">Used ${count} times</div>
                </div>
                <div style="font-size: 1.5rem;">✅</div>
            </div>
        `).join('');
    }

    updateCopingChart() {
        const chartType = this.elements.copingChartType?.value || 'bar';

        if (!this.charts.coping) {
            this.initCopingChart();
            return;
        }

        const copingCounts = {};

        this.filteredEntries.forEach(entry => {
            if (entry.coping && Array.isArray(entry.coping)) {
                entry.coping.forEach(strategy => {
                    const formatted = this.formatTriggerName(strategy);
                    copingCounts[formatted] = (copingCounts[formatted] || 0) + 1;
                });
            }
        });

        const sortedCoping = Object.entries(copingCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);

        const data = {
            labels: sortedCoping.map(c => c[0]),
            datasets: [{
                label: 'Usage Frequency',
                data: sortedCoping.map(c => c[1]),
                backgroundColor: '#10b981',
                borderWidth: 2
            }]
        };

        this.charts.coping.updateChartType(chartType, data);
    }

    // ============================================
    // CHART 6: BREAKTHROUGH TIMELINE (FIXED)
    // ============================================
    initBreakthroughChart() {
        const canvas = document.getElementById('breakthroughChart');
        if (!canvas) return;

        const breakthroughEntries = this.filteredEntries.filter(e => e.breakthrough);
        const monthCounts = {};

        breakthroughEntries.forEach(entry => {
            const date = new Date(entry.date || entry.timestamp);
            const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            monthCounts[monthKey] = (monthCounts[monthKey] || 0) + 1;
        });

        const sortedMonths = Object.entries(monthCounts).sort((a, b) => {
            const dateA = new Date(a[0]);
            const dateB = new Date(b[0]);
            return dateA - dateB;
        });

        const data = {
            labels: sortedMonths.map(m => m[0]),
            datasets: [{
                label: 'Breakthroughs',
                data: sortedMonths.map(m => m[1]),
                backgroundColor: '#fbbf24',
                borderColor: '#f59e0b',
                borderWidth: 2,
                borderRadius: 8
            }]
        };

        const options = {
            animation: {
                duration: 1200,
                easing: 'easeOutBounce'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        };

        this.charts.breakthrough = this._initResponsiveChart('breakthroughChart', data, 'bar', options);

        const totalBreakthroughs = breakthroughEntries.length;
        const thisMonth = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        const monthlyBreakthroughs = monthCounts[thisMonth] || 0;

        const totalEl = document.getElementById('totalBreakthroughs');
        const monthlyEl = document.getElementById('monthlyBreakthroughs');

        if (totalEl) totalEl.textContent = totalBreakthroughs;
        if (monthlyEl) monthlyEl.textContent = monthlyBreakthroughs;
    }

    // ============================================
    // CHART 7: DAY OF WEEK ANALYSIS (FIXED)
    // ============================================
    initDayOfWeekChart() {
        const canvas = document.getElementById('dayOfWeekChart');
        if (!canvas) return;

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayCounts = new Array(7).fill(0);
        const dayPainSums = new Array(7).fill(0);

        this.filteredEntries.forEach(entry => {
            const date = new Date(entry.date || entry.timestamp);
            const dayIndex = date.getDay();
            dayCounts[dayIndex]++;
            dayPainSums[dayIndex] += entry.intensity || 0;
        });

        const dayAverages = dayPainSums.map((sum, i) =>
            dayCounts[i] > 0 ? sum / dayCounts[i] : 0
        );

        const data = {
            labels: dayNames,
            datasets: [{
                label: 'Average Pain Level',
                data: dayAverages,
                backgroundColor: '#ec407a',
                borderColor: '#f06292',
                borderWidth: 2,
                borderRadius: 8
            }]
        };

        const options = {
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10,
                    title: {
                        display: true,
                        text: 'Average Pain Level'
                    }
                }
            }
        };

        this.charts.dayOfWeek = this._initResponsiveChart('dayOfWeekChart', data, 'bar', options);

        const maxPain = Math.max(...dayAverages);
        const minPain = Math.min(...dayAverages.filter(p => p > 0));
        const hardestDay = dayNames[dayAverages.indexOf(maxPain)];
        const bestDay = dayNames[dayAverages.indexOf(minPain)];

        const hardestEl = document.getElementById('hardestDay');
        const bestEl = document.getElementById('bestDay');

        if (hardestEl) hardestEl.textContent = hardestDay;
        if (bestEl) bestEl.textContent = bestDay;
    }

    updateDayOfWeekChart() {
        const chartType = this.elements.dayOfWeekChartType?.value || 'bar';

        if (!this.charts.dayOfWeek) {
            this.initDayOfWeekChart();
            return;
        }

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayCounts = new Array(7).fill(0);
        const dayPainSums = new Array(7).fill(0);

        this.filteredEntries.forEach(entry => {
            const date = new Date(entry.date || entry.timestamp);
            const dayIndex = date.getDay();
            dayCounts[dayIndex]++;
            dayPainSums[dayIndex] += entry.intensity || 0;
        });

        const dayAverages = dayPainSums.map((sum, i) =>
            dayCounts[i] > 0 ? sum / dayCounts[i] : 0
        );

        const data = {
            labels: dayNames,
            datasets: [{
                label: 'Average Pain Level',
                data: dayAverages,
                backgroundColor: '#ec407a',
                borderWidth: 2
            }]
        };

        this.charts.dayOfWeek.updateChartType(chartType, data);
    }

    // ============================================
    // CHART 8: MONTHLY COMPARISON (FIXED)
    // ============================================
    initMonthlyComparisonChart() {
        const canvas = document.getElementById('monthlyComparisonChart');
        if (!canvas) return;

        const monthData = {};

        this.filteredEntries.forEach(entry => {
            const date = new Date(entry.date || entry.timestamp);
            const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

            if (!monthData[monthKey]) {
                monthData[monthKey] = { count: 0, painSum: 0 };
            }

            monthData[monthKey].count++;
            monthData[monthKey].painSum += entry.intensity || 0;
        });

        const sortedMonths = Object.entries(monthData)
            .map(([month, data]) => ({
                month,
                avgPain: data.painSum / data.count
            }))
            .sort((a, b) => new Date(a.month) - new Date(b.month));

        const data = {
            labels: sortedMonths.map(m => m.month),
            datasets: [{
                label: 'Average Pain Level',
                data: sortedMonths.map(m => m.avgPain),
                backgroundColor: '#8b5cf6',
                borderColor: '#7c3aed',
                borderWidth: 2,
                borderRadius: 8
            }]
        };

        const options = {
            animation: {
                duration: 1200,
                easing: 'easeOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10
                }
            }
        };

        this.charts.monthly = this._initResponsiveChart('monthlyComparisonChart', data, 'bar', options);

        if (sortedMonths.length > 0) {
            const bestMonth = sortedMonths.reduce((best, current) =>
                current.avgPain < best.avgPain ? current : best
            );

            const bestMonthEl = document.getElementById('bestMonth');
            const improvementEl = document.getElementById('monthlyImprovement');

            if (bestMonthEl) bestMonthEl.textContent = bestMonth.month;

            if (improvementEl && sortedMonths.length >= 2) {
                const firstMonth = sortedMonths[0].avgPain;
                const lastMonth = sortedMonths[sortedMonths.length - 1].avgPain;
                const improvement = ((firstMonth - lastMonth) / firstMonth * 100).toFixed(0);
                improvementEl.textContent = `${improvement > 0 ? '+' : ''}${improvement}%`;
                improvementEl.style.color = improvement > 0 ? 'var(--success-color)' : 'var(--danger-color)';
            }
        }
    }

    // ============================================
    // CHART 9: HEALING SCORE OVER TIME (FIXED)
    // ============================================
    initHealingScoreChart() {
        const canvas = document.getElementById('healingScoreChart');
        if (!canvas) return;

        const weeklyScores = this.calculateWeeklyHealingScores();

        const data = {
            labels: weeklyScores.map(w => w.week),
            datasets: [{
                label: 'Healing Score',
                data: weeklyScores.map(w => w.score),
                borderColor: '#ec407a',
                backgroundColor: 'rgba(236, 64, 122, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#ec407a'
            }]
        };

        const options = {
            animation: {
                duration: 1500,
                easing: 'easeOutQuart'
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Healing Score (0-100)'
                    }
                }
            }
        };

        this.charts.healingScore = this._initResponsiveChart('healingScoreChart', data, 'line', options);
    }

    calculateWeeklyHealingScores() {
        const weeklyData = {};

        this.filteredEntries.forEach(entry => {
            const date = new Date(entry.date || entry.timestamp);
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            const weekKey = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            if (!weeklyData[weekKey]) {
                weeklyData[weekKey] = [];
            }
            weeklyData[weekKey].push(entry);
        });

        return Object.entries(weeklyData)
            .map(([week, entries]) => {
                const goodDays = entries.filter(e => e.intensity <= 4).length;
                const breakthroughs = entries.filter(e => e.breakthrough).length;
                const avgPain = entries.reduce((sum, e) => sum + e.intensity, 0) / entries.length;

                const goodDaysRatio = goodDays / entries.length;
                const breakthroughRatio = breakthroughs / entries.length;
                const painScore = (10 - avgPain) / 10;

                const score = Math.round((goodDaysRatio * 40 + breakthroughRatio * 30 + painScore * 30) * 100);

                return { week, score: Math.min(100, Math.max(0, score)) };
            })
            .sort((a, b) => new Date(a.week) - new Date(b.week));
    }

    // ============================================
    // HEATMAP (FIXED)
    // ============================================
    initHeatmap() {
        const container = document.getElementById('healingHeatmap');
        if (!container) return;

        const heatmapData = this.generateHeatmapData();
        container.innerHTML = this.renderHeatmap(heatmapData);
    }

    generateHeatmapData() {
        const data = [];
        const now = new Date();
        const startDate = new Date(now.getFullYear(), 0, 1);

        for (let d = new Date(startDate); d <= now; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            const entry = this.filteredEntries.find(e => {
                const entryDate = new Date(e.date || e.timestamp).toISOString().split('T')[0];
                return entryDate === dateStr;
            });

            data.push({
                date: new Date(d),
                value: entry ? entry.intensity : null
            });
        }

        return data;
    }

    renderHeatmap(data) {
        const cellSize = 12;
        const cellGap = 2;
        let currentMonth = null;

        let html = '<div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;">';

        data.forEach(day => {
            const month = day.date.toLocaleDateString('en-US', { month: 'short' });

            if (month !== currentMonth) {
                if (currentMonth) {
                    html += '</div></div>';
                }
                html += `
                    <div style="flex: 0 0 auto; min-width: 60px; max-width: 80px;">
                        <div style="font-size: 0.75rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 4px; text-align: center;">${month}</div>
                        <div style="display: grid; grid-template-rows: repeat(7, ${cellSize}px); gap: ${cellGap}px; grid-auto-flow: column;">
                `;
                currentMonth = month;
            }

            const color = this.getHeatmapColor(day.value);
            const title = day.value !== null
                ? `${day.date.toLocaleDateString()}: Pain ${day.value}/10`
                : day.date.toLocaleDateString();

            html += `<div style="width: ${cellSize}px; height: ${cellSize}px; background: ${color}; border-radius: 2px;" title="${title}"></div>`;
        });

        html += '</div></div></div>';

        return html;
    }

    getHeatmapColor(value) {
        if (value === null) return '#ebedf0';
        if (value <= 2) return '#dcfce7';
        if (value <= 4) return '#86efac';
        if (value <= 6) return '#fef08a';
        if (value <= 8) return '#fca5a5';
        return '#dc2626';
    }

    // ============================================
    // RECOMMENDATIONS
    // ============================================
    generateRecommendations() {
        const container = this.elements.recommendationsGrid;
        if (!container) return;

        const recommendations = this.getPersonalizedRecommendations();

        container.innerHTML = recommendations.map(rec => `
            <div class="recommendation-item">
                <div class="rec-icon">
                    <i class="${rec.icon}"></i>
                </div>
                <h4>${rec.title}</h4>
                <p>${rec.description}</p>
            </div>
        `).join('');
    }

    getPersonalizedRecommendations() {
        const recommendations = [];
        const stats = this.calculateBasicStats();

        if (stats.avgPain > 7) {
            recommendations.push({
                icon: 'ri-heart-pulse-line',
                title: 'High Pain Alert',
                description: 'Your average pain level is high.Consider seeking professional support or trying new coping strategies.'
            });
        }

        if (stats.breakthroughs < 3 && stats.totalEntries > 10) {
            recommendations.push({
                icon: 'ri-lightbulb-flash-line',
                title: 'Seek Clarity',
                description: 'You have few breakthrough moments.Try journaling more deeply or discussing your feelings with someone you trust.'
            });
        }

        if (stats.trend === 'improving') {
            recommendations.push({
                icon: 'ri-trophy-line',
                title: 'Great Progress! ',
                description: 'Your healing journey shows improvement!  Keep up with your current coping strategies.'
            });
        }

        if (stats.goodDaysPercent < 30 && stats.totalEntries > 5) {
            recommendations.push({
                icon: 'ri-sun-line',
                title: 'Focus on Self-Care',
                description: 'You have few good days.Prioritize self-care activities and things that bring you joy.'
            });
        }

        if (stats.currentStreak >= 7) {
            recommendations.push({
                icon: 'ri-fire-line',
                title: 'Excellent Tracking! ',
                description: `You're on a ${stats.currentStreak}-day streak!  Consistent tracking helps identify patterns and triggers.`
            });
        }

        if (recommendations.length === 0) {
            recommendations.push(
                {
                    icon: 'ri-heart-line',
                    title: 'Be Patient',
                    description: 'Healing takes time.Every day of tracking is a step forward in your journey.'
                },
                {
                    icon: 'ri-compass-3-line',
                    title: 'Explore Patterns',
                    description: 'Review your triggers and emotions to understand what affects your healing process.'
                }
            );
        }

        return recommendations.slice(0, 6);
    }

    calculateBasicStats() {
        const entries = this.filteredEntries;
        const totalEntries = entries.length;
        const avgPain = totalEntries > 0
            ? entries.reduce((sum, e) => sum + e.intensity, 0) / totalEntries
            : 0;
        const goodDays = entries.filter(e => e.intensity <= 4).length;
        const goodDaysPercent = totalEntries > 0 ? (goodDays / totalEntries) * 100 : 0;
        const breakthroughs = entries.filter(e => e.breakthrough).length;
        const currentStreak = this.calculateCurrentStreak();
        const trend = this.calculateTrend();

        return {
            totalEntries,
            avgPain,
            goodDays,
            goodDaysPercent,
            breakthroughs,
            currentStreak,
            trend
        };
    }


    calculateCurrentStreak() {
        if (this.filteredEntries.length === 0) return 0;

        const dates = this.filteredEntries.map(e => {
            const d = new Date(e.date || e.timestamp);
            d.setHours(0, 0, 0, 0);
            return d.getTime();
        });

        const uniqueDates = [...new Set(dates)].sort((a, b) => b - a);

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let currentDate = today.getTime();

        for (let date of uniqueDates) {
            if (date === currentDate) {
                streak++;
                currentDate -= 24 * 60 * 60 * 1000;
            } else if (date < currentDate) {
                break;
            }
        }

        return streak;
    }

    calculateTrend() {
        if (this.filteredEntries.length < 4) return 'stable';

        const sorted = [...this.filteredEntries].sort((a, b) =>
            new Date(a.date || a.timestamp) - new Date(b.date || b.timestamp)
        );

        const midPoint = Math.floor(sorted.length / 2);
        const firstHalf = sorted.slice(0, midPoint);
        const secondHalf = sorted.slice(midPoint);

        const avgFirst = firstHalf.reduce((sum, e) => sum + e.intensity, 0) / firstHalf.length;
        const avgSecond = secondHalf.reduce((sum, e) => sum + e.intensity, 0) / secondHalf.length;

        if (avgSecond < avgFirst - 0.5) return 'improving';
        if (avgSecond > avgFirst + 0.5) return 'declining';
        return 'stable';
    }

    // ============================================
    // ACHIEVEMENTS
    // ============================================
    generateAchievements() {
        const container = this.elements.achievementsGrid;
        const countEl = this.elements.achievementCount;
        if (!container) return;

        const achievements = this.getAchievements();
        const unlocked = achievements.filter(a => a.unlocked).length;

        if (countEl) {
            countEl.textContent = `${unlocked}/${achievements.length}`;
        }

        container.innerHTML = achievements.map(ach => `
            <div class="achievement-item ${ach.unlocked ? '' : 'locked'}">
                <div class="achievement-icon">${ach.icon}</div>
                <div class="achievement-content">
                    <h4>${ach.title}</h4>
                    <p>${ach.description}</p>
                    ${ach.progress !== undefined ? `
                        <div class="achievement-progress">
                            <div class="achievement-progress-bar" style="width: ${ach.progress}%"></div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    getAchievements() {
        const stats = this.calculateBasicStats();
        const entries = this.filteredEntries;

        return [
            {
                icon: '🎯',
                title: 'First Step',
                description: 'Created your first healing entry',
                unlocked: stats.totalEntries >= 1
            },
            {
                icon: '📝',
                title: 'Dedicated Tracker',
                description: 'Logged 10 healing entries',
                unlocked: stats.totalEntries >= 10,
                progress: Math.min(100, (stats.totalEntries / 10) * 100)
            },
            {
                icon: '🔥',
                title: 'Week Warrior',
                description: 'Maintained a 7-day tracking streak',
                unlocked: stats.currentStreak >= 7,
                progress: Math.min(100, (stats.currentStreak / 7) * 100)
            },
            {
                icon: '💪',
                title: 'Month Master',
                description: 'Tracked for 30 consecutive days',
                unlocked: stats.currentStreak >= 30,
                progress: Math.min(100, (stats.currentStreak / 30) * 100)
            },
            {
                icon: '☀️',
                title: 'Sunny Days',
                description: 'Had 10 good days (pain ≤ 4)',
                unlocked: stats.goodDays >= 10,
                progress: Math.min(100, (stats.goodDays / 10) * 100)
            },
            {
                icon: '💡',
                title: 'Breakthrough',
                description: 'Experienced your first breakthrough moment',
                unlocked: stats.breakthroughs >= 1
            },
            {
                icon: '✨',
                title: 'Clarity Seeker',
                description: 'Had 5 breakthrough moments',
                unlocked: stats.breakthroughs >= 5,
                progress: Math.min(100, (stats.breakthroughs / 5) * 100)
            },
            {
                icon: '🌟',
                title: 'Healing Journey',
                description: 'Reached a healing score of 70+',
                unlocked: entries.length > 0 && this.calculateHealingScore() >= 70,
                progress: this.calculateHealingScore()
            },
            {
                icon: '📈',
                title: 'On The Mend',
                description: 'Showed improving trend',
                unlocked: stats.trend === 'improving'
            },
            {
                icon: '🎓',
                title: 'Self-Aware',
                description: 'Identified 10+ different triggers',
                unlocked: this.getUniqueTriggers().length >= 10
            },
            {
                icon: '🛡️',
                title: 'Coping Master',
                description: 'Used 10+ different coping strategies',
                unlocked: this.getUniqueCopingStrategies().length >= 10
            },
            {
                icon: '💝',
                title: 'Emotional Range',
                description: 'Logged 8+ different emotions',
                unlocked: this.getUniqueEmotions().length >= 8
            },
            {
                icon: '🏆',
                title: 'Century Club',
                description: 'Created 100 healing entries',
                unlocked: stats.totalEntries >= 100,
                progress: Math.min(100, stats.totalEntries)
            },
            {
                icon: '🌈',
                title: 'Rainbow After Storm',
                description: 'Went from high pain (8+) to good day (≤4) within a week',
                unlocked: this.checkRainbowAchievement()
            },
            {
                icon: '👑',
                title: 'Healing Champion',
                description: 'Maintained 50% good days over 30+ entries',
                unlocked: stats.totalEntries >= 30 && stats.goodDaysPercent >= 50
            }
        ];
    }

    calculateHealingScore() {
        const entries = this.filteredEntries;
        if (entries.length === 0) return 0;

        const goodDaysRatio = entries.filter(e => e.intensity <= 4).length / entries.length;
        const breakthroughRatio = entries.filter(e => e.breakthrough).length / entries.length;
        const avgPain = entries.reduce((sum, e) => sum + e.intensity, 0) / entries.length;
        const painScore = (10 - avgPain) / 10;

        const score = (goodDaysRatio * 40 + breakthroughRatio * 30 + painScore * 30) * 100;
        return Math.round(Math.min(100, Math.max(0, score)));
    }

    getUniqueTriggers() {
        const triggers = new Set();
        this.filteredEntries.forEach(e => {
            if (e.triggers && Array.isArray(e.triggers)) {
                e.triggers.forEach(t => triggers.add(t));
            }
        });
        return Array.from(triggers);
    }

    getUniqueCopingStrategies() {
        const strategies = new Set();
        this.filteredEntries.forEach(e => {
            if (e.coping && Array.isArray(e.coping)) {
                e.coping.forEach(c => strategies.add(c));
            }
        });
        return Array.from(strategies);
    }

    getUniqueEmotions() {
        const emotions = new Set();
        this.filteredEntries.forEach(e => {
            if (e.emotions && Array.isArray(e.emotions)) {
                e.emotions.forEach(em => emotions.add(em));
            }
        });
        return Array.from(emotions);
    }

    checkRainbowAchievement() {
        const sorted = [...this.filteredEntries].sort((a, b) =>
            new Date(a.date || a.timestamp) - new Date(b.date || b.timestamp)
        );

        for (let i = 0; i < sorted.length - 1; i++) {
            const current = sorted[i];
            const next = sorted[i + 1];

            const daysDiff = Math.abs(
                (new Date(next.date || next.timestamp) - new Date(current.date || current.timestamp))
                / (1000 * 60 * 60 * 24)
            );

            if (daysDiff <= 7 && current.intensity >= 8 && next.intensity <= 4) {
                return true;
            }
        }

        return false;
    }

    // ============================================
    // FILTERS & TIME RANGE
    // ============================================
    handleTimeRangeChange(e) {
        const value = e.target.value;

        if (value === 'custom') {
            this.elements.customDateRange.style.display = 'flex';
        } else {
            this.elements.customDateRange.style.display = 'none';
            this.timeRange = value;
            this.refreshData();
        }
    }

    async applyCustomDateRange() {
        const startDate = this.elements.startDate?.value;
        const endDate = this.elements.endDate?.value;

        if (!startDate || !endDate) {
            ClassicToast.error('Please select both start and end dates');
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start > end) {
            ClassicToast.error('Start date must be before end date');
            return;
        }

        const allEntries = await LifeDash.HeartbreakDataManager.getAll();
        this.entries = allEntries.filter(entry => {
            const entryDate = new Date(entry.date || entry.timestamp);
            return entryDate >= start && entryDate <= end;
        });

        this.filteredEntries = [...this.entries];
        this.updateAllStats();
        this.refreshAllCharts();
        ClassicToast.success('Date range applied');
    }

    applyFilters() {
        this.filters.painLevel = this.elements.painLevelFilter?.value || '';
        this.filters.breakthrough = this.elements.breakthroughFilter?.value || '';
        this.filters.category = this.elements.categoryFilter?.value || '';

        this.filteredEntries = [...this.entries];

        if (this.filters.painLevel) {
            const [min, max] = this.filters.painLevel.split('-').map(Number);
            this.filteredEntries = this.filteredEntries.filter(e =>
                e.intensity >= min && e.intensity <= max
            );
        }

        if (this.filters.breakthrough === 'yes') {
            this.filteredEntries = this.filteredEntries.filter(e => e.breakthrough);
        } else if (this.filters.breakthrough === 'no') {
            this.filteredEntries = this.filteredEntries.filter(e => !e.breakthrough);
        }

        if (this.filters.category) {
            this.filteredEntries = this.filteredEntries.filter(e =>
                e.category === this.filters.category ||
                (e.triggers && e.triggers.includes(this.filters.category))
            );
        }

        this.updateAllStats();
        this.refreshAllCharts();
        ClassicToast.success('Filters applied');
    }

    clearAllFilters() {
        if (this.elements.painLevelFilter) this.elements.painLevelFilter.value = '';
        if (this.elements.breakthroughFilter) this.elements.breakthroughFilter.value = '';
        if (this.elements.categoryFilter) this.elements.categoryFilter.value = '';
        if (this.elements.timeRange) this.elements.timeRange.value = '30';
        if (this.elements.customDateRange) this.elements.customDateRange.style.display = 'none';

        this.filters = {
            painLevel: '',
            breakthrough: '',
            category: ''
        };

        this.timeRange = 30;
        this.refreshData();
        ClassicToast.success('Filters cleared');
    }

    // ============================================
    // REFRESH & UPDATE
    // ============================================
    async refreshData() {
        try {
            await this.loadData();
            this.updateAllStats();
            this.refreshAllCharts();
            ClassicToast.success('Data refreshed');
        } catch (error) {
            console.error('Error refreshing data:', error);
            ClassicToast.error('Failed to refresh data');
        }
    }

    refreshAllCharts() {
        // Destroy existing charts to prevent memory leaks
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });

        // Clear charts object
        this.charts = {};

        // Reinitialize all charts
        this.initPainTrendChart();
        this.initPainDistributionChart();
        this.initEmotionsChart();
        this.initTriggersChart();
        this.initCopingChart();
        this.initBreakthroughChart();
        this.initDayOfWeekChart();
        this.initMonthlyComparisonChart();
        this.initHealingScoreChart();
        this.initHeatmap();
        this.generateRecommendations();
        this.generateAchievements();
    }

    // ============================================
    // EXPORT
    // ============================================
    async exportAnalytics() {
        try {
            const stats = await LifeDash.HeartbreakDataManager.getStats({
                entries: this.filteredEntries
            });

            const exportData = {
                generatedAt: new Date().toISOString(),
                timeRange: this.timeRange,
                filters: this.filters,
                statistics: {
                    overview: {
                        totalEntries: stats.totalEntries,
                        averagePain: stats.averagePain,
                        goodDays: stats.goodDays,
                        difficultDays: stats.difficultDays,
                        healingScore: stats.healingScore,
                        progressTrend: stats.progressTrend
                    },
                    streaks: {
                        current: stats.currentStreak,
                        longest: stats.longestStreak
                    },
                    breakthroughs: stats.breakthroughCount,
                    trackingDays: this.elements.trackingDays?.textContent || 0
                },
                insights: this.getPersonalizedRecommendations(),
                achievements: this.getAchievements().filter(a => a.unlocked)
            };

            const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                type: 'application/json'
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `healing-analytics-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);

            ClassicToast.success('Analytics exported successfully');
        } catch (error) {
            console.error('Export error:', error);
            ClassicToast.error('Failed to export analytics');
        }
    }

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    handleKeyboardShortcuts(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            window.location.href = 'heartbreak-entry.html';
        }

        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
            e.preventDefault();
            window.location.href = 'heartbreak-tracker-dashboard.html';
        }

        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            window.print();
        }

        if (e.key === 'e' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            this.exportAnalytics();
        }

        if (e.key === 'r' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            e.preventDefault();
            this.refreshData();
        }

        if (e.key === 'Home') {
            e.preventDefault();
            this.scrollToTop();
        }
    }

    // ============================================
    // CLEANUP
    // ============================================
    destroy() {
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });

        console.log('✅ HeartbreakOverview destroyed');
    }
}

// ============================================
// INITIALIZE ON DOM READY
// ============================================
let overview;

document.addEventListener('DOMContentLoaded', async () => {
    overview = new HeartbreakOverview();
    await overview.init();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (overview) {
        overview.destroy();
    }
});

// Export for global access
window.HeartbreakOverview = HeartbreakOverview;