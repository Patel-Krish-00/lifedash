//! Common JavaScript functionality across all pages
import { toastManagerClass } from './utils/toastManager.js';


//$ toast code
const toastManager = new toastManagerClass();

window.ClassicToast = {
    show: (type, options) => toastManager.show(type, options),
    info: (msg, opts) => toastManager.show('info', { ...opts, message: msg }),
    success: (msg, opts) => toastManager.show('success', { ...opts, message: msg }),
    warning: (msg, opts) => toastManager.show('warning', { ...opts, message: msg }),
    error: (msg, opts) => toastManager.show('error', { ...opts, message: msg }),
    neutral: (msg, opts) => toastManager.show('neutral', { ...opts, message: msg }),
    clear: () => toastManager.clearAll(),
    showAll: (duration) => toastManager.showAll(duration)
};



//$ local storege
const LocalStorage = {
    set: function (key, value) {
        try {
            const serialized = JSON.stringify(value);
            if (serialized.length > 5242880) {
                console.warn('Warning: Item size exceeds 5MB, may cause storage issues');
            }
            localStorage.setItem(key, serialized);
            return { success: true, error: null };
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                console.error('Storage quota exceeded');
                return { success: false, error: 'QUOTA_EXCEEDED' };
            }
            console.error('Error saving to localStorage:', e);
            return { success: false, error: e.message };
        }
    },

    get: function (key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error('Error reading from localStorage:', e);
            return defaultValue;
        }
    },

    remove: function (key) {
        try {
            localStorage.removeItem(key);
            return { success: true, error: null };
        } catch (e) {
            console.error('Error removing from localStorage:', e);
            return { success: false, error: e.message };
        }
    },

    has: function (key) {
        return localStorage.getItem(key) !== null;
    },

    clear: function () {
        try {
            localStorage.clear();
            return { success: true, error: null };
        } catch (e) {
            console.error('Error clearing localStorage:', e);
            return { success: false, error: e.message };
        }
    },

    keys: function () {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            keys.push(localStorage.key(i));
        }
        return keys;
    },

    size: function () {
        return localStorage.length;
    },

    getAll: function () {
        const data = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            data[key] = this.get(key);
        }
        return data;
    },

    setMultiple: function (items) {
        const results = {};
        for (const [key, value] of Object.entries(items)) {
            results[key] = this.set(key, value);
        }
        return results;
    },

    removeMultiple: function (keys) {
        const results = {};
        for (const key of keys) {
            results[key] = this.remove(key);
        }
        return results;
    },

    getStorageInfo: function () {
        let totalSize = 0;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const item = localStorage.getItem(key);
            totalSize += key.length + item.length;
        }

        const estimatedLimit = 5242880;
        const usedPercentage = ((totalSize / estimatedLimit) * 100).toFixed(2);

        return {
            totalItems: localStorage.length,
            totalSize: totalSize,
            totalSizeKB: (totalSize / 1024).toFixed(2),
            totalSizeMB: (totalSize / 1048576).toFixed(2),
            estimatedLimit: estimatedLimit,
            estimatedLimitMB: (estimatedLimit / 1048576).toFixed(2),
            usedPercentage: usedPercentage
        };
    },

    filter: function (predicate) {
        const results = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const value = this.get(key);
            if (predicate(key, value)) {
                results[key] = value;
            }
        }
        return results;
    },

    findByKey: function (searchTerm) {
        const results = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.includes(searchTerm)) {
                results[key] = this.get(key);
            }
        }
        return results;
    },

    export: function () {
        const data = this.getAll();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        return {
            blob: blob,
            url: URL.createObjectURL(blob),
            data: data
        };
    },

    import: function (jsonData) {
        try {
            const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
            return this.setMultiple(data);
        } catch (e) {
            console.error('Error importing data:', e);
            return { success: false, error: e.message };
        }
    },

    watch: function (key, callback) {
        window.addEventListener('storage', (e) => {
            if (e.key === key || key === null) {
                callback({
                    key: e.key,
                    oldValue: e.oldValue ? JSON.parse(e.oldValue) : null,
                    newValue: e.newValue ? JSON.parse(e.newValue) : null,
                    url: e.url
                });
            }
        });
    },

    namespace: function (prefix) {
        return {
            set: (key, value) => this.set(`${prefix}:${key}`, value),
            get: (key, defaultValue) => this.get(`${prefix}:${key}`, defaultValue),
            remove: (key) => this.remove(`${prefix}:${key}`),
            has: (key) => this.has(`${prefix}:${key}`),
            keys: () => this.keys().filter(k => k.startsWith(`${prefix}:`)).map(k => k.substring(prefix.length + 1)),
            clear: () => {
                const keys = this.keys().filter(k => k.startsWith(`${prefix}:`));
                return this.removeMultiple(keys);
            }
        };
    },

    setWithExpiry: function (key, value, ttlSeconds) {
        const item = {
            value: value,
            expiry: Date.now() + (ttlSeconds * 1000)
        };
        return this.set(key, item);
    },

    getWithExpiry: function (key, defaultValue = null) {
        const item = this.get(key);

        if (!item) {
            return defaultValue;
        }

        if (item.expiry && Date.now() > item.expiry) {
            this.remove(key);
            return defaultValue;
        }

        return item.value !== undefined ? item.value : item;
    }
};



const DB_NAME = 'LifeDash';
const DB_VERSION = 4;
let dbPromise = null;


async function DeleteIndexDb(name) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase(name);

        request.onsuccess = () => {
            console.log('database :', name, ' deleted succeess');
            resolve('database :', name, ' deleted succeess')
        }

        request.onerror = (error) => {
            console.log('🚀 error:', error);
            reject('🚀 error:', error)
        }

        request.onblocked = () => {
            console.log('🚀 there is problem deleteing databse probebly databse open in onother tab:');
        }
    })
}

async function openLifeDashJournalDB() {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = event => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains('journalEntries')) {
                const store = db.createObjectStore('journalEntries', { keyPath: 'id' });
                store.createIndex('date', 'date', { unique: false });
                store.createIndex('category', 'category', { unique: false });
                store.createIndex('mood', 'mood', { unique: false });
            }

            if (!db.objectStoreNames.contains('journalTemplates')) {
                const store = db.createObjectStore('journalTemplates', { keyPath: 'id' });
                store.createIndex('name', 'name', { unique: true });
            }

            if (!db.objectStoreNames.contains('journalEntryVersions')) {
                const store = db.createObjectStore('journalEntryVersions', { keyPath: 'id' });
                store.createIndex('entryId', 'entryId', { unique: false });
                store.createIndex('version', 'version', { unique: false });
            }

            if (!db.objectStoreNames.contains('journalImages')) {
                const store = db.createObjectStore('journalImages', { keyPath: 'id' });
                store.createIndex('entryId', 'entryId', { unique: false });
                store.createIndex('uploadedAt', 'uploadedAt', { unique: false });
                store.createIndex('size', 'size', { unique: false });
            }

            if (!db.objectStoreNames.contains('appData')) {
                const store = db.createObjectStore('appData', { keyPath: 'id' });
            }

            if (!db.objectStoreNames.contains('sleepData')) {
                const store = db.createObjectStore('sleepData', { keyPath: 'id' })
            }
            if (!db.objectStoreNames.contains('napData')) {
                const store = db.createObjectStore('napData', { keyPath: 'id' })
            }

            if (!db.objectStoreNames.contains('moodEntries')) {
                const store = db.createObjectStore('moodEntries', { keyPath: 'id' });
            }

            if (!db.objectStoreNames.contains('moodImages')) {
                const store = db.createObjectStore('moodImages', { keyPath: 'id' });
            }

            if (!db.objectStoreNames.contains('heartbreakEntries')) {
                const store = db.createObjectStore('heartbreakEntries', { keyPath: 'id' });
            }

        }

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    })

    return dbPromise
}

const IDBStorage = (() => {
    return {
        async add(STORE_NAME, entry) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                const request = store.put(entry);

                request.onsuccess = () => resolve(entry.id);
                request.onerror = () => reject(request.error);
            });
        },

        async addMany(STORE_NAME, entries) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);

                entries.forEach(entry => store.put(entry));

                tx.oncomplete = () => resolve(entries.length);
                tx.onerror = () => reject(tx.error);
            });
        },

        async get(STORE_NAME, id) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const request = store.get(id);

                request.onsuccess = () => resolve(request.result || null);
                request.onerror = () => reject(request.error);
            });
        },

        async getAll(STORE_NAME) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const request = store.getAll();

                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        },

        async getByIndex(STORE_NAME, indexName, value, options = {}) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const index = store.index(indexName);

                const getAll = options.getAll !== false;
                const request = getAll ? index.getAll(value) : index.get(value);

                request.onsuccess = () => resolve(request.result || (getAll ? [] : null));
                request.onerror = () => reject(request.error);
            });
        },

        async update(STORE_NAME, entry) {
            return this.add(STORE_NAME, entry);
        },

        async remove(STORE_NAME, id) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                const request = store.delete(id);

                request.onsuccess = () => resolve(true);
                request.onerror = () => reject(request.error);
            });
        },

        async removeByIndex(STORE_NAME, indexName, value) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                const index = store.index(indexName);
                const request = index.openCursor(IDBKeyRange.only(value));

                const deletions = [];
                request.onsuccess = function () {
                    const cursor = request.result;
                    if (cursor) {
                        deletions.push(cursor.primaryKey);
                        store.delete(cursor.primaryKey);
                        cursor.continue();
                    } else {
                        resolve(deletions); // Return array of deleted IDs
                    }
                };
                request.onerror = () => reject(request.error);
            });
        },

        async removeMany(STORE_NAME, ids) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);

                ids.forEach(id => store.delete(id));

                tx.oncomplete = () => resolve(ids.length);
                tx.onerror = () => reject(tx.error);
            });
        },

        async clear(STORE_NAME) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                const request = store.clear();

                request.onsuccess = () => resolve(true);
                request.onerror = () => reject(request.error);
            });
        },

        async count(STORE_NAME) {
            const db = await openLifeDashJournalDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const request = store.count();

                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        },

    }
})();



