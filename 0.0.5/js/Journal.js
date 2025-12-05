class Journal {
    constructor() {
        this.journalEntries = [];

        this.currentPage = 1;
        this.entriesPerPage = 6;
        this.currentView = 'grid';
        this.currentFilters = {};

        this.filteredEntries = [...this.journalEntries];

        this.appSettings = {};


        this.entriesContainer = document.getElementById('entriesContainer');
        this.emptyState = document.getElementById('emptyState');



        this.moodFilter = document.getElementById('moodFilter');
        this.categoryFilter = document.getElementById('categoryFilter');
        this.dateRangeFilter = document.getElementById('dateRangeFilter');
        this.wordCountFilter = document.getElementById('wordCountFilter');
        this.imageFilter = document.getElementById('imageFilter');
        this.privacyFilter = document.getElementById('privacyFilter');
        this.sortFilter = document.getElementById('sortFilter');
        this.tagFilter = document.getElementById('tagFilter');
        this.customDateRange = document.getElementById('customDateRange');
        this.startDate = document.getElementById('startDate');
        this.endDate = document.getElementById('endDate');



        this.advancedSearchToggle = document.getElementById('advancedSearchToggle');
        this.advancedSearch = document.getElementById('advancedSearch');
        this.searchInput = document.getElementById('searchInput');
        this.searchClear = document.getElementById('searchClear');


        this.resultsCount = document.getElementById('resultsCount');
        this.filterInfo = document.getElementById('filterInfo');




        this.pagination = document.getElementById('pagination');
        this.prevPage = document.getElementById('prevPage');
        this.nextPage = document.getElementById('nextPage');
        this.pageInfo = document.getElementById('pageInfo');


        this.entriesPerPageSelect = document.getElementById('entriesPerPage');
        this.customEntriesInput = document.getElementById('customEntriesInput');


        // View buttons
        this.viewBtns = document.querySelectorAll('.view-btn');
    }

    async init() {
        await this.applyAppSettings();
        await this.refreshData();
        this.renderEntries();
        this.updatePagination();
        this.setupEventListeners();
    }

    async applyAppSettings() {
        this.appSettings = await LifeDash.AppDataManager.getSettings('journal');
        if (this.appSettings.currentView) {
            this.currentView = this.appSettings.currentView;
        }
        if (this.appSettings.entriesPerPage) {
            this.entriesPerPage = this.appSettings.entriesPerPage;
        }

    }

    async refreshData() {
        // 1.Get all journal entries from storage
        let entries = await LifeDash.JournalDataManager.getAll();
        // 2.For each entry, get images
        entries = await Promise.all(entries.map(async (entry) => {
            // Entry may have a list of imageReferences IDs
            let images = [];
            if (entry.imageReferences && entry.imageReferences.length > 0) {
                // Get images by IDs, limit first 5
                for (let i = 0; i < Math.min(entry.imageReferences.length, 5); i++) {
                    const imgId = entry.imageReferences[i];
                    try {
                        const imageObj = await LifeDash.ImageStorageManager.getImageById(imgId);
                        if (imageObj && imageObj.url) images.push(imageObj.url);
                    } catch { /* ignore failed image loads */ }
                }
            }
            entry.images = images; // attach images array to entry
            return entry;
        }));

        this.journalEntries = entries;
        this.filteredEntries = [...this.journalEntries];
        this.applyFilters();
        this.updateStats();
    }




    applyFilters() {
        let filtered = [...this.journalEntries];

        // Apply search filter
        if (this.currentFilters.search) {
            const query = this.currentFilters.search.toLowerCase();
            filtered = filtered.filter(entry =>
                entry.title.toLowerCase().includes(query) ||
                entry.content.toLowerCase().includes(query) ||
                (entry.tags && entry.tags.some(tag => tag.toLowerCase().includes(query)))
            );
        }

        // Apply mood filter
        if (this.currentFilters.mood) {
            filtered = filtered.filter(entry => entry.mood === this.currentFilters.mood);
        }

        // Apply category filter
        if (this.currentFilters.category) {
            filtered = filtered.filter(entry => entry.category === this.currentFilters.category);
        }

        // Apply date range filter
        if (this.currentFilters.dateRange) {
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
                filtered = filtered.filter(entry => {
                    const entryDate = new Date(entry.date);
                    return (!startDate || entryDate >= startDate) &&
                        (!endDate || entryDate <= endDate);
                });
            }
        }

        // Apply word count filter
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

        // Apply image filter
        if (this.currentFilters.image) {
            filtered = filtered.filter(entry => {
                const hasImages = (entry.images || 0) > 0;
                return this.currentFilters.image === 'yes' ? hasImages : !hasImages;
            });
        }

        // Apply privacy filter
        if (this.currentFilters.privacy) {
            filtered = filtered.filter(entry => entry.privacy === this.currentFilters.privacy);
        }

        // Apply tag filter
        if (this.currentFilters.tag) {
            const tagQuery = this.currentFilters.tag.toLowerCase();
            filtered = filtered.filter(entry =>
                entry.tags && entry.tags.some(tag => tag.toLowerCase().includes(tagQuery))
            );
        }

        // Apply sorting
        const sortBy = this.currentFilters.sort || 'date-desc';
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'date-asc':
                    return new Date(a.date) - new Date(b.date);
                case 'date-desc':
                    return new Date(b.date) - new Date(a.date);
                case 'title-asc':
                    return a.title.localeCompare(b.title);
                case 'title-desc':
                    return b.title.localeCompare(a.title);
                case 'word-count-asc':
                    return (a.wordCount || 0) - (b.wordCount || 0);
                case 'word-count-desc':
                    return (b.wordCount || 0) - (a.wordCount || 0);
                case 'mood':
                    return (a.mood || '').localeCompare(b.mood || '');
                case 'category':
                    return (a.category || '').localeCompare(b.category || '');
                default:
                    return new Date(b.date) - new Date(a.date);
            }
        });

        this.filteredEntries = filtered;
        this.currentPage = 1;
        this.renderEntries();
        this.updateResultsInfo();
        this.updatePagination();
    }

    clearAllFilters() {
        // Reset all filter inputs
        if (this.searchInput) this.searchInput.value = '';
        if (this.moodFilter) this.moodFilter.value = '';
        if (this.categoryFilter) this.categoryFilter.value = '';
        if (this.dateRangeFilter) this.dateRangeFilter.value = '';
        if (this.wordCountFilter) this.wordCountFilter.value = '';
        if (this.imageFilter) this.imageFilter.value = '';
        if (this.privacyFilter) this.privacyFilter.value = '';
        if (this.sortFilter) this.sortFilter.value = 'date-desc';
        if (this.tagFilter) this.tagFilter.value = '';
        if (this.startDate) this.startDate.value = '';
        if (this.endDate) this.endDate.value = '';
        if (this.customDateRange) this.customDateRange.style.display = 'none';
        if (this.searchClear) this.searchClear.style.display = 'none';

        this.currentFilters = {};
        this.applyFilters();
        this.saveFilters();

        ClassicToast.success('All filters cleared', 'success');
    }






    renderEntries() {
        if (!this.entriesContainer) return;

        const startIndex = (this.currentPage - 1) * this.entriesPerPage;
        const endIndex = this.entriesPerPage === this.filteredEntries.length ?
            this.filteredEntries.length :
            startIndex + this.entriesPerPage;
        const entriesToShow = this.filteredEntries.slice(startIndex, endIndex);

        if (entriesToShow.length === 0) {
            this.entriesContainer.style.display = 'none';
            if (this.emptyState) {
                this.emptyState.style.display = 'block';
                const emptyStateMessage = this.emptyState.querySelector('.empty-state-text');
                if (emptyStateMessage) {
                    emptyStateMessage.textContent = Object.keys(this.currentFilters).some(key => this.currentFilters[key]) ?
                        'No entries match your current filters. Try adjusting your search criteria.' :
                        'Start your journaling journey by creating your first entry';
                }
            }
            return;
        }

        this.entriesContainer.style.display = 'grid';
        if (this.emptyState) this.emptyState.style.display = 'none';

        this.entriesContainer.className = `entries-container ${this.currentView}-view`;
        this.entriesContainer.innerHTML = entriesToShow.map(entry => this.createEntryCard(entry)).join('');

        // ✅ Attach event listeners after rendering
        this.attachEntryEventListeners();
    }
    createEntryCard(entry) {
        const entryDate = new Date(entry.date);
        const formattedDate = LifeDash.formatDate(entryDate);
        const dayMonth = LifeDash.formatDayMonth(entryDate);
        const timeAgo = this.getTimeAgo(entryDate);

        const imageArray = Array.isArray(entry.images) ? entry.images : [];

        // Display up to 5 images randomly (if more than 5)
        const displayedImages = imageArray.length > 5
            ? imageArray.slice().sort(() => 0.5 - Math.random()).slice(0, 5)
            : imageArray;

        const imagesHtml = displayedImages.length
            ? `<div class="entry-image-list">
            ${displayedImages.map(url => `
                <div class="entry-image-thumb">
                    <img src="${url}" alt="Journal Image" loading="lazy" />
                </div>
            `).join('')}
            ${imageArray.length > 5
                ? `<div class="entry-image-more">+${imageArray.length - 5}</div>`
                : ''}
        </div>`
            : '';

        const imgRegex = /<img[^>]+src="([^">]+)"[^>]*>/g;
        const cleaned = entry.content.replace(imgRegex, "");



        return `
        <div class="entry-card" data-entry-id="${entry.id}">
                <div class="entry-header">
            <div class="entry-date">
                <div class="date-day">${dayMonth.day}</div>
                <div class="date-month">${dayMonth.month}</div>
            </div>
            <div class="entry-mood">${entry.mood || '😊'}</div>
        </div>
                <div class="entry-content">
            <h3 class="entry-title">${entry.title || ''}</h3>
            <p class="entry-preview">
                ${cleaned ? cleaned.substring(0, 150) : ''}
                ${cleaned && cleaned.length > 150 ? '...' : ''}
            </p>

        </div>
        ${imagesHtml}
                    <div class="entry-meta">
                <span class="entry-category">${entry.category || 'personal'}</span>
                <span>${entry.wordCount || 0} words</span>
                ${imageArray.length > 0 ? `<span>${imageArray.length} image${imageArray.length > 1 ? 's' : ''}</span>` : ''}
                <span>${timeAgo}</span>
            </div>
            ${entry.tags && entry.tags.length > 0 ? `
                <div class="entry-tags">
                    ${entry.tags.slice(0, 3).map(tag => `<span class="tag">#${tag}</span>`).join('')}
                    ${entry.tags.length > 3 ? `<span class="tag">+${entry.tags.length - 3}</span>` : ''}
                </div>
            ` : ""}
         <div class="entry-actions">
            <div class="entry-stats">
                <span>${formattedDate}</span>
            </div>
            <div class="action-buttons">
                <button class="action-btn" data-action="edit" data-entry-id="${entry.id}" title="Edit (Enter)">
                    <i class="ri-edit-line"></i>
                </button>
                <button class="action-btn" data-action="share" data-entry-id="${entry.id}" title="Share">
                    <i class="ri-share-line"></i>
                </button>
                <button class="action-btn" data-action="export" data-entry-id="${entry.id}" title="Export">
                    <i class="ri-download-line"></i>
                </button>
                <button class="action-btn delete" data-action="delete" data-entry-id="${entry.id}" title="Delete (Del)">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </div>
        </div>
    </div>`;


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





    async updateStats() {
        const stats = await LifeDash.JournalDataManager.getStats();

        console.log('Stats:', stats);

        // Update all stat elements
        const statElements = {
            totalEntries: stats.totalEntries,
            streakDays: stats.currentStreak,
            longestStreak: stats.longestStreak,
            totalWords: this.formatWordCount(stats.totalWords),
            avgMood: stats.averageMood,
            mostCommonMood: stats.mostCommonMood,
            totalImages: stats.totalImages,
            avgWritingTime: stats.avgWritingTime,
            uniqueTags: stats.uniqueTags,
            categoriesUsed: stats.categoriesUsed,
            totalWritingTime: stats.totalWritingTime
        };

        Object.keys(statElements).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = statElements[key];
            }
        });
    }
    calculateAvgWritingTime() {

        const writingTimes = this.journalEntries
            .map(e => typeof e.writingTimeMs === "number" ? e.writingTimeMs : 0)
            .filter(ms => ms > 0);

        if (writingTimes.length === 0) return '0m';

        const avgMs = Math.round(writingTimes.reduce((sum, ms) => sum + ms, 0) / writingTimes.length);

        const minutes = Math.floor(avgMs / 60000);
        const seconds = Math.floor((avgMs % 60000) / 1000);

        if (minutes > 0) {
            return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
        }
        return `${seconds}s`;
    }
    formatWordCount(count) {
        if (count >= 1000000) {
            return (count / 1000000).toFixed(1) + 'M';
        } else if (count >= 1000) {
            return (count / 1000).toFixed(1) + 'k';
        }
        return count.toString();
    }
    getTotalWritingTime() {
        const totalMs = this.journalEntries
            .map(e => typeof e.writingTimeMs === "number" ? e.writingTimeMs : 0)
            .reduce((sum, ms) => sum + ms, 0);

        const hours = Math.floor(totalMs / 3600000); // ms in an hour
        const minutes = Math.floor((totalMs % 3600000) / 60000);
        const seconds = Math.floor((totalMs % 60000) / 1000);

        let result = '';
        if (hours > 0) result += `${hours}h `;
        if (minutes > 0 || hours > 0) result += `${minutes}m `;
        result += `${seconds}s`;
        return result.trim();
    }





    setupEventListeners() {
        // Search
        if (this.searchInput) {
            this.searchInput.addEventListener('input', () => this.debounce(this.handleSearch(), 300));
            this.searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.clearSearch();
                }
            });
        }

        if (this.searchClear) {
            this.searchClear.addEventListener('click', () => this.clearSearch());
        }

        if (this.advancedSearchToggle) {
            this.advancedSearchToggle.addEventListener('click', () => this.toggleAdvancedSearch());
        }

        const viewBtns = document.querySelectorAll('.view-btn');
        viewBtns.forEach(btn => {
            btn.addEventListener('click', () => this.changeView(btn.dataset.view));
        });

        if (this.prevPage) {
            this.prevPage.addEventListener('click', () => this.changePage(this.currentPage - 1));
        }
        if (this.nextPage) {
            this.nextPage.addEventListener('click', () => this.changePage(this.currentPage + 1));
        }

        // Filter actions
        const clearFilters = document.getElementById('clearFilters');
        const applyFiltersBtn = document.getElementById('applyFilters');

        if (clearFilters) {
            clearFilters.addEventListener('click', () => this.clearAllFilters());
        }

        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => this.applyFilters());
        }

        // Filters
        const filterElements = [
            this.moodFilter, this.categoryFilter, this.dateRangeFilter,
            this.wordCountFilter, this.imageFilter, this.privacyFilter,
            this.sortFilter, this.tagFilter
        ];

        filterElements.forEach(element => {
            if (element) {
                element.addEventListener('change', () => this.handleFilterChange());
            }
        });

        if (this.dateRangeFilter) {
            this.dateRangeFilter.addEventListener('change', (e) => {
                this.customDateRange.style.display = e.target.value === 'custom' ? 'block' : 'none';
            });
        }

        if (this.startDate && this.endDate) {
            this.startDate.addEventListener('change', () => this.handleFilterChange());
            this.endDate.addEventListener('change', () => this.handleFilterChange());
        }

        // Entries per page
        if (this.entriesPerPageSelect) {
            this.entriesPerPageSelect.addEventListener('change', () => this.handleEntriesPerPageChange());
        }

        if (this.customEntriesInput) {
            this.customEntriesInput.addEventListener('input', () => {
                const customValue = parseInt(this.customEntriesInput.value, 10);
                if (!isNaN(customValue) && customValue > 0) {
                    this.entriesPerPage = customValue;
                    this.currentPage = 1;
                    this.renderEntries();
                    this.updatePagination();
                }
            });
        }

        // Modal close buttons
        const modalCloseButtons = document.querySelectorAll('.modal-close');
        modalCloseButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal);
            });
        });

        // Close modals on outside click
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeModal(modal);
            });
        });

        const keyboardShortcuts = document.getElementById('keyboardShortcuts');
        if (keyboardShortcuts) {
            keyboardShortcuts.addEventListener('click', () => this.showKeyboardShortcuts());
        }

        const settings = document.getElementById('settings');
        if (settings) {
            settings.addEventListener('click', () => this.showSettingsModal());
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
    handleSearch() {
        const query = this.searchInput ? this.searchInput.value.trim() : '';

        if (this.searchClear) {
            this.searchClear.style.display = query ? 'block' : 'none';
        }

        this.currentFilters.search = query;
        this.applyFilters();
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
                icon.className = isVisible ? 'ri-filter-3-line' : 'ri-filter-3-fill';
            }
        }
    }

    //! Save current filters to settings index db pending
    changeView(view) {
        this.currentView = view;

        // Update active button
        this.viewBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        this.renderEntries();
        LifeDash.LocalStorage.set('journalView', this.currentView);
    }


    openEntry(entryId) {
        window.location.href = `journal-editor.html?id=${entryId}`;
    }
    async handleEntryAction(action, entryId) {
        const entry = this.journalEntries.find(e => e.id == entryId);
        if (!entry) return;

        switch (action) {
            case 'edit':
                window.location.href = `journal-editor.html?id=${entryId}`;
                break;
            case 'share':
                this.shareEntry(entry);
                break;
            case 'export':
                this.exportSingleEntry(entry);
                break;
            case 'delete':
                await this.deleteEntry(entryId);
                break;
        }
    }
    shareEntry(entry) {
        if (navigator.share) {
            navigator.share({
                title: entry.title,
                text: entry.content.substring(0, 100) + '...',
                url: window.location.href
            });
        } else {
            const shareText = `${entry.title}\n\n${entry.content}`;
            navigator.clipboard.writeText(shareText).then(() => {
                ClassicToast.success('Entry copied to clipboard!', 'success');
            });
        }
    }
    exportSingleEntry(entry) {
        const tempEntries = this.journalEntries;
        this.journalEntries = [entry];

        // if (this.journalImportExport) {
        //     journalImportExport.showExportModal();
        // }

        setTimeout(() => {
            this.journalEntries = tempEntries;
        }, 1000);
    }
    async deleteEntry(entryId) {
        if (!confirm('Are you sure you want to delete this entry? This action cannot be undone.')) {
            return;
        }

        try {
            // ✅ Delete from database
            await LifeDash.JournalDataManager.delete(entryId);

            // ✅ Delete all associated versions
            await LifeDash.JournalVersionManager.deleteByEntryId(entryId);

            // ✅ Delete all associated images (they will auto-delete if no references remain)
            const images = await LifeDash.ImageStorageManager.getImagesByEntryId(entryId);
            for (const image of images) {
                await LifeDash.ImageStorageManager.removeReference(image.id, entryId);
            }

            // ✅ Refresh data and re-render
            await this.refreshData();

            // ✅ Re-attach event listeners after rendering
            this.attachEntryEventListeners();

            ClassicToast.success('Entry deleted successfully');

        } catch (error) {
            console.error('Error deleting entry:', error);
            ClassicToast.error('Error deleting entry');
        }
    }

    // ✅ NEW METHOD: Attach event listeners to entry cards
    attachEntryEventListeners() {
        const startIndex = (this.currentPage - 1) * this.entriesPerPage;
        const endIndex = this.entriesPerPage === this.filteredEntries.length ?
            this.filteredEntries.length :
            startIndex + this.entriesPerPage;
        const entriesToShow = this.filteredEntries.slice(startIndex, endIndex);

        // Add click listeners to entry cards
        const entryCards = this.entriesContainer.querySelectorAll('.entry-card');
        entryCards.forEach((card, index) => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.action-btn')) {
                    const entry = entriesToShow[index];
                    this.openEntry(entry.id);
                }
            });
        });

        // Add action button listeners
        const actionButtons = this.entriesContainer.querySelectorAll('.action-btn');
        actionButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                const entryId = btn.dataset.entryId;
                this.handleEntryAction(action, entryId);
            });
        });

        // Add animations
        entryCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 50}ms`;
            card.classList.add('slide-up');
        });
    }


    handleEntriesPerPageChange() {
        const value = this.entriesPerPageSelect.value;

        if (value === 'all') {
            this.entriesPerPage = this.filteredEntries.length;
            this.customEntriesInput.style.display = 'none'; // Hide input if it was visible
        } else if (value === 'custom') {
            // Show the custom input field
            this.customEntriesInput.style.display = 'inline-block';
            this.customEntriesInput.focus();
            return; // Wait for user to type a value — don’t update yet
        } else {
            // Normal predefined values like 6, 12, etc.
            this.entriesPerPage = parseInt(value, 10);
            this.customEntriesInput.style.display = 'none';
        }

        this.currentPage = 1;
        this.renderEntries();
        this.updatePagination();
    }
    handleFilterChange() {
        // Collect all filter values
        this.currentFilters = {
            search: this.searchInput ? this.searchInput.value.trim() : '',
            mood: this.moodFilter ? this.moodFilter.value : '',
            category: this.categoryFilter ? this.categoryFilter.value : '',
            dateRange: this.dateRangeFilter ? this.dateRangeFilter.value : '',
            wordCount: this.wordCountFilter ? this.wordCountFilter.value : '',
            image: this.imageFilter ? this.imageFilter.value : '',
            privacy: this.privacyFilter ? this.privacyFilter.value : '',
            sort: this.sortFilter ? this.sortFilter.value : 'date-desc',
            tag: this.tagFilter ? this.tagFilter.value.trim() : '',
            startDate: this.startDate ? this.startDate.value : '',
            endDate: this.endDate ? this.endDate.value : ''
        };

        this.applyFilters();
        this.saveFilters();
    }

    //! Save current filters to settings index db pending
    saveFilters() {
        LifeDash.LocalStorage.set('journalFilters', this.currentFilters);
    }





    updateResultsInfo() {
        if (this.resultsCount) {
            const count = this.filteredEntries.length;
            this.resultsCount.textContent = `${count} ${count === 1 ? 'entry' : 'entries'} found`;
        }

        if (this.filterInfo) {
            const activeFilters = Object.keys(this.currentFilters).filter(key => this.currentFilters[key]);
            if (activeFilters.length > 0) {
                this.filterInfo.textContent = `(${activeFilters.length} filter${activeFilters.length > 1 ? 's' : ''} active)`;
            } else {
                this.filterInfo.textContent = '';
            }
        }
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
            this.pageInfo.textContent = `Page ${this.currentPage} of ${totalPages} `;
        }
    }
    changePage(page) {
        const totalPages = Math.ceil(this.filteredEntries.length / this.entriesPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderEntries();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }



    // modules handlers
    showKeyboardShortcuts() {
        const modal = document.getElementById('shortcutsModal');
        if (modal) {
            this.showModal(modal);
        }
    }
    showSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            this.showModal(modal);
        }
    }
    // utiles
    showModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}
document.addEventListener('DOMContentLoaded', () => {
    new Journal().init();
});