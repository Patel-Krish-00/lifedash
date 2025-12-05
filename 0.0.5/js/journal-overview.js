class JournalOverview {
    constructor() {
        this.currentTimeRange = '30';
        this.currentFilters = {};
        this.analyticsData = {};
        this.goals = [];

        this.activityChartInstance = null;
        this.currentChartType = 'line';

        // Mood chart properties
        this.moodChartInstance = null;
        this.currentMoodChartType = 'doughnut';
        this.currentChartType = 'doughnut';

        this.timeRange = document.getElementById('timeRange');
        this.customDateRange = document.getElementById('customDateRange');
        this.startDate = document.getElementById('startDate');
        this.endDate = document.getElementById('endDate');
        this.applyDateRange = document.getElementById('applyDateRange');

        this.categoryFilter = document.getElementById('categoryFilter');
        this.moodFilter = document.getElementById('moodFilter');
        this.wordCountFilter = document.getElementById('wordCountFilter');
        this.tagFilter = document.getElementById('tagFilter');
        this.clearFilters = document.getElementById('clearFilters');
        this.applyFilters = document.getElementById('applyFilters');

        this.timeAnalysisType = document.getElementById('timeAnalysisType');
        this.heatmapPeriod = document.getElementById('heatmapPeriod');

        this.activityChartTypeSelect = document.getElementById('activityChartType');
        this.refreshActivityBtn = document.getElementById('refreshActivity');

        this.moodChartTypeSelect = document.getElementById('moodChartType');
        this.categoryChartTypeSelect = document.getElementById('categoryChartType');

        this.wordCloudSize = document.getElementById('wordCloudSize');
        this.recentEntriesCount = document.getElementById('recentEntriesCount');
    }

    async init() {
        this.setupEventListeners();
        await this.fetchAndRenderData();
    }

    setupEventListeners() {
        if (this.timeRange) {
            this.timeRange.addEventListener('change', async (e) => {
                this.currentTimeRange = e.target.value;
                if (this.currentTimeRange === 'custom') {
                    this.customDateRange.style.display = 'block';
                } else {
                    this.customDateRange.style.display = 'none';
                    await this.fetchAndRenderData();
                }
            });
        }

        if (this.applyDateRange) {
            this.applyDateRange.addEventListener('click', async () => {
                const start = this.startDate.value;
                const end = this.endDate.value;
                if (start && end) {
                    this.currentTimeRange = 'custom';
                    await this.fetchAndRenderData();
                } else {
                    alert('Please select both start and end dates.');
                }
            });
        }

        // Activity chart type selector
        if (this.activityChartTypeSelect) {
            this.activityChartTypeSelect.addEventListener('change', (e) => {
                const newType = e.target.value;
                if (newType !== this.currentChartType) {
                    this.currentChartType = newType;
                    this.switchChartType();
                }
            });
        }

        // Mood chart type selector
        if (this.moodChartTypeSelect) {
            this.moodChartTypeSelect.addEventListener('change', (e) => {
                const newType = e.target.value;
                if (newType !== this.currentMoodChartType) {
                    this.currentMoodChartType = newType;
                    this.switchMoodChartType();
                }
            });
        }

        if (this.categoryChartTypeSelect) {
            this.categoryChartTypeSelect.addEventListener('change', (e) => {
                const newType = e.target.value;

                if (newType !== this.currentChartType) {
                    this.currentChartType = newType;
                    this.switchCategoryChartType();
                }
            });
        }

        if (this.heatmapPeriod) {
            this.heatmapPeriod.addEventListener('change', () => this.renderHeatmap());
        }

        if (this.wordCloudSize) {
            this.wordCloudSize.addEventListener('change', () => this.renderWordCloud());
        }

        if (this.recentEntriesCount) {
            this.recentEntriesCount.addEventListener('change', () => this.renderRecentEntries());
        }

        if (this.refreshActivityBtn) {
            this.refreshActivityBtn.addEventListener('click', async () => {
                await this.fetchAndRenderData();
                ClassicToast.success('Chart refreshed');
            });
        }

        [this.categoryFilter, this.moodFilter, this.wordCountFilter, this.tagFilter].forEach(element => {
            if (element) {
                element.addEventListener('change', () => this.handleFilterChange());
            }
        });

        if (this.clearFilters) {
            this.clearFilters.addEventListener('click', () => this.clearAllFilters());
        }

        if (this.applyFilters) {
            this.applyFilters.addEventListener('click', () => this.applyCurrentFilters());
        }
    }

    async fetchAndRenderData() {
        await this.loadAnalyticsData();
        this.updateAllStats();
        this.renderAllCharts();
    }

    async loadAnalyticsData() {
        try {
            const allEntries = await LifeDash.JournalDataManager.getAll();
            const filterOptions = this.createFilterOptions();
            const filteredEntries = this.applyFiltersToEntries(allEntries);

            const stats = await LifeDash.JournalDataManager.getStats({
                ...filterOptions,
                entries: filteredEntries
            });

            this.analyticsData = this.generateAnalyticsData(filteredEntries, stats);

            this.populateFilterOptions(filteredEntries);

        } catch (error) {
            console.error('Error loading analytics data:', error);
            ClassicToast.error('Error loading analytics data');
        }
    }

    applyFiltersToEntries(entries) {
        let filtered = [...entries];

        if (this.currentTimeRange !== 'all') {
            const now = new Date();
            let startDate;

            if (this.currentTimeRange === 'custom') {
                const customStart = document.getElementById('startDate')?.value;
                const customEnd = document.getElementById('endDate')?.value;
                if (customStart) startDate = new Date(customStart);
                if (customEnd) {
                    const endDate = new Date(customEnd);
                    endDate.setHours(23, 59, 59, 999);
                    filtered = filtered.filter(entry => new Date(entry.date) <= endDate);
                }
            } else {
                const days = parseInt(this.currentTimeRange);
                startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
            }

            if (startDate) {
                filtered = filtered.filter(entry => new Date(entry.date) >= startDate);
            }
        }

        if (this.currentFilters.category) {
            filtered = filtered.filter(entry => entry.category === this.currentFilters.category);
        }

        if (this.currentFilters.mood) {
            filtered = filtered.filter(entry => entry.mood === this.currentFilters.mood);
        }

        if (this.currentFilters.wordCount) {
            filtered = filtered.filter(entry => {
                const wordCount = entry.wordCount || 0;
                switch (this.currentFilters.wordCount) {
                    case 'short': return wordCount < 100;
                    case 'medium': return wordCount >= 100 && wordCount <= 500;
                    case 'long': return wordCount > 500 && wordCount <= 1000;
                    case 'very-long': return wordCount > 1000;
                    default: return true;
                }
            });
        }

        if (this.currentFilters.tag) {
            const tagQuery = this.currentFilters.tag.toLowerCase();
            filtered = filtered.filter(entry =>
                entry.tags && entry.tags.some(tag => tag.toLowerCase().includes(tagQuery))
            );
        }

        return filtered;
    }

    createFilterOptions() {
        const options = {};

        if (this.currentTimeRange !== 'all') {
            const now = new Date();
            if (this.currentTimeRange === 'custom') {
                const customStart = document.getElementById('startDate')?.value;
                const customEnd = document.getElementById('endDate')?.value;
                if (customStart) options.startDate = customStart;
                if (customEnd) options.endDate = customEnd;
            } else {
                const days = parseInt(this.currentTimeRange);
                const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
                options.startDate = startDate.toISOString().split('T')[0];
            }
        }

        if (this.currentFilters.category) options.category = this.currentFilters.category;
        if (this.currentFilters.mood) options.mood = this.currentFilters.mood;
        if (this.currentFilters.tag) options.search = this.currentFilters.tag;

        return options;
    }

    generateAnalyticsData(entries, stats) {
        const activityData = this.generateActivityData(entries);
        const moodData = this.generateMoodData(entries, stats);
        const categoriesDistribution = this.generateCategoriesDistributionData(entries);
        const heatmapData = this.generateHeatmapData(entries);

        return { activityData, moodData, categoriesDistribution, heatmapData, stats, entries };
    }

    generateActivityData(entries) {
        const MAX_POINTS = 12;
        let days;

        if (this.currentTimeRange === 'all') {
            if (entries.length === 0) {
                days = 30;
            } else {
                const dates = entries.map(e => new Date(e.date).getTime());
                const minDate = Math.min(...dates);
                const maxDate = Math.max(...dates);
                days = Math.ceil((maxDate - minDate) / (24 * 60 * 60 * 1000)) + 1;
            }
        } else if (this.currentTimeRange === 'custom') {
            const start = this.startDate.value;
            const end = this.endDate.value;
            if (start && end) {
                const startDate = new Date(start);
                const endDate = new Date(end);
                days = Math.ceil((endDate - startDate) / (24 * 60 * 60 * 1000)) + 1;
            } else {
                days = 30;
            }
        } else {
            days = parseInt(this.currentTimeRange) || 30;
        }

        const pointsPerGroup = Math.ceil(days / MAX_POINTS);
        const actualPoints = Math.ceil(days / pointsPerGroup);

        const labels = [];
        const entryCounts = [];
        const wordCounts = [];
        const avgWordCounts = [];

        for (let i = actualPoints - 1; i >= 0; i--) {
            const endDate = new Date();
            endDate.setDate(endDate.getDate() - (i * pointsPerGroup));

            const startDate = new Date(endDate);
            startDate.setDate(startDate.getDate() - pointsPerGroup + 1);

            let label;
            if (pointsPerGroup === 1) {
                label = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            } else if (pointsPerGroup <= 7) {
                if (startDate.getMonth() === endDate.getMonth()) {
                    label = `${startDate.getDate()}-${endDate.getDate()} ${endDate.toLocaleDateString('en-US', { month: 'short' })}`;
                } else {
                    label = `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
                }
            } else if (pointsPerGroup <= 31) {
                label = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            } else {
                label = endDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            }

            labels.push(label);

            const periodEntries = entries.filter(entry => {
                const entryDate = new Date(entry.date);
                return entryDate >= startDate && entryDate <= endDate;
            });

            const periodWordCount = periodEntries.reduce((sum, entry) => sum + (entry.wordCount || 0), 0);
            const avgWords = periodEntries.length > 0 ? Math.round(periodWordCount / periodEntries.length) : 0;

            entryCounts.push(periodEntries.length);
            wordCounts.push(periodWordCount);
            avgWordCounts.push(avgWords);
        }

        return { labels, entryCounts, wordCounts, avgWordCounts };
    }
    generateMoodData(entries, stats) {
        // Mood emoji to name mapping
        const moodNames = {
            '😭': 'Crying',
            '😢': 'Sad',
            '😡': 'Frustrated',
            '😤': 'Angry',
            '😰': 'Anxious',
            '😱': 'Shocked',
            '🥺': 'Vulnerable',
            '😴': 'Tired',
            '🤔': 'Thoughtful',
            '😌': 'Peaceful',
            '😇': 'Grateful',
            '😎': 'Confident',
            '😊': 'Happy',
            '😍': 'Excited'
        };

        // Mood emoji to score mapping (for mood score calculation)
        const moodScores = {
            '😭': 1,
            '😢': 2,
            '😡': 3,
            '😤': 4,
            '😰': 3,
            '😱': 2,
            '🥺': 4,
            '😴': 5,
            '🤔': 6,
            '😌': 7,
            '😇': 8,
            '😎': 9,
            '😊': 9,
            '😍': 10
        };

        // Mood emoji to color mapping
        const moodColors = {
            '😭': '#3b82f6',  // Blue
            '😢': '#60a5fa',  // Light Blue
            '😡': '#ef4444',  // Red
            '😤': '#f87171',  // Light Red
            '😰': '#f59e0b',  // Amber
            '😱': '#fbbf24',  // Yellow
            '🥺': '#a78bfa',  // Purple
            '😴': '#8b5cf6',  // Violet
            '🤔': '#6366f1',  // Indigo
            '😌': '#10b981',  // Emerald
            '😇': '#34d399',  // Light Emerald
            '😎': '#14b8a6',  // Teal
            '😊': '#06b6d4',  // Cyan
            '😍': '#ec4899'   // Pink
        };

        const moodCounts = stats.moodCounts || {};

        // Prepare data for charts
        const labels = [];
        const data = [];
        const backgroundColors = [];

        // Sort by count (descending) and filter out moods with 0 count
        Object.entries(moodCounts)
            .filter(([mood, count]) => count > 0)
            .sort((a, b) => b[1] - a[1])
            .forEach(([mood, count]) => {
                labels.push(`${mood} ${moodNames[mood] || 'Unknown'}`);
                data.push(count);
                backgroundColors.push(moodColors[mood] || '#94a3b8');
            });

        // Calculate mood insights
        let mostCommonMood = '😊';
        let maxCount = 0;

        Object.entries(moodCounts).forEach(([mood, count]) => {
            if (count > maxCount) {
                maxCount = count;
                mostCommonMood = mood;
            }
        });

        // Calculate trending mood (last 7 days vs previous)
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
        const fourteenDaysAgo = new Date(now.getTime() - (14 * 24 * 60 * 60 * 1000));

        const recentEntries = entries.filter(e => new Date(e.date) >= sevenDaysAgo);
        const previousEntries = entries.filter(e => {
            const date = new Date(e.date);
            return date >= fourteenDaysAgo && date < sevenDaysAgo;
        });

        const recentMoodCounts = {};
        const previousMoodCounts = {};

        recentEntries.forEach(e => {
            recentMoodCounts[e.mood] = (recentMoodCounts[e.mood] || 0) + 1;
        });

        previousEntries.forEach(e => {
            previousMoodCounts[e.mood] = (previousMoodCounts[e.mood] || 0) + 1;
        });

        let trendingMood = mostCommonMood;
        let maxIncrease = 0;

        Object.keys(recentMoodCounts).forEach(mood => {
            const increase = recentMoodCounts[mood] - (previousMoodCounts[mood] || 0);
            if (increase > maxIncrease) {
                maxIncrease = increase;
                trendingMood = mood;
            }
        });

        // If no increase, use most recent mood
        if (maxIncrease === 0 && recentEntries.length > 0) {
            trendingMood = recentEntries[recentEntries.length - 1].mood;
        }

        // Calculate overall mood score
        let totalScore = 0;
        let totalEntries = 0;

        entries.forEach(entry => {
            const score = moodScores[entry.mood] || 5;
            totalScore += score;
            totalEntries++;
        });

        const averageMoodScore = totalEntries > 0 ? (totalScore / totalEntries).toFixed(1) : '5. 0';

        return {
            labels,
            data,
            backgroundColors,
            mostCommonMood,
            trendingMood,
            moodScore: averageMoodScore,
            totalEntries: entries.length
        };
    }
    generateCategoriesDistributionData(entries) {
        const categoryCounts = {};

        entries.forEach(entry => {
            const category = entry.category || 'Uncategorized';
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
        });

        const labels = [];
        const data = [];
        const backgroundColors = [];

        const colors = [
            '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
            '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
            '#6366f1', '#34d399'
        ];

        let colorIndex = 0;

        Object.entries(categoryCounts).forEach(([category, count]) => {
            labels.push(category);
            data.push(count);
            backgroundColors.push(colors[colorIndex % colors.length]);
            colorIndex++;
        });

        return { labels, data, backgroundColors };
    }
    generateHeatmapData(entries) {
        const period = this.heatmapPeriod?.value || 'year';
        const now = new Date();
        const data = {};

        if (period === 'year') {
            // Generate year heatmap (365 days)
            for (let i = 364; i >= 0; i--) {
                const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
                const dateStr = date.toISOString().split('T')[0];
                data[dateStr] = 0;
            }
        } else if (period === 'month') {
            // Generate month heatmap
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

            for (let d = new Date(startOfMonth); d <= endOfMonth; d.setDate(d.getDate() + 1)) {
                const dateStr = d.toISOString().split('T')[0];
                data[dateStr] = 0;
            }
        } else {
            // Generate week heatmap
            const startOfWeek = new Date(now.getTime() - now.getDay() * 24 * 60 * 60 * 1000);

            for (let i = 0; i < 7; i++) {
                const date = new Date(startOfWeek.getTime() + i * 24 * 60 * 60 * 1000);
                const dateStr = date.toISOString().split('T')[0];
                data[dateStr] = 0;
            }
        }

        // Count entries for each date
        entries.forEach(entry => {
            const dateStr = new Date(entry.date).toISOString().split('T')[0];
            if (data.hasOwnProperty(dateStr)) {
                data[dateStr]++;
            }
        });

        return data;
    }

    populateFilterOptions(entries) {
        const categories = [... new Set(entries.map(entry => entry.category).filter(Boolean))];
        if (this.categoryFilter) {
            this.categoryFilter.innerHTML = '<option value="">All Categories</option>' +
                categories.map(cat => `<option value="${cat}">${cat.charAt(0).toUpperCase() + cat.slice(1)}</option>`).join('');
        }
    }

    updateAllStats() {
        const stats = this.analyticsData.stats;
        const moodData = this.analyticsData.moodData;
        function formatNumber(num) {
            if (num >= 1000000) {
                return (num / 1000000).toFixed(1) + 'M';
            } else if (num >= 1000) {
                return (num / 1000).toFixed(1) + 'k';
            }
            return num.toString();
        }

        this.updateElement('quickTotalEntries', stats.totalEntries);
        this.updateElement('quickCurrentStreak', stats.currentStreak);
        this.updateElement('quickTotalWords', formatNumber(stats.totalWords));
        this.updateElement('quickAvgMood', stats.mostCommonMood);
        // Writing Metrics
        this.updateElement('totalEntries', stats.totalEntries || 0);
        this.updateElement('totalWords', stats.totalWords || 0);
        this.updateElement('avgWordsPerEntry', stats.averageWordsPerEntry || 0);

        // Streak & Consistency
        this.updateElement('currentStreak', `${stats.currentStreak || 0} days`);
        this.updateElement('longestStreak', `${stats.longestStreak || 0} days`);
        this.updateElement('consistencyScore', `${stats.consistencyScore || 0}%`);

        // Content & Organization
        this.updateElement('totalImages', stats.totalImages || 0);
        this.updateElement('uniqueTags', stats.uniqueTags || 0);
        this.updateElement('categoriesUsed', stats.categoriesUsed || 0);

        // Time & Mood
        this.updateElement('avgWritingTime', stats.avgWritingTime || '0s');
        this.updateElement('readingTime', `${stats.readingTime || 0}m`);
        this.updateElement('productiveDays', stats.productiveDays || 0);

        // Summary Stats
        this.updateElement('summaryMostMood', stats.mostCommonMood || '😊');
        this.updateElement('summaryAvgMood', stats.averageMood || '😊');
        this.updateElement('totalWritingTime', stats.totalWritingTime || '0s');

        // Update mood insights
        if (moodData) {
            const mostCommonMoodEl = document.getElementById('mostCommonMood');
            const trendingMoodEl = document.getElementById('trendingMood');
            const moodScoreEl = document.getElementById('moodScore');

            if (mostCommonMoodEl) mostCommonMoodEl.textContent = moodData.mostCommonMood;
            if (trendingMoodEl) trendingMoodEl.textContent = moodData.trendingMood;
            if (moodScoreEl) moodScoreEl.textContent = `${moodData.moodScore}/10`;
        }

        console.log('Stats updated:', stats);
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;

            // Add animation on update
            element.style.animation = 'none';
            setTimeout(() => {
                element.style.animation = 'countUp 0.5s ease-out';
            }, 10);
        }
    }

    async applyCurrentFilters() {
        await this.fetchAndRenderData();
        ClassicToast.success('Filters applied');
    }

    handleFilterChange() {
        this.currentFilters = {
            category: this.categoryFilter?.value || '',
            mood: this.moodFilter?.value || '',
            wordCount: this.wordCountFilter?.value || '',
            tag: this.tagFilter?.value || ''
        };
    }

    async clearAllFilters() {
        this.currentFilters = {};
        this.currentTimeRange = '30';

        if (this.timeRange) this.timeRange.value = '30';
        if (this.categoryFilter) this.categoryFilter.value = '';
        if (this.moodFilter) this.moodFilter.value = '';
        if (this.wordCountFilter) this.wordCountFilter.value = '';
        if (this.tagFilter) this.tagFilter.value = '';
        if (this.customDateRange) this.customDateRange.style.display = 'none';

        await this.fetchAndRenderData();
        ClassicToast.success('All filters cleared');
    }

    renderAllCharts() {
        this.renderActivityChart();
        this.renderMoodChart();
        this.renderCategoryDistributionChart();
        this.renderHeatmap();
        this.renderWordCloud();
        this.renderRecentEntries();
        this.renderAchievements();
        this.renderGoals();
    }

    switchChartType() {
        if (!this.activityChartInstance) {
            this.renderActivityChart();
            return;
        }

        const data = this.analyticsData.activityData;
        const chartData = this.prepareChartData(data);

        // Use the new updateChartType method - NO FLICKERING
        this.activityChartInstance.updateChartType(this.currentChartType, chartData);
    }
    switchMoodChartType() {
        if (!this.moodChartInstance) {
            this.renderMoodChart();
            return;
        }

        const moodData = this.analyticsData.moodData;

        if (!moodData || moodData.data.length === 0) {
            return;
        }

        const chartData = {
            labels: moodData.labels,
            datasets: [{
                label: 'Mood Distribution',
                data: moodData.data,
                backgroundColor: moodData.backgroundColors,
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        };

        // Different data structure for bar and radar charts
        if (this.currentMoodChartType === 'bar') {
            chartData.datasets[0].label = 'Mood Count';
            chartData.datasets[0].borderColor = moodData.backgroundColors;
        } else if (this.currentMoodChartType === 'radar') {
            chartData.datasets[0].backgroundColor = 'rgba(59, 130, 246, 0.2)';
            chartData.datasets[0].borderColor = '#3b82f6';
            chartData.datasets[0].pointBackgroundColor = moodData.backgroundColors;
            chartData.datasets[0].pointBorderColor = '#fff';
            chartData.datasets[0].pointRadius = 4;
        }

        this.moodChartInstance.updateChartType(this.currentMoodChartType, chartData);
    }
    switchCategoryChartType() {

        if (!this.categoryChartInstance) {
            this.renderCategoryDistributionChart();
            return;
        }
        const categoryData = this.analyticsData.categoriesDistribution;

        const chartData = {
            labels: categoryData.labels,
            datasets: [{
                label: 'Category Distribution',
                data: categoryData.data,
                backgroundColor: categoryData.backgroundColors,
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        };

        this.categoryChartInstance.updateChartType(this.currentChartType, chartData);
    }

    prepareChartData(data) {
        const datasets = [
            {
                label: "Entries",
                data: data.entryCounts,
                borderColor: "#3b82f6",
                backgroundColor: this.currentChartType === 'area'
                    ? "rgba(59, 130, 246, 0.3)"
                    : "rgba(59, 130, 246, 0.1)",
                borderWidth: 2,
                tension: 0.4,
                fill: this.currentChartType === 'area'
            },
            {
                label: "Total Words",
                data: data.wordCounts,
                borderColor: "#10b981",
                backgroundColor: this.currentChartType === 'area'
                    ? "rgba(16, 185, 129, 0.3)"
                    : "rgba(16, 185, 129, 0.1)",
                borderWidth: 2,
                tension: 0.4,
                fill: this.currentChartType === 'area'
            },
            {
                label: "Avg Words/Entry",
                data: data.avgWordCounts,
                borderColor: "#f59e0b",
                backgroundColor: this.currentChartType === 'area'
                    ? "rgba(245, 158, 11, 0.3)"
                    : "rgba(245, 158, 11, 0.1)",
                borderWidth: 2,
                tension: 0.4,
                fill: this.currentChartType === 'area'
            }
        ];

        return {
            labels: data.labels,
            datasets: datasets
        };
    }

    renderActivityChart() {
        const data = this.analyticsData.activityData;
        const activityChart = document.getElementById('activityChart');

        if (!activityChart || !data) return;

        const chartConfig = {
            width: activityChart.parentElement.clientWidth,
            height: activityChart.parentElement.clientHeight,
            title: { display: false },
            legend: { display: false, position: 'bottom' },
            animation: { duration: 1000, easing: 'easeInOutQuart' },

            // Enhanced tooltip configuration
            tooltip: {
                enabled: true,
                showAllDatasets: true,
                mode: 'index',
                intersect: false
            }
        };

        const chartData = this.prepareChartData(data);

        // Create instance only once
        if (!this.activityChartInstance) {
            this.activityChartInstance = new ChartFusionJS('activityChart', chartConfig);
        }

        // Render based on type
        switch (this.currentChartType) {
            case 'bar':
                this.activityChartInstance.renderBarChart(chartData);
                break;
            case 'area':
            case 'line':
            default:
                this.activityChartInstance.renderLineChart(chartData);
                break;
        }
    }

    renderMoodChart() {
        const moodData = this.analyticsData.moodData;
        const moodChart = document.getElementById('moodChart');

        if (!moodChart || !moodData || moodData.data.length === 0) {
            if (moodChart) {
                const ctx = moodChart.getContext('2d');
                ctx.clearRect(0, 0, moodChart.width, moodChart.height);
                ctx.font = '16px Arial';
                ctx.fillStyle = '#999';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('No mood data available', moodChart.width / 2, moodChart.height / 2);
            }
            return;
        }

        const chartConfig = {
            width: moodChart.parentElement.clientWidth,
            height: moodChart.parentElement.clientHeight,
            title: { display: false },
            layout: {
                padding: { top: 0, left: 0, right: 0, bottom: 0 }
            },
            legend: {
                display: false,
                position: 'bottom',
                labels: {
                    boxWidth: 12,
                    padding: 8,
                    font: { size: 11 }
                }
            },
            animation: { duration: 800, easing: 'easeInOutQuart' },
            tooltip: {
                enabled: true,
                showAllDatasets: false,
                mode: 'nearest',
                intersect: true,
                callbacks: {
                    label: (context) => {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = moodData.totalEntries;
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
                        return `${label}: ${value} entries (${percentage}%)`;
                    }
                }
            },

            // EMOJI LABELS CONFIGURATION
            plugins: {
                datalabels: {
                    display: true,
                    showEmoji: true,           // Show emoji icon
                    emojiSize: 15,             // Size of emoji (adjust as needed)
                }
            }
        };

        const chartData = {
            labels: moodData.labels,
            datasets: [{
                label: 'Mood Distribution',
                data: moodData.data,
                backgroundColor: moodData.backgroundColors,
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        };

        // Create instance only once
        if (!this.moodChartInstance) {
            this.moodChartInstance = new ChartFusionJS('moodChart', chartConfig);
        }

        // Render based on type
        switch (this.currentMoodChartType) {
            case 'pie':
                this.moodChartInstance.renderPieChart(chartData);
                break;
            case 'bar':
                const barChartData = {
                    labels: moodData.labels,
                    datasets: [{
                        label: 'Mood Count',
                        data: moodData.data,
                        backgroundColor: moodData.backgroundColors,
                        borderColor: moodData.backgroundColors,
                        borderWidth: 1
                    }]
                };
                this.moodChartInstance.renderBarChart(barChartData);
                break;
            case 'radar':
                const radarChartData = {
                    labels: moodData.labels,
                    datasets: [{
                        label: 'Mood Distribution',
                        data: moodData.data,
                        backgroundColor: 'rgba(59, 130, 246, 0.2)',
                        borderColor: '#3b82f6',
                        borderWidth: 2,
                        pointBackgroundColor: moodData.backgroundColors,
                        pointBorderColor: '#fff',
                        pointRadius: 4
                    }]
                };
                this.moodChartInstance.renderRadarChart(radarChartData);
                break;
            case 'doughnut':
            default:
                this.moodChartInstance.renderDoughnutChart(chartData);
                break;
        }
    }

    renderCategoryDistributionChart() {
        const categoryData = this.analyticsData.categoriesDistribution;
        const categoryChart = document.getElementById('categoryChart');

        if (!categoryChart || !categoryData || categoryData.data.length === 0) return;

        const chartConfig = {
            width: categoryChart.parentElement.clientWidth,
            height: categoryChart.parentElement.clientHeight,
            title: { display: false },
            legend: { display: false, position: 'bottom' },
            animation: { duration: 800, easing: 'easeInOutQuart' },
            tooltip: {
                enabled: true,
                showAllDatasets: false,
                mode: 'nearest',
                intersect: true,
                callbacks: {
                    label: (context) => {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = categoryData.data.reduce((sum, val) => sum + val, 0);
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
                        return `${label}: ${value} entries (${percentage}%)`;
                    }
                }
            }
        };

        const chartData = {
            labels: categoryData.labels,
            datasets: [{
                label: 'Category Distribution',
                data: categoryData.data,
                backgroundColor: categoryData.backgroundColors,
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        };

        // Create instance only once
        if (!this.categoryChartInstance) {
            this.categoryChartInstance = new ChartFusionJS('categoryChart', chartConfig);
        }

        // this.categoryChartInstance.renderDoughnutChart(chartData);

        switch (this.currentChartType) {
            case 'pie':
                this.categoryChartInstance.renderPieChart(chartData);
                break;
            case 'bar':
                this.categoryChartInstance.renderBarChart(chartData);
                break;
            case 'polarArea':
                this.categoryChartInstance.renderPolarAreaChart(chartData);
                break;
            case 'doughnut':
            default:
                this.categoryChartInstance.renderDoughnutChart(chartData);
                break;
        }


        this.updateCategoryList(categoryData.labels, categoryData.data, categoryData.backgroundColors);
    }

    renderHeatmap() {
        const container = document.getElementById('heatmapContainer');
        if (!container || !this.analyticsData.heatmapData) return;

        const period = this.heatmapPeriod?.value || 'year';
        const data = this.analyticsData.heatmapData;

        container.innerHTML = '';

        const wrapper = document.createElement('div');
        wrapper.className = 'heatmap-wrapper';

        if (period === 'month') {
            this.renderMonthHeatmap(wrapper, data);
        } else if (period === 'week') {
            this.renderWeekHeatmap(wrapper, data);
        } else {
            this.renderYearHeatmap(wrapper, data);
        }

        container.appendChild(wrapper);
    }
    renderMonthHeatmap(wrapper, data) {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        // Get first and last day of month
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        // Month and year header
        const header = document.createElement('div');
        header.style.cssText = 'font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 16px; text-align: center;';
        header.textContent = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        wrapper.appendChild(header);

        // Day labels
        const weekLabels = document.createElement('div');
        weekLabels.className = 'heatmap-week-labels';
        ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].forEach(day => {
            const label = document.createElement('div');
            label.className = 'heatmap-week-label';
            label.textContent = day;
            weekLabels.appendChild(label);
        });
        wrapper.appendChild(weekLabels);

        // Create grid
        const grid = document.createElement('div');
        grid.className = 'heatmap-grid heatmap-month';

        // Add empty cells for days before month starts
        const startDay = firstDay.getDay();
        for (let i = 0; i < startDay; i++) {
            const cell = document.createElement('div');
            cell.className = 'heatmap-cell empty';
            grid.appendChild(cell);
        }

        // Add cells for each day of the month
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            const count = data[dateStr] || 0;

            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';

            // Add day number
            const dayNum = document.createElement('div');
            dayNum.textContent = day;
            dayNum.style.cssText = 'font-size: 16px; font-weight: 700;';
            cell.appendChild(dayNum);

            // Add entry count if > 0
            if (count > 0) {
                const level = Math.min(Math.ceil(count / 2), 4);
                cell.classList.add(`level-${level}`);

                const countBadge = document.createElement('div');
                countBadge.className = 'heatmap-count';
                countBadge.textContent = `${count} ${count === 1 ? 'entry' : 'entries'}`;
                countBadge.style.cssText = 'font-size: 10px; margin-top: 4px; opacity: 0.9;';
                cell.appendChild(countBadge);
            }

            const formattedDate = date.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
            cell.title = `${formattedDate}\n${count} ${count === 1 ? 'entry' : 'entries'}`;

            // Highlight today
            if (date.toDateString() === now.toDateString()) {
                cell.classList.add('today');
            }

            grid.appendChild(cell);
        }

        wrapper.appendChild(grid);
    }
    renderWeekHeatmap(wrapper, data) {
        const now = new Date();
        const startOfWeek = new Date(now.getTime() - now.getDay() * 24 * 60 * 60 * 1000);

        // Week header
        const header = document.createElement('div');
        header.style.cssText = 'font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 16px; text-align: center;';
        const weekEnd = new Date(startOfWeek.getTime() + 6 * 24 * 60 * 60 * 1000);
        header.textContent = `Week of ${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
        wrapper.appendChild(header);

        // Day labels
        const weekLabels = document.createElement('div');
        weekLabels.className = 'heatmap-week-labels';

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        for (let i = 0; i < 7; i++) {
            const label = document.createElement('div');
            label.className = 'heatmap-week-label';
            const date = new Date(startOfWeek.getTime() + i * 24 * 60 * 60 * 1000);
            label.innerHTML = `${dayNames[i]}<br><span style="font-size: 11px; opacity: 0.7;">${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>`;
            weekLabels.appendChild(label);
        }
        wrapper.appendChild(weekLabels);

        // Create grid
        const grid = document.createElement('div');
        grid.className = 'heatmap-grid heatmap-week';

        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek.getTime() + i * 24 * 60 * 60 * 1000);
            const dateStr = date.toISOString().split('T')[0];
            const count = data[dateStr] || 0;

            const cell = document.createElement('div');
            cell.className = 'heatmap-cell';

            // Add entry count
            const countNum = document.createElement('div');
            countNum.className = 'heatmap-count';
            countNum.textContent = count || '0';
            countNum.style.fontSize = '32px';
            cell.appendChild(countNum);

            const countLabel = document.createElement('div');
            countLabel.textContent = count === 1 ? 'entry' : 'entries';
            countLabel.style.cssText = 'font-size: 12px; opacity: 0.8;';
            cell.appendChild(countLabel);

            if (count > 0) {
                const level = Math.min(Math.ceil(count / 2), 4);
                cell.classList.add(`level-${level}`);
            }

            const formattedDate = date.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
            cell.title = `${formattedDate}\n${count} ${count === 1 ? 'entry' : 'entries'}`;

            // Highlight today
            if (date.toDateString() === now.toDateString()) {
                cell.style.border = '3px solid #6366f1';
                cell.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.2)';
            }

            grid.appendChild(cell);
        }

        wrapper.appendChild(grid);
    }
    renderYearHeatmap(wrapper, data) {
        // Month labels
        const monthLabels = document.createElement('div');
        monthLabels.className = 'heatmap-month-labels';

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const now = new Date();
        const sortedDates = Object.keys(data).sort();

        if (sortedDates.length > 0) {
            const firstDate = new Date(sortedDates[0]);
            let currentMonth = firstDate.getMonth();
            let weekCount = 0;

            // Calculate which weeks have month labels
            const monthPositions = [];
            sortedDates.forEach((dateStr, index) => {
                const date = new Date(dateStr);
                const dayOfWeek = date.getDay();

                if (dayOfWeek === 0 || index === 0) {
                    if (date.getMonth() !== currentMonth || index === 0) {
                        monthPositions.push({
                            month: date.getMonth(),
                            week: weekCount
                        });
                        currentMonth = date.getMonth();
                    }
                    weekCount++;
                }
            });

            // Create month labels
            monthPositions.forEach(pos => {
                const label = document.createElement('div');
                label.className = 'heatmap-month-label';
                label.textContent = months[pos.month];
                label.style.width = '60px';
                monthLabels.appendChild(label);
            });
        }

        wrapper.appendChild(monthLabels);

        // Year grid with day labels
        const yearWrapper = document.createElement('div');
        yearWrapper.className = 'heatmap-year-wrapper';

        // Day labels (Mon, Wed, Fri)
        const dayLabels = document.createElement('div');
        dayLabels.className = 'heatmap-day-labels';

        const dayNames = ['', 'Mon', '', 'Wed', '', 'Fri', ''];
        dayNames.forEach(day => {
            const label = document.createElement('div');
            label.className = 'heatmap-day-label';
            label.textContent = day;
            dayLabels.appendChild(label);
        });

        yearWrapper.appendChild(dayLabels);

        // Create grid
        const grid = document.createElement('div');
        grid.className = 'heatmap-grid heatmap-year';

        // Group by weeks
        const weeks = [];
        let currentWeek = [];
        let lastDayOfWeek = -1;

        sortedDates.forEach(dateStr => {
            const date = new Date(dateStr);
            const dayOfWeek = date.getDay();

            // Start new week on Sunday
            if (dayOfWeek === 0 && currentWeek.length > 0) {
                // Fill remaining days if week is incomplete
                while (currentWeek.length < 7) {
                    currentWeek.push(null);
                }
                weeks.push(currentWeek);
                currentWeek = [];
            }

            // Add empty cells if we skip days
            if (currentWeek.length === 0 && dayOfWeek !== 0) {
                for (let i = 0; i < dayOfWeek; i++) {
                    currentWeek.push(null);
                }
            }

            currentWeek.push(dateStr);
        });

        // Add last week
        if (currentWeek.length > 0) {
            while (currentWeek.length < 7) {
                currentWeek.push(null);
            }
            weeks.push(currentWeek);
        }

        // Render cells
        weeks.forEach(week => {
            week.forEach(dateStr => {
                const cell = document.createElement('div');
                cell.className = 'heatmap-cell';

                if (dateStr) {
                    const count = data[dateStr] || 0;

                    if (count > 0) {
                        const level = Math.min(Math.ceil(count / 2), 4);
                        cell.classList.add(`level-${level}`);
                    }

                    const date = new Date(dateStr);
                    const formattedDate = date.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                    });

                    cell.title = `${formattedDate}\n${count} ${count === 1 ? 'entry' : 'entries'}`;
                } else {
                    cell.style.background = 'transparent';
                    cell.style.cursor = 'default';
                }

                grid.appendChild(cell);
            });
        });

        yearWrapper.appendChild(grid);
        wrapper.appendChild(yearWrapper);
    }

    renderWordCloud() {
        const container = document.getElementById('wordCloud');

        if (!container || !this.analyticsData.entries) return;

        const size = parseInt(this.wordCloudSize?.value || '50');
        const wordFreq = this.calculateWordFrequency(this.analyticsData.entries, size);



        container.innerHTML = '';

        if (wordFreq.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6b7280;">No words to display</p>';
            return;
        }

        const maxFreq = wordFreq[0].count;
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'];

        wordFreq.forEach((word, index) => {
            const span = document.createElement('span');
            span.className = 'word';
            span.textContent = word.text;

            const fontSize = Math.max(12, Math.min(32, (word.count / maxFreq) * 24 + 12));
            const color = colors[index % colors.length];

            span.style.fontSize = `${fontSize}px`;
            span.style.color = color;

            span.addEventListener('click', () => {
                ClassicToast.show('info', { message: `"${word.text}" appears ${word.count} times` });
            });

            container.appendChild(span);
        });
    }
    calculateWordFrequency(entries, limit) {
        const wordCount = {};
        const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'was', 'are', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that', 'these', 'those']);

        entries.forEach(entry => {
            const words = entry.content.toLowerCase()
                .replace(/[^\w\s]/g, '')
                .split(/\s+/)
                .filter(word => word.length > 2 && !commonWords.has(word));

            words.forEach(word => {
                wordCount[word] = (wordCount[word] || 0) + 1;
            });
        });

        return Object.entries(wordCount)
            .sort(([, a], [, b]) => b - a)
            .slice(0, limit)
            .map(([text, count]) => ({ text, count }));
    }


    renderRecentEntries() {
        const container = document.getElementById('recentEntries');
        if (!container || !this.analyticsData.entries) return;

        const count = parseInt(this.recentEntriesCount?.value || '5');
        const recentEntries = this.analyticsData.entries
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, count);

        container.innerHTML = '';

        if (recentEntries.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6b7280;">No entries found</p>';
            return;
        }

        recentEntries.forEach(entry => {
            const entryDiv = document.createElement('div');
            entryDiv.className = 'entry-preview';
            entryDiv.innerHTML = this.createEntryPreviewHTML(entry);

            entryDiv.addEventListener('click', () => {
                window.location.href = `journal-editor.html?id=${entry.id}`;
            });

            container.appendChild(entryDiv);
        });
    }
    createEntryPreviewHTML(entry) {
        const entryDate = new Date(entry.date);
        const dayMonth = {
            day: entryDate.getDate(),
            month: entryDate.toLocaleDateString('en-US', { month: 'short' })
        };

        return `
            <div class="entry-date">
                <div class="date-day">${dayMonth.day}</div>
                <div class="date-month">${dayMonth.month}</div>
            </div>
            <div class="entry-content">
                <h4>${entry.title}</h4>
                <p>${entry.content.substring(0, 120)}${entry.content.length > 120 ? '...' : ''}</p>
                <div class="entry-meta">
                    <span class="entry-mood">${entry.mood || '😊'}</span>
                    <span class="entry-category">${entry.category || 'personal'}</span>
                    <span class="entry-words">${entry.wordCount || 0} words</span>
                </div>
            </div>
            <div class="entry-actions">
                <button class="entry-action-btn" title="Edit">
                    <i class="ri-edit-line"></i>
                </button>
                <button class="entry-action-btn" title="Share">
                    <i class="ri-share-line"></i>
                </button>
            </div>
        `;
    }

    renderAchievements() {
        const container = document.getElementById('achievements');
        if (!container) return;

        const achievements = this.calculateAchievements(this.analyticsData.stats);

        container.innerHTML = '';

        achievements.forEach(achievement => {
            const achievementDiv = document.createElement('div');
            achievementDiv.className = `achievement ${achievement.earned ? 'earned' : ''}`;
            achievementDiv.innerHTML = `
                <div class="achievement-icon">
                    <i class="${achievement.icon}"></i>
                </div>
                <div class="achievement-info">
                    <h4>${achievement.title}</h4>
                    <p>${achievement.description}</p>
                </div>
            `;
            container.appendChild(achievementDiv);
        });
    }
    calculateAchievements(stats) {
        return [
            {
                title: 'First Steps',
                description: 'Write your first journal entry',
                icon: 'ri-edit-line',
                earned: stats.totalEntries >= 1
            },
            {
                title: 'Week Warrior',
                description: 'Write for 7 consecutive days',
                icon: 'ri-fire-line',
                earned: stats.streak >= 7
            },
            {
                title: 'Prolific Writer',
                description: 'Write 10,000 words total',
                icon: 'ri-book-2-line',
                earned: stats.totalWords >= 10000
            },
            {
                title: 'Monthly Master',
                description: 'Write for 30 consecutive days',
                icon: 'ri-calendar-check-line',
                earned: stats.streak >= 30
            },
            {
                title: 'Mood Tracker',
                description: 'Record 5 different moods',
                icon: 'ri-emotion-line',
                earned: Object.keys(stats.moodCounts).length >= 5
            },
            {
                title: 'Category Explorer',
                description: 'Use 5 different categories',
                icon: 'ri-folder-line',
                earned: Object.keys(stats.categoryCounts).length >= 5
            },
            {
                title: 'Tag Master',
                description: 'Create 100 unique tags',
                icon: 'ri-hashtag',
                earned: stats.uniqueTags >= 100
            },
            {
                title: 'Visual Storyteller',
                description: 'Add 50 images to entries',
                icon: 'ri-image-line',
                earned: stats.totalImages >= 50
            }
        ];
    }



    renderGoals() {
        const container = document.getElementById('goalsList');
        if (!container) return;

        container.innerHTML = '';

        if (this.goals.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6b7280; font-size: 0.875rem;">No goals set. Click the + button to add a goal.</p>';
            return;
        }

        this.goals.forEach(goal => {
            const progress = this.calculateGoalProgress(goal, this.analyticsData.stats);
            const goalDiv = document.createElement('div');
            goalDiv.className = 'goal-item';
            goalDiv.innerHTML = `
                <div class="goal-title">${goal.title}</div>
                <div class="goal-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress.percentage}%"></div>
                    </div>
                    <div class="progress-text">${progress.current}/${progress.target}</div>
                </div>
                <div class="goal-deadline">Due: ${new Date(goal.deadline).toLocaleDateString()}</div>
            `;
            container.appendChild(goalDiv);
        });
    }
    calculateGoalProgress(goal, stats) {
        let current = 0;
        const target = goal.target;

        switch (goal.type) {
            case 'entries':
                current = stats.totalEntries;
                break;
            case 'words':
                current = stats.totalWords;
                break;
            case 'streak':
                current = stats.streak;
                break;
            case 'frequency':
                current = stats.consistencyScore;
                break;
        }

        const percentage = Math.min((current / target) * 100, 100);

        return { current, target, percentage };
    }



    updateCategoryList(labels, counts, colors) {
        const container = document.getElementById('categoryList');
        if (!container) return;

        container.innerHTML = '';

        labels.forEach((label, index) => {
            const item = document.createElement('div');
            item.className = 'category-item';
            item.innerHTML = `
                <div class="category-info">
                    <span class="category-color" style="background: ${colors[index]};"></span>
                    <span class="category-name">${label.charAt(0).toUpperCase() + label.slice(1)}</span>
                </div>
                <span class="category-count">${counts[index]}</span>
            `;
            container.appendChild(item);
        });
    }

}

document.addEventListener("DOMContentLoaded", () => {
    const journalOverview = new JournalOverview();
    journalOverview.init();
});