const JournalDataManager = (() => {
    let isInitialized = false;
    const observers = new Set();
    const STORE_NAME = 'journalEntries';

    function notifyObservers(event, data) {
        const observerCopy = Array.from(observers);
        observerCopy.forEach(callback => {
            callback(event, data);
        });
    }

    function validateEntry(entry) {
        if (!entry || typeof entry !== 'object') {
            throw new Error('Invalid entry: must be an object');
        }
        if (!entry.title && !entry.content) {
            throw new Error('Invalid entry: must have title or content');
        }
        return true;
    }

    function calculateWordCount(content) {
        if (typeof content !== 'string' || content.trim() === '') return 0;
        return content.trim().split(/\s+/).length;
    }

    function processEntry(entry) {
        const processed = {
            ...entry,
            date: entry.date ? new Date(entry.date) : new Date(),
            lastModified: entry.lastModified ? new Date(entry.lastModified) : new Date(),
            wordCount: entry.wordCount || calculateWordCount(entry.content || ''),
            createdAt: entry.createdAt ? new Date(entry.createdAt) : (entry.date ? new Date(entry.date) : new Date())
        };

        if (!processed.id) {
            processed.id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }

        return processed;
    }

    return {
        async init() {
            try {
                const savedEntries = await IDBStorage.getAll(STORE_NAME);

                notifyObservers('initialized', {
                    count: savedEntries.length,
                    source: savedEntries.length === 0 ? 'samples' : 'database'
                });

                isInitialized = true;

                return savedEntries;

            } catch (error) {
                console.error('Error initializing journal data:', error);


                notifyObservers('initialization_failed', {
                    error: error,
                    message: error.message
                });

                return false;
            }
        },

        async getAll(options = {}) {
            if (!isInitialized) await this.init();
            const entries = await IDBStorage.getAll('journalEntries');
            let result = [...entries];

            if (options.category) {
                result = result.filter(e => e.category === options.category);
            }

            if (options.mood) {
                result = result.filter(e => e.mood === options.mood);
            }

            if (options.startDate) {
                const start = new Date(options.startDate);
                result = result.filter(e => new Date(e.date) >= start);
            }

            if (options.endDate) {
                const end = new Date(options.endDate);
                result = result.filter(e => new Date(e.date) <= end);
            }

            if (options.search) {
                const search = options.search.toLowerCase();
                result = result.filter(e =>
                    (e.title?.toLowerCase().includes(search)) ||
                    (e.content?.toLowerCase().includes(search)) ||
                    (e.tags?.some(tag => tag.toLowerCase().includes(search)))
                );
            }

            if (options.tags && options.tags.length > 0) {
                result = result.filter(e =>
                    e.tags && options.tags.some(tag => e.tags.includes(tag))
                );
            }

            const sortBy = options.sortBy || 'date';
            const sortOrder = options.sortOrder || 'desc';

            result.sort((a, b) => {
                let aVal, bVal;

                switch (sortBy) {
                    case 'date':
                        aVal = new Date(a.date);
                        bVal = new Date(b.date);
                        break;
                    case 'modified':
                        aVal = new Date(a.lastModified);
                        bVal = new Date(b.lastModified);
                        break;
                    case 'wordCount':
                        aVal = a.wordCount || 0;
                        bVal = b.wordCount || 0;
                        break;
                    case 'title':
                        aVal = (a.title || '').toLowerCase();
                        bVal = (b.title || '').toLowerCase();
                        break;
                    default:
                        aVal = new Date(a.date);
                        bVal = new Date(b.date);
                }

                if (sortOrder === 'asc') {
                    return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
                } else {
                    return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
                }
            });

            if (options.limit) {
                result = result.slice(0, options.limit);
            }

            if (options.offset) {
                result = result.slice(options.offset);
            }

            return result;
        },

        async getById(id) {
            if (!isInitialized) await this.init();
            try {
                return await IDBStorage.get(STORE_NAME, id);
            } catch (error) {
                console.error('Error getting entry by ID:', error);
                notifyObservers('get_failed', { id, error: error.message });
                return null; // or throw error depending on your needs
            }
        },

        async save(entry) {
            try {
                if (!isInitialized) await this.init();
                validateEntry(entry);

                const processedEntry = processEntry(entry);
                await IDBStorage.add(STORE_NAME, processedEntry);

                notifyObservers('saved', { entry: processedEntry });

                return processedEntry;

            } catch (error) {
                console.error('Error saving journal entry:', error);
                notifyObservers('save_failed', { error: error, message: error.message });
                throw error;
            }
        },

        async saveMany(entries) {
            try {

                if (!isInitialized) await this.init();


                const processedEntries = entries.map(entry => {
                    validateEntry(entry);
                    return processEntry(entry);
                });

                await IDBStorage.addMany(STORE_NAME, processedEntries);

                notifyObservers('saved', { entries: processedEntries });

                return processedEntries;

            } catch (error) {
                console.error('Error saving journal entries:', error);
                notifyObservers('save_failed', { error: error, message: error.message });
                throw error;
            }
        },

        async delete(id) {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.remove(STORE_NAME, id);

                notifyObservers('deleted', { id });

                return true;

            } catch (error) {
                console.error('Error deleting journal entry:', error);
                notifyObservers('delete_failed', { id, error: error.message });
                return false;
            }
        },

        async deleteMany(ids) {
            try {
                if (!isInitialized) await this.init();

                await IDBStorage.removeMany(STORE_NAME, ids);

                notifyObservers('deleted', { ids });

                return true;

            } catch (error) {
                console.error('Error deleting journal entries:', error);
                notifyObservers('delete_failed', { ids, error: error.message });
                return false;
            }
        },

        async clearAll() {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.clear(STORE_NAME);

                notifyObservers('cleared', {});

                return true;

            } catch (error) {
                console.error('Error clearing journal entries:', error);
                notifyObservers('clear_failed', { error: error.message });
                return false;
            }
        },

        async search(query, options = {}) {
            return this.getAll({
                search: query,
                ...options
            });
        },

        async getStats(options = {}) {
            if (!isInitialized) await this.init();

            let entries;

            // If entries are provided in options, use them (no database call needed)
            if (options.entries && Array.isArray(options.entries)) {
                entries = options.entries;
            }
            // Otherwise get entries from database with filters
            else if (Object.keys(options).length > 0) {
                entries = await this.getAll(options);
            } else {
                entries = await this.getAll();
            }

            // Use ImageStorageManager's filter method directly
            const filteredImages = await LifeDash.ImageStorageManager.getImagesByFilter(options);

            const getStatsMethods = {
                calculateTotalWords(entries) {
                    return entries.reduce((sum, entry) => sum + (entry.wordCount || 0), 0);
                },
                calculateMostCommonMood(entries) {
                    const moods = entries
                        .map(entry => entry.mood)
                        .filter(mood => mood !== undefined && mood !== null);

                    if (moods.length === 0) return '😊';

                    const moodFrequency = {};
                    moods.forEach(mood => {
                        moodFrequency[mood] = (moodFrequency[mood] || 0) + 1;
                    });

                    let mostCommonMood = '😊';
                    let maxFrequency = 0;

                    Object.entries(moodFrequency).forEach(([mood, frequency]) => {
                        if (frequency > maxFrequency) {
                            maxFrequency = frequency;
                            mostCommonMood = mood;
                        }
                    });

                    return mostCommonMood;
                },
                calculateAverageMood(entries) {
                    const moods = entries
                        .map(entry => entry.mood)
                        .filter(mood => mood !== undefined && mood !== null);

                    if (moods.length === 0) return '😊';

                    const moodScores = {
                        '😭': 1, '😢': 2, '😡': 3, '😤': 4, '😰': 5, '😱': 6, '🥺': 7,
                        '😴': 8, '🤔': 9, '😌': 10, '😇': 11, '😎': 12, '😊': 13, '😍': 14
                    };

                    let totalScore = 0;
                    let scoredMoodsCount = 0;

                    moods.forEach(mood => {
                        if (moodScores[mood] !== undefined) {
                            totalScore += moodScores[mood];
                            scoredMoodsCount++;
                        }
                    });

                    const averageScore = scoredMoodsCount > 0 ? totalScore / scoredMoodsCount : 7.5;

                    // Convert score back to emoji
                    if (averageScore >= 13) return '😍';
                    if (averageScore >= 12) return '😊';
                    if (averageScore >= 11) return '😎';
                    if (averageScore >= 10) return '😇';
                    if (averageScore >= 9) return '😌';
                    if (averageScore >= 8) return '🤔';
                    if (averageScore >= 7) return '😴';
                    if (averageScore >= 6) return '🥺';
                    if (averageScore >= 5) return '😱';
                    if (averageScore >= 4) return '😰';
                    if (averageScore >= 3) return '😤';
                    if (averageScore >= 2) return '😡';
                    return '😭';
                },

                calculateCurrentStreak(entries) {
                    if (!entries || entries.length === 0) return 0;

                    const entryDates = new Set();
                    entries.forEach(entry => {
                        const date = new Date(entry.date);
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
                },
                calculateLongestStreak(entries) {
                    if (!entries || entries.length === 0) return 0;

                    // Get all unique dates and sort them
                    const uniqueDates = [...new Set(entries.map(entry => {
                        const date = new Date(entry.date);
                        date.setHours(0, 0, 0, 0);
                        return date.getTime();
                    }))].sort((a, b) => a - b); // Sort oldest to newest

                    let longestStreak = 0;
                    let currentStreak = 1;

                    for (let i = 1; i < uniqueDates.length; i++) {
                        const prevDate = uniqueDates[i - 1];
                        const currentDate = uniqueDates[i];

                        // Check if dates are consecutive (difference of 1 day)
                        if (currentDate - prevDate === 24 * 60 * 60 * 1000) {
                            currentStreak++;
                        } else {
                            longestStreak = Math.max(longestStreak, currentStreak);
                            currentStreak = 1;
                        }
                    }

                    return Math.max(longestStreak, currentStreak);
                },
                calculateUniqueTags(entries) {
                    const uniqueTags = new Set();
                    entries.forEach(entry => {
                        if (entry.tags && Array.isArray(entry.tags)) {
                            entry.tags.forEach(tag => uniqueTags.add(tag));
                        }
                    });
                    return uniqueTags.size;
                },
                calculateCategoriesUsed(entries) {
                    const categories = new Set();
                    entries.forEach(entry => {
                        if (entry.category && entry.category.trim() !== '') {
                            categories.add(entry.category);
                        }
                    });
                    return categories.size;
                },
                calculateAvgWritingTime(entries) {
                    const writingTimes = entries
                        .map(entry => typeof entry.writingTimeMs === "number" ? entry.writingTimeMs : 0)
                        .filter(ms => ms > 0);

                    if (writingTimes.length === 0) return '0m';

                    const avgMs = Math.round(writingTimes.reduce((sum, ms) => sum + ms, 0) / writingTimes.length);
                    const minutes = Math.floor(avgMs / 60000);
                    const seconds = Math.floor((avgMs % 60000) / 1000);

                    if (minutes > 0) {
                        return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
                    }
                    return `${seconds}s`;
                },
                calculateTotalWritingTime(entries) {
                    const totalMs = entries
                        .map(entry => typeof entry.writingTimeMs === "number" ? entry.writingTimeMs : 0)
                        .reduce((sum, ms) => sum + ms, 0);

                    const hours = Math.floor(totalMs / 3600000);
                    const minutes = Math.floor((totalMs % 3600000) / 60000);
                    const seconds = Math.floor((totalMs % 60000) / 1000);

                    let result = '';
                    if (hours > 0) result += `${hours}h `;
                    if (minutes > 0 || hours > 0) result += `${minutes}m `;
                    result += `${seconds}s`;
                    return result.trim();
                },
                calculateAverageWordsPerEntry(entries) {
                    if (entries.length === 0) return 0;
                    return Math.round(this.calculateTotalWords(entries) / entries.length);
                },
                calculateReadingTime(entries) {
                    const totalWords = this.calculateTotalWords(entries);
                    const minutes = totalWords / 200;
                    return Math.round(minutes * 10) / 10; // Round to 1 decimal place
                },
                calculateMoodCounts(entries) {
                    const moodCounts = {};
                    entries.forEach(entry => {
                        if (entry.mood) {
                            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
                        }
                    });
                    return moodCounts;
                },
                calculateMoodScore(entries) {
                    const moods = entries
                        .map(entry => entry.mood)
                        .filter(mood => mood !== undefined && mood !== null);

                    if (moods.length === 0) return "7.5";

                    const moodScores = {
                        '😭': 1, '😢': 2, '😡': 3, '😤': 4, '😰': 5, '😱': 6, '🥺': 7,
                        '😴': 8, '🤔': 9, '😌': 10, '😇': 11, '😎': 12, '😊': 13, '😍': 14
                    };

                    let totalScore = 0;
                    let scoredMoodsCount = 0;

                    moods.forEach(mood => {
                        if (moodScores[mood] !== undefined) {
                            totalScore += moodScores[mood];
                            scoredMoodsCount++;
                        }
                    });

                    const averageScore = scoredMoodsCount > 0 ? totalScore / scoredMoodsCount : 7.5;
                    return averageScore.toFixed(1); // Returns string like "7.5"
                },
                calculateProductiveDays(entries) {
                    const uniqueDays = new Set();
                    entries.forEach(entry => {
                        const date = new Date(entry.date);
                        date.setHours(0, 0, 0, 0);
                        uniqueDays.add(date.getTime());
                    });
                    return uniqueDays.size;
                },
                calculateConsistencyScore(entries) {
                    if (entries.length === 0) return 0;

                    const last30Days = 30;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    const entryDates = new Set();
                    entries.forEach(entry => {
                        const date = new Date(entry.date);
                        date.setHours(0, 0, 0, 0);
                        // Only count entries from last 30 days
                        if ((today - date) <= (last30Days * 24 * 60 * 60 * 1000)) {
                            entryDates.add(date.getTime());
                        }
                    });

                    const score = Math.round((entryDates.size / last30Days) * 100);
                    return Math.min(score, 100); // Cap at 100%
                },
                calculateCategoryCounts(entries) {
                    const categoryCounts = {};
                    entries.forEach(entry => {
                        if (entry.category && entry.category.trim() !== '') {
                            categoryCounts[entry.category] = (categoryCounts[entry.category] || 0) + 1;
                        }
                    });
                    return categoryCounts;
                },
            };

            return {
                totalEntries: entries.length,
                totalWords: getStatsMethods.calculateTotalWords(entries),
                mostCommonMood: getStatsMethods.calculateMostCommonMood(entries),
                averageMood: getStatsMethods.calculateAverageMood(entries),
                currentStreak: getStatsMethods.calculateCurrentStreak(entries),
                longestStreak: getStatsMethods.calculateLongestStreak(entries),
                totalImages: filteredImages.length, // Now using the properly filtered images
                uniqueTags: getStatsMethods.calculateUniqueTags(entries),
                categoriesUsed: getStatsMethods.calculateCategoriesUsed(entries),
                avgWritingTime: getStatsMethods.calculateAvgWritingTime(entries),
                totalWritingTime: getStatsMethods.calculateTotalWritingTime(entries),
                averageWordsPerEntry: getStatsMethods.calculateAverageWordsPerEntry(entries),
                readingTime: getStatsMethods.calculateReadingTime(entries),
                moodCounts: getStatsMethods.calculateMoodCounts(entries),
                moodScore: getStatsMethods.calculateMoodScore(entries),
                productiveDays: getStatsMethods.calculateProductiveDays(entries),
                consistencyScore: getStatsMethods.calculateConsistencyScore(entries),
                categoryCounts: getStatsMethods.calculateCategoryCounts(entries),

                // Additional image statistics
                imageStats: {
                    totalSize: filteredImages.reduce((sum, img) => sum + img.size, 0),
                    totalSizeMB: (filteredImages.reduce((sum, img) => sum + img.size, 0) / 1024 / 1024).toFixed(2),
                    averageSize: filteredImages.length > 0 ?
                        (filteredImages.reduce((sum, img) => sum + img.size, 0) / filteredImages.length / 1024).toFixed(2) + ' KB' : '0 KB',
                    largestImage: filteredImages.reduce((largest, img) =>
                        img.size > largest.size ? img : largest, { size: 0, name: '' }),
                    smallestImage: filteredImages.reduce((smallest, img) =>
                        (smallest.size === 0 || img.size < smallest.size) ? img : smallest, { size: 0, name: '' })
                }
            };
        },



        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        },

    }

})();

const JournalTemplateManager = (() => {
    const STORE_NAME = 'journalTemplates';
    let isInitialized = false;

    const observers = new Set();


    function calculateWordCount(content) {
        if (typeof content !== 'string' || content.trim() === '') return 0;
        return content.trim().split(/\s+/).length;
    }


    function processedTemplate(template) {

        const processedTemplate = {
            ...template,
            createdAt: template.createdAt ? new Date(template.createdAt) : new Date(),
            updatedAt: template.updatedAt ? new Date(template.updatedAt) : new Date(),
            processed: true,
            lastModified: template.lastModified ? new Date(template.lastModified) : new Date(),
            wordCount: template.wordCount || calculateWordCount(template.content || ''),

        };

        if (!processedTemplate.id) {
            processedTemplate.id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }
        return processedTemplate;
    }

    function notifyObservers(event, data) {
        const observerCopy = Array.from(observers);
        observerCopy.forEach(callback => {
            callback(event, data);
        });
    }


    return {
        async init(defaultTemplates = []) {
            if (isInitialized) return true;
            try {
                await openLifeDashJournalDB();
                isInitialized = true;

                const savedTemplates = await IDBStorage.getAll(STORE_NAME);

                if (savedTemplates.length === 0 && defaultTemplates.length > 0) {
                    const addedDefaultTemplates = await this.addMany(defaultTemplates);
                    notifyObservers('initialized', { templates: addedDefaultTemplates, count: addedDefaultTemplates.length, type: 'default' });
                    return addedDefaultTemplates;
                }

                notifyObservers('initialized', { templates: savedTemplates, count: savedTemplates.length, type: 'existing' });
                return savedTemplates;

            } catch (error) {
                console.error('Error initializing JournalTemplateManager:', error);
                return false;
            }
        },

        async add(template) {
            if (!isInitialized) await this.init();

            try {
                const processedTpl = processedTemplate(template);
                await IDBStorage.add(STORE_NAME, processedTpl);

                notifyObservers('added', { template: processedTpl });

                return processedTpl;
            } catch (error) {
                console.error(error);
                notifyObservers('add_failed', { error: error.message, template, where: 'JournalTemplateManager', location: 'add' });
            }
        },

        async addMany(templates) {

            if (!isInitialized) await this.init();

            try {
                const processedTemplates = templates.map(tpl => processedTemplate(tpl));
                await IDBStorage.addMany(STORE_NAME, processedTemplates);

                notifyObservers('added', { templates: processedTemplates });

                return processedTemplates;
            } catch (error) {
                console.error(error);
                notifyObservers('add_failed', { error: error.message, templates, where: 'JournalTemplateManager', location: 'addMany' });
            }

        },

        async getAll(options = {}) {
            // supported options: 
            // search - string to search in name or content of template (exmple: { search: 'daily' })

            if (!isInitialized) await this.init();

            const templates = await IDBStorage.getAll(STORE_NAME);
            let result = [...templates];

            if (options.search) {
                const search = options.search.toLowerCase();
                result = result.filter(tpl =>
                    (tpl.name?.toLowerCase().includes(search)) ||
                    (tpl.content?.toLowerCase().includes(search))
                );
            }

            return result;
        },

        async getById(id) {
            if (!isInitialized) await this.init();
            try {
                return await IDBStorage.get(STORE_NAME, id);
            } catch (error) {
                console.error(error);
            }
        },

        async deleteById(id) {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.delete(STORE_NAME, id);
                notifyObservers('deleted', { id });
            } catch (error) {
                console.error(error);
                notifyObservers('delete_failed', { error: error.message, id, where: 'JournalTemplateManager', location: 'deleteById' });
            }
        },

        async deleteMany(ids) {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.removeMany(STORE_NAME, ids);
                notifyObservers('deleted', { ids });
            } catch (error) {
                console.error(error);
                notifyObservers('delete_failed', { error: error.message, ids, where: 'JournalTemplateManager', location: 'deleteMany' });
            }
        },

        async clearAll() {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.clear(STORE_NAME);
                notifyObservers('cleared', {});
            } catch (error) {
                console.error(error);
                notifyObservers('clear_failed', { error: error.message, where: 'JournalTemplateManager', location: 'clearAll' });
            }
        },

        async search(query, options = {}) {
            return this.getAll({
                search: query,
                ...options
            });
        },

        async getStats() {
            if (!isInitialized) await this.init();
            try {
                const templates = await IDBStorage.getAll(STORE_NAME);
                return {
                    count: templates.length,
                    templates: templates,
                    totalWordCount: templates.reduce((sum, tpl) => sum + (tpl.wordCount || 0), 0),
                    averageWordCount: templates.length > 0 ? totalWordCount / templates.length : 0,
                    longestTemplate: templates.reduce((longest, tpl) => tpl.wordCount > longest.wordCount ? tpl : longest, { wordCount: 0 }),
                    shortestTemplate: templates.reduce((shortest, tpl) => (shortest.wordCount === 0 || tpl.wordCount < shortest.wordCount) ? tpl : shortest, { wordCount: 0 }),
                    mostRecentTemplate: templates.reduce((mostRecent, tpl) => tpl.createdAt > mostRecent.createdAt ? tpl : mostRecent, { createdAt: 0 }),
                    oldestTemplate: templates.reduce((oldest, tpl) => (oldest.createdAt === 0 || tpl.createdAt < oldest.createdAt) ? tpl : oldest, { createdAt: 0 }),
                    rating: templates.reduce((sum, tpl) => sum + (tpl.rating || 0), 0) / (templates.length || 1),
                    mostLikedTemplate: templates.reduce((mostLiked, tpl) => tpl.likes > mostLiked.likes ? tpl : mostLiked, { likes: 0 }),
                    leastLikedTemplate: templates.reduce((leastLiked, tpl) => tpl.likes < leastLiked.likes ? tpl : leastLiked, { likes: Infinity }),
                };
            } catch (error) {
                console.error(error);
                return { count: 0 };
            }
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        },

    };
})();

