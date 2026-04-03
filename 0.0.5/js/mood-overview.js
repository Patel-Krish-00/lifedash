/* ===================================
   Mood Analytics Overview - Complete Single Class
   Using ChartFusionJS with Full Implementation
   =================================== */

class MoodAnalyticsOverview {
    constructor() {
        // Data
        this.moodData = [];
        this.filteredData = [];
        this.comparisonData = [];
        this.currentTimeRange = 30;
        this.charts = new Map();

        // Configuration
        this.config = {
            moodColors: {
                10: '#00D2A0', 9: '#00D2A0',
                8: '#4CAF50', 7: '#4CAF50',
                6: '#FFC107', 5: '#FFC107',
                4: '#FF9800', 3: '#FF9800',
                2: '#F44336', 1: '#F44336'
            },
            chartColors: [
                '#6C5CE7', '#00D2A0', '#FD79A8', '#FDCB6E', '#74B9FF',
                '#A29BFE', '#FF7675', '#55EFC4', '#FFA502', '#3742FA',
                '#E84393', '#00B894', '#0984E3', '#6C5CE7', '#FDCB6E'
            ],
            moodLabels: {
                10: 'Excellent', 9: 'Great', 8: 'Very Good', 7: 'Good', 6: 'Okay',
                5: 'Neutral', 4: 'Not Great', 3: 'Bad', 2: 'Very Bad', 1: 'Terrible'
            },
            feelingEmojis: {
                'Happy': '😊', 'Sad': '😢', 'Anxious': '😰', 'Calm': '😌',
                'Excited': '🤩', 'Angry': '😠', 'Peaceful': '☮️', 'Stressed': '😣',
                'Grateful': '🙏', 'Tired': '😴', 'Energetic': '⚡', 'Lonely': '😔',
                'Loved': '🥰', 'Confident': '💪', 'Worried': '😟', 'Content': '😊',
                'Frustrated': '😤', 'Hopeful': '🌟', 'Overwhelmed': '😵', 'Relaxed': '😎'
            }
        };

        // ChartFusionJS default options
        // Replace the defaultChartOptions in your constructor with this:
        this.defaultChartOptions = {
            responsive: true,
            maintainAspectRatio: true,
            animation: {
                duration: 800,
                easing: 'easeOutQuart'
            },
            legend: {
                display: false
            },
            tooltip: {
                enabled: true,
                mode: 'index',
                intersect: false,
                backgroundColor: 'rgba(0,0,0,0.9)',
                titleColor: '#fff',
                bodyColor: '#fff',
                titleFont: { size: 14, weight: 'bold', family: "'Segoe UI', Arial, sans-serif" },
                bodyFont: { size: 13, family: "'Segoe UI', Arial, sans-serif" },
                padding: { top: 12, right: 12, bottom: 12, left: 12 },
                cornerRadius: 8,
                displayColors: true,
                borderColor: 'rgba(108, 92, 231, 0.8)',
                borderWidth: 2,
                caretSize: 6,
                caretPadding: 8
            },
            interaction: {
                mode: 'index',
                intersect: false
            },
            hover: {
                mode: 'index',
                intersect: false,
                animationDuration: 200
            }
        };

        this.init();
    }

    // ===================================
    // Initialization
    // ===================================
    init() {
        console.log('%c 🎨 Mood Analytics Overview ',
            'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 16px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);');
        console.log('%c ⚡ Powered by ChartFusionJS ',
            'background: #6C5CE7; color: white; padding: 6px 12px; border-radius: 4px; font-size: 12px;');

        this.loadData();
        this.setupEventListeners();
        this.setupKeyboardShortcuts();
        this.updateLastUpdated();
    }

    // ===================================
    // Data Loading & Management
    // ===================================
    loadData() {
        // Try external MoodDataManager
        if (typeof window.MoodDataManager !== 'undefined' && window.MoodDataManager.getAllEntries) {
            this.moodData = window.MoodDataManager.getAllEntries() || [];
        } else {
            // Load from localStorage
            const stored = localStorage.getItem('moodEntries');
            if (stored) {
                try {
                    this.moodData = JSON.parse(stored);
                } catch (error) {
                    console.error('Error parsing mood data:', error);
                    this.moodData = [];
                }
            }
        }

        // Generate sample data if empty
        if (this.moodData.length === 0) {
            this.moodData = this.generateSampleData();
        }

        this.filterData();
        this.renderAll();
    }