const JournalVersionManager = (() => {
    const STORE_NAME = 'journalEntryVersions';
    let isInitialized = false;
    const observers = new Set();

    function notifyObservers(event, data) {
        const observerCopy = Array.from(observers);
        observerCopy.forEach(callback => {
            callback(event, data);
        });
    }

    function validateVersion(version) {
        if (!version || typeof version !== 'object') {
            throw new Error('Invalid version: must be an object');
        }
        if (!version.entryId) throw new Error('Version must have an entryId');
        if (!version.data) throw new Error('Version must have data snapshot');
        return true;
    }

    function processVersion(version) {
        return {
            ...version,
            id: version.id || `ver_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: version.timestamp ? new Date(version.timestamp) : new Date(),
            changes: version.changes || '',
            title: version.title || version.data.title || '',
            entryId: version.entryId,
            data: version.data,
            imageReferences: version.imageReferences || []
        };
    }

    function extractImageReferences(content) {
        if (!content || typeof content !== 'string') return [];

        const imageIds = [];
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;

        const imgs = tempDiv.querySelectorAll('img[data-image-id]');
        imgs.forEach(img => {
            const imageId = img.dataset.imageId;
            if (imageId && !imageIds.includes(imageId)) {
                imageIds.push(imageId);
            }
        });

        return imageIds;
    }

    return {
        async init() {
            try {
                await openLifeDashJournalDB();
                let savedVersions = await IDBStorage.getAll(STORE_NAME);
                notifyObservers('initialized', {});
                isInitialized = true;
                return savedVersions;
            } catch (error) {
                notifyObservers('initialization_failed', { error: error, message: error.message });
                console.error('Error initializing JournalVersionManager:', error);
                return false;
            }
        },

        async add(version) {
            try {
                if (!isInitialized) await this.init();
                validateVersion(version);

                if (!version.imageReferences && version.data?.content) {
                    version.imageReferences = extractImageReferences(version.data.content);
                }

                const processedVer = processVersion(version);
                await IDBStorage.add(STORE_NAME, processedVer);

                if (processedVer.imageReferences && processedVer.imageReferences.length > 0) {
                    console.log(`📸 Adding ${processedVer.imageReferences.length} image references for version ${processedVer.id}`);

                    for (const imageId of processedVer.imageReferences) {
                        await LifeDash.ImageStorageManager.addReference(imageId, processedVer.id);
                    }
                }

                notifyObservers('added', { version: processedVer });
                return processedVer;
            } catch (error) {
                console.error('Error adding version:', error);
                notifyObservers('add_failed', { error: error.message, version });
                throw error;
            }
        },

        async getAll(options = {}) {
            if (!isInitialized) await this.init();
            try {
                let versions = await IDBStorage.getAll(STORE_NAME);

                if (options.filter) {
                    versions = versions.filter(options.filter);
                }
                if (options.sort) {
                    versions.sort(options.sort);
                }
                if (options.limit) {
                    versions = versions.slice(0, options.limit);
                }
                if (options.search) {
                    const search = options.search.toLowerCase();
                    versions = versions.filter(v =>
                        (v.title?.toLowerCase().includes(search)) ||
                        (v.changes?.toLowerCase().includes(search)) ||
                        (v.data?.content?.toLowerCase().includes(search))
                    );
                }
                if (options.entryId) {
                    versions = versions.filter(v => v.entryId === options.entryId);
                }

                versions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

                notifyObservers('fetched', { versions });
                return versions;
            } catch (error) {
                console.error('Error getting all versions:', error);
                notifyObservers('get_failed', { error: error.message });
                return [];
            }
        },

        async getById(id) {
            if (!isInitialized) await this.init();
            try {
                const version = await IDBStorage.get(STORE_NAME, id);
                notifyObservers('fetched', { id, version });
                return version;
            } catch (error) {
                console.error('Error getting version by ID:', error);
                notifyObservers('get_failed', { error: error.message, id });
                return null;
            }
        },

        async getByEntryId(entryId) {
            if (!isInitialized) await this.init();
            try {
                const versions = await IDBStorage.getByIndex(STORE_NAME, 'entryId', entryId, { getAll: true });
                notifyObservers('fetched', { entryId, versions });
                return versions;
            } catch (error) {
                console.error('Error getting versions by entryId:', error);
                notifyObservers('get_failed', { error: error.message, entryId });
                return [];
            }
        },

        async deleteById(id) {
            if (!isInitialized) await this.init();
            try {
                const version = await IDBStorage.get(STORE_NAME, id);

                if (version) {
                    if (version.imageReferences && version.imageReferences.length > 0) {
                        console.log(`🗑️ Removing ${version.imageReferences.length} image references from version ${id}`);

                        for (const imageId of version.imageReferences) {
                            const wasDeleted = await LifeDash.ImageStorageManager.removeReference(imageId, id);
                            if (wasDeleted) {
                                console.log(`   ├─ Image ${imageId} was auto-deleted (no more references)`);
                            }
                        }
                    }
                }

                await IDBStorage.remove(STORE_NAME, id);
                notifyObservers('deleted', { id });
                console.log(`✅ Deleted version ${id}`);
                return true;
            } catch (error) {
                console.error('Error deleting version by ID:', error);
                notifyObservers('delete_failed', { error: error.message, id });
                return false;
            }
        },

        async deleteByEntryId(entryId) {
            if (!isInitialized) await this.init();
            try {
                const versions = await IDBStorage.getByIndex(STORE_NAME, 'entryId', entryId, { getAll: true });

                console.log(`🗑️ Deleting ${versions.length} versions for entry ${entryId}`);

                for (const version of versions) {
                    if (version.imageReferences && version.imageReferences.length > 0) {
                        console.log(`   ├─ Removing ${version.imageReferences.length} image refs from version ${version.id}`);

                        for (const imageId of version.imageReferences) {
                            const wasDeleted = await LifeDash.ImageStorageManager.removeReference(imageId, version.id);
                            if (wasDeleted) {
                                console.log(`   │  └─ Image ${imageId} auto-deleted`);
                            }
                        }
                    }
                }

                const deletedIds = await IDBStorage.removeByIndex(STORE_NAME, 'entryId', entryId);
                notifyObservers('deleted', { entryId, deletedIds });
                console.log(`✅ Deleted ${deletedIds.length} versions for entry ${entryId}`);
                return deletedIds;
            } catch (error) {
                console.error('Error deleting versions by entryId:', error);
                notifyObservers('delete_failed', { error: error.message, entryId });
                return [];
            }
        },

        async clearAll() {
            if (!isInitialized) await this.init();
            try {
                const versions = await IDBStorage.getAll(STORE_NAME);

                console.log(`🗑️ Clearing all ${versions.length} versions`);

                for (const version of versions) {
                    if (version.imageReferences && version.imageReferences.length > 0) {
                        for (const imageId of version.imageReferences) {
                            await LifeDash.ImageStorageManager.removeReference(imageId, version.id);
                        }
                    }
                }

                await IDBStorage.clear(STORE_NAME);
                notifyObservers('cleared', {});
                console.log(`✅ Cleared all versions and cleaned up image references`);
                return true;
            } catch (error) {
                console.error('Error clearing all versions:', error);
                notifyObservers('clear_failed', { error: error.message });
                return false;
            }
        },

        async getStats() {
            if (!isInitialized) await this.init();
            try {
                const versions = await IDBStorage.getAll(STORE_NAME);

                let totalImageRefs = 0;
                const uniqueImages = new Set();

                versions.forEach(v => {
                    if (v.imageReferences) {
                        totalImageRefs += v.imageReferences.length;
                        v.imageReferences.forEach(imgId => uniqueImages.add(imgId));
                    }
                });

                return {
                    count: versions.length,
                    lastUpdated: versions.length > 0 ? versions[0].timestamp : null,
                    firstCreated: versions.length > 0 ? versions[versions.length - 1].timestamp : null,
                    totalImageReferences: totalImageRefs,
                    uniqueImagesReferenced: uniqueImages.size
                };
            } catch (error) {
                console.error('Error getting version stats:', error);
                return { count: 0 };
            }
        },

        async migrateToImageReferences() {
            if (!isInitialized) await this.init();
            try {
                const versions = await IDBStorage.getAll(STORE_NAME);
                let migratedCount = 0;

                console.log(`🔄 Migrating ${versions.length} versions to use image references...`);

                for (const version of versions) {
                    if (version.imageReferences && version.imageReferences.length > 0) {
                        continue;
                    }

                    const imageIds = extractImageReferences(version.data?.content);

                    if (imageIds.length > 0) {
                        version.imageReferences = imageIds;
                        await IDBStorage.update(STORE_NAME, version);

                        for (const imageId of imageIds) {
                            await LifeDash.ImageStorageManager.addReference(imageId, version.id);
                        }

                        migratedCount++;
                    }
                }

                console.log(`✅ Migrated ${migratedCount} versions to use image references`);
                return migratedCount;
            } catch (error) {
                console.error('Error migrating versions:', error);
                return 0;
            }
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        },
    }
})();

const ImageStorageManager = (() => {
    const STORE_NAME = 'journalImages';
    let isInitialized = false;
    const observers = new Set();

    const CONFIG = {
        MAX_IMAGE_SIZE: 5 * 1024 * 1024,
        COMPRESSION_QUALITY: 1,
    };

    function notifyObservers(event, data) {
        observers.forEach(callback => callback(event, data));
    }

    function generateImageId() {
        return `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    return {
        async init() {
            if (isInitialized) return true;
            try {
                await openLifeDashJournalDB();
                isInitialized = true;
                notifyObservers('initialized', {});
                return true;
            } catch (error) {
                console.error('Error initializing ImageStorageManager:', error);
                return false;
            }
        },

        async compressImage(file) {
            return new Promise((resolve, reject) => {
                // Skip compression for non-images or very small files
                if (!file.type.startsWith('image/') || file.type.includes('svg') || file.size < 50000) {
                    resolve(file);
                    return;
                }

                // Skip compression entirely if quality is 1 and size is acceptable
                if (file.size <= CONFIG.MAX_IMAGE_SIZE || CONFIG.COMPRESSION_QUALITY === 1) {
                    return resolve(file);
                }

                const img = new Image();
                const url = URL.createObjectURL(file);

                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');

                    const scaleFactor = Math.sqrt(CONFIG.MAX_IMAGE_SIZE / file.size);
                    canvas.width = img.width * scaleFactor;
                    canvas.height = img.height * scaleFactor;

                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                    canvas.toBlob(
                        (blob) => {
                            URL.revokeObjectURL(url);
                            if (blob) {
                                resolve(blob);
                            } else {
                                reject(new Error('Image compression failed'));
                            }
                        },
                        file.type,
                        CONFIG.COMPRESSION_QUALITY
                    );
                };

                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    reject(new Error('Failed to load image for compression'));
                };

                img.src = url;
            });
        },

        async storeImage(entryId, file) {
            if (!isInitialized) await this.init();
            try {
                const compressedImage = file;

                const imageRecord = {
                    id: generateImageId(),
                    name: file.name,
                    entryId: entryId,
                    blob: compressedImage,
                    size: compressedImage.size,
                    type: compressedImage.type,
                    uploadedAt: new Date(),
                    // ✅ Reference counting
                    referenceCount: 1,
                    referencedBy: [entryId],
                    metadata: {
                        originalSize: file.size,
                        compressionRatio: (compressedImage.size / file.size).toFixed(3),
                        dimensions: await this.getImageDimensions(compressedImage)
                    }
                };

                await IDBStorage.add(STORE_NAME, imageRecord);
                notifyObservers('image_stored', { imageRecord });

                return imageRecord;

            } catch (error) {
                console.error('Error storing image:', error);
                notifyObservers('store_failed', { error: error.message, entryId });
                throw error;
            }
        },

        async addReference(imageId, referencedBy) {
            if (!isInitialized) await this.init();
            try {
                const image = await IDBStorage.get(STORE_NAME, imageId);
                if (!image) {
                    console.warn(`Image ${imageId} not found when adding reference`);
                    return null;
                }

                // Initialize if doesn't exist
                if (!image.referencedBy) image.referencedBy = [];
                if (!image.referenceCount) image.referenceCount = 0;

                // Add reference if not already present
                if (!image.referencedBy.includes(referencedBy)) {
                    image.referencedBy.push(referencedBy);
                    image.referenceCount++;
                    await IDBStorage.update(STORE_NAME, image);
                    console.log(`✅ Added reference to image ${imageId} from ${referencedBy}.Total refs: ${image.referenceCount}`);
                }

                return image;
            } catch (error) {
                console.error('Error adding image reference:', error);
                return null;
            }
        },

        async removeReference(imageId, referencedBy) {
            if (!isInitialized) await this.init();
            try {
                const image = await IDBStorage.get(STORE_NAME, imageId);
                if (!image) {
                    console.warn(`Image ${imageId} not found when removing reference`);
                    return false;
                }

                // Initialize if doesn't exist
                if (!image.referencedBy) image.referencedBy = [];
                if (!image.referenceCount) image.referenceCount = 0;

                // Remove reference
                const beforeCount = image.referencedBy.length;
                image.referencedBy = image.referencedBy.filter(ref => ref !== referencedBy);
                const afterCount = image.referencedBy.length;

                if (beforeCount !== afterCount) {
                    image.referenceCount = Math.max(0, image.referenceCount - 1);
                    await IDBStorage.update(STORE_NAME, image);
                    console.log(`✅ Removed reference from image ${imageId}. Remaining refs: ${image.referenceCount}`);
                }

                // ✅ AUTO-DELETE if no references remain
                if (image.referenceCount === 0) {
                    console.log(`🗑️ Image ${imageId} has no more references. Auto-deleting...`);
                    await this.forceDeleteImage(imageId);
                    return true; // Image was deleted
                }

                return false; // Image still has references
            } catch (error) {
                console.error('Error removing image reference:', error);
                return false;
            }
        },

        async forceDeleteImage(id) {
            if (!isInitialized) await this.init();
            try {
                const image = await IDBStorage.get(STORE_NAME, id);

                // Cleanup any cached URLs
                if (image && image._objectURL) {
                    URL.revokeObjectURL(image._objectURL);
                }
                if (image && image._dataURL) {
                    image._dataURL = null;
                }

                await IDBStorage.remove(STORE_NAME, id);
                notifyObservers('image_deleted', { id });
                console.log(`🗑️ Deleted image ${id}`);
                return true;
            } catch (error) {
                console.error('Error force deleting image:', error);
                return false;
            }
        },

        async deleteImageById(id) {
            if (!isInitialized) await this.init();
            try {
                const image = await IDBStorage.get(STORE_NAME, id);
                if (!image) {
                    console.warn(`Image ${id} not found`);
                    return true;
                }

                // ✅ Check reference count before deleting
                if (image.referenceCount && image.referenceCount > 0) {
                    console.warn(`⚠️ Cannot delete image ${id}: still has ${image.referenceCount} references`);
                    console.warn(`Referenced by:`, image.referencedBy);
                    return false;
                }

                // Safe to delete
                return await this.forceDeleteImage(id);
            } catch (error) {
                console.error('Error deleting image by ID:', error);
                notifyObservers('delete_failed', { error: error.message, id });
                return false;
            }
        },

        async getImageById(id) {
            if (!isInitialized) await this.init();
            try {
                const image = await IDBStorage.get(STORE_NAME, id);
                if (!image) return null;

                const dataURL = await this.blobToDataURL(image.blob);
                image._dataURL = dataURL;

                notifyObservers('image_fetched', { id, image });
                return {
                    url: dataURL,
                    record: image
                };
            } catch (error) {
                console.error('Error fetching image by ID:', error);
                notifyObservers('fetch_failed', { error: error.message, id });
                return null;
            }
        },

        async getImagesByEntryId(entryId) {
            if (!isInitialized) await this.init();
            try {
                const images = await IDBStorage.getByIndex(STORE_NAME, 'entryId', entryId, { getAll: true });

                const imagesWithDataURLs = await Promise.all(
                    images.map(async (image) => {
                        if (!image._dataURL) {
                            image._dataURL = await this.blobToDataURL(image.blob);
                        }
                        return image;
                    })
                );

                notifyObservers('images_fetched', { entryId, images: imagesWithDataURLs });
                return imagesWithDataURLs;
            } catch (error) {
                console.error('Error fetching images by entryId:', error);
                notifyObservers('fetch_failed', { error: error.message, entryId });
                return [];
            }
        },

        async getAllImages() {
            if (!isInitialized) await this.init();
            try {
                const images = await IDBStorage.getAll(STORE_NAME);

                const imagesWithDataURLs = await Promise.all(
                    images.map(async (image) => {
                        if (!image._dataURL) {
                            image._dataURL = await this.blobToDataURL(image.blob);
                        }
                        return image;
                    })
                );

                notifyObservers('all_images_fetched', { images: imagesWithDataURLs });
                return imagesWithDataURLs;
            } catch (error) {
                console.error('Error fetching all images:', error);
                notifyObservers('fetch_failed', { error: error.message });
                return [];
            }
        },

        async getImagesByFilter(options = {}) {
            if (!isInitialized) await this.init();

            let allImages = await this.getAllImages();

            if (Object.keys(options).length === 0) {
                return allImages;
            }

            if (options.entries && Array.isArray(options.entries)) {
                const filteredEntryIds = new Set(options.entries.map(entry => entry.id));
                allImages = allImages.filter(img => filteredEntryIds.has(img.entryId));
            } else if (options.startDate || options.endDate || options.category || options.mood || options.search) {
                const filteredEntries = await JournalDataManager.getAll(options);
                const filteredEntryIds = new Set(filteredEntries.map(entry => entry.id));
                allImages = allImages.filter(img => filteredEntryIds.has(img.entryId));
            }

            if (options.minSize) {
                allImages = allImages.filter(img => img.size >= options.minSize);
            }

            if (options.maxSize) {
                allImages = allImages.filter(img => img.size <= options.maxSize);
            }

            if (options.imageType) {
                allImages = allImages.filter(img => img.type.includes(options.imageType));
            }

            return allImages;
        },

        async getStorageStats() {
            if (!isInitialized) await this.init();

            const images = await IDBStorage.getAll(STORE_NAME);
            const totalSize = images.reduce((sum, img) => sum + img.size, 0);
            const averageSize = images.length ? totalSize / images.length : 0;

            // ✅ Count images with/without references
            const imagesWithRefs = images.filter(img => img.referenceCount > 0);
            const orphanedImages = images.filter(img => !img.referenceCount || img.referenceCount === 0);

            return {
                totalImages: images.length,
                imagesWithReferences: imagesWithRefs.length,
                orphanedImages: orphanedImages.length,
                totalSize: totalSize,
                totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
                totalSizeKB: (totalSize / 1024).toFixed(2),
                averageSize: (averageSize / 1024).toFixed(2) + ' KB',
                largestImage: images.reduce((largest, img) =>
                    img.size > largest.size ? img : largest, { size: 0, name: '' }),
                smallestImage: images.reduce((smallest, img) =>
                    (smallest.size === 0 || img.size < smallest.size) ? img : smallest, { size: 0, name: '' }),
                compressionSavings: images.reduce((savings, img) =>
                    savings + ((img.metadata?.originalSize || img.size) - img.size), 0)
            };
        },

        async cleanupOrphanedImages() {
            if (!isInitialized) await this.init();
            try {
                const images = await IDBStorage.getAll(STORE_NAME);
                const orphanedImages = images.filter(img => !img.referenceCount || img.referenceCount === 0);

                console.log(`🧹 Found ${orphanedImages.length} orphaned images to clean up`);

                let deletedCount = 0;
                for (const img of orphanedImages) {
                    const success = await this.forceDeleteImage(img.id);
                    if (success) deletedCount++;
                }

                notifyObservers('orphaned_images_cleaned', { count: deletedCount });
                return deletedCount;
            } catch (error) {
                console.error('Error cleaning up orphaned images:', error);
                notifyObservers('cleanup_failed', { error: error.message });
                return 0;
            }
        },

        async getImageDimensions(blob) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                const url = URL.createObjectURL(blob);

                img.onload = () => {
                    const dimensions = { width: img.width, height: img.height };
                    URL.revokeObjectURL(url);
                    resolve(dimensions);
                };

                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    reject(new Error('Failed to load image for dimension extraction'));
                };

                img.src = url;
            });
        },

        blobToDataURL(blob) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        },

        async clearAll() {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.clear(STORE_NAME);
                notifyObservers('cleared', {});
                return true;
            } catch (error) {
                console.error('Error clearing all images:', error);
                notifyObservers('clear_failed', { error: error.message });
                return false;
            }
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        },
    }
})();

const AppDataManager = (() => {
    const STORE_NAME = 'appData';
    let isInitialized = false;


    const DEFAULT_DATA = {
        appName: "LifeDash",
        appVersion: "1.0.0",
        description: "LifeDash: Journal & wellness dashboard application",
        settings: {
            theme: "light",
            notifications: true,
            language: "en-US"
        }
    };

    return {
        async init() {
            if (isInitialized) return true;
            try {
                await openLifeDashJournalDB();
                isInitialized = true;

                let appData = await IDBStorage.get(STORE_NAME, 'appInfo');
                if (!appData) {
                    appData = DEFAULT_DATA;
                    await IDBStorage.add(STORE_NAME, { id: 'appInfo', ...appData });
                }

                return appData;

            } catch (error) {
                console.error('Error initializing AppDataManager:', error);
                return null;
            }
        },

        async getAppData() {
            if (!isInitialized) await this.init();
            try {
                const appData = await IDBStorage.get(STORE_NAME, 'appInfo');
                return appData;
            } catch (error) {
                console.error('Error getting app data:', error);
                return null;
            }
        },

        async updateAppData(newData) {
            if (!isInitialized) await this.init();
            try {
                const appData = await IDBStorage.get(STORE_NAME, 'appInfo');
                const updatedData = { ...appData, ...newData };
                await IDBStorage.add(STORE_NAME, { id: 'appInfo', ...updatedData });
                return updatedData;
            } catch (error) {
                console.error('Error updating app data:', error);
                return null;
            }
        },

        async clearAppData() {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.delete(STORE_NAME, 'appInfo');
                isInitialized = false;
                return true;
            } catch (error) {
                console.error('Error clearing app data:', error);
                return false;
            }
        },

        async restoreToDefault() {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.add(STORE_NAME, { id: 'appInfo', ...DEFAULT_DATA });
                return DEFAULT_DATA;
            } catch (error) {
                console.error('Error restoring app data to default:', error);
                return null;
            }
        },

        async updateSettings(newSettings) {
            if (!isInitialized) await this.init();
            try {
                const appData = await IDBStorage.get(STORE_NAME, 'appInfo');
                const updatedSettings = { ...appData.settings, ...newSettings };
                const updatedData = { ...appData, settings: updatedSettings };
                await IDBStorage.add(STORE_NAME, { id: 'appInfo', ...updatedData });
                return updatedSettings;
            } catch (error) {
                console.error('Error updating app settings:', error);
                return null;
            }
        },

        async getSettings() {
            if (!isInitialized) await this.init();
            try {
                const appData = await IDBStorage.get(STORE_NAME, 'appInfo');
                return appData.settings;
            } catch (error) {
                console.error('Error getting app settings:', error);
                return null;
            }
        },
    };


})();