    generateSampleData() {
        const sampleData = [];
        const today = new Date();

        const feelings = ['Happy', 'Calm', 'Energetic', 'Grateful', 'Anxious', 'Tired', 'Stressed', 'Peaceful', 'Confident', 'Worried', 'Content', 'Relaxed'];
        const activities = ['Exercise', 'Work', 'Social', 'Reading', 'Meditation', 'Shopping', 'Cooking', 'Gaming', 'Walking', 'Music', 'Movies', 'Sports'];

        for (let i = 89; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);

            let baseMood = 6;
            const dayOfWeek = date.getDay();

            if (dayOfWeek === 0 || dayOfWeek === 6) baseMood += 1.5;
            if (dayOfWeek === 1) baseMood -= 0.5;
            if (dayOfWeek === 5) baseMood += 1;

            const mood = Math.max(1, Math.min(10, Math.round(baseMood + (Math.random() * 4) - 2)));
            const energy = Math.max(1, Math.min(10, Math.round(mood + (Math.random() * 3) - 1.5)));

            sampleData.push({
                id: `sample-${i}`,
                date: date.toISOString().split('T')[0],
                time: `${8 + Math.floor(Math.random() * 14)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
                mood: mood,
                energy: energy,
                feelings: this.getRandomItems(feelings, 2),
                activities: this.getRandomItems(activities, 2),
                note: Math.random() > 0.7 ? 'Sample reflection note for mood tracking' : '',
                sleepQuality: Math.floor(Math.random() * 10) + 1,
                waterIntake: Math.floor(Math.random() * 10) + 1,
                exercise: Math.floor(Math.random() * 10) + 1,
                socialTime: Math.floor(Math.random() * 10) + 1
            });
        }

        return sampleData;
    }

    getRandomItems(array, count) {
        const shuffled = [...array].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    filterData() {
        const now = new Date();
        const timeRangeValue = document.getElementById('timeRange')?.value || '30';

        if (timeRangeValue === 'all') {
            this.filteredData = [...this.moodData];
        } else if (timeRangeValue === 'custom') {
            const startDate = new Date(document.getElementById('startDate')?.value);
            const endDate = new Date(document.getElementById('endDate')?.value);
            this.filteredData = this.moodData.filter(entry => {
                const entryDate = new Date(entry.date);
                return entryDate >= startDate && entryDate <= endDate;
            });
        } else {
            const days = parseInt(timeRangeValue);
            const cutoffDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
            this.filteredData = this.moodData.filter(entry => new Date(entry.date) >= cutoffDate);
        }

        this.filteredData.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Load comparison data
        this.loadComparisonData();
    }

    loadComparisonData() {
        const comparisonValue = document.getElementById('comparisonRange')?.value || 'none';

        if (comparisonValue === 'none') {
            this.comparisonData = [];
            return;
        }

        const now = new Date();
        let daysAgo;

        if (comparisonValue === 'previous') {
            daysAgo = this.currentTimeRange * 2;
        } else {
            daysAgo = parseInt(comparisonValue) + this.currentTimeRange;
        }

        const startDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
        const endDate = new Date(now.getTime() - (parseInt(comparisonValue || this.currentTimeRange) * 24 * 60 * 60 * 1000));

        this.comparisonData = this.moodData.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= startDate && entryDate <= endDate;
        });
    }

    // ===================================
    // Event Listeners
    // ===================================
    setupEventListeners() {
        // Time range filter
        document.getElementById('timeRange')?.addEventListener('change', (e) => {
            const value = e.target.value;
            this.currentTimeRange = value === 'all' ? this.moodData.length : parseInt(value);

            const customInputs = document.getElementById('customRangeInputs');
            if (value === 'custom') {
                if (customInputs) customInputs.style.display = 'flex';
            } else {
                if (customInputs) customInputs.style.display = 'none';
                this.filterData();
                this.renderAll();
            }
        });

        // Comparison range
        document.getElementById('comparisonRange')?.addEventListener('change', () => {
            this.loadComparisonData();
            this.renderAll();
        });

        // Custom date range
        document.getElementById('applyCustomRange')?.addEventListener('click', () => {
            const startDate = document.getElementById('startDate')?.value;
            const endDate = document.getElementById('endDate')?.value;

            if (!startDate || !endDate) {
                alert('Please select both start and end dates');
                return;
            }

            if (new Date(startDate) > new Date(endDate)) {
                alert('Start date must be before end date');
                return;
            }

            this.filterData();
            this.renderAll();
        });

        // Header actions
        document.getElementById('exportBtn')?.addEventListener('click', () => this.scrollToExport());
        document.getElementById('printBtn')?.addEventListener('click', () => window.print());
        document.getElementById('refreshBtn')?.addEventListener('click', () => this.refresh());

        // Export options
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                this.exportData(format);
            });
        });

        // View toggles
        document.querySelectorAll('.view-toggle').forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                const viewType = e.target.dataset.view;
                const parent = e.target.parentElement;

                parent.querySelectorAll('.view-toggle').forEach(btn => {
                    btn.classList.remove('active');
                });
                e.target.classList.add('active');

                this.renderMoodTrendChart(viewType);
            });
        });

        // Goal modal
        document.getElementById('addGoalBtn')?.addEventListener('click', () => this.openGoalModal());
        document.getElementById('closeGoalModal')?.addEventListener('click', () => this.closeGoalModal());
        document.getElementById('cancelGoal')?.addEventListener('click', () => this.closeGoalModal());
        document.getElementById('saveGoal')?.addEventListener('click', () => this.saveNewGoal());

        document.getElementById('addGoalModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'addGoalModal') {
                this.closeGoalModal();
            }
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.target.matches('input, textarea')) return;

            if (e.key === 'r' || e.key === 'R') {
                e.preventDefault();
                this.refresh();
            } else if (e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                this.scrollToExport();
            } else if (e.key === 'p' || e.key === 'P') {
                e.preventDefault();
                window.print();
            }
        });
    }

    // ===================================
    // Main Rendering
    // ===================================
    renderAll() {
        if (this.filteredData.length === 0) {
            this.showEmptyState();
            return;
        }

        this.destroyAllCharts();

        this.renderQuickStats();
        this.renderMoodTrendChart();
        this.renderMoodDistribution();
        this.renderEnergyDistribution();
        this.renderMoodEnergyCorrelation();
        this.renderWeeklyHeatmap();
        this.renderTimeOfDayAnalysis();
        this.renderDayOfWeekAnalysis();
        this.renderFeelingsAnalysis();
        this.renderActivitiesAnalysis();
        this.renderContributingFactors();
        this.renderHealthMetrics();
        this.renderStabilityAnalysis();
        this.renderMonthlyComparison();
        this.renderBestWorstDays();
        this.renderInsights();
        this.renderRecommendations();
        this.renderAchievements();
        this.renderGoals();
        this.renderNotesTimeline();
        this.renderTriggers();
        this.renderSleepCorrelation();
        this.renderEmotionalRange();
        this.renderProgressCircle();
        this.renderSummaryTable();

        this.updateLastUpdated();
        this.initScrollAnimations();
    }

    showEmptyState() {
        const grid = document.querySelector('.analytics-grid');
        if (grid) {
            grid.innerHTML = `
                <div class="empty-state full-width">
                    <i class="ri-line-chart-line" style="font-size: 4rem; color: var(--text-tertiary); margin-bottom: 1rem;"></i>
                    <h3>No Mood Data Available</h3>
                    <p>Start tracking your mood to see analytics and insights here.</p>
                </div>
            `;
        }
    }

    destroyAllCharts() {
        this.charts.forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                try {
                    chart.destroy();
                } catch (error) {
                    console.error('Error destroying chart:', error);
                }
            }
        });
        this.charts.clear();
    }

    // ===================================
    // Quick Stats
    // ===================================
    renderQuickStats() {
        const moods = this.filteredData.map(d => d.mood);
        const energies = this.filteredData.map(d => d.energy);

        const stats = {
            avgMood: this.calculateAverage(moods),
            avgEnergy: this.calculateAverage(energies),
            medianMood: this.calculateMedian(moods),
            modeMood: this.calculateMode(moods),
            streak: this.calculateStreak(this.moodData),
            totalEntries: this.filteredData.length,
            positiveDays: this.filteredData.filter(d => d.mood >= 7).length,
            consistency: this.calculateConsistency(),
            highestMood: Math.max(...moods),
            lowestMood: Math.min(...moods)
        };

        // Calculate changes if comparison data exists
        let moodChange = '', energyChange = '';

        if (this.comparisonData.length > 0) {
            const prevAvgMood = this.calculateAverage(this.comparisonData.map(d => d.mood));
            const prevAvgEnergy = this.calculateAverage(this.comparisonData.map(d => d.energy));

            moodChange = this.formatChange(stats.avgMood - prevAvgMood);
            energyChange = this.formatChange(stats.avgEnergy - prevAvgEnergy);
        }

        const positivePercent = `${((stats.positiveDays / stats.totalEntries) * 100).toFixed(1)}%`;

        this.updateElement('avgMood', stats.avgMood.toFixed(1));
        this.updateElement('moodChange', moodChange, true);
        this.updateElement('avgEnergy', stats.avgEnergy.toFixed(1));
        this.updateElement('energyChange', energyChange, true);
        this.updateElement('trackingStreak', stats.streak);
        this.updateElement('totalEntries', stats.totalEntries);
        this.updateElement('positiveDays', stats.positiveDays);
        this.updateElement('positivePercent', positivePercent);
        this.updateElement('consistencyRate', `${stats.consistency}%`);
    }

    // ===================================
    // Chart: Mood Trend
    // ===================================
    renderMoodTrendChart(type = 'line') {
        const canvas = document.getElementById('moodTrendChart');
        if (!canvas) return;

        if (this.charts.has('moodTrend')) {
            this.charts.get('moodTrend').destroy();
        }

        const dates = this.filteredData.map(d => this.formatDate(d.date));
        const moods = this.filteredData.map(d => d.mood);
        const energies = this.filteredData.map(d => d.energy);

        const data = {
            labels: dates,
            datasets: [
                {
                    label: 'Mood',
                    data: moods,
                    borderColor: '#6C5CE7',
                    backgroundColor: type === 'area' ? 'rgba(108, 92, 231, 0.2)' : 'rgba(108, 92, 231, 0.7)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: type === 'area',
                    pointRadius: 4,
                    pointBackgroundColor: '#6C5CE7',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 7
                },
                {
                    label: 'Energy',
                    data: energies,
                    borderColor: '#00D2A0',
                    backgroundColor: type === 'area' ? 'rgba(0, 210, 160, 0.2)' : 'rgba(0, 210, 160, 0. 7)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: type === 'area',
                    pointRadius: 4,
                    pointBackgroundColor: '#00D2A0',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 7
                }
            ]
        };

        const options = {
            ... this.defaultChartOptions,
            scales: {
                y: {
                    display: true,
                    beginAtZero: true,
                    min: 0,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)',
                        drawBorder: true
                    },
                    title: {
                        display: true,
                        text: 'Rating (1-10)',
                        color: '#666',
                        font: { size: 12, weight: 'bold' }
                    }
                },
                x: {
                    display: true,
                    ticks: {
                        color: '#666',
                        font: { size: 10 },
                        maxRotation: 45,
                        minRotation: 0,
                        autoSkip: true,
                        maxTicksLimit: 15
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)',
                        drawBorder: true
                    }
                }
            },
            tooltip: {
                ... this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        // ChartFusionJS passes array of elements
                        if (!context || !Array.isArray(context) || context.length === 0) return '';
                        const item = context[0];
                        return item.label || dates[item.index] || '';
                    },
                    label: (context) => {
                        // ChartFusionJS element structure
                        if (!context) return '';

                        const datasetIndex = context.datasetIndex !== undefined ? context.datasetIndex : 0;
                        const index = context.index !== undefined ? context.index : 0;
                        const value = context.value !== undefined ? context.value :
                            (data.datasets[datasetIndex]?.data[index] || 0);
                        const label = data.datasets[datasetIndex]?.label || 'Value';

                        return `${label}: ${value}/10`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);

            if (type === 'bar') {
                chart.renderBarChart(data, options);
            } else {
                chart.renderLineChart(data, options);
            }

            this.charts.set('moodTrend', chart);

            console.log('✅ Mood Trend Chart rendered with tooltips enabled');
        } catch (error) {
            console.error('❌ Error rendering mood trend chart:', error);
        }
    }

    // ===================================
    // Chart: Mood Distribution
    // ===================================
    renderMoodDistribution() {
        const canvas = document.getElementById('moodDistributionChart');
        if (!canvas) return;

        if (this.charts.has('moodDist')) {
            this.charts.get('moodDist').destroy();
        }

        const distribution = {
            'Excellent (9-10)': 0,
            'Good (7-8)': 0,
            'Okay (5-6)': 0,
            'Not Great (3-4)': 0,
            'Bad (1-2)': 0
        };

        this.filteredData.forEach(entry => {
            if (entry.mood >= 9) distribution['Excellent (9-10)']++;
            else if (entry.mood >= 7) distribution['Good (7-8)']++;
            else if (entry.mood >= 5) distribution['Okay (5-6)']++;
            else if (entry.mood >= 3) distribution['Not Great (3-4)']++;
            else distribution['Bad (1-2)']++;
        });

        const labels = Object.keys(distribution);
        const values = Object.values(distribution);
        const totalEntries = this.filteredData.length;

        const data = {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#00D2A0',
                    '#4CAF50',
                    '#FFC107',
                    '#FF9800',
                    '#F44336'
                ],
                borderColor: '#fff',
                borderWidth: 3
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (!context || !Array.isArray(context) || context.length === 0) return '';
                        const item = context[0];
                        return item.label || labels[item.index] || '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const index = context.index !== undefined ? context.index : 0;
                        const value = values[index] || 0;
                        const percentage = totalEntries > 0 ? ((value / totalEntries) * 100).toFixed(1) : 0;
                        return `${value} entries (${percentage}%)`;
                    }
                }
            },
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    showValue: false,
                    textColor: '#ffffff',
                    textSize: 13,
                    textWeight: 'bold',
                    minPercentage: 5
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderDoughnutChart(data, options);
            this.charts.set('moodDist', chart);

            this.renderDistributionStats('moodDistStats', distribution);
            console.log('✅ Mood Distribution Chart rendered with tooltips');
        } catch (error) {
            console.error('❌ Error rendering mood distribution chart:', error);
        }
    }

    renderEnergyDistribution() {
        const canvas = document.getElementById('energyDistributionChart');
        if (!canvas) return;

        if (this.charts.has('energyDist')) {
            this.charts.get('energyDist').destroy();
        }

        const distribution = {
            'High (8-10)': 0,
            'Medium (4-7)': 0,
            'Low (1-3)': 0
        };

        this.filteredData.forEach(entry => {
            if (entry.energy >= 8) distribution['High (8-10)']++;
            else if (entry.energy >= 4) distribution['Medium (4-7)']++;
            else distribution['Low (1-3)']++;
        });

        const data = {
            labels: Object.keys(distribution),
            datasets: [{
                data: Object.values(distribution),
                backgroundColor: ['#FFD700', '#FFA500', '#FF6347'],
                borderColor: '#fff',
                borderWidth: 3
            }]
        };

        const totalDays = this.filteredData.length;

        const options = {
            ...this.defaultChartOptions,
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (context && context.length > 0) {
                            return context[0].label || '';
                        }
                        return '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const value = context.value !== undefined ? context.value : (context.parsed || 0);
                        const percentage = totalDays > 0 ? ((value / totalDays) * 100).toFixed(1) : 0;
                        return `${value} days (${percentage}%)`;
                    }
                }
            },
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    showValue: false,
                    textColor: '#ffffff',
                    textSize: 13,
                    textWeight: 'bold',
                    minPercentage: 5
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderPieChart(data, options);
            this.charts.set('energyDist', chart);

            this.renderDistributionStats('energyDistStats', distribution);
        } catch (error) {
            console.error('Error rendering energy distribution chart:', error);
        }
    }

    // ===================================
    // Chart: Energy Distribution
    // ===================================
    renderEnergyDistribution() {
        const canvas = document.getElementById('energyDistributionChart');
        if (!canvas) return;

        if (this.charts.has('energyDist')) {
            this.charts.get('energyDist').destroy();
        }

        const distribution = {
            'High (8-10)': 0,
            'Medium (4-7)': 0,
            'Low (1-3)': 0
        };

        this.filteredData.forEach(entry => {
            if (entry.energy >= 8) distribution['High (8-10)']++;
            else if (entry.energy >= 4) distribution['Medium (4-7)']++;
            else distribution['Low (1-3)']++;
        });

        const data = {
            labels: Object.keys(distribution),
            datasets: [{
                data: Object.values(distribution),
                backgroundColor: ['#FFD700', '#FFA500', '#FF6347'],
                borderColor: '#fff',
                borderWidth: 3
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    label: (context) => {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                        return `${label}: ${value} days (${percentage}%)`;
                    }
                }
            },
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    showValue: false,
                    textColor: '#ffffff',
                    textSize: 13,
                    textWeight: 'bold',
                    minPercentage: 5
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderPieChart(data, options);
            this.charts.set('energyDist', chart);

            this.renderDistributionStats('energyDistStats', distribution);
        } catch (error) {
            console.error('Error rendering energy distribution chart:', error);
        }
    }

    // ===================================
    // Chart: Mood & Energy Correlation
    // ===================================
    renderMoodEnergyCorrelation() {
        const canvas = document.getElementById('moodEnergyChart');
        if (!canvas) return;

        if (this.charts.has('correlation')) {
            this.charts.get('correlation').destroy();
        }

        const scatterData = this.filteredData.map(entry => ({
            x: entry.energy,
            y: entry.mood
        }));

        const data = {
            datasets: [{
                label: 'Mood vs Energy',
                data: scatterData,
                backgroundColor: 'rgba(108, 92, 231, 0.6)',
                borderColor: '#6C5CE7',
                pointRadius: 6,
                pointHoverRadius: 9,
                pointBackgroundColor: 'rgba(108, 92, 231, 0.8)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            scales: {
                x: {
                    display: true,
                    type: 'linear',
                    min: 0,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Energy Level',
                        color: '#666',
                        font: { size: 13, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                y: {
                    display: true,
                    type: 'linear',
                    min: 0,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Mood',
                        color: '#666',
                        font: { size: 13, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                }
            },
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: () => 'Energy vs Mood',
                    label: (context) => {
                        if (!context) return '';
                        const index = context.index !== undefined ? context.index : 0;
                        const point = scatterData[index];
                        if (!point) return '';
                        return `Energy: ${point.x}/10, Mood: ${point.y}/10`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderScatterChart(data, options);
            this.charts.set('correlation', chart);

            const energies = this.filteredData.map(d => d.energy);
            const moods = this.filteredData.map(d => d.mood);
            const correlation = this.calculateCorrelation(energies, moods);

            this.updateElement('correlationCoef', correlation.toFixed(3));
            this.updateElement('correlationDesc', this.getCorrelationDescription(correlation));

            console.log('✅ Correlation Chart rendered with tooltips');
        } catch (error) {
            console.error('❌ Error rendering correlation chart:', error);
        }
    }

    // ===================================
    // Weekly Heatmap
    // ===================================
    renderWeeklyHeatmap() {
        const container = document.getElementById('weeklyHeatmap');
        if (!container) return;

        const weeks = this.organizeDataByWeek();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        let html = '<div class="heatmap-grid">';

        html += '<div class="heatmap-label"></div>';
        days.forEach(day => {
            html += `<div class="heatmap-label">${day}</div>`;
        });

        weeks.forEach((week, weekIndex) => {
            html += `<div class="heatmap-label">W${weekIndex + 1}</div>`;
            week.forEach(day => {
                if (day) {
                    const emoji = this.getMoodEmoji(day.mood);
                    html += `
                        <div class="heatmap-cell" data-mood="${day.mood}" 
                             title="${this.formatDate(day.date)}: ${day.mood}/10 ${emoji}">
                            ${day.mood}
                        </div>
                    `;
                } else {
                    html += '<div class="heatmap-cell no-data">-</div>';
                }
            });
        });

        html += '</div>';
        container.innerHTML = html;
    }

    organizeDataByWeek() {
        if (this.filteredData.length === 0) return [];

        const weeks = [];
        let currentWeek = new Array(7).fill(null);
        let dayIndex = new Date(this.filteredData[0].date).getDay();

        this.filteredData.forEach(entry => {
            const entryDay = new Date(entry.date).getDay();

            if (entryDay < dayIndex && dayIndex !== 0) {
                weeks.push([...currentWeek]);
                currentWeek = new Array(7).fill(null);
            }

            currentWeek[entryDay] = entry;
            dayIndex = entryDay;
        });

        if (currentWeek.some(d => d !== null)) {
            weeks.push(currentWeek);
        }

        return weeks;
    }

    // ===================================
    // Chart: Time of Day Analysis
    // ===================================
    renderTimeOfDayAnalysis() {
        const canvas = document.getElementById('timeOfDayChart');
        if (!canvas) return;

        if (this.charts.has('timeOfDay')) {
            this.charts.get('timeOfDay').destroy();
        }

        const timeData = {
            'Morning\n(6-12)': [],
            'Afternoon\n(12-18)': [],
            'Evening\n(18-24)': [],
            'Night\n(0-6)': []
        };

        this.filteredData.forEach(entry => {
            if (!entry.time) return;

            const hour = parseInt(entry.time.split(':')[0]);

            if (hour >= 6 && hour < 12) timeData['Morning\n(6-12)'].push(entry.mood);
            else if (hour >= 12 && hour < 18) timeData['Afternoon\n(12-18)'].push(entry.mood);
            else if (hour >= 18 && hour < 24) timeData['Evening\n(18-24)'].push(entry.mood);
            else timeData['Night\n(0-6)'].push(entry.mood);
        });

        const averages = {};
        Object.entries(timeData).forEach(([time, moods]) => {
            averages[time] = moods.length > 0 ? this.calculateAverage(moods) : 0;
        });

        const data = {
            labels: Object.keys(averages),
            datasets: [{
                label: 'Average Mood',
                data: Object.values(averages),
                backgroundColor: [
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(33, 150, 243, 0.8)',
                    'rgba(156, 39, 176, 0.8)',
                    'rgba(63, 81, 181, 0.8)'
                ],
                borderColor: [
                    '#FFC107',
                    '#2196F3',
                    '#9C27B0',
                    '#3F51B5'
                ],
                borderWidth: 2
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Average Mood',
                        color: '#666',
                        font: { size: 12, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                x: {
                    ticks: {
                        color: '#666',
                        font: { size: 10 }
                    }
                }
            },
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (context && context.length > 0) {
                            return (context[0].label || '').replace('\n', ' ');
                        }
                        return '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const value = context.value !== undefined ? context.value : (context.parsed?.y || 0);
                        return `Average Mood: ${value.toFixed(2)}/10`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderBarChart(data, options);
            this.charts.set('timeOfDay', chart);

            const entries = Object.entries(averages).filter(([_, val]) => val > 0);
            if (entries.length > 0) {
                const bestTime = entries.reduce((a, b) => b[1] > a[1] ? b : a);
                const worstTime = entries.reduce((a, b) => b[1] < a[1] ? b : a);

                const insightsHTML = `
                    <div class="insight-item">
                        <strong>Best time:</strong> ${bestTime[0].replace('\n', ' ')} with average mood of ${bestTime[1].toFixed(1)}/10
                    </div>
                    ${worstTime[1] > 0 ? `
                    <div class="insight-item">
                        <strong>Challenging time:</strong> ${worstTime[0].replace('\n', ' ')} with average mood of ${worstTime[1].toFixed(1)}/10
                    </div>
                    ` : ''}
                `;

                this.updateElement('timeInsights', insightsHTML, true);
            }
        } catch (error) {
            console.error('Error rendering time of day chart:', error);
        }
    }

    // ===================================
    // Chart: Day of Week Analysis
    // ===================================
    renderDayOfWeekAnalysis() {
        const canvas = document.getElementById('dayOfWeekChart');
        if (!canvas) return;

        if (this.charts.has('dayOfWeek')) {
            this.charts.get('dayOfWeek').destroy();
        }

        const dayData = {
            'Sunday': [],
            'Monday': [],
            'Tuesday': [],
            'Wednesday': [],
            'Thursday': [],
            'Friday': [],
            'Saturday': []
        };

        this.filteredData.forEach(entry => {
            const day = new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long' });
            dayData[day].push(entry.mood);
        });

        const averages = {};
        Object.entries(dayData).forEach(([day, moods]) => {
            averages[day] = moods.length > 0 ? this.calculateAverage(moods) : 0;
        });

        const data = {
            labels: Object.keys(averages),
            datasets: [{
                label: 'Average Mood',
                data: Object.values(averages),
                backgroundColor: 'rgba(108, 92, 231, 0.8)',
                borderColor: '#6C5CE7',
                borderWidth: 2
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Average Mood',
                        color: '#666',
                        font: { size: 12, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                x: {
                    ticks: {
                        color: '#666',
                        font: { size: 11 }
                    }
                }
            },
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (context && context.length > 0) {
                            return context[0].label || '';
                        }
                        return '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const value = context.value !== undefined ? context.value : (context.parsed?.y || 0);
                        return `Average Mood: ${value.toFixed(2)}/10`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderBarChart(data, options);
            this.charts.set('dayOfWeek', chart);

            const entries = Object.entries(averages).filter(([_, val]) => val > 0);
            if (entries.length > 0) {
                const bestDay = entries.reduce((a, b) => b[1] > a[1] ? b : a);
                const worstDay = entries.reduce((a, b) => b[1] < a[1] ? b : a);

                const insightsHTML = `
                    <div class="insight-item">
                        <strong>Best day:</strong> ${bestDay[0]} with average mood of ${bestDay[1].toFixed(1)}/10
                    </div>
                    <div class="insight-item">
                        <strong>Most challenging:</strong> ${worstDay[0]} with average mood of ${worstDay[1].toFixed(1)}/10
                    </div>
                `;

                this.updateElement('dayInsights', insightsHTML, true);
            }
        } catch (error) {
            console.error('Error rendering day of week chart:', error);
        }
    }

    // ===================================
    // Feelings Analysis
    // ===================================
    renderFeelingsAnalysis() {
        const container = document.getElementById('feelingsGrid');
        if (!container) return;

        const feelings = {};

        this.filteredData.forEach(entry => {
            if (entry.feelings && Array.isArray(entry.feelings)) {
                entry.feelings.forEach(feeling => {
                    feelings[feeling] = (feelings[feeling] || 0) + 1;
                });
            }
        });

        const sortedFeelings = Object.entries(feelings)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 16);

        if (sortedFeelings.length === 0) {
            container.innerHTML = '<p class="empty-state">No feelings data available.</p>';
            return;
        }

        const maxCount = Math.max(...sortedFeelings.map(f => f[1]));

        container.innerHTML = sortedFeelings.map(([feeling, count]) => {
            const percentage = (count / maxCount) * 100;
            const emoji = this.getFeelingEmoji(feeling);

            return `
                <div class="feeling-item">
                    <div class="feeling-emoji">${emoji}</div>
                    <div class="feeling-name">${feeling}</div>
                    <div class="feeling-count">${count} times</div>
                    <div class="feeling-bar">
                        <div class="feeling-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // ===================================
    // Chart: Activities Analysis
    // ===================================
    renderActivitiesAnalysis() {
        const canvas = document.getElementById('activitiesChart');
        if (!canvas) return;

        if (this.charts.has('activities')) {
            this.charts.get('activities').destroy();
        }

        const activityMoods = {};

        this.filteredData.forEach(entry => {
            if (entry.activities && Array.isArray(entry.activities)) {
                entry.activities.forEach(activity => {
                    if (!activityMoods[activity]) {
                        activityMoods[activity] = [];
                    }
                    activityMoods[activity].push(entry.mood);
                });
            }
        });

        const activityAverages = {};
        Object.entries(activityMoods).forEach(([activity, moods]) => {
            activityAverages[activity] = this.calculateAverage(moods);
        });

        const sortedActivities = Object.entries(activityAverages)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        if (sortedActivities.length === 0) {
            canvas.parentElement.innerHTML = '<p class="empty-state">No activities data available.</p>';
            return;
        }

        const data = {
            labels: sortedActivities.map(a => a[0]),
            datasets: [{
                label: 'Average Mood',
                data: sortedActivities.map(a => a[1]),
                backgroundColor: sortedActivities.map(a =>
                    a[1] >= 7 ? 'rgba(76, 175, 80, 0.8)' :
                        a[1] >= 5 ? 'rgba(255, 193, 7, 0.8)' :
                            'rgba(244, 67, 54, 0.8)'
                ),
                borderColor: sortedActivities.map(a =>
                    a[1] >= 7 ? '#4CAF50' :
                        a[1] >= 5 ? '#FFC107' :
                            '#F44336'
                ),
                borderWidth: 2
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            indexAxis: 'y',
            scales: {
                x: {
                    beginAtZero: true,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Average Mood',
                        color: '#666',
                        font: { size: 12, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                y: {
                    ticks: {
                        color: '#666',
                        font: { size: 11 }
                    }
                }
            },
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (context && context.length > 0) {
                            return context[0].label || '';
                        }
                        return '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const value = context.value !== undefined ? context.value : (context.parsed?.x || 0);
                        return `Average Mood: ${value.toFixed(2)}/10`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderBarChart(data, options);
            this.charts.set('activities', chart);

            if (sortedActivities.length > 0) {
                const bestActivity = sortedActivities[0];
                const worstActivity = sortedActivities[sortedActivities.length - 1];

                const insightsHTML = `
                    <div class="activity-insight positive">
                        <strong>Most uplifting:</strong> ${bestActivity[0]} (avg mood: ${bestActivity[1].toFixed(1)}/10)
                    </div>
                    <div class="activity-insight negative">
                        <strong>Most draining:</strong> ${worstActivity[0]} (avg mood: ${worstActivity[1].toFixed(1)}/10)
                    </div>
                `;

                this.updateElement('activitiesInsights', insightsHTML, true);
            }
        } catch (error) {
            console.error('Error rendering activities chart:', error);
        }
    }


    // Continue with remaining methods in next message due to length...

    // ===================================
    // Statistical Calculation Methods
    // ===================================
    calculateAverage(values) {
        if (!values || values.length === 0) return 0;
        return values.reduce((a, b) => a + b, 0) / values.length;
    }

    calculateMedian(values) {
        if (!values || values.length === 0) return 0;
        const sorted = [...values].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0
            ? (sorted[mid - 1] + sorted[mid]) / 2
            : sorted[mid];
    }

    calculateMode(values) {
        if (!values || values.length === 0) return 0;
        const frequency = {};
        let maxFreq = 0;
        let mode = values[0];

        values.forEach(val => {
            frequency[val] = (frequency[val] || 0) + 1;
            if (frequency[val] > maxFreq) {
                maxFreq = frequency[val];
                mode = val;
            }
        });

        return mode;
    }

    calculateStdDev(values) {
        if (!values || values.length === 0) return 0;
        const avg = this.calculateAverage(values);
        const squareDiffs = values.map(value => Math.pow(value - avg, 2));
        const avgSquareDiff = this.calculateAverage(squareDiffs);
        return Math.sqrt(avgSquareDiff);
    }

    calculateCorrelation(x, y) {
        if (!x || !y || x.length !== y.length || x.length === 0) return 0;

        const n = x.length;
        const sum_x = x.reduce((a, b) => a + b, 0);
        const sum_y = y.reduce((a, b) => a + b, 0);
        const sum_xy = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
        const sum_x2 = x.reduce((acc, xi) => acc + xi * xi, 0);
        const sum_y2 = y.reduce((acc, yi) => acc + yi * yi, 0);

        const numerator = n * sum_xy - sum_x * sum_y;
        const denominator = Math.sqrt((n * sum_x2 - sum_x * sum_x) * (n * sum_y2 - sum_y * sum_y));

        return denominator === 0 ? 0 : numerator / denominator;
    }

    calculateStreak(data) {
        if (!data || data.length === 0) return 0;

        const sortedData = [...data].sort((a, b) => new Date(b.date) - new Date(a.date));
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (const entry of sortedData) {
            const entryDate = new Date(entry.date);
            entryDate.setHours(0, 0, 0, 0);

            const daysDiff = Math.floor((currentDate - entryDate) / (1000 * 60 * 60 * 24));

            if (daysDiff === streak) {
                streak++;
            } else if (daysDiff > streak) {
                break;
            }
        }

        return streak;
    }

    calculateConsistency() {
        if (this.moodData.length === 0) return 0;

        const timeRangeValue = document.getElementById('timeRange')?.value || '30';
        const days = timeRangeValue === 'all' ? this.moodData.length : parseInt(timeRangeValue);

        return Math.min(Math.round((this.filteredData.length / days) * 100), 100);
    }

    getCorrelationDescription(r) {
        const absR = Math.abs(r);
        let strength = '';

        if (absR >= 0.7) strength = 'Strong';
        else if (absR >= 0.4) strength = 'Moderate';
        else if (absR >= 0.2) strength = 'Weak';
        else strength = 'Very weak';

        const direction = r > 0 ? 'positive' : 'negative';

        return `${strength} ${direction} correlation between energy and mood`;
    }

    // ===================================
    // Utility Methods
    // ===================================
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatChange(diff) {
        if (diff === 0) return '<span class="stat-change neutral">No change</span>';

        const sign = diff > 0 ? '+' : '';
        const className = diff > 0 ? 'positive' : 'negative';
        const icon = diff > 0 ? '↑' : '↓';

        return `<span class="stat-change ${className}">${icon} ${sign}${diff.toFixed(1)}</span>`;
    }

    updateElement(id, content, isHTML = false) {
        const element = document.getElementById(id);
        if (element) {
            if (isHTML) {
                element.innerHTML = content;
            } else {
                element.textContent = content;
            }
        }
    }

    getMoodEmoji(mood) {
        if (mood >= 9) return '🌟';
        if (mood >= 7) return '😊';
        if (mood >= 5) return '😐';
        if (mood >= 3) return '😔';
        return '😢';
    }

    getFeelingEmoji(feeling) {
        return this.config.feelingEmojis[feeling] || '😐';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    scrollToExport() {
        const exportSection = document.querySelector('.export-options');
        if (exportSection) {
            exportSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    refresh() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            const icon = refreshBtn.querySelector('i');
            if (icon) {
                icon.style.animation = 'spin 0.5s linear';
            }
        }

        setTimeout(() => {
            this.loadData();
            if (refreshBtn) {
                const icon = refreshBtn.querySelector('i');
                if (icon) {
                    icon.style.animation = '';
                }
            }
        }, 500);
    }

    updateLastUpdated() {
        const element = document.getElementById('lastUpdated');
        if (element) {
            element.textContent = new Date().toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
        }
    }

    initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.analytics-card').forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = `opacity 0.5s ease ${index * 0.05}s, transform 0.5s ease ${index * 0.05}s`;
            observer.observe(card);
        });
    }


    // ===================================
    // Contributing Factors
    // ===================================
    renderContributingFactors() {
        const container = document.getElementById('factorsList');
        if (!container) return;

        const factors = [
            { name: 'Sleep Quality', impact: 'High', icon: 'fa-bed' },
            { name: 'Exercise', impact: 'High', icon: 'fa-running' },
            { name: 'Social Interaction', impact: 'Medium', icon: 'fa-users' },
            { name: 'Weather', impact: 'Medium', icon: 'fa-cloud-sun' },
            { name: 'Work Stress', impact: 'High', icon: 'fa-briefcase' },
            { name: 'Diet & Nutrition', impact: 'Medium', icon: 'fa-utensils' },
            { name: 'Screen Time', impact: 'Low', icon: 'fa-mobile-alt' },
            { name: 'Meditation Practice', impact: 'High', icon: 'fa-om' }
        ];

        container.innerHTML = factors.map(factor => `
            <div class="factor-item">
                <span class="factor-name">
                    <i class="fas ${factor.icon}"></i>
                    ${factor.name}
                </span>
                <span class="factor-impact ${factor.impact.toLowerCase()}">${factor.impact}</span>
            </div>
        `).join('');
    }

    // ===================================
    // Health Metrics
    // ===================================
    renderHealthMetrics() {
        const metrics = {
            sleep: this.calculateHealthMetric('sleepQuality'),
            water: this.calculateHealthMetric('waterIntake'),
            exercise: this.calculateHealthMetric('exercise'),
            social: this.calculateHealthMetric('socialTime')
        };

        Object.entries(metrics).forEach(([key, value]) => {
            const fill = document.getElementById(`${key}Metric`);
            const valueElement = document.getElementById(`${key}Value`);

            if (fill) {
                setTimeout(() => {
                    fill.style.width = `${value}%`;
                }, 100);
            }
            if (valueElement) {
                valueElement.textContent = `${value}%`;
            }
        });
    }

    calculateHealthMetric(metricName) {
        const entries = this.filteredData.filter(e => e[metricName] !== undefined && e[metricName] !== null);
        if (entries.length === 0) return 0;

        const total = entries.reduce((sum, e) => sum + (e[metricName] || 0), 0);
        return Math.round((total / entries.length) * 10);
    }

    // ===================================
    // Chart: Stability Analysis
    // ===================================
    renderStabilityAnalysis() {
        const canvas = document.getElementById('stabilityChart');
        if (!canvas) return;

        if (this.charts.has('stability')) {
            this.charts.get('stability').destroy();
        }

        if (this.filteredData.length < 7) {
            canvas.parentElement.innerHTML = '<p class="empty-state">Need at least 7 days of data for stability analysis.</p>';
            return;
        }

        const windowSize = 7;
        const rollingStdDev = [];
        const labels = [];

        for (let i = windowSize - 1; i < this.filteredData.length; i++) {
            const window = this.filteredData.slice(i - windowSize + 1, i + 1);
            const moods = window.map(e => e.mood);
            const stdDev = this.calculateStdDev(moods);

            rollingStdDev.push(stdDev);
            labels.push(this.formatDate(this.filteredData[i].date));
        }

        const data = {
            labels: labels,
            datasets: [{
                label: 'Mood Volatility (7-day rolling)',
                data: rollingStdDev,
                borderColor: '#FD79A8',
                backgroundColor: 'rgba(253, 121, 168, 0.2)',
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointRadius: 3,
                pointBackgroundColor: '#FD79A8',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 5
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Standard Deviation',
                        color: '#666',
                        font: { size: 12, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                x: {
                    ticks: {
                        color: '#666',
                        font: { size: 10 },
                        maxRotation: 45,
                        minRotation: 0,
                        autoSkip: true,
                        maxTicksLimit: 12
                    }
                }
            },
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (context && context.length > 0) {
                            return context[0].label || '';
                        }
                        return '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const value = context.value !== undefined ? context.value : (context.parsed?.y || 0);
                        return `Volatility: ${value.toFixed(2)}`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderLineChart(data, options);
            this.charts.set('stability', chart);

            const allMoods = this.filteredData.map(e => e.mood);
            const stdDev = this.calculateStdDev(allMoods);
            const avgVolatility = this.calculateAverage(rollingStdDev);

            this.updateElement('stdDev', stdDev.toFixed(2));
            this.updateElement('volatility', this.getVolatilityLevel(avgVolatility));
            this.updateElement('consistency', this.getConsistencyLevel(stdDev));
        } catch (error) {
            console.error('Error rendering stability chart:', error);
        }
    }

    getVolatilityLevel(volatility) {
        if (volatility < 1) return 'Low';
        if (volatility < 2) return 'Moderate';
        return 'High';
    }

    getConsistencyLevel(stdDev) {
        if (stdDev < 1.5) return 'Very Consistent';
        if (stdDev < 2.5) return 'Consistent';
        return 'Variable';
    }

    // ===================================
    // Chart: Monthly Comparison
    // ===================================
    renderMonthlyComparison() {
        const canvas = document.getElementById('monthlyComparisonChart');
        if (!canvas) return;

        if (this.charts.has('monthly')) {
            this.charts.get('monthly').destroy();
        }

        const monthlyData = {};

        this.filteredData.forEach(entry => {
            const month = new Date(entry.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
            if (!monthlyData[month]) {
                monthlyData[month] = [];
            }
            monthlyData[month].push(entry.mood);
        });

        const monthlyAverages = {};
        Object.entries(monthlyData).forEach(([month, moods]) => {
            monthlyAverages[month] = this.calculateAverage(moods);
        });

        if (Object.keys(monthlyAverages).length === 0) {
            canvas.parentElement.innerHTML = '<p class="empty-state">No monthly data available.</p>';
            return;
        }

        const data = {
            labels: Object.keys(monthlyAverages),
            datasets: [{
                label: 'Average Mood',
                data: Object.values(monthlyAverages),
                backgroundColor: 'rgba(108, 92, 231, 0.8)',
                borderColor: '#6C5CE7',
                borderWidth: 2
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Average Mood',
                        color: '#666',
                        font: { size: 12, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                x: {
                    ticks: {
                        color: '#666',
                        font: { size: 11 }
                    }
                }
            },
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (context && context.length > 0) {
                            return context[0].label || '';
                        }
                        return '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const value = context.value !== undefined ? context.value : (context.parsed?.y || 0);
                        return `Average Mood: ${value.toFixed(2)}/10`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderBarChart(data, options);
            this.charts.set('monthly', chart);
        } catch (error) {
            console.error('Error rendering monthly comparison chart:', error);
        }
    }

    // ===================================
    // Best & Worst Days
    // ===================================
    renderBestWorstDays() {
        const sorted = [...this.filteredData].sort((a, b) => b.mood - a.mood);

        const bestDays = sorted.slice(0, 5);
        const bestContainer = document.getElementById('bestDaysList');

        if (bestContainer) {
            if (bestDays.length === 0) {
                bestContainer.innerHTML = '<p class="empty-state">No data available.</p>';
            } else {
                bestContainer.innerHTML = bestDays.map(day => `
                    <div class="day-item best">
                        <div class="day-date">${this.formatDate(day.date)}</div>
                        <div class="day-mood">Mood: ${day.mood}/10 ${this.getMoodEmoji(day.mood)}</div>
                        ${day.note ? `<div class="day-note">${this.escapeHtml(day.note)}</div>` : ''}
                    </div>
                `).join('');
            }
        }

        const worstDays = sorted.slice(-5).reverse();
        const worstContainer = document.getElementById('worstDaysList');

        if (worstContainer) {
            if (worstDays.length === 0) {
                worstContainer.innerHTML = '<p class="empty-state">No data available.</p>';
            } else {
                worstContainer.innerHTML = worstDays.map(day => `
                    <div class="day-item worst">
                        <div class="day-date">${this.formatDate(day.date)}</div>
                        <div class="day-mood">Mood: ${day.mood}/10 ${this.getMoodEmoji(day.mood)}</div>
                        ${day.note ? `<div class="day-note">${this.escapeHtml(day.note)}</div>` : ''}
                    </div>
                `).join('');
            }
        }
    }

    // ===================================
    // Insights
    // ===================================
    renderInsights() {
        const container = document.getElementById('insightsGrid');
        if (!container) return;

        const insights = this.generateInsights();

        if (insights.length === 0) {
            container.innerHTML = '<p class="empty-state">Not enough data to generate insights yet.</p>';
            return;
        }

        container.innerHTML = insights.map(insight => `
            <div class="insight-card">
                <div class="insight-icon">${insight.icon}</div>
                <div class="insight-title">${insight.title}</div>
                <div class="insight-description">${insight.description}</div>
            </div>
        `).join('');
    }

    generateInsights() {
        const insights = [];

        if (this.filteredData.length === 0) return insights;

        const moods = this.filteredData.map(d => d.mood);
        const avgMood = this.calculateAverage(moods);
        const trend = this.calculateTrend();

        // Trend insight
        if (trend > 0.5) {
            insights.push({
                icon: '📈',
                title: 'Positive Trend Detected',
                description: `Your mood has been improving over time with an upward trend of ${trend.toFixed(1)} points.Keep up the good work!`
            });
        } else if (trend < -0.5) {
            insights.push({
                icon: '📉',
                title: 'Declining Trend',
                description: `Your mood has been declining by ${Math.abs(trend).toFixed(1)} points.Consider reaching out for support or trying mood-boosting activities.`
            });
        }

        // Consistency insight
        const consistency = this.calculateConsistency();
        if (consistency >= 80) {
            insights.push({
                icon: '🎯',
                title: 'Excellent Tracking Consistency',
                description: `You've maintained a ${consistency}% tracking consistency.This consistent data will help identify meaningful patterns in your mood.`
            });
        } else if (consistency < 50) {
            insights.push({
                icon: '📅',
                title: 'Improve Tracking Consistency',
                description: `Your tracking consistency is at ${consistency}%.Try setting daily reminders to track more regularly for better insights.`
            });
        }

        // Weekend vs weekday
        const weekendMood = this.calculateWeekendMood();
        const weekdayMood = this.calculateWeekdayMood();

        if (weekendMood - weekdayMood > 1) {
            insights.push({
                icon: '🏖️',
                title: 'Weekend Mood Boost',
                description: `Your mood is ${(weekendMood - weekdayMood).toFixed(1)} points higher on weekends.Consider incorporating more leisure activities during weekdays.`
            });
        } else if (weekdayMood - weekendMood > 1) {
            insights.push({
                icon: '💼',
                title: 'Weekday Performer',
                description: `Interestingly, your mood is ${(weekdayMood - weekendMood).toFixed(1)} points higher on weekdays.You thrive on structure and routine! `
            });
        }

        // Streak insight
        const streak = this.calculateStreak(this.moodData);
        if (streak >= 30) {
            insights.push({
                icon: '🔥',
                title: 'Amazing Streak! ',
                description: `You've tracked your mood for ${streak} consecutive days! This is an incredible achievement in building self-awareness.`
            });
        } else if (streak >= 7) {
            insights.push({
                icon: '⭐',
                title: 'Great Tracking Streak',
                description: `You've tracked your mood for ${streak} consecutive days.Consistency is key to understanding your emotional patterns.`
            });
        }

        // High mood days
        const positiveDays = this.filteredData.filter(d => d.mood >= 7).length;
        const positivePercentage = (positiveDays / this.filteredData.length) * 100;

        if (positivePercentage >= 70) {
            insights.push({
                icon: '✨',
                title: 'Mostly Positive Days',
                description: `${positivePercentage.toFixed(0)}% of your tracked days have been positive (mood ≥ 7).That's excellent! You're doing great.`
            });
        } else if (positivePercentage < 40) {
            insights.push({
                icon: '💙',
                title: 'Room for Improvement',
                description: `${positivePercentage.toFixed(0)}% of your days are positive.Focus on activities that boost your mood and consider professional support if needed.`
            });
        }

        // Volatility insight
        const stdDev = this.calculateStdDev(moods);
        if (stdDev < 1.5) {
            insights.push({
                icon: '🎭',
                title: 'Stable Emotions',
                description: 'Your mood has been very consistent with low volatility.This emotional stability is a positive sign of wellbeing.'
            });
        } else if (stdDev > 3) {
            insights.push({
                icon: '🌊',
                title: 'High Mood Variability',
                description: 'Your mood shows significant fluctuations.Identifying triggers for these changes could help improve overall stability.'
            });
        }

        // Energy-mood correlation
        const energies = this.filteredData.map(d => d.energy);
        const correlation = this.calculateCorrelation(energies, moods);

        if (correlation > 0.7) {
            insights.push({
                icon: '⚡',
                title: 'Strong Energy-Mood Link',
                description: `There's a strong positive correlation (${correlation.toFixed(2)}) between your energy and mood.Maintaining high energy levels will boost your mood.`
            });
        }

        return insights;
    }

    calculateTrend() {
        if (this.filteredData.length < 2) return 0;

        const firstHalf = this.filteredData.slice(0, Math.floor(this.filteredData.length / 2));
        const secondHalf = this.filteredData.slice(Math.floor(this.filteredData.length / 2));

        const firstAvg = this.calculateAverage(firstHalf.map(d => d.mood));
        const secondAvg = this.calculateAverage(secondHalf.map(d => d.mood));

        return secondAvg - firstAvg;
    }

    calculateWeekendMood() {
        const weekendData = this.filteredData.filter(entry => {
            const day = new Date(entry.date).getDay();
            return day === 0 || day === 6;
        });

        return weekendData.length > 0 ? this.calculateAverage(weekendData.map(d => d.mood)) : 0;
    }

    calculateWeekdayMood() {
        const weekdayData = this.filteredData.filter(entry => {
            const day = new Date(entry.date).getDay();
            return day > 0 && day < 6;
        });

        return weekdayData.length > 0 ? this.calculateAverage(weekdayData.map(d => d.mood)) : 0;
    }

    // ===================================
    // Recommendations
    // ===================================
    renderRecommendations() {
        const container = document.getElementById('recommendationsList');
        if (!container) return;

        const recommendations = this.generateRecommendations();

        if (recommendations.length === 0) {
            container.innerHTML = '<p class="empty-state">No recommendations available yet.</p>';
            return;
        }

        container.innerHTML = recommendations.map(rec => `
            <div class="recommendation-item">
                <div class="recommendation-icon">
                    <i class="fas ${rec.icon}"></i>
                </div>
                <div class="recommendation-content">
                    <div class="recommendation-title">${rec.title}</div>
                    <div class="recommendation-description">${rec.description}</div>
                </div>
            </div>
        `).join('');
    }

    generateRecommendations() {
        const recommendations = [];

        if (this.filteredData.length === 0) return recommendations;

        const avgMood = this.calculateAverage(this.filteredData.map(d => d.mood));
        const avgEnergy = this.calculateAverage(this.filteredData.map(d => d.energy));

        if (avgMood < 6) {
            recommendations.push({
                icon: 'fa-heart',
                title: 'Prioritize Self-Care',
                description: 'Your average mood is below optimal.Focus on activities that bring you joy, practice self-compassion, and consider professional support if you need it.'
            });
        }

        if (avgEnergy < 5) {
            recommendations.push({
                icon: 'fa-bed',
                title: 'Improve Sleep Hygiene',
                description: 'Low energy levels detected.Aim for 7-9 hours of quality sleep, maintain a consistent sleep schedule, and create a relaxing bedtime routine.'
            });
        }

        const consistency = this.calculateConsistency();
        if (consistency < 60) {
            recommendations.push({
                icon: 'fa-calendar-check',
                title: 'Track More Consistently',
                description: 'Regular tracking helps identify patterns and triggers.Set a daily reminder at the same time each day to log your mood consistently.'
            });
        }

        recommendations.push({
            icon: 'fa-running',
            title: 'Stay Physically Active',
            description: 'Regular exercise has been proven to improve mood and energy levels.Aim for at least 30 minutes of moderate activity most days of the week.'
        });

        recommendations.push({
            icon: 'fa-users',
            title: 'Nurture Social Connections',
            description: 'Social connections are vital for emotional wellbeing.Make time to connect with friends, family, or join groups that share your interests.'
        });

        recommendations.push({
            icon: 'fa-brain',
            title: 'Practice Mindfulness',
            description: 'Mindfulness and meditation can help reduce stress and improve emotional awareness.Start with just 5-10 minutes of guided meditation daily.'
        });

        const stdDev = this.calculateStdDev(this.filteredData.map(d => d.mood));
        if (stdDev > 2.5) {
            recommendations.push({
                icon: 'fa-chart-line',
                title: 'Identify Mood Triggers',
                description: 'Your mood shows high variability.Keep detailed notes about what happens before mood changes to identify patterns and triggers.'
            });
        }

        recommendations.push({
            icon: 'fa-book',
            title: 'Maintain a Gratitude Journal',
            description: 'Writing down three things you\'re grateful for each day can shift your focus to positive aspects and improve overall mood over time.'
        });

        return recommendations;

    }
    renderAchievements() {
        const container = document.getElementById('achievementsGrid');
        if (!container) return;

        const achievements = [
            {
                id: 'first_entry',
                icon: '🌱',
                title: 'First Steps',
                description: 'Logged your first mood entry',
                unlocked: this.filteredData.length > 0,
                date: this.filteredData[0]?.date
            },
            {
                id: 'week_streak',
                icon: '🔥',
                title: 'Week Warrior',
                description: '7-day tracking streak',
                unlocked: this.calculateStreak(this.moodData) >= 7
            },
            {
                id: 'month_streak',
                icon: '💪',
                title: 'Monthly Master',
                description: '30-day tracking streak',
                unlocked: this.calculateStreak(this.moodData) >= 30
            },
            {
                id: '50_entries',
                icon: '📊',
                title: 'Data Collector',
                description: '50 mood entries logged',
                unlocked: this.moodData.length >= 50
            },
            {
                id: '100_entries',
                icon: '🎯',
                title: 'Centurion',
                description: '100 mood entries logged',
                unlocked: this.moodData.length >= 100
            },
            {
                id: 'positive_week',
                icon: '🌟',
                title: 'Positive Week',
                description: '7 consecutive days above 7',
                unlocked: this.checkPositiveWeek()
            },
            {
                id: 'early_bird',
                icon: '🌅',
                title: 'Early Bird',
                description: 'Logged mood before 9 AM',
                unlocked: this.checkEarlyBird()
            },
            {
                id: 'night_owl',
                icon: '🦉',
                title: 'Night Owl',
                description: 'Logged mood after 10 PM',
                unlocked: this.checkNightOwl()
            },
            {
                id: 'consistent_tracker',
                icon: '📈',
                title: 'Consistent Tracker',
                description: '90% tracking consistency',
                unlocked: this.calculateConsistency() >= 90
            },
            {
                id: 'mood_explorer',
                icon: '🎭',
                title: 'Mood Explorer',
                description: 'Logged all 10 mood levels',
                unlocked: this.checkAllMoodLevels()
            },
            {
                id: 'self_aware',
                icon: '🧠',
                title: 'Self Aware',
                description: 'Added notes to 20 entries',
                unlocked: this.moodData.filter(e => e.note && e.note.trim()).length >= 20
            },
            {
                id: 'quarter_year',
                icon: '🗓️',
                title: 'Quarter Year',
                description: '90-day tracking streak',
                unlocked: this.calculateStreak(this.moodData) >= 90
            }
        ];

        container.innerHTML = achievements.map(achievement => `
            <div class="achievement-item ${achievement.unlocked ? 'unlocked' : ''}">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-description">${achievement.description}</div>
                ${achievement.unlocked && achievement.date ? `<div class="achievement-date">${this.formatDate(achievement.date)}</div>` : ''}
            </div>
        `).join('');

    }


    checkPositiveWeek() {
        let consecutiveDays = 0;

        for (const entry of this.filteredData) {
            if (entry.mood >= 7) {
                consecutiveDays++;
                if (consecutiveDays >= 7) return true;
            } else {
                consecutiveDays = 0;
            }
        }

        return false;
    }

    checkEarlyBird() {
        return this.filteredData.some(entry => {
            if (!entry.time) return false;
            const hour = parseInt(entry.time.split(':')[0]);
            return hour < 9;
        });
    }

    checkNightOwl() {
        return this.filteredData.some(entry => {
            if (!entry.time) return false;
            const hour = parseInt(entry.time.split(':')[0]);
            return hour >= 22;
        });
    }

    checkAllMoodLevels() {
        const uniqueMoods = new Set(this.moodData.map(e => e.mood));
        return uniqueMoods.size === 10;
    }

    // ===================================
    // Goals Management
    // ===================================
    renderGoals() {
        const container = document.getElementById('goalsList');
        if (!container) return;

        const goals = this.loadGoals();

        if (goals.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>No goals set yet.Click "Add Goal" to create your first goal!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = goals.map(goal => {
            const progress = this.calculateGoalProgress(goal);
            const status = progress >= 100 ? 'completed' : 'active';

            return `
                <div class="goal-item">
                    <div class="goal-header">
                        <div>
                            <div class="goal-title">${this.escapeHtml(goal.title)}</div>
                            <div class="goal-deadline">Target: ${this.formatDate(goal.deadline)}</div>
                        </div>
                        <div class="goal-actions">
                            <button class="goal-action-btn" onclick="moodAnalytics.deleteGoal('${goal.id}')">
                                <i class="ri-delete-bin-line"></i>
                            </button>
                        </div>
                    </div>
                    <div class="goal-progress">
                        <div class="goal-progress-bar">
                            <div class="goal-progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
                        </div>
                        <div class="goal-progress-text">${progress.toFixed(1)}% complete</div>
                    </div>
                    <span class="goal-status ${status}">${status}</span>
                </div>
            `;
        }).join('');
    }

    loadGoals() {
        const stored = localStorage.getItem('moodGoals');
        return stored ? JSON.parse(stored) : [];
    }

    saveGoals(goals) {
        localStorage.setItem('moodGoals', JSON.stringify(goals));
    }

    calculateGoalProgress(goal) {
        const current = this.calculateCurrentGoalValue(goal.type);
        const target = parseFloat(goal.target);

        if (target === 0) return 0;
        return Math.min((current / target) * 100, 100);
    }

    calculateCurrentGoalValue(type) {
        if (this.filteredData.length === 0) return 0;

        switch (type) {
            case 'mood':
                return this.calculateAverage(this.filteredData.map(d => d.mood));
            case 'energy':
                return this.calculateAverage(this.filteredData.map(d => d.energy));
            case 'consistency':
                return this.calculateConsistency();
            case 'positive':
                return this.filteredData.filter(d => d.mood >= 7).length;
            case 'streak':
                return this.calculateStreak(this.moodData);
            default:
                return 0;
        }
    }

    openGoalModal() {
        const modal = document.getElementById('addGoalModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    closeGoalModal() {
        const modal = document.getElementById('addGoalModal');
        if (modal) {
            modal.classList.remove('active');
            this.clearGoalForm();
        }
    }

    clearGoalForm() {
        const fields = ['goalTitle', 'goalType', 'goalTarget', 'goalDeadline'];
        fields.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.value = '';
            }
        });
        const typeElement = document.getElementById('goalType');
        if (typeElement) typeElement.value = 'mood';
    }

    saveNewGoal() {
        const title = document.getElementById('goalTitle')?.value;
        const type = document.getElementById('goalType')?.value;
        const target = document.getElementById('goalTarget')?.value;
        const deadline = document.getElementById('goalDeadline')?.value;

        if (!title || !target || !deadline) {
            alert('Please fill in all fields');
            return;
        }

        const goals = this.loadGoals();
        const newGoal = {
            id: Date.now().toString(),
            title,
            type,
            target,
            deadline,
            createdAt: new Date().toISOString()
        };

        goals.push(newGoal);
        this.saveGoals(goals);

        this.closeGoalModal();
        this.renderGoals();
    }

    deleteGoal(goalId) {
        if (!confirm('Are you sure you want to delete this goal?')) return;

        const goals = this.loadGoals();
        const filtered = goals.filter(g => g.id !== goalId);
        this.saveGoals(filtered);
        this.renderGoals();
    }

    // ===================================
    // Notes Timeline
    // ===================================
    renderNotesTimeline() {
        const container = document.getElementById('notesTimeline');
        if (!container) return;

        const entriesWithNotes = this.filteredData
            .filter(e => e.note && e.note.trim() !== '')
            .slice(-15)
            .reverse();

        if (entriesWithNotes.length === 0) {
            container.innerHTML = '<p class="empty-state">No notes yet.Add notes to your mood entries to see them here.</p>';
            return;
        }

        container.innerHTML = entriesWithNotes.map(entry => `
            <div class="note-item">
                <div class="note-date">${this.formatDate(entry.date)}</div>
                <div class="note-text">${this.escapeHtml(entry.note)}</div>
                <span class="note-mood">Mood: ${entry.mood}/10 ${this.getMoodEmoji(entry.mood)}</span>
            </div>
        `).join('');
    }

    // ===================================
    // Triggers Analysis
    // ===================================
    renderTriggers() {
        const positiveTriggers = this.identifyTriggers(true);
        const negativeTriggers = this.identifyTriggers(false);

        const positiveContainer = document.getElementById('positiveList');
        const negativeContainer = document.getElementById('negativeList');

        if (positiveContainer) {
            positiveContainer.innerHTML = positiveTriggers.length > 0
                ? positiveTriggers.map(trigger => `
                    <div class="trigger-item">
                        <span class="trigger-name">${this.escapeHtml(trigger.name)}</span>
                        <span class="trigger-frequency">${trigger.count} times</span>
                    </div>
                `).join('')
                : '<p class="empty-state">No positive patterns identified yet.</p>';
        }

        if (negativeContainer) {
            negativeContainer.innerHTML = negativeTriggers.length > 0
                ? negativeTriggers.map(trigger => `
                    <div class="trigger-item">
                        <span class="trigger-name">${this.escapeHtml(trigger.name)}</span>
                        <span class="trigger-frequency">${trigger.count} times</span>
                    </div>
                `).join('')
                : '<p class="empty-state">No negative patterns identified yet.</p>';
        }
    }

    identifyTriggers(positive) {
        const threshold = positive ? 7 : 4;
        const triggers = {};

        this.filteredData
            .filter(e => positive ? e.mood >= threshold : e.mood <= threshold)
            .forEach(entry => {
                if (entry.activities && Array.isArray(entry.activities)) {
                    entry.activities.forEach(activity => {
                        triggers[activity] = (triggers[activity] || 0) + 1;
                    });
                }
            });

        return Object.entries(triggers)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 8);
    }

    // ===================================
    // Chart: Sleep Correlation
    // ===================================
    renderSleepCorrelation() {
        const canvas = document.getElementById('sleepMoodChart');
        if (!canvas) return;

        if (this.charts.has('sleepMood')) {
            this.charts.get('sleepMood').destroy();
        }

        const dataWithSleep = this.filteredData.filter(e =>
            e.sleepQuality !== undefined && e.sleepQuality !== null
        );

        if (dataWithSleep.length === 0) {
            canvas.parentElement.innerHTML = '<p class="empty-state">No sleep data available.Start tracking sleep quality to see correlations.</p>';
            return;
        }

        const scatterData = dataWithSleep.map(e => ({
            x: e.sleepQuality,
            y: e.mood
        }));

        const data = {
            datasets: [{
                label: 'Sleep Quality vs Mood',
                data: scatterData,
                backgroundColor: 'rgba(74, 144, 226, 0.6)',
                borderColor: '#4A90E2',
                pointRadius: 6,
                pointHoverRadius: 8,
                pointBackgroundColor: 'rgba(74, 144, 226, 0.8)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        };

        const options = {
            ...this.defaultChartOptions,
            scales: {
                x: {
                    display: true,
                    type: 'linear',
                    min: 0,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Sleep Quality',
                        color: '#666',
                        font: { size: 13, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                y: {
                    display: true,
                    type: 'linear',
                    min: 0,
                    max: 10,
                    ticks: {
                        stepSize: 1,
                        color: '#666',
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Mood',
                        color: '#666',
                        font: { size: 13, weight: 'bold' }
                    },
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                }
            },
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: () => 'Sleep Quality vs Mood',
                    label: (context) => {
                        if (!context) return '';
                        const xVal = context.xValue !== undefined ? context.xValue : (context.parsed?.x || 0);
                        const yVal = context.value !== undefined ? context.value : (context.parsed?.y || 0);
                        return `Sleep: ${xVal}/10, Mood: ${yVal}/10`;
                    }
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderScatterChart(data, options);
            this.charts.set('sleepMood', chart);

            const sleepValues = dataWithSleep.map(e => e.sleepQuality);
            const moodValues = dataWithSleep.map(e => e.mood);
            const correlation = this.calculateCorrelation(sleepValues, moodValues);

            const insightsHTML = `
                <div class="sleep-insight-item">
                    <strong>Correlation Coefficient:</strong> ${correlation.toFixed(3)}
                </div>
                <div class="sleep-insight-item">
                    <strong>Interpretation:</strong> ${this.getCorrelationDescription(correlation)}
                </div>
                <div class="sleep-insight-item">
                    ${correlation > 0.4 ?
                    'Better sleep quality is associated with improved mood.Prioritize good sleep hygiene.' :
                    'The relationship between sleep and mood varies.Other factors may play a larger role.'
                }
                </div >
            `;

            this.updateElement('sleepInsights', insightsHTML, true);
        } catch (error) {
            console.error('Error rendering sleep correlation chart:', error);
        }
    }
    // ===================================
    // Emotional Range
    // ===================================
    renderEmotionalRange() {
        const moods = this.filteredData.map(e => e.mood);

        if (moods.length === 0) return;

        const highest = Math.max(...moods);
        const lowest = Math.min(...moods);
        const range = highest - lowest;

        this.updateElement('highestMood', `${highest}/10`);
        this.updateElement('lowestMood', `${lowest}/10`);
        this.updateElement('moodRange', `${range} points`);

        // Visualize range
        const rangeVisual = document.getElementById('emotionalRange');
        if (rangeVisual) {
            const rangeWidth = (range / 10) * 100;
            const leftPosition = (lowest / 10) * 100;

            rangeVisual.innerHTML = `
                <div style="position: relative; width: 100%; height: 60px; background: linear-gradient(90deg, 
                    #F44336 0%, 
                    #FF9800 25%, 
                    #FFC107 50%, 
                    #4CAF50 75%, 
                    #00D2A0 100%
                ); border-radius: 8px; opacity: 0.3;"></div>
                <div style="position: absolute; left: ${leftPosition}%; width: ${rangeWidth}%; height: 30px; top: 15px; background: rgba(108, 92, 231, 0.5); border-radius: 8px; border: 3px solid #6C5CE7;">
                    <div style="position: absolute; left: 0; top: 50%; transform: translate(-50%, -50%); width: 14px; height: 14px; background: #F44336; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>
                    <div style="position: absolute; right: 0; top: 50%; transform: translate(50%, -50%); width: 14px; height: 14px; background: #00D2A0; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>
                </div>
            `;
        }
    }

    // ===================================
    // Progress Circle
    // ===================================
    renderProgressCircle() {
        if (this.filteredData.length === 0) return;

        const avgMood = this.calculateAverage(this.filteredData.map(d => d.mood));
        const progress = (avgMood / 10) * 100;

        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const progressDesc = document.getElementById('progressDesc');

        if (progressFill) {
            const circumference = 2 * Math.PI * 45;
            const offset = circumference - (progress / 100) * circumference;
            progressFill.style.strokeDasharray = `${circumference}`;
            progressFill.style.strokeDashoffset = `${offset}`;
            progressFill.style.transition = 'stroke-dashoffset 1s ease-out';
        }

        if (progressText) {
            progressText.textContent = `${progress.toFixed(0)}%`;
        }

        if (progressDesc) {
            let description = '';
            if (progress >= 80) {
                description = '🎉 Excellent!  You\'re maintaining a very positive mood overall.Keep up the amazing work!';
            } else if (progress >= 60) {
                description = '😊 Good progress! Your overall wellbeing is on track.Continue with your positive habits.';
            } else if (progress >= 40) {
                description = '💪 Making progress.Keep focusing on activities and people that make you feel good.';
            } else {
                description = '💙 Take care of yourself.Remember that it\'s okay to ask for help and support when you need it.';
            }
            progressDesc.textContent = description;
        }
    }

    // ===================================
    // Summary Table
    // ===================================
    renderSummaryTable() {
        const tbody = document.getElementById('summaryTableBody');
        if (!tbody) return;

        const currentMetrics = this.calculateMetrics(this.filteredData);
        const previousMetrics = this.comparisonData.length > 0 ? this.calculateMetrics(this.comparisonData) : null;

        const metrics = [
            { name: 'Average Mood', current: currentMetrics.avgMood, previous: previousMetrics?.avgMood, unit: '/10' },
            { name: 'Average Energy', current: currentMetrics.avgEnergy, previous: previousMetrics?.avgEnergy, unit: '/10' },
            { name: 'Median Mood', current: currentMetrics.medianMood, previous: previousMetrics?.medianMood, unit: '/10' },
            { name: 'Positive Days', current: currentMetrics.positiveDays, previous: previousMetrics?.positiveDays, unit: ' days' },
            { name: 'Total Entries', current: currentMetrics.totalEntries, previous: previousMetrics?.totalEntries, unit: '' },
            { name: 'Mood Stability', current: currentMetrics.stability, previous: previousMetrics?.stability, unit: '/10' },
            { name: 'Consistency', current: currentMetrics.consistency, previous: previousMetrics?.consistency, unit: '%' }
        ];

        tbody.innerHTML = metrics.map(metric => {
            let changeHtml = '-';

            if (metric.previous !== null && metric.previous !== undefined) {
                const diff = metric.current - metric.previous;
                const percentage = metric.previous !== 0 ? ((diff / metric.previous) * 100).toFixed(1) : '0.0';

                let className = 'neutral';
                let icon = '−';

                if (diff > 0) {
                    className = 'positive';
                    icon = '↑';
                } else if (diff < 0) {
                    className = 'negative';
                    icon = '↓';
                }

                changeHtml = `
                    <span class="change-indicator ${className}">
                        ${icon} ${Math.abs(diff).toFixed(2)}${metric.unit} (${percentage}%)
                    </span>
                `;
            }

            return `
                <tr>
                    <td><strong>${metric.name}</strong></td>
                    <td>${metric.current.toFixed(2)}${metric.unit}</td>
                    <td>${metric.previous !== null && metric.previous !== undefined ? metric.previous.toFixed(2) + metric.unit : '-'}</td>
                    <td>${changeHtml}</td>
                </tr>
            `;
        }).join('');
    }

    calculateMetrics(data) {
        if (data.length === 0) {
            return {
                avgMood: 0,
                avgEnergy: 0,
                medianMood: 0,
                positiveDays: 0,
                totalEntries: 0,
                stability: 0,
                consistency: 0
            };
        }

        const moods = data.map(d => d.mood);
        const energies = data.map(d => d.energy);

        return {
            avgMood: this.calculateAverage(moods),
            avgEnergy: this.calculateAverage(energies),
            medianMood: this.calculateMedian(moods),
            positiveDays: data.filter(d => d.mood >= 7).length,
            totalEntries: data.length,
            stability: 10 - this.calculateStdDev(moods),
            consistency: this.calculateConsistency()
        };
    }

    // ===================================
    // Export Functions
    // ===================================
    exportData(format) {
        switch (format) {
            case 'pdf':
                this.exportAsPDF();
                break;
            case 'csv':
                this.exportAsCSV();
                break;
            case 'json':
                this.exportAsJSON();
                break;
            case 'image':
                this.exportAsImage();
                break;
        }
    }

    exportAsPDF() {
        window.print();
    }

    exportAsCSV() {
        const headers = ['Date', 'Time', 'Mood', 'Energy', 'Feelings', 'Activities', 'Note', 'Sleep Quality'];
        const rows = this.filteredData.map(entry => [
            entry.date,
            entry.time || '',
            entry.mood,
            entry.energy,
            (entry.feelings || []).join('; '),
            (entry.activities || []).join('; '),
            (entry.note || '').replace(/"/g, '""'),
            entry.sleepQuality || ''
        ]);

        let csv = headers.join(',') + '\n';
        rows.forEach(row => {
            csv += row.map(cell => `"${cell}"`).join(',') + '\n';
        });

        this.downloadFile(csv, 'mood-analytics-export.csv', 'text/csv');
    }

    exportAsJSON() {
        const exportData = {
            exportDate: new Date().toISOString(),
            timeRange: document.getElementById('timeRange')?.value || '30',
            totalEntries: this.filteredData.length,
            analytics: {
                averageMood: this.calculateAverage(this.filteredData.map(d => d.mood)),
                averageEnergy: this.calculateAverage(this.filteredData.map(d => d.energy)),
                medianMood: this.calculateMedian(this.filteredData.map(d => d.mood)),
                moodDistribution: this.getMoodDistribution(),
                streak: this.calculateStreak(this.moodData),
                consistency: this.calculateConsistency()
            },
            entries: this.filteredData
        };

        const json = JSON.stringify(exportData, null, 2);
        this.downloadFile(json, 'mood-analytics-export.json', 'application/json');
    }

    getMoodDistribution() {
        const dist = {
            'Excellent': 0,
            'Good': 0,
            'Okay': 0,
            'NotGreat': 0,
            'Bad': 0
        };

        this.filteredData.forEach(entry => {
            if (entry.mood >= 9) dist['Excellent']++;
            else if (entry.mood >= 7) dist['Good']++;
            else if (entry.mood >= 5) dist['Okay']++;
            else if (entry.mood >= 3) dist['NotGreat']++;
            else dist['Bad']++;
        });

        return dist;
    }

    exportAsImage() {
        alert('💡 Image Export Tip:\n\nUse your browser\'s screenshot functionality:\n\n• Windows: Press Windows + Shift + S\n• Mac: Press Cmd + Shift + 4\n• Chrome: Right-click and select "Capture screenshot"\n\nThis will capture your entire analytics dashboard as an image! ');
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }








    // ===================================
    // Chart: Energy Distribution
    // ===================================
    renderEnergyDistribution() {
        const canvas = document.getElementById('energyDistributionChart');
        if (!canvas) return;

        if (this.charts.has('energyDist')) {
            this.charts.get('energyDist').destroy();
        }

        const distribution = {
            'High (8-10)': 0,
            'Medium (4-7)': 0,
            'Low (1-3)': 0
        };

        this.filteredData.forEach(entry => {
            if (entry.energy >= 8) distribution['High (8-10)']++;
            else if (entry.energy >= 4) distribution['Medium (4-7)']++;
            else distribution['Low (1-3)']++;
        });

        const data = {
            labels: Object.keys(distribution),
            datasets: [{
                data: Object.values(distribution),
                backgroundColor: ['#FFD700', '#FFA500', '#FF6347'],
                borderColor: '#fff',
                borderWidth: 3
            }]
        };

        const totalDays = this.filteredData.length;

        const options = {
            ...this.defaultChartOptions,
            tooltip: {
                ...this.defaultChartOptions.tooltip,
                callbacks: {
                    title: (context) => {
                        if (context && context.length > 0) {
                            return context[0].label || '';
                        }
                        return '';
                    },
                    label: (context) => {
                        if (!context) return '';
                        const value = context.value !== undefined ? context.value : (context.parsed || 0);
                        const percentage = totalDays > 0 ? ((value / totalDays) * 100).toFixed(1) : 0;
                        return `${value} days (${percentage}%)`;
                    }
                }
            },
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: false,
                    showPercentage: true,
                    showValue: false,
                    textColor: '#ffffff',
                    textSize: 13,
                    textWeight: 'bold',
                    minPercentage: 5
                }
            }
        };

        try {
            const chart = new ChartFusionJS(canvas, options);
            chart.renderPieChart(data, options);
            this.charts.set('energyDist', chart);

            this.renderDistributionStats('energyDistStats', distribution);
        } catch (error) {
            console.error('Error rendering energy distribution chart:', error);
        }
    }

    // ===================================
    // Distribution Stats Helper
    // ===================================
    renderDistributionStats(elementId, distribution) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const total = Object.values(distribution).reduce((a, b) => a + b, 0);

        if (total === 0) {
            element.innerHTML = '<p class="empty-state">No data available.</p>';
            return;
        }

        element.innerHTML = Object.entries(distribution).map(([label, count]) => {
            const percentage = ((count / total) * 100).toFixed(1);
            return `
                <div class="dist-stat-item">
                    <span class="label">${label}</span>
                    <span class="value">${count}</span>
                    <small>(${percentage}%)</small>
                </div>
            `;
        }).join('');
    }



    // ===================================
    // All Helper/Utility Methods
    // ===================================

    // Distribution Stats (already added above)
    renderDistributionStats(elementId, distribution) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const total = Object.values(distribution).reduce((a, b) => a + b, 0);

        if (total === 0) {
            element.innerHTML = '<p class="empty-state">No data available.</p>';
            return;
        }

        element.innerHTML = Object.entries(distribution).map(([label, count]) => {
            const percentage = ((count / total) * 100).toFixed(1);
            return `
                <div class="dist-stat-item">
                    <span class="label">${label}</span>
                    <span class="value">${count}</span>
                    <small>(${percentage}%)</small>
                </div>
            `;
        }).join('');
    }

    // Organize Data By Week (for heatmap)
    organizeDataByWeek() {
        if (this.filteredData.length === 0) return [];

        const weeks = [];
        let currentWeek = new Array(7).fill(null);
        let dayIndex = new Date(this.filteredData[0].date).getDay();

        this.filteredData.forEach(entry => {
            const entryDay = new Date(entry.date).getDay();

            if (entryDay < dayIndex && dayIndex !== 0) {
                weeks.push([...currentWeek]);
                currentWeek = new Array(7).fill(null);
            }

            currentWeek[entryDay] = entry;
            dayIndex = entryDay;
        });

        if (currentWeek.some(d => d !== null)) {
            weeks.push(currentWeek);
        }

        return weeks;
    }

    // Statistical Methods
    calculateAverage(values) {
        if (!values || values.length === 0) return 0;
        return values.reduce((a, b) => a + b, 0) / values.length;
    }

    calculateMedian(values) {
        if (!values || values.length === 0) return 0;
        const sorted = [...values].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0
            ? (sorted[mid - 1] + sorted[mid]) / 2
            : sorted[mid];
    }

    calculateMode(values) {
        if (!values || values.length === 0) return 0;
        const frequency = {};
        let maxFreq = 0;
        let mode = values[0];

        values.forEach(val => {
            frequency[val] = (frequency[val] || 0) + 1;
            if (frequency[val] > maxFreq) {
                maxFreq = frequency[val];
                mode = val;
            }
        });

        return mode;
    }

    calculateStdDev(values) {
        if (!values || values.length === 0) return 0;
        const avg = this.calculateAverage(values);
        const squareDiffs = values.map(value => Math.pow(value - avg, 2));
        const avgSquareDiff = this.calculateAverage(squareDiffs);
        return Math.sqrt(avgSquareDiff);
    }

    calculateCorrelation(x, y) {
        if (!x || !y || x.length !== y.length || x.length === 0) return 0;

        const n = x.length;
        const sum_x = x.reduce((a, b) => a + b, 0);
        const sum_y = y.reduce((a, b) => a + b, 0);
        const sum_xy = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
        const sum_x2 = x.reduce((acc, xi) => acc + xi * xi, 0);
        const sum_y2 = y.reduce((acc, yi) => acc + yi * yi, 0);

        const numerator = n * sum_xy - sum_x * sum_y;
        const denominator = Math.sqrt((n * sum_x2 - sum_x * sum_x) * (n * sum_y2 - sum_y * sum_y));

        return denominator === 0 ? 0 : numerator / denominator;
    }

    calculateStreak(data) {
        if (!data || data.length === 0) return 0;

        const sortedData = [...data].sort((a, b) => new Date(b.date) - new Date(a.date));
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (const entry of sortedData) {
            const entryDate = new Date(entry.date);
            entryDate.setHours(0, 0, 0, 0);

            const daysDiff = Math.floor((currentDate - entryDate) / (1000 * 60 * 60 * 24));

            if (daysDiff === streak) {
                streak++;
            } else if (daysDiff > streak) {
                break;
            }
        }

        return streak;
    }

    calculateConsistency() {
        if (this.moodData.length === 0) return 0;

        const timeRangeValue = document.getElementById('timeRange')?.value || '30';
        const days = timeRangeValue === 'all' ? this.moodData.length : parseInt(timeRangeValue);

        return Math.min(Math.round((this.filteredData.length / days) * 100), 100);
    }

    calculateTrend() {
        if (this.filteredData.length < 2) return 0;

        const firstHalf = this.filteredData.slice(0, Math.floor(this.filteredData.length / 2));
        const secondHalf = this.filteredData.slice(Math.floor(this.filteredData.length / 2));

        const firstAvg = this.calculateAverage(firstHalf.map(d => d.mood));
        const secondAvg = this.calculateAverage(secondHalf.map(d => d.mood));

        return secondAvg - firstAvg;
    }

    calculateWeekendMood() {
        const weekendData = this.filteredData.filter(entry => {
            const day = new Date(entry.date).getDay();
            return day === 0 || day === 6;
        });

        return weekendData.length > 0 ? this.calculateAverage(weekendData.map(d => d.mood)) : 0;
    }

    calculateWeekdayMood() {
        const weekdayData = this.filteredData.filter(entry => {
            const day = new Date(entry.date).getDay();
            return day > 0 && day < 6;
        });

        return weekdayData.length > 0 ? this.calculateAverage(weekdayData.map(d => d.mood)) : 0;
    }

    getVolatilityLevel(volatility) {
        if (volatility < 1) return 'Low';
        if (volatility < 2) return 'Moderate';
        return 'High';
    }

    getConsistencyLevel(stdDev) {
        if (stdDev < 1.5) return 'Very Consistent';
        if (stdDev < 2.5) return 'Consistent';
        return 'Variable';
    }

    getCorrelationDescription(r) {
        const absR = Math.abs(r);
        let strength = '';

        if (absR >= 0.7) strength = 'Strong';
        else if (absR >= 0.4) strength = 'Moderate';
        else if (absR >= 0.2) strength = 'Weak';
        else strength = 'Very weak';

        const direction = r > 0 ? 'positive' : 'negative';

        return `${strength} ${direction} correlation between energy and mood`;
    }

    // Formatting Methods
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    formatChange(diff) {
        if (diff === 0) return '<span class="stat-change neutral">No change</span>';

        const sign = diff > 0 ? '+' : '';
        const className = diff > 0 ? 'positive' : 'negative';
        const icon = diff > 0 ? '↑' : '↓';

        return `<span class="stat-change ${className}">${icon} ${sign}${diff.toFixed(1)}</span>`;
    }

    // UI Helper Methods
    updateElement(id, content, isHTML = false) {
        const element = document.getElementById(id);
        if (element) {
            if (isHTML) {
                element.innerHTML = content;
            } else {
                element.textContent = content;
            }
        }
    }

    getMoodEmoji(mood) {
        if (mood >= 9) return '🌟';
        if (mood >= 7) return '😊';
        if (mood >= 5) return '😐';
        if (mood >= 3) return '😔';
        return '😢';
    }

    getFeelingEmoji(feeling) {
        return this.config.feelingEmojis[feeling] || '😐';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getRandomItems(array, count) {
        const shuffled = [...array].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    // Data Generation
    generateSampleData() {
        const sampleData = [];
        const today = new Date();

        const feelings = ['Happy', 'Calm', 'Energetic', 'Grateful', 'Anxious', 'Tired', 'Stressed', 'Peaceful', 'Confident', 'Worried', 'Content', 'Relaxed'];
        const activities = ['Exercise', 'Work', 'Social', 'Reading', 'Meditation', 'Shopping', 'Cooking', 'Gaming', 'Walking', 'Music', 'Movies', 'Sports'];

        for (let i = 89; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);

            let baseMood = 6;
            const dayOfWeek = date.getDay();

            if (dayOfWeek === 0 || dayOfWeek === 6) baseMood += 1.5;
            if (dayOfWeek === 1) baseMood -= 0.5;
            if (dayOfWeek === 5) baseMood += 1;

            const mood = Math.max(1, Math.min(10, Math.round(baseMood + (Math.random() * 4) - 2)));
            const energy = Math.max(1, Math.min(10, Math.round(mood + (Math.random() * 3) - 1.5)));

            sampleData.push({
                id: `sample-${i}`,
                date: date.toISOString().split('T')[0],
                time: `${8 + Math.floor(Math.random() * 14)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
                mood: mood,
                energy: energy,
                feelings: this.getRandomItems(feelings, 2),
                activities: this.getRandomItems(activities, 2),
                note: Math.random() > 0.7 ? 'Sample reflection note for mood tracking' : '',
                sleepQuality: Math.floor(Math.random() * 10) + 1,
                waterIntake: Math.floor(Math.random() * 10) + 1,
                exercise: Math.floor(Math.random() * 10) + 1,
                socialTime: Math.floor(Math.random() * 10) + 1
            });
        }

        return sampleData;
    }
}

// ===================================
// Initialize on DOM Load
// ===================================
let moodAnalytics;

document.addEventListener('DOMContentLoaded', () => {
    moodAnalytics = new MoodAnalyticsOverview();
});

// Export for global access
window.MoodAnalytics = {
    get instance() {
        return moodAnalytics;
    },
    refresh: () => moodAnalytics?.refresh(),
    export: (format) => moodAnalytics?.exportData(format)
};

console.log('%c ✨ Mood Analytics Overview Loaded Successfully!  ',
    'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 8px 16px; border-radius: 8px; font-weight: bold;');