const SleepManager = (() => {
    const STORE_NAME = 'sleepData';
    const observers = new Set();
    let isInitialized = false;

    function notifyObservers(event, data) {
        observers.forEach(callback => callback(event, data));
    }

    function calculateSleepMetrics(entry) {
        const bedtime = new Date(`2000-01-01 ${entry.bedtime}`);
        const sleepTime = new Date(`2000-01-01 ${entry.sleepTime}`);
        const wakeTime = new Date(`2000-01-01 ${entry.wakeTime}`);
        const outOfBed = new Date(`2000-01-01 ${entry.outOfBed}`);

        // Adjust for next day if needed
        if (wakeTime < sleepTime) wakeTime.setDate(wakeTime.getDate() + 1);
        if (outOfBed < wakeTime) outOfBed.setDate(outOfBed.getDate() + 1);
        if (sleepTime < bedtime) sleepTime.setDate(sleepTime.getDate() + 1);

        const timeInBed = (outOfBed - bedtime) / 1000 / 60; // minutes
        const timeAsleep = (wakeTime - sleepTime) / 1000 / 60; // minutes
        const sleepLatency = (sleepTime - bedtime) / 1000 / 60; // minutes
        const wakeAfterSleep = (outOfBed - wakeTime) / 1000 / 60; // minutes
        const sleepEfficiency = (timeAsleep / timeInBed) * 100;

        return {
            timeInBed: Math.round(timeInBed),
            timeAsleep: Math.round(timeAsleep),
            sleepLatency: Math.round(sleepLatency),
            wakeAfterSleep: Math.round(wakeAfterSleep),
            sleepEfficiency: Math.round(sleepEfficiency * 10) / 10
        };
    }

    return {
        async init() {
            if (isInitialized) return true;
            try {
                await openLifeDashJournalDB();
                isInitialized = true;
                notifyObservers('initialized', {});
                return true;
            } catch (error) {
                console.error('Error initializing SleepManager:', error);
                return false;
            }
        },

        async save(entry) {
            if (!isInitialized) await this.init();
            try {
                const sleepEntry = {
                    ...entry,
                    id: entry.id || `sleep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    createdAt: entry.createdAt || new Date().toISOString(),
                    completedAt: entry.completedAt || new Date().toISOString(),
                    lastModified: new Date().toISOString(),
                };

                // Calculate metrics if sleep times provided
                if (entry.sleep?.bedtime && entry.sleep?.sleepTime && entry.sleep?.wakeTime && entry.sleep?.outOfBed) {
                    sleepEntry.metrics = calculateSleepMetrics(entry.sleep);
                }

                await IDBStorage.add(STORE_NAME, sleepEntry);
                notifyObservers('saved', { entry: sleepEntry });
                return sleepEntry;
            } catch (error) {
                console.error('Error saving sleep entry:', error);
                notifyObservers('save_failed', { error: error.message });
                throw error;
            }
        },

        async getAll(options = {}) {
            if (!isInitialized) await this.init();
            try {
                let entries = await IDBStorage.getAll(STORE_NAME);

                if (options.startDate) {
                    const start = new Date(options.startDate);
                    entries = entries.filter(e => new Date(e.createdAt) >= start);
                }

                if (options.endDate) {
                    const end = new Date(options.endDate);
                    entries = entries.filter(e => new Date(e.createdAt) <= end);
                }

                if (options.sortBy === 'date') {
                    entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                }

                return entries;
            } catch (error) {
                console.error('Error getting sleep entries:', error);
                return [];
            }
        },

        async getById(id) {
            if (!isInitialized) await this.init();
            try {
                return await IDBStorage.get(STORE_NAME, id);
            } catch (error) {
                console.error('Error getting sleep entry:', error);
                return null;
            }
        },

        async delete(id) {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.remove(STORE_NAME, id);
                notifyObservers('deleted', { id });
                return true;
            } catch (error) {
                console.error('Error deleting sleep entry:', error);
                return false;
            }
        },

        async clearAll() {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.clear(STORE_NAME);
                notifyObservers('cleared', {});
                return true;
            } catch (error) {
                console.error('Error clearing sleep data:', error);
                return false;
            }
        },

        async getStats(options = {}) {
            if (!isInitialized) await this.init();
            try {
                const entries = await this.getAll(options);

                if (entries.length === 0) {
                    return { count: 0, message: 'No sleep data available' };
                }

                // Basic stats
                const totalEntries = entries.length;
                const entriesWithMetrics = entries.filter(e => e.metrics);

                // Time stats
                const avgTimeInBed = entriesWithMetrics.reduce((sum, e) => sum + (e.metrics.timeInBed || 0), 0) / entriesWithMetrics.length;
                const avgTimeAsleep = entriesWithMetrics.reduce((sum, e) => sum + (e.metrics.timeAsleep || 0), 0) / entriesWithMetrics.length;
                const avgSleepLatency = entriesWithMetrics.reduce((sum, e) => sum + (e.metrics.sleepLatency || 0), 0) / entriesWithMetrics.length;
                const avgWakeAfterSleep = entriesWithMetrics.reduce((sum, e) => sum + (e.metrics.wakeAfterSleep || 0), 0) / entriesWithMetrics.length;
                const avgSleepEfficiency = entriesWithMetrics.reduce((sum, e) => sum + (e.metrics.sleepEfficiency || 0), 0) / entriesWithMetrics.length;

                // Sleep stages distribution (simulated from ratings)
                const sleepStages = {
                    light: 0,
                    deep: 0,
                    rem: 0,
                    awake: 0
                };

                entries.forEach(entry => {
                    if (entry.sleep?.ratings?.depth) {
                        const depth = entry.sleep.ratings.depth;
                        if (depth <= 2) sleepStages.light++;
                        else if (depth <= 4) sleepStages.deep++;
                        else sleepStages.rem++;
                    }
                });

                // Weekly patterns
                const weeklyPatterns = this.calculateWeeklyPatterns(entries);

                // Temperature data
                const temperatureData = this.calculateTemperatureData(entries);

                // Quality distribution
                const qualityDistribution = this.calculateQualityDistribution(entries);

                // Sleep factors analysis
                const factorsAnalysis = this.calculateFactorsImpact(entries);

                // Consistency score
                const consistencyScore = this.calculateConsistencyScore(entries);

                // Best/worst sleep
                const bestSleep = entriesWithMetrics.reduce((best, entry) =>
                    (entry.metrics.sleepEfficiency > (best.metrics?.sleepEfficiency || 0)) ? entry : best
                    , {});

                const worstSleep = entriesWithMetrics.reduce((worst, entry) =>
                    (entry.metrics.sleepEfficiency < (worst.metrics?.sleepEfficiency || 100)) ? entry : worst
                    , {});

                return {
                    totalEntries,

                    // Time metrics
                    avgTimeInBed: Math.round(avgTimeInBed),
                    avgTimeAsleep: Math.round(avgTimeAsleep),
                    avgSleepLatency: Math.round(avgSleepLatency),
                    avgWakeAfterSleep: Math.round(avgWakeAfterSleep),
                    avgSleepEfficiency: Math.round(avgSleepEfficiency * 10) / 10,

                    // Sleep stages
                    sleepStagesDistribution: sleepStages,

                    // Weekly patterns
                    weeklyPatterns,

                    // Temperature
                    temperatureData,

                    // Quality
                    qualityDistribution,

                    // Factors
                    factorsAnalysis,

                    // Consistency
                    consistencyScore,

                    // Best/Worst
                    bestSleep: {
                        id: bestSleep.id,
                        date: bestSleep.createdAt,
                        efficiency: bestSleep.metrics?.sleepEfficiency
                    },
                    worstSleep: {
                        id: worstSleep.id,
                        date: worstSleep.createdAt,
                        efficiency: worstSleep.metrics?.sleepEfficiency
                    },

                    // Trends
                    trends: this.calculateTrends(entries)
                };
            } catch (error) {
                console.error('Error calculating sleep stats:', error);
                return { count: 0, error: error.message };
            }
        },

        calculateWeeklyPatterns(entries) {
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const patterns = days.map(day => ({ day, avgDuration: 0, count: 0, avgEfficiency: 0 }));

            entries.forEach(entry => {
                const date = new Date(entry.createdAt);
                const dayIndex = date.getDay();
                patterns[dayIndex].count++;
                if (entry.metrics) {
                    patterns[dayIndex].avgDuration += entry.metrics.timeAsleep;
                    patterns[dayIndex].avgEfficiency += entry.metrics.sleepEfficiency;
                }
            });

            return patterns.map(p => ({
                day: p.day,
                avgDuration: p.count > 0 ? Math.round(p.avgDuration / p.count) : 0,
                avgEfficiency: p.count > 0 ? Math.round((p.avgEfficiency / p.count) * 10) / 10 : 0,
                count: p.count
            }));
        },

        calculateTemperatureData(entries) {
            const temps = entries
                .filter(e => e.environment?.roomTemperature)
                .map(e => ({
                    temp: parseFloat(e.environment.roomTemperature),
                    efficiency: e.metrics?.sleepEfficiency || 0,
                    feeling: e.environment.temperatureFeeling
                }));

            if (temps.length === 0) return { avgTemp: 0, optimalRange: [], distribution: {} };

            const avgTemp = temps.reduce((sum, t) => sum + t.temp, 0) / temps.length;

            // Find optimal temperature range (where efficiency is highest)
            const sortedByEfficiency = [...temps].sort((a, b) => b.efficiency - a.efficiency);
            const topPerformers = sortedByEfficiency.slice(0, Math.ceil(temps.length * 0.3));
            const optimalTemps = topPerformers.map(t => t.temp);
            const optimalRange = [
                Math.min(...optimalTemps),
                Math.max(...optimalTemps)
            ];

            // Temperature feeling distribution
            const feelingDist = temps.reduce((acc, t) => {
                if (t.feeling) acc[t.feeling] = (acc[t.feeling] || 0) + 1;
                return acc;
            }, {});

            return {
                avgTemp: Math.round(avgTemp * 10) / 10,
                optimalRange: optimalRange.map(t => Math.round(t * 10) / 10),
                distribution: feelingDist,
                correlation: this.calculateCorrelation(temps.map(t => t.temp), temps.map(t => t.efficiency))
            };
        },

        calculateQualityDistribution(entries) {
            const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

            entries.forEach(entry => {
                if (entry.sleep?.ratings?.overall) {
                    distribution[entry.sleep.ratings.overall]++;
                }
            });

            return distribution;
        },

        calculateFactorsImpact(entries) {
            const factors = {};

            entries.forEach(entry => {
                if (entry.sleep?.factors) {
                    entry.sleep.factors.forEach(factor => {
                        if (!factors[factor]) {
                            factors[factor] = { count: 0, totalEfficiency: 0, avgEfficiency: 0 };
                        }
                        factors[factor].count++;
                        if (entry.metrics?.sleepEfficiency) {
                            factors[factor].totalEfficiency += entry.metrics.sleepEfficiency;
                        }
                    });
                }
            });

            // Calculate average efficiency for each factor
            Object.keys(factors).forEach(factor => {
                factors[factor].avgEfficiency = factors[factor].count > 0
                    ? Math.round((factors[factor].totalEfficiency / factors[factor].count) * 10) / 10
                    : 0;
            });

            // Sort by impact (lower efficiency = higher negative impact)
            const sorted = Object.entries(factors)
                .map(([name, data]) => ({ name, ...data }))
                .sort((a, b) => a.avgEfficiency - b.avgEfficiency);

            return sorted;
        },

        calculateConsistencyScore(entries) {
            if (entries.length < 7) return 0;

            const last30Days = 30;
            const today = new Date();
            const entryDates = new Set();

            entries.forEach(entry => {
                const date = new Date(entry.createdAt);
                const daysDiff = Math.floor((today - date) / (1000 * 60 * 60 * 24));
                if (daysDiff <= last30Days) {
                    date.setHours(0, 0, 0, 0);
                    entryDates.add(date.getTime());
                }
            });

            return Math.round((entryDates.size / last30Days) * 100);
        },

        calculateTrends(entries) {
            if (entries.length < 7) return { direction: 'insufficient_data' };

            const sorted = [...entries]
                .filter(e => e.metrics)
                .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

            const recent = sorted.slice(-7);
            const previous = sorted.slice(-14, -7);

            if (previous.length === 0) return { direction: 'insufficient_data' };

            const recentAvg = recent.reduce((sum, e) => sum + e.metrics.sleepEfficiency, 0) / recent.length;
            const previousAvg = previous.reduce((sum, e) => sum + e.metrics.sleepEfficiency, 0) / previous.length;

            const change = recentAvg - previousAvg;
            const percentChange = (change / previousAvg) * 100;

            return {
                direction: change > 0 ? 'improving' : change < 0 ? 'declining' : 'stable',
                change: Math.round(change * 10) / 10,
                percentChange: Math.round(percentChange * 10) / 10,
                recentAvg: Math.round(recentAvg * 10) / 10,
                previousAvg: Math.round(previousAvg * 10) / 10
            };
        },

        calculateCorrelation(x, y) {
            const n = x.length;
            const sumX = x.reduce((a, b) => a + b, 0);
            const sumY = y.reduce((a, b) => a + b, 0);
            const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
            const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
            const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

            const numerator = n * sumXY - sumX * sumY;
            const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

            return denominator === 0 ? 0 : Math.round((numerator / denominator) * 100) / 100;
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        },
    };
})();

const NapManager = (() => {
    const STORE_NAME = 'napData';
    const observers = new Set();
    let isInitialized = false;

    function notifyObservers(event, data) {
        observers.forEach(callback => callback(event, data));
    }

    return {
        async init() {
            if (isInitialized) return true;
            try {
                await openLifeDashJournalDB();
                isInitialized = true;
                notifyObservers('initialized', {});
                return true;
            } catch (error) {
                console.error('Error initializing NapManager:', error);
                return false;
            }
        },

        async save(entry) {
            if (!isInitialized) await this.init();
            try {
                const napEntry = {
                    ...entry,
                    id: entry.id || `nap_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    createdAt: entry.createdAt || new Date().toISOString(),
                    completedAt: entry.completedAt || new Date().toISOString(),
                    lastModified: new Date().toISOString(),
                };

                await IDBStorage.add(STORE_NAME, napEntry);
                notifyObservers('saved', { entry: napEntry });
                return napEntry;
            } catch (error) {
                console.error('Error saving nap entry:', error);
                notifyObservers('save_failed', { error: error.message });
                throw error;
            }
        },

        async getAll(options = {}) {
            if (!isInitialized) await this.init();
            try {
                let entries = await IDBStorage.getAll(STORE_NAME);

                if (options.startDate) {
                    const start = new Date(options.startDate);
                    entries = entries.filter(e => new Date(e.createdAt) >= start);
                }

                if (options.endDate) {
                    const end = new Date(options.endDate);
                    entries = entries.filter(e => new Date(e.createdAt) <= end);
                }

                if (options.type) {
                    entries = entries.filter(e => e.nap?.type === options.type);
                }

                entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

                return entries;
            } catch (error) {
                console.error('Error getting nap entries:', error);
                return [];
            }
        },

        async getById(id) {
            if (!isInitialized) await this.init();
            try {
                return await IDBStorage.get(STORE_NAME, id);
            } catch (error) {
                console.error('Error getting nap entry:', error);
                return null;
            }
        },

        async delete(id) {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.remove(STORE_NAME, id);
                notifyObservers('deleted', { id });
                return true;
            } catch (error) {
                console.error('Error deleting nap entry:', error);
                return false;
            }
        },

        async clearAll() {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.clear(STORE_NAME);
                notifyObservers('cleared', {});
                return true;
            } catch (error) {
                console.error('Error clearing nap data:', error);
                return false;
            }
        },

        async getStats(options = {}) {
            if (!isInitialized) await this.init();
            try {
                const entries = await this.getAll(options);

                if (entries.length === 0) {
                    return { count: 0, message: 'No nap data available' };
                }

                // Calculate stats
                const totalNaps = entries.length;
                const totalDuration = entries.reduce((sum, e) => sum + (e.nap?.duration || 0), 0);
                const avgDuration = totalDuration / totalNaps;

                // Nap type distribution
                const typeDistribution = {};
                entries.forEach(e => {
                    const type = e.nap?.type || 'unknown';
                    typeDistribution[type] = (typeDistribution[type] || 0) + 1;
                });

                // Refreshed level distribution
                const refreshedDistribution = {};
                entries.forEach(e => {
                    const level = e.nap?.refreshedLevel || 'unknown';
                    refreshedDistribution[level] = (refreshedDistribution[level] || 0) + 1;
                });

                // Time of day patterns
                const timePatterns = this.calculateTimePatterns(entries);

                // Weekly patterns
                const weeklyPatterns = this.calculateWeeklyPatterns(entries);

                // Duration distribution
                const durationDistribution = {
                    '0-15min': 0,
                    '15-30min': 0,
                    '30-60min': 0,
                    '60-90min': 0,
                    '90+min': 0
                };

                entries.forEach(e => {
                    const duration = e.nap?.duration || 0;
                    if (duration <= 15) durationDistribution['0-15min']++;
                    else if (duration <= 30) durationDistribution['15-30min']++;
                    else if (duration <= 60) durationDistribution['30-60min']++;
                    else if (duration <= 90) durationDistribution['60-90min']++;
                    else durationDistribution['90+min']++;
                });

                // Environment correlation
                const environmentCorrelation = this.calculateEnvironmentCorrelation(entries);

                return {
                    totalNaps,
                    totalDuration: Math.round(totalDuration),
                    avgDuration: Math.round(avgDuration),
                    typeDistribution,
                    refreshedDistribution,
                    timePatterns,
                    weeklyPatterns,
                    durationDistribution,
                    environmentCorrelation,
                    longestNap: entries.reduce((longest, e) =>
                        (e.nap?.duration || 0) > (longest.nap?.duration || 0) ? e : longest
                        , {}),
                    shortestNap: entries.reduce((shortest, e) =>
                        (e.nap?.duration || 999) < (shortest.nap?.duration || 999) ? e : shortest
                        , {}),
                    mostProductiveTime: this.findMostProductiveTime(entries)
                };
            } catch (error) {
                console.error('Error calculating nap stats:', error);
                return { count: 0, error: error.message };
            }
        },

        calculateTimePatterns(entries) {
            const timeSlots = {
                'Morning (6-12)': 0,
                'Afternoon (12-18)': 0,
                'Evening (18-24)': 0,
                'Night (0-6)': 0
            };

            entries.forEach(e => {
                if (e.nap?.startTime) {
                    const hour = parseInt(e.nap.startTime.split(':')[0]);
                    if (hour >= 6 && hour < 12) timeSlots['Morning (6-12)']++;
                    else if (hour >= 12 && hour < 18) timeSlots['Afternoon (12-18)']++;
                    else if (hour >= 18 && hour < 24) timeSlots['Evening (18-24)']++;
                    else timeSlots['Night (0-6)']++;
                }
            });

            return timeSlots;
        },

        calculateWeeklyPatterns(entries) {
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const patterns = days.map(day => ({ day, count: 0, avgDuration: 0, totalDuration: 0 }));

            entries.forEach(entry => {
                const date = new Date(entry.createdAt);
                const dayIndex = date.getDay();
                patterns[dayIndex].count++;
                patterns[dayIndex].totalDuration += entry.nap?.duration || 0;
            });

            return patterns.map(p => ({
                day: p.day,
                count: p.count,
                avgDuration: p.count > 0 ? Math.round(p.totalDuration / p.count) : 0
            }));
        },

        calculateEnvironmentCorrelation(entries) {
            const locations = {};
            const lighting = {};
            const noise = {};

            entries.forEach(e => {
                if (e.nap?.location) {
                    if (!locations[e.nap.location]) locations[e.nap.location] = { count: 0, totalQuality: 0 };
                    locations[e.nap.location].count++;
                    locations[e.nap.location].totalQuality += parseInt(e.nap?.refreshedLevel || 0);
                }

                if (e.nap?.lighting) {
                    if (!lighting[e.nap.lighting]) lighting[e.nap.lighting] = { count: 0, totalQuality: 0 };
                    lighting[e.nap.lighting].count++;
                    lighting[e.nap.lighting].totalQuality += parseInt(e.nap?.refreshedLevel || 0);
                }

                if (e.nap?.noise) {
                    if (!noise[e.nap.noise]) noise[e.nap.noise] = { count: 0, totalQuality: 0 };
                    noise[e.nap.noise].count++;
                    noise[e.nap.noise].totalQuality += parseInt(e.nap?.refreshedLevel || 0);
                }
            });

            return { locations, lighting, noise };
        },

        findMostProductiveTime(entries) {
            const timeQuality = {};

            entries.forEach(e => {
                if (e.nap?.startTime) {
                    const hour = parseInt(e.nap.startTime.split(':')[0]);
                    if (!timeQuality[hour]) timeQuality[hour] = { count: 0, totalQuality: 0 };
                    timeQuality[hour].count++;
                    timeQuality[hour].totalQuality += parseInt(e.nap?.refreshedLevel || 0);
                }
            });

            let bestHour = 0;
            let bestAvg = 0;

            Object.entries(timeQuality).forEach(([hour, data]) => {
                const avg = data.totalQuality / data.count;
                if (avg > bestAvg) {
                    bestAvg = avg;
                    bestHour = hour;
                }
            });

            return { hour: bestHour, quality: Math.round(bestAvg * 10) / 10 };
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        },
    };
})();


const MoodDataManager = (() => {
    const STORE_NAME = 'moodEntries';
    let isInitialized = false;
    const observers = new Set();

    function notifyObservers(event, data) {
        const observerCopy = Array.from(observers);
        observerCopy.forEach(callback => {
            callback(event, data);
        });
    }

    function validateEntry(entry) {
        if (!entry || typeof entry !== 'object') {
            throw new Error('Invalid entry: must be an object');
        }
        if (!entry.mood) {
            throw new Error('Invalid entry: must have a mood selected');
        }
        if (!entry.moodValue || entry.moodValue < 1 || entry.moodValue > 10) {
            throw new Error('Invalid entry: mood value must be between 1 and 10');
        }
        return true;
    }

    function processEntry(entry) {
        const processed = {
            ...entry,
            date: entry.date ? new Date(entry.date) : new Date(),
            lastModified: entry.lastModified ? new Date(entry.lastModified) : new Date(),
            createdAt: entry.createdAt ? new Date(entry.createdAt) : new Date(),

            // Ensure all arrays exist
            factors: entry.factors || [],
            activities: entry.activities || [],
            symptoms: entry.symptoms || [],
            tags: entry.tags || [],
            photos: entry.photos || [],

            // Ensure all values have defaults
            energy: entry.energy || 5,
            stress: entry.stress || 5,
            anxiety: entry.anxiety || 5,
            productivity: entry.productivity || 5,
            focus: entry.focus || 5,
            social: entry.social || 5,
            motivation: entry.motivation || 5,

            // Health metrics defaults
            sleepQuality: entry.sleepQuality || 0,
            sleepHours: entry.sleepHours || null,
            waterIntake: entry.waterIntake || null,
            mealsCount: entry.mealsCount || null,
            exerciseDuration: entry.exerciseDuration || null,
            screenTime: entry.screenTime || null,
            caffeine: entry.caffeine || null,
            alcohol: entry.alcohol || null,
            medications: entry.medications || false,

            // Notes
            notes: entry.notes || '',
            gratitude: entry.gratitude || '',

            // Location
            location: entry.location || null,
            weather: entry.weather || '',
            temperature: entry.temperature || null,
            season: entry.season || ''
        };

        if (!processed.id) {
            processed.id = `mood_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }

        return processed;
    }

    function calculateMoodScore(entries) {
        if (!entries || entries.length === 0) return 0;

        const total = entries.reduce((sum, entry) => sum + (entry.moodValue || 0), 0);
        return (total / entries.length).toFixed(1);
    }

    function calculateAverageLevels(entries) {
        if (!entries || entries.length === 0) {
            return {
                energy: 5,
                stress: 5,
                anxiety: 5,
                productivity: 5,
                focus: 5,
                social: 5,
                motivation: 5
            };
        }

        const levels = ['energy', 'stress', 'anxiety', 'productivity', 'focus', 'social', 'motivation'];
        const averages = {};

        levels.forEach(level => {
            const total = entries.reduce((sum, entry) => sum + (entry[level] || 5), 0);
            averages[level] = (total / entries.length).toFixed(1);
        });

        return averages;
    }

    function getMoodDistribution(entries) {
        const distribution = {};

        entries.forEach(entry => {
            const mood = entry.mood;
            distribution[mood] = (distribution[mood] || 0) + 1;
        });

        return distribution;
    }

    function getMostCommonMood(entries) {
        const distribution = getMoodDistribution(entries);

        let mostCommon = '';
        let maxCount = 0;

        Object.entries(distribution).forEach(([mood, count]) => {
            if (count > maxCount) {
                maxCount = count;
                mostCommon = mood;
            }
        });

        return mostCommon || 'neutral';
    }

    function calculateCurrentStreak(entries) {
        if (!entries || entries.length === 0) return 0;

        const entryDates = new Set();
        entries.forEach(entry => {
            const date = new Date(entry.date);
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

    function calculateLongestStreak(entries) {
        if (!entries || entries.length === 0) return 0;

        const uniqueDates = [...new Set(entries.map(entry => {
            const date = new Date(entry.date);
            date.setHours(0, 0, 0, 0);
            return date.getTime();
        }))].sort((a, b) => a - b);

        let longestStreak = 0;
        let currentStreak = 1;

        for (let i = 1; i < uniqueDates.length; i++) {
            const prevDate = uniqueDates[i - 1];
            const currentDate = uniqueDates[i];

            if (currentDate - prevDate === 24 * 60 * 60 * 1000) {
                currentStreak++;
            } else {
                longestStreak = Math.max(longestStreak, currentStreak);
                currentStreak = 1;
            }
        }

        return Math.max(longestStreak, currentStreak);
    }

    function getFactorsAnalysis(entries) {
        const factorsImpact = {};

        entries.forEach(entry => {
            if (entry.factors && Array.isArray(entry.factors)) {
                entry.factors.forEach(factor => {
                    if (!factorsImpact[factor]) {
                        factorsImpact[factor] = {
                            count: 0,
                            totalMoodValue: 0,
                            avgMoodValue: 0
                        };
                    }
                    factorsImpact[factor].count++;
                    factorsImpact[factor].totalMoodValue += entry.moodValue;
                });
            }
        });

        // Calculate averages
        Object.keys(factorsImpact).forEach(factor => {
            factorsImpact[factor].avgMoodValue =
                (factorsImpact[factor].totalMoodValue / factorsImpact[factor].count).toFixed(1);
        });

        // Sort by impact (higher mood value = positive impact)
        return Object.entries(factorsImpact)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.avgMoodValue - a.avgMoodValue);
    }

    function getWeeklyPatterns(entries) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const patterns = days.map(day => ({
            day,
            count: 0,
            totalMood: 0,
            avgMood: 0,
            avgEnergy: 0,
            totalEnergy: 0
        }));

        entries.forEach(entry => {
            const date = new Date(entry.date);
            const dayIndex = date.getDay();
            patterns[dayIndex].count++;
            patterns[dayIndex].totalMood += entry.moodValue;
            patterns[dayIndex].totalEnergy += entry.energy || 5;
        });

        return patterns.map(p => ({
            day: p.day,
            count: p.count,
            avgMood: p.count > 0 ? (p.totalMood / p.count).toFixed(1) : 0,
            avgEnergy: p.count > 0 ? (p.totalEnergy / p.count).toFixed(1) : 0
        }));
    }

    function getMonthlyTrends(entries) {
        const monthlyData = {};

        entries.forEach(entry => {
            const date = new Date(entry.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = {
                    count: 0,
                    totalMood: 0,
                    totalEnergy: 0,
                    totalStress: 0
                };
            }

            monthlyData[monthKey].count++;
            monthlyData[monthKey].totalMood += entry.moodValue;
            monthlyData[monthKey].totalEnergy += entry.energy || 5;
            monthlyData[monthKey].totalStress += entry.stress || 5;
        });

        return Object.entries(monthlyData)
            .map(([month, data]) => ({
                month,
                count: data.count,
                avgMood: (data.totalMood / data.count).toFixed(1),
                avgEnergy: (data.totalEnergy / data.count).toFixed(1),
                avgStress: (data.totalStress / data.count).toFixed(1)
            }))
            .sort((a, b) => a.month.localeCompare(b.month));
    }

    function getHealthCorrelations(entries) {
        const sleepCorrelation = [];
        const exerciseCorrelation = [];
        const waterCorrelation = [];

        entries.forEach(entry => {
            if (entry.sleepHours) {
                sleepCorrelation.push({
                    hours: entry.sleepHours,
                    mood: entry.moodValue,
                    energy: entry.energy
                });
            }

            if (entry.exerciseDuration) {
                exerciseCorrelation.push({
                    duration: entry.exerciseDuration,
                    mood: entry.moodValue,
                    energy: entry.energy
                });
            }

            if (entry.waterIntake) {
                waterCorrelation.push({
                    glasses: entry.waterIntake,
                    mood: entry.moodValue,
                    energy: entry.energy
                });
            }
        });

        return {
            sleep: sleepCorrelation,
            exercise: exerciseCorrelation,
            water: waterCorrelation
        };
    }

    return {
        async init() {
            try {
                await openLifeDashJournalDB();

                const savedEntries = await IDBStorage.getAll(STORE_NAME);

                notifyObservers('initialized', {
                    count: savedEntries.length,
                    source: savedEntries.length === 0 ? 'empty' : 'database'
                });

                isInitialized = true;
                return savedEntries;

            } catch (error) {
                console.error('Error initializing mood data:', error);
                notifyObservers('initialization_failed', {
                    error: error,
                    message: error.message
                });
                return false;
            }
        },

        async getAll(options = {}) {
            if (!isInitialized) await this.init();
            const entries = await IDBStorage.getAll(STORE_NAME);
            let result = [...entries];

            // Filter by mood
            if (options.mood) {
                result = result.filter(e => e.mood === options.mood);
            }

            // Filter by mood value range
            if (options.minMoodValue) {
                result = result.filter(e => e.moodValue >= options.minMoodValue);
            }
            if (options.maxMoodValue) {
                result = result.filter(e => e.moodValue <= options.maxMoodValue);
            }

            // Filter by date range
            if (options.startDate) {
                const start = new Date(options.startDate);
                result = result.filter(e => new Date(e.date) >= start);
            }
            if (options.endDate) {
                const end = new Date(options.endDate);
                result = result.filter(e => new Date(e.date) <= end);
            }

            // Filter by factors
            if (options.factors && options.factors.length > 0) {
                result = result.filter(e =>
                    e.factors && options.factors.some(factor => e.factors.includes(factor))
                );
            }

            // Filter by activities
            if (options.activities && options.activities.length > 0) {
                result = result.filter(e =>
                    e.activities && options.activities.some(activity => e.activities.includes(activity))
                );
            }

            // Search in notes and gratitude
            if (options.search) {
                const search = options.search.toLowerCase();
                result = result.filter(e =>
                    (e.notes?.toLowerCase().includes(search)) ||
                    (e.gratitude?.toLowerCase().includes(search)) ||
                    (e.tags?.some(tag => tag.toLowerCase().includes(search)))
                );
            }

            // Sort
            const sortBy = options.sortBy || 'date';
            const sortOrder = options.sortOrder || 'desc';

            result.sort((a, b) => {
                let aVal, bVal;

                switch (sortBy) {
                    case 'date':
                        aVal = new Date(a.date);
                        bVal = new Date(b.date);
                        break;
                    case 'moodValue':
                        aVal = a.moodValue;
                        bVal = b.moodValue;
                        break;
                    case 'energy':
                        aVal = a.energy;
                        bVal = b.energy;
                        break;
                    case 'stress':
                        aVal = a.stress;
                        bVal = b.stress;
                        break;
                    default:
                        aVal = new Date(a.date);
                        bVal = new Date(b.date);
                }

                if (sortOrder === 'asc') {
                    return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
                } else {
                    return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
                }
            });

            // Limit
            if (options.limit) {
                result = result.slice(0, options.limit);
            }

            return result;
        },

        async getById(id) {
            if (!isInitialized) await this.init();
            try {
                return await IDBStorage.get(STORE_NAME, id);
            } catch (error) {
                console.error('Error getting entry by ID:', error);
                notifyObservers('get_failed', { id, error: error.message });
                return null;
            }
        },

        async save(entry) {
            try {
                if (!isInitialized) await this.init();
                validateEntry(entry);

                const processedEntry = processEntry(entry);
                await IDBStorage.add(STORE_NAME, processedEntry);

                notifyObservers('saved', { entry: processedEntry });

                return processedEntry;

            } catch (error) {
                console.error('Error saving mood entry:', error);
                notifyObservers('save_failed', { error: error, message: error.message });
                throw error;
            }
        },

        async update(id, updates) {
            try {
                if (!isInitialized) await this.init();

                const existing = await IDBStorage.get(STORE_NAME, id);
                if (!existing) {
                    throw new Error('Entry not found');
                }

                const updated = {
                    ...existing,
                    ...updates,
                    id: existing.id, // Ensure ID doesn't change
                    lastModified: new Date()
                };

                validateEntry(updated);
                const processedEntry = processEntry(updated);

                await IDBStorage.update(STORE_NAME, processedEntry);
                notifyObservers('updated', { entry: processedEntry });

                return processedEntry;

            } catch (error) {
                console.error('Error updating mood entry:', error);
                notifyObservers('update_failed', { id, error: error.message });
                throw error;
            }
        },

        async delete(id) {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.remove(STORE_NAME, id);

                notifyObservers('deleted', { id });

                return true;

            } catch (error) {
                console.error('Error deleting mood entry:', error);
                notifyObservers('delete_failed', { id, error: error.message });
                return false;
            }
        },

        async deleteMany(ids) {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.removeMany(STORE_NAME, ids);

                notifyObservers('deleted', { ids });

                return true;

            } catch (error) {
                console.error('Error deleting mood entries:', error);
                notifyObservers('delete_failed', { ids, error: error.message });
                return false;
            }
        },

        async clearAll() {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.clear(STORE_NAME);

                notifyObservers('cleared', {});

                return true;

            } catch (error) {
                console.error('Error clearing mood entries:', error);
                notifyObservers('clear_failed', { error: error.message });
                return false;
            }
        },

        async search(query, options = {}) {
            return this.getAll({
                search: query,
                ...options
            });
        },

        async getStats(options = {}) {
            if (!isInitialized) await this.init();

            let entries;

            if (options.entries && Array.isArray(options.entries)) {
                entries = options.entries;
            } else {
                entries = await this.getAll(options);
            }

            const filteredImages = await LifeDash.MoodImageManager.getImagesByFilter(options);

            return {
                totalEntries: entries.length,

                // Mood metrics
                avgMoodScore: calculateMoodScore(entries),
                mostCommonMood: getMostCommonMood(entries),
                moodDistribution: getMoodDistribution(entries),

                // Level averages
                averageLevels: calculateAverageLevels(entries),

                // Streaks
                currentStreak: calculateCurrentStreak(entries),
                longestStreak: calculateLongestStreak(entries),

                // Factors analysis
                factorsAnalysis: getFactorsAnalysis(entries),

                // Patterns
                weeklyPatterns: getWeeklyPatterns(entries),
                monthlyTrends: getMonthlyTrends(entries),

                // Health correlations
                healthCorrelations: getHealthCorrelations(entries),

                // Images
                totalImages: filteredImages.length,
                imageStats: {
                    totalSize: filteredImages.reduce((sum, img) => sum + img.size, 0),
                    totalSizeMB: (filteredImages.reduce((sum, img) => sum + img.size, 0) / 1024 / 1024).toFixed(2),
                    averageSize: filteredImages.length > 0 ?
                        (filteredImages.reduce((sum, img) => sum + img.size, 0) / filteredImages.length / 1024).toFixed(2) + ' KB' : '0 KB'
                },

                // Activity stats
                topActivities: this.getTopActivities(entries, 5),
                topFactors: this.getTopFactors(entries, 5),

                // Best/Worst days
                bestDay: this.getBestDay(entries),
                worstDay: this.getWorstDay(entries),

                // Consistency
                consistencyScore: this.calculateConsistencyScore(entries)
            };
        },

        getTopActivities(entries, limit = 5) {
            const activities = {};

            entries.forEach(entry => {
                if (entry.activities && Array.isArray(entry.activities)) {
                    entry.activities.forEach(activity => {
                        activities[activity] = (activities[activity] || 0) + 1;
                    });
                }
            });

            return Object.entries(activities)
                .sort(([, a], [, b]) => b - a)
                .slice(0, limit)
                .map(([name, count]) => ({ name, count }));
        },

        getTopFactors(entries, limit = 5) {
            const factors = {};

            entries.forEach(entry => {
                if (entry.factors && Array.isArray(entry.factors)) {
                    entry.factors.forEach(factor => {
                        factors[factor] = (factors[factor] || 0) + 1;
                    });
                }
            });

            return Object.entries(factors)
                .sort(([, a], [, b]) => b - a)
                .slice(0, limit)
                .map(([name, count]) => ({ name, count }));
        },

        getBestDay(entries) {
            if (entries.length === 0) return null;

            return entries.reduce((best, entry) =>
                entry.moodValue > (best.moodValue || 0) ? entry : best
                , {});
        },

        getWorstDay(entries) {
            if (entries.length === 0) return null;

            return entries.reduce((worst, entry) =>
                entry.moodValue < (worst.moodValue || 10) ? entry : worst
                , {});
        },

        calculateConsistencyScore(entries) {
            if (entries.length === 0) return 0;

            const last30Days = 30;
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const entryDates = new Set();
            entries.forEach(entry => {
                const date = new Date(entry.date);
                date.setHours(0, 0, 0, 0);
                if ((today - date) <= (last30Days * 24 * 60 * 60 * 1000)) {
                    entryDates.add(date.getTime());
                }
            });

            const score = Math.round((entryDates.size / last30Days) * 100);
            return Math.min(score, 100);
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        }
    };
})();

const MoodImageManager = (() => {
    const STORE_NAME = 'moodImages';
    let isInitialized = false;
    const observers = new Set();

    const CONFIG = {
        MAX_IMAGE_SIZE: 5 * 1024 * 1024,
        COMPRESSION_QUALITY: 0.9,
    };

    function notifyObservers(event, data) {
        observers.forEach(callback => callback(event, data));
    }

    function generateImageId() {
        return `moodimg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    return {
        async init() {
            if (isInitialized) return true;
            try {
                await openLifeDashJournalDB();

                // Create object store if it doesn't exist
                const db = await openLifeDashJournalDB();
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    // Will be created on next version upgrade
                    console.log('MoodImages store will be created on next DB upgrade');
                }

                isInitialized = true;
                notifyObservers('initialized', {});
                return true;
            } catch (error) {
                console.error('Error initializing MoodImageManager:', error);
                return false;
            }
        },

        async compressImage(file) {
            return new Promise((resolve, reject) => {
                if (!file.type.startsWith('image/') || file.type.includes('svg') || file.size < 50000) {
                    resolve(file);
                    return;
                }

                if (file.size <= CONFIG.MAX_IMAGE_SIZE && CONFIG.COMPRESSION_QUALITY === 1) {
                    return resolve(file);
                }

                const img = new Image();
                const url = URL.createObjectURL(file);

                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');

                    const scaleFactor = Math.sqrt(CONFIG.MAX_IMAGE_SIZE / file.size);
                    canvas.width = img.width * scaleFactor;
                    canvas.height = img.height * scaleFactor;

                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                    canvas.toBlob(
                        (blob) => {
                            URL.revokeObjectURL(url);
                            if (blob) {
                                resolve(blob);
                            } else {
                                reject(new Error('Image compression failed'));
                            }
                        },
                        file.type,
                        CONFIG.COMPRESSION_QUALITY
                    );
                };

                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    reject(new Error('Failed to load image for compression'));
                };

                img.src = url;
            });
        },

        async storeImage(entryId, file) {
            if (!isInitialized) await this.init();
            try {
                const compressedImage = await this.compressImage(file);

                const imageRecord = {
                    id: generateImageId(),
                    name: file.name,
                    entryId: entryId,
                    blob: compressedImage,
                    size: compressedImage.size,
                    type: compressedImage.type,
                    uploadedAt: new Date(),
                    metadata: {
                        originalSize: file.size,
                        compressionRatio: (compressedImage.size / file.size).toFixed(3),
                        dimensions: await this.getImageDimensions(compressedImage)
                    }
                };

                await IDBStorage.add(STORE_NAME, imageRecord);
                notifyObservers('image_stored', { imageRecord });

                return imageRecord;

            } catch (error) {
                console.error('Error storing mood image:', error);
                notifyObservers('store_failed', { error: error.message, entryId });
                throw error;
            }
        },

        async getImageById(id) {
            if (!isInitialized) await this.init();
            try {
                const image = await IDBStorage.get(STORE_NAME, id);
                if (!image) return null;

                const dataURL = await this.blobToDataURL(image.blob);
                image._dataURL = dataURL;

                notifyObservers('image_fetched', { id, image });
                return {
                    url: dataURL,
                    record: image
                };
            } catch (error) {
                console.error('Error fetching mood image by ID:', error);
                notifyObservers('fetch_failed', { error: error.message, id });
                return null;
            }
        },

        blobToDataURL(blob) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        },

        async deleteImageById(id) {
            if (!isInitialized) await this.init();
            try {
                const image = await IDBStorage.get(STORE_NAME, id);
                if (image && image._objectURL) {
                    URL.revokeObjectURL(image._objectURL);
                }
                if (image && image._dataURL) {
                    image._dataURL = null;
                }
                await IDBStorage.remove(STORE_NAME, id);
                notifyObservers('image_deleted', { id });
                return true;
            } catch (error) {
                console.error('Error deleting mood image by ID:', error);
                notifyObservers('delete_failed', { error: error.message, id });
                return false;
            }
        },

        async getImagesByEntryId(entryId) {
            if (!isInitialized) await this.init();
            try {
                const images = await IDBStorage.getByIndex(STORE_NAME, 'entryId', entryId, { getAll: true });

                const imagesWithDataURLs = await Promise.all(
                    images.map(async (image) => {
                        if (!image._dataURL) {
                            image._dataURL = await this.blobToDataURL(image.blob);
                        }
                        return image;
                    })
                );

                notifyObservers('images_fetched', { entryId, images: imagesWithDataURLs });
                return imagesWithDataURLs;
            } catch (error) {
                console.error('Error fetching mood images by entryId:', error);
                notifyObservers('fetch_failed', { error: error.message, entryId });
                return [];
            }
        },

        async getAllImages() {
            if (!isInitialized) await this.init();
            try {
                const images = await IDBStorage.getAll(STORE_NAME);

                const imagesWithDataURLs = await Promise.all(
                    images.map(async (image) => {
                        if (!image._dataURL) {
                            image._dataURL = await this.blobToDataURL(image.blob);
                        }
                        return image;
                    })
                );

                notifyObservers('all_images_fetched', { images: imagesWithDataURLs });
                return imagesWithDataURLs;
            } catch (error) {
                console.error('Error fetching all mood images:', error);
                notifyObservers('fetch_failed', { error: error.message });
                return [];
            }
        },

        async getImagesByFilter(options = {}) {
            if (!isInitialized) await this.init();

            let allImages = await this.getAllImages();

            if (Object.keys(options).length === 0) {
                return allImages;
            }

            if (options.entries && Array.isArray(options.entries)) {
                const filteredEntryIds = new Set(options.entries.map(entry => entry.id));
                allImages = allImages.filter(img => filteredEntryIds.has(img.entryId));
            } else if (options.startDate || options.endDate || options.mood || options.search) {
                const filteredEntries = await MoodDataManager.getAll(options);
                const filteredEntryIds = new Set(filteredEntries.map(entry => entry.id));
                allImages = allImages.filter(img => filteredEntryIds.has(img.entryId));
            }

            if (options.minSize) {
                allImages = allImages.filter(img => img.size >= options.minSize);
            }

            if (options.maxSize) {
                allImages = allImages.filter(img => img.size <= options.maxSize);
            }

            if (options.imageType) {
                allImages = allImages.filter(img => img.type.includes(options.imageType));
            }

            return allImages;
        },

        async getStorageStats() {
            if (!isInitialized) await this.init();

            const images = await IDBStorage.getAll(STORE_NAME);
            const totalSize = images.reduce((sum, img) => sum + img.size, 0);
            const averageSize = images.length ? totalSize / images.length : 0;

            return {
                totalImages: images.length,
                totalSize: totalSize,
                totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
                totalSizeKB: (totalSize / 1024).toFixed(2),
                averageSize: (averageSize / 1024).toFixed(2) + ' KB',
                largestImage: images.reduce((largest, img) =>
                    img.size > largest.size ? img : largest, { size: 0, name: '' }),
                smallestImage: images.reduce((smallest, img) =>
                    (smallest.size === 0 || img.size < smallest.size) ? img : smallest, { size: 0, name: '' }),
                compressionSavings: images.reduce((savings, img) =>
                    savings + ((img.metadata?.originalSize || img.size) - img.size), 0)
            };
        },

        async getImageDimensions(blob) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                const url = URL.createObjectURL(blob);

                img.onload = () => {
                    const dimensions = { width: img.width, height: img.height };
                    URL.revokeObjectURL(url);
                    resolve(dimensions);
                };

                img.onerror = () => {
                    URL.revokeObjectURL(url);
                    reject(new Error('Failed to load image for dimension extraction'));
                };

                img.src = url;
            });
        },

        async cleanupOrphanedImages() {
            if (!isInitialized) await this.init();
            try {
                const images = await IDBStorage.getAll(STORE_NAME);
                const moodEntries = await IDBStorage.getAll('moodEntries');
                const validEntryIds = new Set(moodEntries.map(entry => entry.id));

                const orphanedImages = images.filter(img => !validEntryIds.has(img.entryId));
                const orphanedImageIds = orphanedImages.map(img => img.id);

                await IDBStorage.removeMany(STORE_NAME, orphanedImageIds);

                notifyObservers('orphaned_images_cleaned', { count: orphanedImageIds.length, ids: orphanedImageIds });

                return orphanedImageIds;
            } catch (error) {
                console.error('Error cleaning up orphaned mood images:', error);
                notifyObservers('cleanup_failed', { error: error.message });
                return [];
            }
        },

        async clearAll() {
            if (!isInitialized) await this.init();
            try {
                await IDBStorage.clear(STORE_NAME);
                notifyObservers('cleared', {});
                return true;
            } catch (error) {
                console.error('Error clearing all mood images:', error);
                notifyObservers('clear_failed', { error: error.message });
                return false;
            }
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        }
    };
})();


const HeartbreakDataManager = (() => {
    const STORE_NAME = 'heartbreakEntries';
    let isInitialized = false;
    const observers = new Set();

    function notifyObservers(event, data) {
        const observerCopy = Array.from(observers);
        observerCopy.forEach(callback => {
            callback(event, data);
        });
    }

    function validateEntry(entry) {
        if (!entry || typeof entry !== 'object') {
            throw new Error('Invalid entry: must be an object');
        }
        if (!entry.intensity || entry.intensity < 1 || entry.intensity > 10) {
            throw new Error('Invalid entry: intensity must be between 1 and 10');
        }
        return true;
    }

    function processEntry(entry) {
        const processed = {
            ...entry,
            date: entry.date ? new Date(entry.date) : new Date(),
            timestamp: entry.timestamp || new Date().toISOString(),
            lastModified: new Date().toISOString(),
            createdAt: entry.createdAt ? new Date(entry.createdAt) : new Date(),

            // Ensure all arrays exist
            triggers: entry.triggers || [],
            emotions: entry.emotions || [],
            coping: entry.coping || [],
            crisisFactors: entry.crisisFactors || [],

            // Core data
            intensity: entry.intensity || 5,
            category: entry.category || 'memories',
            notes: entry.notes || '',

            // Optional fields
            breakthrough: entry.breakthrough || false,
            isDraft: entry.isDraft || false
        };

        if (!processed.id) {
            processed.id = `heartbreak_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }

        return processed;
    }

    return {
        async init() {
            if (isInitialized) return true;
            try {
                await openLifeDashJournalDB();

                // Check if store exists, if not it will be created on next DB upgrade
                const db = await openLifeDashJournalDB();
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    console.warn('HeartbreakEntries store will be created on next DB upgrade');
                }

                isInitialized = true;
                notifyObservers('initialized', {});
                return true;
            } catch (error) {
                console.error('Error initializing HeartbreakDataManager:', error);
                notifyObservers('initialization_failed', { error: error.message });
                return false;
            }
        },

        async save(entry) {
            try {
                if (!isInitialized) await this.init();
                validateEntry(entry);

                const processedEntry = processEntry(entry);
                await IDBStorage.add(STORE_NAME, processedEntry);

                notifyObservers('saved', { entry: processedEntry });
                return processedEntry;

            } catch (error) {
                console.error('Error saving heartbreak entry:', error);
                notifyObservers('save_failed', { error: error.message });
                throw error;
            }
        },

        async getAll(options = {}) {
            if (!isInitialized) await this.init();

            try {
                let entries = await IDBStorage.getAll(STORE_NAME);
                let result = [...entries];

                // Filter by intensity range
                if (options.minIntensity) {
                    result = result.filter(e => e.intensity >= options.minIntensity);
                }
                if (options.maxIntensity) {
                    result = result.filter(e => e.intensity <= options.maxIntensity);
                }

                // Filter by date range
                if (options.startDate) {
                    const start = new Date(options.startDate);
                    result = result.filter(e => new Date(e.date) >= start);
                }
                if (options.endDate) {
                    const end = new Date(options.endDate);
                    result = result.filter(e => new Date(e.date) <= end);
                }

                // Filter by category
                if (options.category) {
                    result = result.filter(e => e.category === options.category);
                }

                // Filter by triggers
                if (options.triggers && options.triggers.length > 0) {
                    result = result.filter(e =>
                        e.triggers && options.triggers.some(trigger => e.triggers.includes(trigger))
                    );
                }

                // Filter by emotions
                if (options.emotions && options.emotions.length > 0) {
                    result = result.filter(e =>
                        e.emotions && options.emotions.some(emotion => e.emotions.includes(emotion))
                    );
                }

                // Search in notes
                if (options.search) {
                    const search = options.search.toLowerCase();
                    result = result.filter(e =>
                        (e.notes?.toLowerCase().includes(search))
                    );
                }

                // Sort
                const sortBy = options.sortBy || 'date';
                const sortOrder = options.sortOrder || 'desc';

                result.sort((a, b) => {
                    let aVal, bVal;

                    switch (sortBy) {
                        case 'date':
                            aVal = new Date(a.date);
                            bVal = new Date(b.date);
                            break;
                        case 'intensity':
                            aVal = a.intensity;
                            bVal = b.intensity;
                            break;
                        default:
                            aVal = new Date(a.date);
                            bVal = new Date(b.date);
                    }

                    if (sortOrder === 'asc') {
                        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
                    } else {
                        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
                    }
                });

                // Limit
                if (options.limit) {
                    result = result.slice(0, options.limit);
                }

                return result;
            } catch (error) {
                console.error('Error getting heartbreak entries:', error);
                return [];
            }
        },

        async getById(id) {
            if (!isInitialized) await this.init();
            try {
                return await IDBStorage.get(STORE_NAME, id);
            } catch (error) {
                console.error('Error getting entry by ID:', error);
                notifyObservers('get_failed', { id, error: error.message });
                return null;
            }
        },

        async update(id, updates) {
            try {
                if (!isInitialized) await this.init();

                const existing = await IDBStorage.get(STORE_NAME, id);
                if (!existing) {
                    throw new Error('Entry not found');
                }

                const updated = {
                    ...existing,
                    ...updates,
                    id: existing.id,
                    lastModified: new Date().toISOString()
                };

                validateEntry(updated);
                const processedEntry = processEntry(updated);

                await IDBStorage.update(STORE_NAME, processedEntry);
                notifyObservers('updated', { entry: processedEntry });

                return processedEntry;

            } catch (error) {
                console.error('Error updating heartbreak entry:', error);
                notifyObservers('update_failed', { id, error: error.message });
                throw error;
            }
        },

        async delete(id) {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.remove(STORE_NAME, id);

                notifyObservers('deleted', { id });
                return true;

            } catch (error) {
                console.error('Error deleting heartbreak entry:', error);
                notifyObservers('delete_failed', { id, error: error.message });
                return false;
            }
        },

        async deleteMany(ids) {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.removeMany(STORE_NAME, ids);

                notifyObservers('deleted', { ids });
                return true;

            } catch (error) {
                console.error('Error deleting heartbreak entries:', error);
                notifyObservers('delete_failed', { ids, error: error.message });
                return false;
            }
        },

        async clearAll() {
            try {
                if (!isInitialized) await this.init();
                await IDBStorage.clear(STORE_NAME);

                notifyObservers('cleared', {});
                return true;

            } catch (error) {
                console.error('Error clearing heartbreak entries:', error);
                notifyObservers('clear_failed', { error: error.message });
                return false;
            }
        },

        async search(query, options = {}) {
            return this.getAll({
                search: query,
                ...options
            });
        },

        async getStats(options = {}) {
            if (!isInitialized) await this.init();

            let entries;

            if (options.entries && Array.isArray(options.entries)) {
                entries = options.entries;
            } else {
                entries = await this.getAll(options);
            }

            if (entries.length === 0) {
                return {
                    totalEntries: 0,
                    averagePain: 0,
                    highestPain: 0,
                    lowestPain: 0,
                    goodDays: 0,
                    difficultDays: 0,
                    mostCommonTrigger: null,
                    mostCommonEmotion: null,
                    healthyCopingPercentage: 0,
                    currentStreak: 0,
                    longestStreak: 0,
                    healingScore: 0,
                    progressTrend: 'stable'
                };
            }

            // Calculate stats
            const totalEntries = entries.length;
            const intensities = entries.map(e => e.intensity);
            const totalPain = intensities.reduce((sum, val) => sum + val, 0);
            const averagePain = totalPain / totalEntries;
            const highestPain = Math.max(...intensities);
            const lowestPain = Math.min(...intensities);

            // Good vs Difficult days
            const goodDays = entries.filter(e => e.intensity <= 4).length;
            const difficultDays = entries.filter(e => e.intensity >= 7).length;

            // Trigger frequency
            const triggerFrequency = {};
            entries.forEach(entry => {
                (entry.triggers || []).forEach(trigger => {
                    triggerFrequency[trigger] = (triggerFrequency[trigger] || 0) + 1;
                });
            });
            const mostCommonTrigger = Object.keys(triggerFrequency).length > 0
                ? Object.keys(triggerFrequency).reduce((a, b) =>
                    triggerFrequency[a] > triggerFrequency[b] ? a : b
                )
                : null;

            // Emotion frequency
            const emotionFrequency = {};
            entries.forEach(entry => {
                (entry.emotions || []).forEach(emotion => {
                    emotionFrequency[emotion] = (emotionFrequency[emotion] || 0) + 1;
                });
            });
            const mostCommonEmotion = Object.keys(emotionFrequency).length > 0
                ? Object.keys(emotionFrequency).reduce((a, b) =>
                    emotionFrequency[a] > emotionFrequency[b] ? a : b
                )
                : null;

            // Coping strategies
            const healthyCoping = ['exercise', 'meditation', 'journaling', 'friends', 'therapy', 'creative', 'nature', 'breathing'];
            let healthyCount = 0;
            let totalCoping = 0;

            const copingFrequency = {};
            entries.forEach(entry => {
                (entry.coping || []).forEach(strategy => {
                    copingFrequency[strategy] = (copingFrequency[strategy] || 0) + 1;
                    totalCoping++;
                    if (healthyCoping.includes(strategy)) {
                        healthyCount++;
                    }
                });
            });

            const healthyCopingPercentage = totalCoping > 0
                ? Math.round((healthyCount / totalCoping) * 100)
                : 0;

            // Calculate streaks
            const currentStreak = this.calculateCurrentStreak(entries);
            const longestStreak = this.calculateLongestStreak(entries);

            // Progress trend
            const firstHalf = entries.slice(0, Math.floor(entries.length / 2));
            const secondHalf = entries.slice(Math.floor(entries.length / 2));

            let progressTrend = 'stable';
            if (firstHalf.length > 0 && secondHalf.length > 0) {
                const firstHalfAvg = firstHalf.reduce((sum, e) => sum + e.intensity, 0) / firstHalf.length;
                const secondHalfAvg = secondHalf.reduce((sum, e) => sum + e.intensity, 0) / secondHalf.length;

                if (secondHalfAvg < firstHalfAvg - 0.5) progressTrend = 'improving';
                else if (secondHalfAvg > firstHalfAvg + 0.5) progressTrend = 'declining';
            }

            // Healing Score (0-100)
            const healingScore = Math.round(
                ((10 - averagePain) * 10) +
                (healthyCopingPercentage * 0.3) +
                ((goodDays / totalEntries) * 20)
            );

            // Weekly patterns
            const weeklyPatterns = this.calculateWeeklyPatterns(entries);

            // Time of day patterns
            const timePatterns = this.calculateTimePatterns(entries);

            // Category distribution
            const categoryDistribution = {};
            entries.forEach(entry => {
                const cat = entry.category || 'unknown';
                categoryDistribution[cat] = (categoryDistribution[cat] || 0) + 1;
            });

            // Breakthrough moments
            const breakthroughCount = entries.filter(e => e.breakthrough).length;

            // Crisis episodes
            const crisisCount = entries.filter(e =>
                e.crisisFactors && e.crisisFactors.length > 0
            ).length;

            return {
                totalEntries,
                averagePain: Math.round(averagePain * 10) / 10,
                highestPain,
                lowestPain,
                goodDays,
                difficultDays,
                mostCommonTrigger,
                mostCommonEmotion,
                healthyCopingPercentage,
                currentStreak,
                longestStreak,
                healingScore: Math.max(0, Math.min(100, healingScore)),
                progressTrend,
                triggerFrequency,
                emotionFrequency,
                copingFrequency,
                weeklyPatterns,
                timePatterns,
                categoryDistribution,
                breakthroughCount,
                crisisCount,

                // Additional insights
                bestDay: this.getBestDay(entries),
                worstDay: this.getWorstDay(entries),
                averagePainByCategory: this.getAveragePainByCategory(entries),
                triggerImpact: this.calculateTriggerImpact(entries),
                emotionCorrelation: this.calculateEmotionCorrelation(entries),
                copingEffectiveness: this.calculateCopingEffectiveness(entries),
                consistencyScore: this.calculateConsistencyScore(entries),
                recoveryRate: this.calculateRecoveryRate(entries)
            };
        },

        calculateCurrentStreak(entries) {
            if (entries.length === 0) return 0;

            const entryDates = new Set();
            entries.forEach(entry => {
                const date = new Date(entry.date);
                date.setHours(0, 0, 0, 0);
                entryDates.add(date.getTime());
            });

            let streak = 0;
            let currentDate = new Date();
            currentDate.setHours(0, 0, 0, 0);

            while (entryDates.has(currentDate.getTime())) {
                const dayEntries = entries.filter(e => {
                    const d = new Date(e.date);
                    d.setHours(0, 0, 0, 0);
                    return d.getTime() === currentDate.getTime();
                });

                // Count as good day if intensity <= 5
                if (dayEntries.some(e => e.intensity <= 5)) {
                    streak++;
                } else {
                    break;
                }

                currentDate.setDate(currentDate.getDate() - 1);
            }

            return streak;
        },

        calculateLongestStreak(entries) {
            if (entries.length === 0) return 0;

            const sortedEntries = [...entries].sort((a, b) =>
                new Date(a.date) - new Date(b.date)
            );

            let longestStreak = 0;
            let currentStreak = 0;
            let lastDate = null;

            sortedEntries.forEach(entry => {
                const entryDate = new Date(entry.date);
                entryDate.setHours(0, 0, 0, 0);

                if (entry.intensity <= 5) {
                    if (lastDate) {
                        const dayDiff = Math.floor((entryDate - lastDate) / (1000 * 60 * 60 * 24));
                        if (dayDiff === 1) {
                            currentStreak++;
                        } else {
                            currentStreak = 1;
                        }
                    } else {
                        currentStreak = 1;
                    }

                    longestStreak = Math.max(longestStreak, currentStreak);
                    lastDate = entryDate;
                } else {
                    currentStreak = 0;
                }
            });

            return longestStreak;
        },

        calculateWeeklyPatterns(entries) {
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const patterns = days.map(day => ({
                day,
                count: 0,
                totalPain: 0,
                avgPain: 0
            }));

            entries.forEach(entry => {
                const date = new Date(entry.date);
                const dayIndex = date.getDay();
                patterns[dayIndex].count++;
                patterns[dayIndex].totalPain += entry.intensity;
            });

            return patterns.map(p => ({
                day: p.day,
                count: p.count,
                avgPain: p.count > 0 ? Math.round((p.totalPain / p.count) * 10) / 10 : 0
            }));
        },

        calculateTimePatterns(entries) {
            const timeSlots = {
                'Morning (6-12)': { count: 0, totalPain: 0 },
                'Afternoon (12-18)': { count: 0, totalPain: 0 },
                'Evening (18-24)': { count: 0, totalPain: 0 },
                'Night (0-6)': { count: 0, totalPain: 0 }
            };

            entries.forEach(entry => {
                const date = new Date(entry.date);
                const hour = date.getHours();

                let slot;
                if (hour >= 6 && hour < 12) slot = 'Morning (6-12)';
                else if (hour >= 12 && hour < 18) slot = 'Afternoon (12-18)';
                else if (hour >= 18 && hour < 24) slot = 'Evening (18-24)';
                else slot = 'Night (0-6)';

                timeSlots[slot].count++;
                timeSlots[slot].totalPain += entry.intensity;
            });

            return Object.entries(timeSlots).map(([slot, data]) => ({
                slot,
                count: data.count,
                avgPain: data.count > 0 ? Math.round((data.totalPain / data.count) * 10) / 10 : 0
            }));
        },

        getBestDay(entries) {
            if (entries.length === 0) return null;
            return entries.reduce((best, entry) =>
                entry.intensity < (best.intensity || 10) ? entry : best
                , {});
        },

        getWorstDay(entries) {
            if (entries.length === 0) return null;
            return entries.reduce((worst, entry) =>
                entry.intensity > (worst.intensity || 0) ? entry : worst
                , {});
        },

        getAveragePainByCategory(entries) {
            const categories = {};

            entries.forEach(entry => {
                const cat = entry.category || 'unknown';
                if (!categories[cat]) {
                    categories[cat] = { count: 0, totalPain: 0 };
                }
                categories[cat].count++;
                categories[cat].totalPain += entry.intensity;
            });

            return Object.entries(categories).map(([category, data]) => ({
                category,
                avgPain: Math.round((data.totalPain / data.count) * 10) / 10,
                count: data.count
            }));
        },

        calculateTriggerImpact(entries) {
            const triggers = {};

            entries.forEach(entry => {
                (entry.triggers || []).forEach(trigger => {
                    if (!triggers[trigger]) {
                        triggers[trigger] = { count: 0, totalPain: 0 };
                    }
                    triggers[trigger].count++;
                    triggers[trigger].totalPain += entry.intensity;
                });
            });

            return Object.entries(triggers)
                .map(([trigger, data]) => ({
                    trigger,
                    count: data.count,
                    avgPain: Math.round((data.totalPain / data.count) * 10) / 10,
                    impact: data.totalPain / data.count > 5 ? 'high' : 'moderate'
                }))
                .sort((a, b) => b.avgPain - a.avgPain);
        },

        calculateEmotionCorrelation(entries) {
            const emotions = {};

            entries.forEach(entry => {
                (entry.emotions || []).forEach(emotion => {
                    if (!emotions[emotion]) {
                        emotions[emotion] = { count: 0, totalPain: 0 };
                    }
                    emotions[emotion].count++;
                    emotions[emotion].totalPain += entry.intensity;
                });
            });

            return Object.entries(emotions)
                .map(([emotion, data]) => ({
                    emotion,
                    count: data.count,
                    avgPain: Math.round((data.totalPain / data.count) * 10) / 10
                }))
                .sort((a, b) => b.count - a.count);
        },

        calculateCopingEffectiveness(entries) {
            const strategies = {};

            entries.forEach(entry => {
                (entry.coping || []).forEach(strategy => {
                    if (!strategies[strategy]) {
                        strategies[strategy] = { count: 0, totalPain: 0 };
                    }
                    strategies[strategy].count++;
                    strategies[strategy].totalPain += entry.intensity;
                });
            });

            const healthyCoping = ['exercise', 'meditation', 'journaling', 'friends', 'therapy', 'creative', 'nature', 'breathing'];

            return Object.entries(strategies)
                .map(([strategy, data]) => ({
                    strategy,
                    count: data.count,
                    avgPain: Math.round((data.totalPain / data.count) * 10) / 10,
                    type: healthyCoping.includes(strategy) ? 'healthy' : 'unhealthy',
                    effectiveness: 10 - (data.totalPain / data.count) // Higher is better
                }))
                .sort((a, b) => b.effectiveness - a.effectiveness);
        },

        calculateConsistencyScore(entries) {
            if (entries.length === 0) return 0;

            const last30Days = 30;
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const entryDates = new Set();
            entries.forEach(entry => {
                const date = new Date(entry.date);
                date.setHours(0, 0, 0, 0);
                if ((today - date) <= (last30Days * 24 * 60 * 60 * 1000)) {
                    entryDates.add(date.getTime());
                }
            });

            return Math.round((entryDates.size / last30Days) * 100);
        },

        calculateRecoveryRate(entries) {
            if (entries.length < 7) return 0;

            const recent = entries.slice(0, 7);
            const older = entries.slice(7, 14);

            if (older.length === 0) return 0;

            const recentAvg = recent.reduce((sum, e) => sum + e.intensity, 0) / recent.length;
            const olderAvg = older.reduce((sum, e) => sum + e.intensity, 0) / older.length;

            const improvement = olderAvg - recentAvg;
            const percentChange = (improvement / olderAvg) * 100;

            return Math.round(percentChange * 10) / 10;
        },

        subscribe(callback) {
            observers.add(callback);
            return () => observers.delete(callback);
        }
    };
})();


function formatDate(date) {
    const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    return new Date(date).toLocaleDateString('en-US', options);
}

function formatTime(date) {
    const options = {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    return new Date(date).toLocaleTimeString('en-US', options);
}

function formatDayMonth(date) {
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    return { day, month };
}




//$ THEME TOGGLE INTEGRATION
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', async () => {
        const isDark = !document.body.classList.contains('dark-theme');
        applyTheme(isDark ? 'dark' : 'light');
        await AppDataManager.updateSettings({ theme: isDark ? 'dark' : 'light' });
    });
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        // Optionally change toggle icon if you wish (same as in your common.js)
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) icon.className = 'ri-sun-line';
        }

    } else {
        document.body.classList.remove('dark-theme');
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) icon.className = 'ri-moon-line';
        }
    }
}



window.LifeDash = {
    LocalStorage,
    IDBStorage,
    JournalDataManager,
    JournalTemplateManager,
    JournalVersionManager,
    ImageStorageManager,
    AppDataManager,
    SleepManager,
    NapManager,
    MoodDataManager,
    MoodImageManager,
    HeartbreakDataManager,
    DeleteIndexDb,
    formatDate,
    formatTime,
    formatDayMonth,
    openLifeDashJournalDB,
}

