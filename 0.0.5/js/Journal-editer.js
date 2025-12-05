const POPULAR_EMOJIS = ["😂", "❤️", "😍", "🔥", "😊", "👍", "🥰", "😭", "🙏", "😁"];

const JOURNAL_SHORTCUTS = [
    // Template loading shortcuts (1-9)
    { key: 'ctrl+shift+1', action: 'loadTemplate', args: [0], label: 'Load First Template' },
    { key: 'ctrl+shift+2', action: 'loadTemplate', args: [1], label: 'Load Second Template' },
    { key: 'ctrl+shift+3', action: 'loadTemplate', args: [2], label: 'Load Third Template' },
    { key: 'ctrl+shift+4', action: 'loadTemplate', args: [3], label: 'Load Fourth Template' },
    { key: 'ctrl+shift+5', action: 'loadTemplate', args: [4], label: 'Load Fifth Template' },
    { key: 'ctrl+shift+6', action: 'loadTemplate', args: [5], label: 'Load Sixth Template' },
    { key: 'ctrl+shift+7', action: 'loadTemplate', args: [6], label: 'Load Seventh Template' },
    { key: 'ctrl+shift+8', action: 'loadTemplate', args: [7], label: 'Load Eighth Template' },
    { key: 'ctrl+shift+9', action: 'loadTemplate', args: [8], label: 'Load Ninth Template' },

    // Editor-focused shortcuts
    { key: 'ctrl+s', action: 'saveEntry', label: 'Save Entry (while editing)' },
    { key: 'ctrl+shift+d', action: 'insertDate', label: 'Insert Date' },
    { key: 'ctrl+shift+t', action: 'insertTime', label: 'Insert Time' },
    { key: 'ctrl+shift+l', action: 'insertLocation', label: 'Insert Location' },
    { key: 'ctrl+shift+w', action: 'insertWeather', label: 'Insert Weather' },

    // Modals/global shortcuts
    { key: 'ctrl+shift+m', action: 'showManageTemplates', label: 'Manage Templates Modal' },
    { key: 'ctrl+shift+s', action: 'showSettings', label: 'Settings Modal' },
    { key: 'ctrl+shift+k', action: 'showShortcuts', label: 'Show Keyboard Shortcuts' },
    { key: 'ctrl+shift+e', action: 'showEmojiPicker', label: 'Emoji Picker' },
    { key: 'ctrl+shift+h', action: 'showVersionHistory', label: 'Version History/History Modal' },
    { key: 'ctrl+shift+b', action: 'toggleSidebar', label: 'Toggle Sidebar' },
    { key: 'ctrl+shift+f', action: 'toggleFullscreen', label: 'Toggle Fullscreen' },

    // Emoji Quick Insert (Ctrl+1..0)
    { key: 'ctrl+1', action: 'insertQuickEmoji', args: [0], label: 'Insert 😂' },
    { key: 'ctrl+2', action: 'insertQuickEmoji', args: [1], label: 'Insert ❤️' },
    { key: 'ctrl+3', action: 'insertQuickEmoji', args: [2], label: 'Insert 😍' },
    { key: 'ctrl+4', action: 'insertQuickEmoji', args: [3], label: 'Insert 🔥' },
    { key: 'ctrl+5', action: 'insertQuickEmoji', args: [4], label: 'Insert 😊' },
    { key: 'ctrl+6', action: 'insertQuickEmoji', args: [5], label: 'Insert 👍' },
    { key: 'ctrl+7', action: 'insertQuickEmoji', args: [6], label: 'Insert 🥰' },
    { key: 'ctrl+8', action: 'insertQuickEmoji', args: [7], label: 'Insert 😭' },
    { key: 'ctrl+9', action: 'insertQuickEmoji', args: [8], label: 'Insert 🙏' },
    { key: 'ctrl+0', action: 'insertQuickEmoji', args: [9], label: 'Insert 😁' },

    // Mood shortcuts (assuming 5 moods)
    { key: 'ctrl+alt+1', action: 'setMood', args: [0], label: 'Set Mood 1' },
    { key: 'ctrl+alt+2', action: 'setMood', args: [1], label: 'Set Mood 2' },
    { key: 'ctrl+alt+3', action: 'setMood', args: [2], label: 'Set Mood 3' },
    { key: 'ctrl+alt+4', action: 'setMood', args: [3], label: 'Set Mood 4' },
    { key: 'ctrl+alt+5', action: 'setMood', args: [4], label: 'Set Mood 5' },

    // Modal close for ESC
    { key: 'esc', action: 'closeModal', label: 'Close Modal (when focused)' }
];

class JournalEditor {
    constructor() {
        this.journalId = null;
        this.currentEntry = null;
        this.selectedMood = null;
        this.tags = [];
        this.autoSaveInterval = null;
        this.isRecording = false;
        this.recognition = null;
        this.currentTranscript = '';
        this.saveStatus = null;
        this.templates = {};
        this.dbTemplates = [];

        this.entryTitle = document.getElementById('entryTitle');
        this.categorySelect = document.getElementById('categorySelect');
        this.dateSelector = document.getElementById('entryDate');
        this.wordCount = document.getElementById('wordCount');
        this.charCount = document.getElementById('charCount');
        this.editorArea = document.getElementById('editorArea')

        this.tagsInput = document.getElementById('tagsInput');
        this.tagsList = document.getElementById('tagsList');

        this.saveStatus = document.getElementById('saveStatus');





        this.createTemplateBtn = document.getElementById('createTemplateBtn');
        this.createTemplateModal = document.getElementById('createTemplateModal');
        this.closeCreateTemplateModal = document.getElementById('closeCreateTemplateModal');
        this.cancelCreateTemplate = document.getElementById('cancelCreateTemplate');
        this.saveTemplateBtn = document.getElementById('saveTemplateBtn');
        this.templateName = document.getElementById('templateName');
        this.templateDescription = document.getElementById('templateDescription');
        this.templateIcon = document.getElementById('templateIcon');
        this.templateCategory = document.getElementById('templateCategory');
        this.templateContentPreview = document.getElementById('templateContentPreview');





        this.imageModal = document.getElementById('imageModal');
        this.closeImageModal = document.getElementById('closeImageModal');
        this.cancelImage = document.getElementById('cancelImage');
        this.insertImageBtn = document.getElementById('insertImageBtn');
        this.browseImages = document.getElementById('browseImages');
        this.imageInput = document.getElementById('imageInput');
        this.uploadArea = document.getElementById('uploadArea');
        this.uploadPreview = document.getElementById('uploadPreview');
        this.imageUrlInput = document.getElementById('imageUrl');
        this.urlPreview = document.getElementById('urlPreview');
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.uploadTab = document.getElementById('uploadTab');
        this.urlTab = document.getElementById('urlTab');
        this.sizeBtns = document.querySelectorAll('.size-btn');

        this.imageSelectedSize = "medium";
        this.uploadedFiles = [];
        this.urlImage = "";


        this.currentEditingImage = null;
        this.originalAspectRatio = 1;
        this.isDraggingImage = false;
        this.dragStartX = 0;
        this.dragStartY = 0;





        this.writingStartTime = null;
        this.writingAccumulated = 0; // Start at 0, will be loaded from saved data
        this.writingTimer = null;
        this.pauseTimeout = 10000;



        this.currentVersionId = null;
        this.selectedVersions = [];
        this.versionSearchQuery = '';
        this.versionSortBy = 'date-desc';



        this.initializeStaticTemplates();
    }

    initializeStaticTemplates() {
        this.templates = {
            mindfulness: {
                title: 'Mindful Moments & Inner Compass',
                icon: '🧭',
                description: 'Daily presence practice with emotional mapping and intention setting',
                color: '#8B5CF6',
                content: (date) => `
                <div class="template-header" style="background: linear-gradient(135deg, #8B5CF6, #6366F1); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 2.5rem;">🌅 Mindful Compass</h1>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">Navigating ${date} with intention</p>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #10B981;">
                        <h3>🎯 Today's North Star</h3>
                        <p><em>What single intention will guide my day?</em></p>
                        <div class="intention-box" style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 80px;"></div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px; border-left: 4px solid #F59E0B;">
                        <h3>💫 Gratitude Constellation</h3>
                        <p><em>Three sparks of gratitude lighting my way:</em></p>
                        <div class="gratitude-stars" style="margin-top: 1rem;">
                            <div style="background: white; padding: 1rem; border-radius: 8px; margin-bottom: 0.5rem;">✨ </div>
                            <div style="background: white; padding: 1rem; border-radius: 8px; margin-bottom: 0.5rem;">✨ </div>
                            <div style="background: white; padding: 1rem; border-radius: 8px;">✨ </div>
                        </div>
                    </div>
                </div>

                <div class="emotional-weather" style="background: linear-gradient(135deg, #EC4899, #8B5CF6); color: white; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3>🌤️ Emotional Weather Report</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; margin-top: 1rem;">
                        <div>
                            <p><strong>Body Landscape</strong></p>
                            <div style="background: rgba(255,255,255,0.2); padding: 1rem; border-radius: 8px; min-height: 60px;"></div>
                        </div>
                        <div>
                            <p><strong>Mind Climate</strong></p>
                            <div style="background: rgba(255,255,255,0.2); padding: 1rem; border-radius: 8px; min-height: 60px;"></div>
                        </div>
                        <div>
                            <p><strong>Heart Atmosphere</strong></p>
                            <div style="background: rgba(255,255,255,0.2); padding: 1rem; border-radius: 8px; min-height: 60px;"></div>
                        </div>
                    </div>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🌙 Evening Reflection</h3>
                        <p><strong>Golden Moments:</strong> What shimmered today?</p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; min-height: 60px;"></div>
                        
                        <p><strong>Learning Seeds:</strong> What wants to grow?</p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; min-height: 60px;"></div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🚀 Tomorrow's Launchpad</h3>
                        <p><em>What energy will I carry forward?</em></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 100px;"></div>
                    </div>
                </div>
            `
            },

            productivity: {
                title: 'Focus Flow & Achievement Engine',
                icon: '⚡',
                description: 'Modern productivity system with energy management and progress tracking',
                color: '#10B981',
                content: (date) => `
                <div class="template-header" style="background: linear-gradient(135deg, #10B981, #059669); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 2.5rem;">🚀 Achievement Engine</h1>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">Powering through ${date}</p>
                </div>

                <div class="energy-management" style="background: #F0FDF4; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3>🔋 Energy Levels & Focus</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; margin-top: 1rem;">
                        <div>
                            <p><strong>Morning Energy (1-10)</strong></p>
                            <div style="background: white; padding: 1rem; border-radius: 8px; text-align: center;">⚡</div>
                        </div>
                        <div>
                            <p><strong>Afternoon Focus (1-10)</strong></p>
                            <div style="background: white; padding: 1rem; border-radius: 8px; text-align: center;">🎯</div>
                        </div>
                        <div>
                            <p><strong>Evening Momentum (1-10)</strong></p>
                            <div style="background: white; padding: 1rem; border-radius: 8px; text-align: center;">🔥</div>
                        </div>
                    </div>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🎯 Big 3 Impact Goals</h3>
                        <div class="goal-item" style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                            <p><strong>Goal 1:</strong> <span style="float: right;">✅ ❌</span></p>
                            <div style="margin-top: 0.5rem; min-height: 40px;"></div>
                        </div>
                        <div class="goal-item" style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                            <p><strong>Goal 2:</strong> <span style="float: right;">✅ ❌</span></p>
                            <div style="margin-top: 0.5rem; min-height: 40px;"></div>
                        </div>
                        <div class="goal-item" style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                            <p><strong>Goal 3:</strong> <span style="float: right;">✅ ❌</span></p>
                            <div style="margin-top: 0.5rem; min-height: 40px;"></div>
                        </div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>💎 Wins & Breakthroughs</h3>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 200px;">
                            <ul style="margin: 0; padding-left: 1.5rem;">
                                <li style="margin-bottom: 0.5rem;"></li>
                                <li style="margin-bottom: 0.5rem;"></li>
                                <li style="margin-bottom: 0.5rem;"></li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div class="insights-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🔧 Process Improvements</h3>
                        <p><em>What systems worked? What needs tuning?</em></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 120px;"></div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🎪 Tomorrow's Performance</h3>
                        <p><strong>Main Act:</strong> The one thing that matters most</p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; min-height: 40px;"></div>
                        
                        <p><strong>Supporting Acts:</strong> Secondary priorities</p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; min-height: 40px;"></div>
                    </div>
                </div>
            `
            },

            creative: {
                title: 'Creative Cauldron & Idea Forge',
                icon: '⚗️',
                description: 'Modern creative process with inspiration capture and project evolution',
                color: '#EC4899',
                content: (date) => `
                <div class="template-header" style="background: linear-gradient(135deg, #EC4899, #8B5CF6); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 2.5rem;">⚗️ Creative Cauldron</h1>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">Brewing magic on ${date}</p>
                </div>

                <div class="inspiration-station" style="background: #FDF2F8; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3>🎆 Inspiration Sparks</h3>
                    <p><em>What lit up my imagination today?</em></p>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem;">
                        <div style="background: white; padding: 1rem; border-radius: 8px; min-height: 80px;"></div>
                        <div style="background: white; padding: 1rem; border-radius: 8px; min-height: 80px;"></div>
                    </div>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>💡 Idea Ecosystem</h3>
                        <div class="idea-pod" style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; border-left: 4px solid #8B5CF6;">
                            <p><strong>Seed Idea:</strong> </p>
                            <div style="min-height: 40px;"></div>
                        </div>
                        <div class="idea-pod" style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; border-left: 4px solid #EC4899;">
                            <p><strong>Growing Concept:</strong> </p>
                            <div style="min-height: 40px;"></div>
                        </div>
                        <div class="idea-pod" style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; border-left: 4px solid #10B981;">
                            <p><strong>Blooming Project:</strong> </p>
                            <div style="min-height: 40px;"></div>
                        </div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🎨 Creative Flow State</h3>
                        <p><strong>Project Progress:</strong></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; min-height: 80px;"></div>
                        
                        <p><strong>Breakthrough Moments:</strong></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 1rem 0; min-height: 80px;"></div>
                    </div>
                </div>

                <div class="creative-next" style="background: #F0FDF4; padding: 1.5rem; border-radius: 12px;">
                    <h3>🚀 Next Creative Orbit</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; margin-top: 1rem;">
                        <div style="background: white; padding: 1rem; border-radius: 8px; text-align: center;">
                            <p><strong>Immediate Next</strong></p>
                            <div style="min-height: 60px;"></div>
                        </div>
                        <div style="background: white; padding: 1rem; border-radius: 8px; text-align: center;">
                            <p><strong>Horizon Project</strong></p>
                            <div style="min-height: 60px;"></div>
                        </div>
                        <div style="background: white; padding: 1rem; border-radius: 8px; text-align: center;">
                            <p><strong>Future Vision</strong></p>
                            <div style="min-height: 60px;"></div>
                        </div>
                    </div>
                </div>
            `
            },

            // NEW TEMPLATES:

            digitalDetox: {
                title: 'Digital Wellness & Screen Time Audit',
                icon: '📱',
                description: 'Track digital habits, screen time, and cultivate mindful technology use',
                color: '#6366F1',
                content: (date) => `
                <div class="template-header" style="background: linear-gradient(135deg, #6366F1, #8B5CF6); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 2.5rem;">🌐 Digital Wellness</h1>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">Mindful tech use on ${date}</p>
                </div>

                <div class="screen-time-audit" style="background: #EEF2FF; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3>⏰ Screen Time Breakdown</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem;">
                        <div style="background: white; padding: 1rem; border-radius: 8px;">
                            <p><strong>Productive Hours</strong></p>
                            <div style="text-align: center; font-size: 1.5rem; margin: 0.5rem 0;">___ hrs</div>
                        </div>
                        <div style="background: white; padding: 1rem; border-radius: 8px;">
                            <p><strong>Mindless Scrolling</strong></p>
                            <div style="text-align: center; font-size: 1.5rem; margin: 0.5rem 0;">___ hrs</div>
                        </div>
                    </div>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>💡 Digital Wins</h3>
                        <p><em>Positive tech interactions today:</em></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 120px;"></div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🚫 Tech Boundaries</h3>
                        <p><em>Where did I set healthy limits?</em></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 120px;"></div>
                    </div>
                </div>

                <div class="digital-intentions" style="background: #F0FDF4; padding: 1.5rem; border-radius: 12px;">
                    <h3>🎯 Tomorrow's Digital Intentions</h3>
                    <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 100px;"></div>
                </div>
            `
            },

            financialWellness: {
                title: 'Money Mindset & Financial Flow',
                icon: '💰',
                description: 'Track financial habits, money mindset, and abundance consciousness',
                color: '#F59E0B',
                content: (date) => `
                <div class="template-header" style="background: linear-gradient(135deg, #F59E0B, #D97706); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 2.5rem;">💰 Financial Flow</h1>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">Wealth consciousness on ${date}</p>
                </div>

                <div class="money-mindset" style="background: #FFFBEB; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3>🌱 Money Mindset Check</h3>
                    <p><em>How did I feel about money today?</em></p>
                    <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 80px;"></div>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>📈 Financial Wins</h3>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 150px;">
                            <ul style="margin: 0; padding-left: 1.5rem;">
                                <li style="margin-bottom: 0.5rem;"></li>
                                <li style="margin-bottom: 0.5rem;"></li>
                                <li style="margin-bottom: 0.5rem;"></li>
                            </ul>
                        </div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>💡 Money Insights</h3>
                        <p><strong>Spending Awareness:</strong></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; min-height: 40px;"></div>
                        
                        <p><strong>Abundance Moments:</strong></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; min-height: 40px;"></div>
                    </div>
                </div>

                <div class="financial-future" style="background: #F0FDF4; padding: 1.5rem; border-radius: 12px;">
                    <h3>🎯 Wealth Building Actions</h3>
                    <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 100px;"></div>
                </div>
            `
            },

            natureConnection: {
                title: 'Earth Journal & Nature Connection',
                icon: '🌿',
                description: 'Document nature observations, outdoor experiences, and environmental awareness',
                color: '#10B981',
                content: (date) => `
                <div class="template-header" style="background: linear-gradient(135deg, #10B981, #059669); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 2.5rem;">🌍 Earth Connection</h1>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">Grounding on ${date}</p>
                </div>

                <div class="nature-observations" style="background: #ECFDF5; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3>👀 Nature Noticings</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem;">
                        <div style="background: white; padding: 1rem; border-radius: 8px;">
                            <p><strong>Sky Watch</strong></p>
                            <div style="min-height: 60px;"></div>
                        </div>
                        <div style="background: white; padding: 1rem; border-radius: 8px;">
                            <p><strong>Earth Notes</strong></p>
                            <div style="min-height: 60px;"></div>
                        </div>
                    </div>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🌳 Outdoor Experiences</h3>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 150px;"></div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>💚 Environmental Actions</h3>
                        <p><em>How did I honor the Earth today?</em></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 150px;"></div>
                    </div>
                </div>
            `
            },

            personalGrowth: {
                title: 'Evolution Track & Personal Renaissance',
                icon: '🌱',
                description: 'Track personal transformation, values alignment, and life purpose',
                color: '#8B5CF6',
                content: (date) => `
                <div class="template-header" style="background: linear-gradient(135deg, #8B5CF6, #6366F1); color: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h1 style="margin: 0; font-size: 2.5rem;">🌟 Personal Evolution</h1>
                    <p style="margin: 0.5rem 0 0 0; opacity: 0.9;">Growing through ${date}</p>
                </div>

                <div class="values-alignment" style="background: #FAF5FF; padding: 1.5rem; border-radius: 12px; margin-bottom: 2rem;">
                    <h3>🎯 Values Check-in</h3>
                    <p><em>How did I live my values today?</em></p>
                    <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 100px;"></div>
                </div>

                <div class="grid-2" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>💫 Growth Moments</h3>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 150px;">
                            <ul style="margin: 0; padding-left: 1.5rem;">
                                <li style="margin-bottom: 0.5rem;"></li>
                                <li style="margin-bottom: 0.5rem;"></li>
                                <li style="margin-bottom: 0.5rem;"></li>
                            </ul>
                        </div>
                    </div>
                    
                    <div class="card" style="background: #F8FAFC; padding: 1.5rem; border-radius: 12px;">
                        <h3>🔍 Self-Discovery</h3>
                        <p><strong>New Self-Awareness:</strong></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; min-height: 40px;"></div>
                        
                        <p><strong>Patterns Noticed:</strong></p>
                        <div style="background: white; padding: 1rem; border-radius: 8px; margin: 0.5rem 0; min-height: 40px;"></div>
                    </div>
                </div>

                <div class="future-self" style="background: #F0FDF4; padding: 1.5rem; border-radius: 12px;">
                    <h3>🚀 Becoming My Future Self</h3>
                    <div style="background: white; padding: 1rem; border-radius: 8px; margin-top: 1rem; min-height: 100px;"></div>
                </div>
            `
            }
        };
    }
    async init() {
        this.getJournalData();
        this.bindEvents();
        await this.loadTemplatesFromDB();
        await this.renderTemplateButtons();

        await LifeDash.ImageStorageManager.init();
        this.setupImageEditing();
        this.setupImageSidebar();

        window.journalEditor = this;
    }

    async loadTemplatesFromDB() {
        try {
            if (typeof LifeDash !== 'undefined' && LifeDash.JournalTemplateManager) {
                await LifeDash.JournalTemplateManager.init();
                this.dbTemplates = await LifeDash.JournalTemplateManager.getAll();
                console.log(`Loaded ${this.dbTemplates.length} templates from database`);
            }
        } catch (error) {
            console.error('Error loading templates from database:', error);
            this.dbTemplates = [];
        }
    }
    async renderTemplateButtons() {
        const templateContainer = document.querySelector('.template-list');
        if (!templateContainer) {
            console.warn('Template container not found');
            return;
        }

        templateContainer.innerHTML = '';

        if (this.dbTemplates && this.dbTemplates.length > 0) {
            this.dbTemplates.forEach(template => {
                if (!this.isTemplateHidden(template.id)) { // <--- add this check!
                    const button = document.createElement('button');
                    button.className = 'action-btn';
                    button.dataset.templateId = template.id;
                    button.dataset.templateSource = 'db';
                    button.title = template.description || template.title;
                    button.innerHTML = `
                <i class="ri-file-text-line"></i>
                ${template.title}
            `;
                    button.addEventListener('click', () => this.loadTemplate(template.id, 'db'));
                    templateContainer.appendChild(button);
                }
            });
        }
        else {
            console.warn('No templates found in database, falling back to static templates');
            Object.keys(this.templates).forEach(async (key) => {
                const template = this.templates[key];
                const button = document.createElement('button');
                button.className = 'action-btn';
                button.dataset.template = key;
                button.dataset.templateSource = 'static';
                button.title = template.description;
                button.innerHTML = `
                    <span style="margin-right: 8px;">${template.icon}</span>
                    ${template.title}
                `;
                button.addEventListener('click', () => this.loadTemplate(key, 'static'));

                templateContainer.appendChild(button);
                await LifeDash.JournalTemplateManager.add({ id: key, title: template.title, content: typeof template.content === 'function' ? template.content('') : template.content, description: template.description });
            });
        }
    }
    async loadTemplate(templateIdentifier, source = 'static') {
        const currentDate = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        let templateContent = '';
        let templateName = '';
        let category = '';
        let tags = [];
        let PrivacySetting = 'private';


        if (source === 'db') {
            const template = this.dbTemplates.find(t => t.id === templateIdentifier);
            if (!template) {
                console.error(`Database template "${templateIdentifier}" not found`);
                if (window.ClassicToast) {
                    window.ClassicToast.error('Template not found');
                }
                return;
            }

            console.log(template);



            templateName = template.title;
            templateContent = this.processTemplateContent(template.content, currentDate);
            category = template.category || '';
            tags = template.tags || [];
            PrivacySetting = template.privacy || 'private';

            if (typeof LifeDash !== 'undefined' && LifeDash.JournalTemplateManager) {
                LifeDash.JournalTemplateManager.add(template);
                template.usageCount = (template.usageCount || 0) + 1;
            }
        } else {
            const template = this.templates[templateIdentifier];
            if (!template) {
                console.error(`Static template "${templateIdentifier}" not found`);
                if (window.ClassicToast) {
                    window.ClassicToast.error('Template not found');
                }
                return;
            }

            templateName = template.title;
            if (typeof template.content === 'function') {
                templateContent = template.content(currentDate);
            } else {
                templateContent = this.processTemplateContent(template.content, currentDate);
            }
        }

        if (this.editorArea) {
            this.editorArea.innerHTML = templateContent;
        }

        if (this.entryTitle) {
            this.entryTitle.value = templateName;
        }
        if (this.categorySelect) {
            this.categorySelect.value = category;
        }
        if (tags) {
            this.tags = tags;
            this.renderTags();
        }

        if (PrivacySetting) {
            this.privacySetting = PrivacySetting;
            this.updatePrivacyUI();
        }


        if (typeof this.updateSaveStatus === 'function') {
            this.updateSaveStatus('unsaved');
        }

        if (window.ClassicToast) {
            window.ClassicToast.success(`${templateName} loaded!`);
        }
    }
    processTemplateContent(content, currentDate) {
        if (!content) return '';

        let processed = content;

        processed = processed.replace(/\{\{date\}\}/g, currentDate);
        processed = processed.replace(/\{\{time\}\}/g, new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        }));
        processed = processed.replace(/\{\{datetime\}\}/g, `${currentDate} at ${new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        })}`);

        const dayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'long' });
        processed = processed.replace(/\{\{dayOfWeek\}\}/g, dayOfWeek);

        const monthName = new Date().toLocaleDateString('en-US', { month: 'long' });
        processed = processed.replace(/\{\{month\}\}/g, monthName);

        const year = new Date().getFullYear();
        processed = processed.replace(/\{\{year\}\}/g, year);

        return processed;
    }
    async getJournalData() {
        const entryId = this.ensureEntryIdInURL();
        if (entryId) {
            const entry = await LifeDash.JournalDataManager.getById(entryId);
            if (entry) {
                // Populate the editor and fields with entry data
                this.journalId = entryId;
                this.currentEntry = entry;
                this.entryTitle.value = entry.title || '';
                this.editorArea.innerHTML = entry.content || '';
                if (entry.mood) this.selectMood(entry.mood);
                if (this.categorySelect) this.categorySelect.value = entry.category || '';
                this.tags = entry.tags || [];
                this.renderTags();
                if (this.dateSelector) this.dateSelector.value = entry.date
                    ? (entry.date instanceof Date
                        ? entry.date.toISOString().slice(0, 10)
                        : typeof entry.date === 'string'
                            ? entry.date.slice(0, 10)
                            : '')
                    : '';

                // RESTORE WRITING TIME DATA - ADD THIS
                if (entry.writingTimeMs) {
                    this.writingAccumulated = entry.writingTimeMs || 0;
                    console.log(`Restored writing time: ${this.writingAccumulated}ms`);
                }
            }
        } else console.warn('No entry ID found in URL');
    }

    bindEvents() {
        this.setupEventListeners();
        this.setupVoiceRecognition();
        this.setupToolbar();
        this.setupSidebar();
        this.setupLinkModal();

        this.setupImageModal();

        this.setupEmojiWindow();
        this.setupCreateTemplate();
        this.setupTemplateManageModal();
        this.setupKeyboardShortcuts();
        this.createFullscreenExitButton();
    }

    setupEventListeners() {
        if (this.entryTitle) this.entryTitle.addEventListener('input', (e) => this.handleTitleChange(e));

        if (this.editorArea) {
            this.editorArea.addEventListener('input', () => this.handleContentChange());
            this.editorArea.addEventListener('paste', (e) => this.handlePaste(e));
            this.editorArea.addEventListener('keydown', (e) => this.handleKeydown(e));

            // Add writing timer events:
            this.editorArea.addEventListener('input', () => this.startWritingTimer());
            this.editorArea.addEventListener('keydown', () => this.startWritingTimer());
            this.editorArea.addEventListener('focus', () => this.startWritingTimer());
            this.editorArea.addEventListener('blur', () => this.stopWritingTimer());
        }


        const saveEntry = document.getElementById('saveEntry');
        if (saveEntry) saveEntry.addEventListener('click', () => {
            this.stopWritingTimer();
            this.saveEntryManual();
        });

        const publishEntry = document.getElementById('publishEntry');
        if (publishEntry) publishEntry.addEventListener('click', () => {
            this.stopWritingTimer();
            this.publishEntryAction();
        });

        const moodButtons = document.querySelectorAll('.mood-btn');
        moodButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectMood(btn.dataset.mood));
        });

        if (this.tagsInput) this.tagsInput.addEventListener('keydown', (e) => this.handleTagInput(e));
        if (this.categorySelect) this.categorySelect.addEventListener('change', () => this.updateSaveStatus('unsaved'));





        const insertDate = document.getElementById('insertDate');
        const insertTime = document.getElementById('insertTime');
        const insertLocation = document.getElementById('insertLocation');
        const insertWeather = document.getElementById('insertWeather');

        if (insertDate) insertDate.addEventListener('click', () => this.insertQuickText(new Date().toLocaleDateString()));
        if (insertTime) insertTime.addEventListener('click', () => this.insertQuickText(new Date().toLocaleTimeString()));
        if (insertLocation) insertLocation.addEventListener('click', () => this.insertLocationAction());
        if (insertWeather) insertWeather.addEventListener('click', () => this.insertWeatherAction());

        const voiceInput = document.getElementById('voiceInput');
        if (voiceInput) voiceInput.addEventListener('click', () => this.toggleVoiceInput());

        const startRecording = document.getElementById('startRecording');
        const stopRecording = document.getElementById('stopRecording');
        const cancelVoice = document.getElementById('cancelVoice');
        const insertVoiceText = document.getElementById('insertVoiceText');
        const fullscreenToggle = document.getElementById('fullscreenToggle');

        if (startRecording) startRecording.addEventListener('click', () => this.startVoiceRecording());
        if (stopRecording) stopRecording.addEventListener('click', () => this.stopVoiceRecording());
        if (cancelVoice) cancelVoice.addEventListener('click', () => this.hideVoiceModal());
        if (insertVoiceText) insertVoiceText.addEventListener('click', () => this.insertTranscript());


        if (fullscreenToggle) fullscreenToggle.addEventListener('click', () => this.toggleFullscreen());


        const versionHistory = document.getElementById('versionHistory');
        if (versionHistory) versionHistory.addEventListener('click', () => this.showVersionHistory());

        const openInsertHtmlModal = document.getElementById('openInsertHtmlModal');
        const insertHtmlToPageModal = document.getElementById('insertHtmlToPageModal');
        if (openInsertHtmlModal) openInsertHtmlModal.addEventListener('click', () => this.showModal(insertHtmlToPageModal));

        const htmlSnippet = document.getElementById('htmlSnippet');

        htmlSnippet?.addEventListener('input', () => {
            const insertHtmlPreview = document.getElementById('insertHtmlPreview');
            if (insertHtmlPreview) {
                insertHtmlPreview.innerHTML = htmlSnippet.value;
            }
        });

        const insertHtmlSnippetBtn = document.getElementById('insertHtmlSnippetBtn');
        if (insertHtmlSnippetBtn) insertHtmlSnippetBtn.addEventListener('click', () => {
            if (htmlSnippet && htmlSnippet.value.trim()) {
                this.insertHtmlAtCursor(htmlSnippet.value.trim());
                this.closeModal(insertHtmlToPageModal);
            }
        });


        const modalCloseButtons = document.querySelectorAll('.modal-close');
        modalCloseButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.closeModal(modal);
            });
        });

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


    handleTitleChange() {
        this.updateSaveStatus('unsaved');
    }
    handleContentChange() {
        this.updateCounts();
        this.updateSaveStatus('unsaved');
        this.updateToolbarState();
        this.updateFormatButtons();
    }
    updateCounts() {
        if (!this.editorArea) return;
        const text = this.editorArea.textContent || '';
        const words = text.trim() ? text.trim().split(/\s+/).filter(word => word.length > 0).length : 0;
        const chars = text.length;

        if (this.wordCount) this.wordCount.textContent = `${words} words`;
        if (this.charCount) this.charCount.textContent = `${chars} characters`;
    }
    updateToolbarState() {
        const toolButtons = document.querySelectorAll('.tool-btn[data-command]');
        toolButtons.forEach(btn => {
            const command = btn.dataset.command;
            const isActive = document.queryCommandState(command);
            btn.classList.toggle('active', isActive);
        });
    }
    updateFormatButtons() {
        const formatButtons = document.querySelectorAll('.format-btn');
        formatButtons.forEach(btn => {
            btn.classList.remove('active');
        });

        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const parentElement = range.commonAncestorContainer.nodeType === Node.TEXT_NODE
                ? range.commonAncestorContainer.parentElement
                : range.commonAncestorContainer;

            const tagName = parentElement.tagName?.toLowerCase();
            const formatBtn = document.querySelector(`[data-format="${tagName}"]`);
            if (formatBtn) {
                formatBtn.classList.add('active');
            }
        }
    }


    startWritingTimer() {
        if (!this.writingStartTime) {
            this.writingStartTime = Date.now();
        }
        clearTimeout(this.writingTimer);
        this.writingTimer = setTimeout(() => this.stopWritingTimer(), this.pauseTimeout || 3000);
    }
    stopWritingTimer() {
        if (this.writingStartTime) {
            this.writingAccumulated += Date.now() - this.writingStartTime;
            this.writingStartTime = null;
        }
        clearTimeout(this.writingTimer);
        this.writingTimer = null;
    }
    resetWritingTimer() {
        this.writingStartTime = null;
        this.writingAccumulated = 0;
        clearTimeout(this.writingTimer);
    }


    async publishEntryAction() {
        if (!this.entryTitle?.value.trim()) {
            ClassicToast.error('Please add a title before publishing');
            return;
        }
        if (!this.selectedMood) {
            ClassicToast.error('Please select a mood before publishing');
            return;
        }
        await this.saveEntryManual();
        setTimeout(() => {
            ClassicToast.success('Entry published successfully!');
            // Redirect to journal list
            setTimeout(() => {
                window.location.href = 'journal.html';
            }, 1500);
        }, 1000);
    }


    handleTagInput(e) {
        if (e.key === 'Enter' && e.target.value.trim()) {
            e.preventDefault();
            this.addTag(e.target.value.trim());
            e.target.value = '';
        }
    }
    insertQuickText(text) {
        if (this.editorArea) {
            const selection = window.getSelection();
            if (selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                range.deleteContents();
                range.insertNode(document.createTextNode(text));
                range.collapse(false);
                selection.removeAllRanges();
                selection.addRange(range);
            }
            this.updateSaveStatus('unsaved');
        }
    }
    async getLocation() {
        if (!navigator.geolocation) {
            throw new Error('Geolocation not supported by your browser');
        }

        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                });
            });

            const { latitude, longitude, accuracy } = position.coords;
            const locationData = {
                latitude,
                longitude,
                accuracy,
                timestamp: new Date().toISOString()
            };

            if (typeof LifeDash !== 'undefined' && LifeDash.LocalStorage) {
                LifeDash.LocalStorage.set('lastKnownLocation', locationData);
            }

            return locationData;
        } catch (error) {
            if (typeof LifeDash !== 'undefined' && LifeDash.LocalStorage) {
                const cachedLocation = LifeDash.LocalStorage.get('lastKnownLocation');
                if (cachedLocation) {
                    return { ...cachedLocation, cached: true };
                }
            }

            let errorMessage = 'Unable to get current location';
            if (error.code === 1) {
                errorMessage = 'Location permission denied';
            } else if (error.code === 2) {
                errorMessage = 'Location unavailable';
            } else if (error.code === 3) {
                errorMessage = 'Location request timeout';
            }

            throw new Error(errorMessage);
        }
    }
    async insertLocationAction() {
        if (!navigator.geolocation) {
            this.insertQuickText('Location: Geolocation not supported');
            if (window.ClassicToast) {
                window.ClassicToast.warning('Geolocation not supported by your browser');
            }
            return;
        }

        try {
            const locationData = await this.getLocation();

            const { latitude, longitude, accuracy, cached } = locationData;

            let locationText;
            if (cached) {
                locationText = `Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)} (Last known)`;
            } else {
                locationText = `Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)} (Accuracy: ${Math.round(accuracy)}m)`;
            }

            this.insertQuickText(locationText);

            if (window.ClassicToast) {
                if (cached) {
                    window.ClassicToast.info('Using last known location');
                } else {
                    window.ClassicToast.success('Location added successfully');
                }
            }
        } catch (error) {
            console.error('Location error:', error);
            this.insertQuickText(`Location: ${error.message}`);
            if (window.ClassicToast) {
                window.ClassicToast.error(error.message);
            }
        }
    }
    async getWeatherData() {
        const cachedLocation = typeof LifeDash !== 'undefined' && LifeDash.LocalStorage
            ? LifeDash.LocalStorage.get('lastKnownLocation')
            : null;

        if (!cachedLocation) {
            throw new Error('Location required for weather data.Please add location first.');
        }

        const { latitude, longitude } = cachedLocation;
        const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius`;

        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Weather API request failed');

        const data = await response.json();
        const weather = data.current_weather;

        const weatherCodes = {
            0: '\u2600\ufe0f Clear sky',
            1: '\ud83c\udf24\ufe0f Mainly clear',
            2: '\u26c5 Partly cloudy',
            3: '\u2601\ufe0f Overcast',
            45: '\ud83c\udf2b\ufe0f Foggy',
            48: '\ud83c\udf2b\ufe0f Depositing rime fog',
            51: '\ud83c\udf26\ufe0f Light drizzle',
            53: '\ud83c\udf26\ufe0f Moderate drizzle',
            55: '\ud83c\udf27\ufe0f Dense drizzle',
            61: '\ud83c\udf27\ufe0f Slight rain',
            63: '\ud83c\udf27\ufe0f Moderate rain',
            65: '\ud83c\udf27\ufe0f Heavy rain',
            71: '\ud83c\udf28\ufe0f Slight snow',
            73: '\ud83c\udf28\ufe0f Moderate snow',
            75: '\u2744\ufe0f Heavy snow',
            77: '\ud83c\udf28\ufe0f Snow grains',
            80: '\ud83c\udf26\ufe0f Slight rain showers',
            81: '\ud83c\udf27\ufe0f Moderate rain showers',
            82: '\u26c8\ufe0f Violent rain showers',
            85: '\ud83c\udf28\ufe0f Slight snow showers',
            86: '\u2744\ufe0f Heavy snow showers',
            95: '\u26c8\ufe0f Thunderstorm',
            96: '\u26c8\ufe0f Thunderstorm with hail',
            99: '\u26c8\ufe0f Thunderstorm with heavy hail'
        };

        const weatherDescription = weatherCodes[weather.weathercode] || '\ud83c\udf21\ufe0f Unknown';
        const temperature = Math.round(weather.temperature);
        const windSpeed = Math.round(weather.windspeed);

        const weatherData = {
            description: weatherDescription,
            temperature,
            windSpeed,
            location: { latitude, longitude }
        };

        if (typeof LifeDash !== 'undefined' && LifeDash.LocalStorage) {
            LifeDash.LocalStorage.setWithExpiry('lastWeather', weatherData, 1800);
        }

        return weatherData;
    }
    async insertWeatherAction() {
        const cachedLocation = typeof LifeDash !== 'undefined' && LifeDash.LocalStorage
            ? LifeDash.LocalStorage.get('lastKnownLocation')
            : null;

        if (!cachedLocation) {
            if (window.ClassicToast) {
                window.ClassicToast.warning('Please add location first to get weather data');
            }
            this.insertQuickText('Weather: Location required for weather data');
            return;
        }

        try {
            const weatherData = await this.getWeatherData();
            const { description, temperature, windSpeed } = weatherData;

            const weatherText = `Weather: ${description}, ${temperature}\u00b0C, Wind: ${windSpeed} km/h`;
            this.insertQuickText(weatherText);

            if (window.ClassicToast) {
                window.ClassicToast.success('Weather data added successfully');
            }
        } catch (error) {
            console.error('Weather fetch error:', error);

            const cachedWeather = typeof LifeDash !== 'undefined' && LifeDash.LocalStorage
                ? LifeDash.LocalStorage.getWithExpiry('lastWeather')
                : null;

            if (cachedWeather) {
                const weatherText = `Weather: ${cachedWeather.description}, ${cachedWeather.temperature}\u00b0C (Cached)`;
                this.insertQuickText(weatherText);
                if (window.ClassicToast) {
                    window.ClassicToast.info('Using cached weather data');
                }
            } else {
                this.insertQuickText('Weather: Unable to fetch weather data');
                if (window.ClassicToast) {
                    window.ClassicToast.error('Failed to fetch weather data');
                }
            }
        }
    }


    toggleVoiceInput() {
        const modal = document.getElementById('voiceModal');
        if (modal) {
            modal.classList.add('active');
            this.currentTranscript = '';
            const transcript = document.getElementById('voiceTranscript');
            if (transcript) transcript.textContent = '';
        }
    }
    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';

            this.recognition.onresult = (e) => this.handleSpeechResult(e);
            this.recognition.onerror = (e) => this.handleSpeechError(e);
            this.recognition.onend = () => this.handleSpeechEnd();
        }
    }
    startVoiceRecording() {
        if (!this.recognition) {
            console.error('Speech recognition not supported');
            return;
        }

        this.isRecording = true;
        this.currentTranscript = '';
        this.recognition.start();

        const startBtn = document.getElementById('startRecording');
        const stopBtn = document.getElementById('stopRecording');
        const status = document.getElementById('voiceStatus');

        if (startBtn) startBtn.disabled = true;
        if (stopBtn) stopBtn.disabled = false;
        if (status) {
            const p = status.querySelector('p');
            if (p) p.textContent = 'Listening...Speak now';
        }

        const waves = document.querySelectorAll('.voice-wave');
        waves.forEach(wave => {
            wave.style.animation = 'wave 1.5s ease-in-out infinite';
        });
    }
    stopVoiceRecording() {
        if (this.recognition && this.isRecording) {
            this.recognition.stop();
        }

        this.isRecording = false;

        const startBtn = document.getElementById('startRecording');
        const stopBtn = document.getElementById('stopRecording');
        const status = document.getElementById('voiceStatus');

        if (startBtn) startBtn.disabled = false;
        if (stopBtn) stopBtn.disabled = true;
        if (status) {
            const p = status.querySelector('p');
            if (p) p.textContent = 'Recording stopped';
        }

        const waves = document.querySelectorAll('.voice-wave');
        waves.forEach(wave => {
            wave.style.animation = 'none';
        });
    }
    handleSpeechResult(e) {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = e.resultIndex; i < e.results.length; i++) {
            const transcript = e.results[i][0].transcript;
            if (e.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        this.currentTranscript += finalTranscript;

        const transcriptElement = document.getElementById('voiceTranscript');
        if (transcriptElement) {
            transcriptElement.textContent = this.currentTranscript + interimTranscript;
        }
    }
    handleSpeechError(e) {
        console.error('Speech recognition error:', e.error);
        this.stopVoiceRecording();

        const status = document.getElementById('voiceStatus');
        if (status) {
            const p = status.querySelector('p');
            if (p) {
                if (e.error === 'network') {
                    p.textContent = 'Speech service unavailable.Try HTTPS or check your connection.';
                } else {
                    p.textContent = `Error: ${e.error}`;
                }
            }
        }
    }
    handleSpeechEnd() {
        this.stopVoiceRecording();
    }
    hideVoiceModal() {
        const modal = document.getElementById('voiceModal');
        if (modal) {
            modal.classList.remove('active');
        }
        if (this.isRecording) {
            this.stopVoiceRecording();
        }
    }
    insertTranscript() {
        const transcript = document.getElementById('voiceTranscript');

        if (transcript && this.currentTranscript.trim()) {
            if (this.editorArea) {
                this.editorArea.focus();
            }

            this.insertQuickText(this.currentTranscript);
            this.hideVoiceModal();
            ClassicToast.success('Voice text inserted successfully!', 'success');
        }
    }



    toggleFullscreen() {
        document.body.classList.toggle('fullscreen');
        const icon = document.querySelector('#fullscreenToggle i');
        if (icon) {
            icon.className = document.body.classList.contains('fullscreen') ?
                'ri-fullscreen-exit-line' : 'ri-fullscreen-line';
        }
    }
    exitFullscreen() {
        document.body.classList.remove('fullscreen');
        const icon = document.querySelector('#fullscreenToggle i');
        if (icon) {
            icon.className = 'ri-fullscreen-line';
        }
    }
    createFullscreenExitButton() {
        const exitBtn = document.createElement('button');
        exitBtn.className = 'fullscreen-exit';
        exitBtn.innerHTML = '<i class="ri-fullscreen-exit-line"></i>';
        exitBtn.title = 'Exit Fullscreen';
        exitBtn.addEventListener('click', () => this.exitFullscreen());
        document.body.appendChild(exitBtn);
    }

    // keyboard shortcuts
    handleKeydown(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'b':
                    e.preventDefault();
                    this.executeCommand('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    this.executeCommand('italic');
                    break;
                case 'u':
                    e.preventDefault();
                    this.executeCommand('underline');
                    break;
                case 'z':
                    e.preventDefault();
                    this.executeCommand('undo');
                    break;
                case 'y':
                    e.preventDefault();
                    this.executeCommand('redo');
                    break;
                case 'e':
                    e.preventDefault();
                    this.exportCurrentEntry();
                    break;
                case 'Escape':
                    if (document.body.classList.contains('fullscreen')) {
                        exitFullscreen();
                    }
                    break;
            }
        }
    }


    async showVersionHistory() {
        const modal = document.getElementById('versionModal');
        const versionList = document.getElementById('versionList');

        if (!this.journalId) return;

        const versions = await LifeDash.JournalVersionManager.getByEntryId(this.journalId);

        if (modal && versionList) {
            if (!versions || versions.length === 0) {
                versionList.innerHTML = `<div class="version-empty"><p>No version history available.</p></div>`;
            } else {
                versionList.innerHTML = versions.map((version, index) => `
                <div class="version-item" data-version="${version.id}">
                    <div class="version-info">
                        <div class="version-date">${LifeDash.formatDate(version.timestamp)} ${LifeDash.formatTime(version.timestamp)}</div>
                        <div class="version-changes">${version.changes}</div>
                        <div class="version-title">${version.title || ''}</div>
                    </div>
                    <div class="version-actions">
                        <button class="btn btn-icon" title="Restore" onclick="window.restoreVersion('${version.id}')">
                            <i class="ri-history-line"></i>
                        </button>
                    </div>
                </div>
            `).join('');
            }
            modal.classList.add('active');
        }
    }
    async restoreVersion(versionId) {
        const version = await LifeDash.JournalVersionManager.getById(versionId);
        if (!version || !version.data) {
            ClassicToast.error('Version not found');
            return;
        }

        const entry = version.data;

        // ✅ Get current images before restore
        const currentImageIds = this.getUsedImageIdsFromContent();

        // Restore entry fields
        if (this.entryTitle) this.entryTitle.value = entry.title;
        if (this.editorArea) {
            this.editorArea.innerHTML = entry.content;
        }
        if (entry.mood) this.selectMood(entry.mood);
        if (this.categorySelect) this.categorySelect.value = entry.category || '';
        this.tags = entry.tags || [];
        this.renderTags();

        // ✅ Update image references for this entry
        const restoredImageIds = this.getUsedImageIdsFromContent();

        // Remove references for images no longer in content
        for (const oldImageId of currentImageIds) {
            if (!restoredImageIds.includes(oldImageId)) {
                await LifeDash.ImageStorageManager.removeReference(oldImageId, this.journalId);
            }
        }

        // Add references for newly restored images
        for (const newImageId of restoredImageIds) {
            if (!currentImageIds.includes(newImageId)) {
                await LifeDash.ImageStorageManager.addReference(newImageId, this.journalId);
            }
        }

        this.updateSaveStatus('unsaved');
        this.hideVersionModal();
        await this.refreshImageCollections(); // ✅ Refresh image sidebar

        ClassicToast.success('Version restored successfully! ');
    }
    hideVersionModal() {
        const modal = document.getElementById('versionModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Update the showVersionHistory method
    async showVersionHistory() {
        const modal = document.getElementById('versionModal');
        const versionList = document.getElementById('versionList');
        const versionEmpty = document.getElementById('versionEmpty');

        if (!this.journalId) {
            ClassicToast.error('No journal entry loaded');
            return;
        }

        try {
            const versions = await LifeDash.JournalVersionManager.getByEntryId(this.journalId);

            if (modal && versionList) {
                if (!versions || versions.length === 0) {
                    versionList.innerHTML = '';
                    if (versionEmpty) versionEmpty.classList.add('visible');
                } else {
                    if (versionEmpty) versionEmpty.classList.remove('visible');
                    await this.renderVersionList(versions);
                }

                // Update count
                const versionCount = document.getElementById('versionCount');
                if (versionCount) {
                    versionCount.textContent = `${versions.length} version${versions.length !== 1 ? 's' : ''}`;
                }

                modal.classList.add('active');

                // Setup event listeners
                this.setupVersionModalEvents();
            }
        } catch (error) {
            console.error('Error loading version history:', error);
            ClassicToast.error('Failed to load version history');
        }
    }

    async renderVersionList(versions) {
        const versionList = document.getElementById('versionList');
        if (!versionList) return;

        // Filter and sort
        let filteredVersions = [...versions];

        // Apply search filter
        if (this.versionSearchQuery) {
            const query = this.versionSearchQuery.toLowerCase();
            filteredVersions = filteredVersions.filter(v =>
                v.title?.toLowerCase().includes(query) ||
                v.changes?.toLowerCase().includes(query) ||
                v.data?.content?.toLowerCase().includes(query)
            );
        }

        // Apply sorting
        filteredVersions.sort((a, b) => {
            switch (this.versionSortBy) {
                case 'date-desc':
                    return new Date(b.timestamp) - new Date(a.timestamp);
                case 'date-asc':
                    return new Date(a.timestamp) - new Date(b.timestamp);
                case 'title':
                    return (a.title || '').localeCompare(b.title || '');
                default:
                    return 0;
            }
        });

        // Render
        versionList.innerHTML = filteredVersions.map((version, index) => {
            const isLatest = index === 0 && this.versionSortBy === 'date-desc';
            const wordCount = this.calculateWordCount(version.data?.content || '');
            const imageCount = version.imageReferences?.length || 0;

            return `
            <div class="version-item" data-version-id="${version.id}">
                <div class="version-info">
                    <div class="version-header-row">
                        <span class="version-date">${LifeDash.formatDate(version.timestamp)}</span>
                        <span class="version-time">${LifeDash.formatTime(version.timestamp)}</span>
                        ${isLatest ? '<span class="version-badge current">Latest</span>' : ''}
                        <span class="version-badge ${version.changes.includes('Auto') ? 'auto' : 'manual'}">
                            ${version.changes.includes('Auto') ? 'Auto' : 'Manual'}
                        </span>
                    </div>
                    <div class="version-title">${version.title || 'Untitled'}</div>
                    <div class="version-changes">${version.changes || 'No description'}</div>
                    <div class="version-metadata">
                        <span class="version-metadata-item">
                            <i class="ri-file-text-line"></i>
                            ${wordCount} words
                        </span>
                        ${imageCount > 0 ? `
                            <span class="version-metadata-item">
                                <i class="ri-image-line"></i>
                                ${imageCount} image${imageCount !== 1 ? 's' : ''}
                            </span>
                        ` : ''}
                    </div>
                </div>
                <div class="version-actions">
                    <button class="version-action-btn view" title="View Details" data-action="view">
                        <i class="ri-eye-line"></i>
                    </button>
                    <button class="version-action-btn restore" title="Restore" data-action="restore">
                        <i class="ri-history-line"></i>
                    </button>
                    <button class="version-action-btn compare" title="Compare" data-action="compare">
                        <i class="ri-git-compare-line"></i>
                    </button>
                    <button class="version-action-btn delete" title="Delete" data-action="delete">
                        <i class="ri-delete-bin-line"></i>
                    </button>
                </div>
            </div>
        `;
        }).join('');

        // Add event listeners to action buttons
        versionList.querySelectorAll('.version-action-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                const versionId = btn.closest('.version-item').dataset.versionId;
                await this.handleVersionAction(action, versionId);
            });
        });

        // Add click listener to version items for selection
        versionList.querySelectorAll('.version-item').forEach(item => {
            item.addEventListener('click', () => {
                this.selectVersion(item.dataset.versionId);
            });
        });
    }

    setupVersionModalEvents() {
        // Refresh button
        const refreshBtn = document.getElementById('refreshVersions');
        if (refreshBtn) {
            refreshBtn.onclick = () => this.showVersionHistory();
        }

        // Export button
        const exportBtn = document.getElementById('exportVersions');
        if (exportBtn) {
            exportBtn.onclick = () => this.exportVersionHistory();
        }

        // Clear old versions button
        const clearBtn = document.getElementById('clearOldVersions');
        if (clearBtn) {
            clearBtn.onclick = () => this.clearOldVersionsConfirm();
        }

        // Search input
        const searchInput = document.getElementById('versionSearch');
        if (searchInput) {
            searchInput.oninput = async (e) => {
                this.versionSearchQuery = e.target.value;
                const versions = await LifeDash.JournalVersionManager.getByEntryId(this.journalId);
                await this.renderVersionList(versions);
            };
        }

        // Sort select
        const sortSelect = document.getElementById('versionSortBy');
        if (sortSelect) {
            sortSelect.onchange = async (e) => {
                this.versionSortBy = e.target.value;
                const versions = await LifeDash.JournalVersionManager.getByEntryId(this.journalId);
                await this.renderVersionList(versions);
            };
        }

        // Close button
        const closeBtn = document.getElementById('closeVersionModal');
        if (closeBtn) {
            closeBtn.onclick = () => this.hideVersionModal();
        }
    }

    async handleVersionAction(action, versionId) {
        switch (action) {
            case 'view':
                await this.viewVersionDetails(versionId);
                break;
            case 'restore':
                await this.restoreVersion(versionId);
                break;
            case 'compare':
                await this.compareVersion(versionId);
                break;
            case 'delete':
                await this.deleteVersionConfirm(versionId);
                break;
        }
    }

    selectVersion(versionId) {
        const items = document.querySelectorAll('.version-item');
        items.forEach(item => {
            if (item.dataset.versionId === versionId) {
                item.classList.toggle('selected');
            } else {
                item.classList.remove('selected');
            }
        });
        this.currentVersionId = versionId;
    }

    async viewVersionDetails(versionId) {
        const version = await LifeDash.JournalVersionManager.getById(versionId);
        if (!version) {
            ClassicToast.error('Version not found');
            return;
        }

        const modal = document.getElementById('versionDetailsModal');
        const container = document.getElementById('versionDetailsContainer');

        if (!modal || !container) return;

        const wordCount = this.calculateWordCount(version.data?.content || '');
        const imageCount = version.imageReferences?.length || 0;
        const contentPreview = this.stripHtml(version.data?.content || '').substring(0, 500);

        container.innerHTML = `
        <div class="version-detail-section">
            <h4><i class="ri-information-line"></i> Version Information</h4>
            <div class="version-detail-row">
                <span class="version-detail-label">Date:</span>
                <span class="version-detail-value">${LifeDash.formatDate(version.timestamp)}</span>
            </div>
            <div class="version-detail-row">
                <span class="version-detail-label">Time:</span>
                <span class="version-detail-value">${LifeDash.formatTime(version.timestamp)}</span>
            </div>
            <div class="version-detail-row">
                <span class="version-detail-label">Title:</span>
                <span class="version-detail-value">${version.title || 'Untitled'}</span>
            </div>
            <div class="version-detail-row">
                <span class="version-detail-label">Changes:</span>
                <span class="version-detail-value">${version.changes || 'No description'}</span>
            </div>
        </div>

        <div class="version-detail-section">
            <h4><i class="ri-file-text-line"></i> Content Statistics</h4>
            <div class="version-detail-row">
                <span class="version-detail-label">Word Count:</span>
                <span class="version-detail-value">${wordCount}</span>
            </div>
            <div class="version-detail-row">
                <span class="version-detail-label">Character Count:</span>
                <span class="version-detail-value">${version.data?.content?.length || 0}</span>
            </div>
            <div class="version-detail-row">
                <span class="version-detail-label">Images:</span>
                <span class="version-detail-value">${imageCount}</span>
            </div>
            ${version.data?.category ? `
                <div class="version-detail-row">
                    <span class="version-detail-label">Category:</span>
                    <span class="version-detail-value">${version.data.category}</span>
                </div>
            ` : ''}
            ${version.data?.mood ? `
                <div class="version-detail-row">
                    <span class="version-detail-label">Mood:</span>
                    <span class="version-detail-value">${version.data.mood}</span>
                </div>
            ` : ''}
        </div>

        <div class="version-detail-section">
            <h4><i class="ri-file-list-line"></i> Content Preview</h4>
            <div class="version-content-preview">
                ${contentPreview}${contentPreview.length >= 500 ? '...' : ''}
            </div>
        </div>

        ${imageCount > 0 ? `
            <div class="version-detail-section">
                <h4><i class="ri-image-line"></i> Images (${imageCount})</h4>
                <div class="version-images-grid">
                    ${await this.renderVersionImages(version.imageReferences)}
                </div>
            </div>
        ` : ''}
    `;

        // Setup restore button
        const restoreBtn = document.getElementById('restoreVersionFromDetails');
        if (restoreBtn) {
            restoreBtn.onclick = async () => {
                await this.restoreVersion(versionId);
                modal.classList.remove('active');
            };
        }

        // Setup close buttons
        const closeBtn = document.getElementById('closeVersionDetails');
        const closeBtn2 = document.getElementById('closeVersionDetailsBtn');
        if (closeBtn) closeBtn.onclick = () => modal.classList.remove('active');
        if (closeBtn2) closeBtn2.onclick = () => modal.classList.remove('active');

        modal.classList.add('active');
    }

    async renderVersionImages(imageReferences) {
        if (!imageReferences || imageReferences.length === 0) return '';

        const imagePromises = imageReferences.map(async (imageId) => {
            const imageData = await LifeDash.ImageStorageManager.getImageById(imageId);
            if (imageData && imageData.url) {
                return `
                <div class="version-image-item">
                    <img src="${imageData.url}" alt="Version image" loading="lazy">
                </div>
            `;
            }
            return '';
        });

        const images = await Promise.all(imagePromises);
        return images.join('');
    }

    async compareVersion(versionId) {
        const version = await LifeDash.JournalVersionManager.getById(versionId);
        if (!version) return;

        const currentContent = this.editorArea?.innerHTML || '';
        const versionContent = version.data?.content || '';

        const modal = document.getElementById('versionDetailsModal');
        const container = document.getElementById('versionDetailsContainer');

        if (!modal || !container) return;

        container.innerHTML = `
        <div class="version-detail-section">
            <h4><i class="ri-git-compare-line"></i> Version Comparison</h4>
            <div class="version-diff">
                <div class="version-diff-side">
                    <h5>Current Version</h5>
                    <div class="version-diff-content">
                        ${this.stripHtml(currentContent) || '<em>Empty</em>'}
                    </div>
                </div>
                <div class="version-diff-side">
                    <h5>${LifeDash.formatDate(version.timestamp)}</h5>
                    <div class="version-diff-content">
                        ${this.stripHtml(versionContent) || '<em>Empty</em>'}
                    </div>
                </div>
            </div>
        </div>

        <div class="version-detail-section">
            <h4><i class="ri-file-list-line"></i> Changes Summary</h4>
            <div class="version-detail-row">
                <span class="version-detail-label">Word Difference:</span>
                <span class="version-detail-value">
                    ${Math.abs(this.calculateWordCount(currentContent) - this.calculateWordCount(versionContent))} words
                </span>
            </div>
            <div class="version-detail-row">
                <span class="version-detail-label">Character Difference:</span>
                <span class="version-detail-value">
                    ${Math.abs(currentContent.length - versionContent.length)} characters
                </span>
            </div>
        </div>
    `;

        // Setup buttons
        const restoreBtn = document.getElementById('restoreVersionFromDetails');
        if (restoreBtn) {
            restoreBtn.onclick = async () => {
                await this.restoreVersion(versionId);
                modal.classList.remove('active');
            };
        }

        const closeBtn = document.getElementById('closeVersionDetails');
        const closeBtn2 = document.getElementById('closeVersionDetailsBtn');
        if (closeBtn) closeBtn.onclick = () => modal.classList.remove('active');
        if (closeBtn2) closeBtn2.onclick = () => modal.classList.remove('active');

        modal.classList.add('active');
    }

    async deleteVersionConfirm(versionId) {
        const version = await LifeDash.JournalVersionManager.getById(versionId);
        if (!version) return;

        this.currentVersionId = versionId;

        const modal = document.getElementById('confirmDeleteVersionModal');
        const message = document.getElementById('deleteVersionMessage');

        if (message) {
            message.innerHTML = `
            Are you sure you want to delete the version from 
            <strong>${LifeDash.formatDate(version.timestamp)}</strong>? 
            <br><br>
            This action cannot be undone.
        `;
        }

        // Setup buttons
        const confirmBtn = document.getElementById('confirmDeleteVersionBtn');
        const cancelBtn = document.getElementById('cancelDeleteVersion');
        const closeBtn = document.getElementById('closeConfirmDeleteVersion');

        if (confirmBtn) {
            confirmBtn.onclick = async () => {
                await this.deleteVersion(versionId);
                modal.classList.remove('active');
            };
        }

        if (cancelBtn) cancelBtn.onclick = () => modal.classList.remove('active');
        if (closeBtn) closeBtn.onclick = () => modal.classList.remove('active');

        modal.classList.add('active');
    }

    async deleteVersion(versionId) {
        try {
            const success = await LifeDash.JournalVersionManager.deleteById(versionId);

            if (success) {
                ClassicToast.success('Version deleted successfully');
                await this.showVersionHistory(); // Refresh the list
            } else {
                ClassicToast.error('Failed to delete version');
            }
        } catch (error) {
            console.error('Error deleting version:', error);
            ClassicToast.error('Error deleting version');
        }
    }

    async clearOldVersionsConfirm() {
        const versions = await LifeDash.JournalVersionManager.getByEntryId(this.journalId);

        if (versions.length <= 5) {
            ClassicToast.info('Not enough versions to clear');
            return;
        }

        const versionsToDelete = versions.length - 5;

        if (!confirm(`Delete ${versionsToDelete} old versions?  (Keep latest 5)\n\nThis action cannot be undone.`)) {
            return;
        }

        try {
            // Sort by date and keep only latest 5
            const sorted = versions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            const toDelete = sorted.slice(5);

            for (const version of toDelete) {
                await LifeDash.JournalVersionManager.deleteById(version.id);
            }

            ClassicToast.success(`Deleted ${toDelete.length} old versions`);
            await this.showVersionHistory();
        } catch (error) {
            console.error('Error clearing old versions:', error);
            ClassicToast.error('Failed to clear old versions');
        }
    }

    async exportVersionHistory() {
        try {
            const versions = await LifeDash.JournalVersionManager.getByEntryId(this.journalId);

            const exportData = {
                entryId: this.journalId,
                entryTitle: this.entryTitle?.value || 'Untitled',
                exportDate: new Date().toISOString(),
                versions: versions.map(v => ({
                    id: v.id,
                    timestamp: v.timestamp,
                    title: v.title,
                    changes: v.changes,
                    wordCount: this.calculateWordCount(v.data?.content || ''),
                    imageCount: v.imageReferences?.length || 0
                }))
            };

            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `version-history-${this.journalId}-${Date.now()}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            ClassicToast.success('Version history exported');
        } catch (error) {
            console.error('Error exporting version history:', error);
            ClassicToast.error('Failed to export version history');
        }
    }

    calculateWordCount(text) {
        if (!text || typeof text !== 'string') return 0;
        const stripped = this.stripHtml(text);
        return stripped.trim().split(/\s+/).filter(word => word.length > 0).length;
    }

    stripHtml(html) {
        const temp = document.createElement('div');
        temp.innerHTML = html;
        return temp.textContent || temp.innerText || '';
    }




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










    selectMood(mood) {
        this.selectedMood = mood;
        const moodButtons = document.querySelectorAll('.mood-btn');
        moodButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mood === mood);
        });
        this.updateSaveStatus('unsaved');
    }
    renderTags() {
        if (!this.tagsList) return;
        this.tagsList.innerHTML = this.tags.map(tag => `
            < span class= "tag" >
            ${tag}
            < button class= "tag-remove" data - tag="${tag}" type = "button" >
            <i class="ri-close-line"></i>
            </button >
        </span >
                `).join('');

        this.tagsList.querySelectorAll('.tag-remove').forEach(btn => {
            btn.onclick = (e) => {
                const tag = btn.getAttribute('data-tag');
                this.removeTag(tag);
            };
        });
    }







    ensureEntryIdInURL() {
        const currentId = this.getJournalIdFromURL();
        // if (currentId && this.isValidJournalId(currentId)) {
        if (currentId) {
            return currentId;
        }
        const newId = this.generateJournalId();
        this.journalId = newId;
        const url = new URL(window.location);
        url.searchParams.set('id', newId);
        window.history.replaceState({}, '', url);
        return newId;
    }
    getJournalIdFromURL() {
        const params = new URLSearchParams(window.location.search);
        return params.get('id');
    }
    getTimestampFromId(id) {
        if (!this.isValidJournalId(id)) return null;

        try {
            const parts = id.split('_');
            if (parts.length >= 2) {
                const timestamp = parseInt(parts[1], 36);
                return new Date(timestamp);
            }
        } catch (error) {
            console.warn('Could not extract timestamp from ID:', error);
        }

        return null;
    }
    isValidJournalId(id) {
        if (!id || typeof id !== 'string') return false;

        const pattern = /^entry_[a-z0-9]+_[a-z0-9]+(_[a-z0-9]+)?$/i;
        return pattern.test(id);
    }
    generateJournalId(prefix = 'entry') {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        let id = `${prefix}_${timestamp}_${random}`;
        return id;
    }






    setupToolbar() {

        this.setupTableModal();

        const textColor = document.getElementById('textColor');
        const backgroundColor = document.getElementById('backgroundColor');

        if (textColor) {
            textColor.addEventListener('change', (e) => {
                this.executeCommand('foreColor', e.target.value);
            });
        }

        if (backgroundColor) {
            backgroundColor.addEventListener('change', (e) => {
                this.executeCommand('backColor', e.target.value);
            });
        }


        const insertTable = document.getElementById('insertTable');

        if (insertTable) insertTable.addEventListener('click', () => this.showTableModal());

        const formatButtons = document.querySelectorAll('.format-btn');
        formatButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const format = btn.dataset.format;
                this.formatBlock(format);
                this.updateFormatButtons();
            });
        });

        const sidebar = document.getElementById('editorSidebar');
        const toggleSidebar = document.getElementById('toggleSidebar');
        if (toggleSidebar) {
            toggleSidebar.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
                const icon = toggleSidebar.querySelector('i');
                icon.className = sidebar.classList.contains('collapsed') ?
                    'ri-sidebar-fold-line' : 'ri-sidebar-unfold-line';
            });
        }

        const toolButtons = document.querySelectorAll('.tool-btn[data-command]');
        toolButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const command = btn.dataset.command;
                this.executeCommand(command);
                this.updateToolbarState();
            });
        });

    }

    setupTableModal() {
        const tableModal = document.getElementById('tableModal');
        const gridSelector = document.getElementById('tableGridSelector');
        const gridInfo = document.getElementById('selectedGridInfo');
        const tablePreview = document.getElementById('tablePreview');
        const closeBtn = document.getElementById('closeTableModal');
        const cancelBtn = document.getElementById('cancelTable');
        const insertBtn = document.getElementById('insertTableBtn');
        const insertTableToolbarBtn = document.getElementById('insertTable');

        let selectedRows = 0;
        let selectedCols = 0;
        let config = {
            rows: 3,
            cols: 3,
            style: 'default',
            hasHeader: true,
            width: '100%',
            cellPadding: '8px',
            textAlign: 'left',
            borderColor: '#e5e7eb',
            headerBg: '#f9fafb',
            hoverEffect: true
        };

        if (insertTableToolbarBtn) {
            insertTableToolbarBtn.addEventListener('click', () => {
                tableModal.classList.add('active');
                document.body.style.overflow = 'hidden';
                highlightGrid(0, 0);
                updatePreview();
            });
        }

        const maxRows = 10, maxCols = 10;
        gridSelector.innerHTML = '';
        gridSelector.style.display = 'grid';
        gridSelector.style.gridTemplateRows = `repeat(${maxRows}, 28px)`;
        gridSelector.style.gridTemplateColumns = `repeat(${maxCols}, 28px)`;
        gridSelector.style.gap = '3px';

        for (let row = 1; row <= maxRows; row++) {
            for (let col = 1; col <= maxCols; col++) {
                const cell = document.createElement('div');
                cell.className = 'table-grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                cell.addEventListener('mouseenter', () => highlightGrid(row, col));
                cell.addEventListener('click', () => {
                    selectedRows = row;
                    selectedCols = col;
                    config.rows = row;
                    config.cols = col;
                    document.getElementById('tableRows').value = row;
                    document.getElementById('tableCols').value = col;
                    updatePreview();
                });
                gridSelector.appendChild(cell);
            }
        }

        function highlightGrid(rows, cols) {
            Array.from(gridSelector.children).forEach(cell => {
                const r = parseInt(cell.dataset.row);
                const c = parseInt(cell.dataset.col);
                cell.classList.toggle('highlighted', r <= rows && c <= cols);
            });
            gridInfo.textContent = `${rows} x ${cols}`;
        }

        function updateConfig() {
            config.rows = parseInt(document.getElementById('tableRows').value);
            config.cols = parseInt(document.getElementById('tableCols').value);
            config.style = document.getElementById('tableStyle').value;
            config.hasHeader = document.getElementById('tableHeader').value === 'yes';
            config.width = document.getElementById('tableWidth').value;
            config.cellPadding = document.getElementById('cellPadding').value;
            config.textAlign = document.getElementById('textAlign').value;
            config.borderColor = document.getElementById('borderColor').value;
            config.headerBg = document.getElementById('headerBg').value;
            config.hoverEffect = document.getElementById('hoverEffect').checked;
            selectedRows = config.rows;
            selectedCols = config.cols;
            highlightGrid(selectedRows, selectedCols);
            updatePreview();
        }

        [
            'tableRows', 'tableCols', 'tableStyle', 'tableHeader', 'tableWidth', 'cellPadding',
            'textAlign', 'borderColor', 'headerBg', 'hoverEffect'
        ].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', updateConfig);
            }
        });

        function updatePreview() {
            tablePreview.innerHTML = generateTableHTML();
        }

        function generateTableHTML() {
            const { rows, cols, style, hasHeader, width, cellPadding, textAlign, borderColor, headerBg, hoverEffect } = config;
            let tableClass = 'preview-table';
            if (style === 'striped') tableClass += ' table-striped';
            if (style === 'bordered') tableClass += ' table-bordered';
            if (style === 'minimal') tableClass += ' table-minimal';
            if (style === 'modern') tableClass += ' table-modern';
            if (hoverEffect) tableClass += ' hover-enabled';

            const baseStyle = `width:${width};border-collapse:collapse;`;
            const cellStyle = `border:1px solid ${borderColor};padding:${cellPadding};text-align:${textAlign};`;
            const headerStyle = `${cellStyle}background:${headerBg};font-weight:600;color:#1f2937;`;
            const dataCellStyle = `${cellStyle}color:#6b7280;`;

            let tableHTML = `<table class="${tableClass}" style="${baseStyle}">`;

            if (hasHeader) {
                tableHTML += '<thead><tr>';
                for (let j = 0; j < cols; j++) {
                    tableHTML += `<th style="${headerStyle}">Header ${j + 1}</th>`;
                }
                tableHTML += '</tr></thead>';
            }
            tableHTML += '<tbody>';
            const startRow = hasHeader ? 1 : 0;
            for (let i = startRow; i < rows; i++) {
                tableHTML += '<tr>';
                for (let j = 0; j < cols; j++) {
                    tableHTML += `<td style="${dataCellStyle}">Cell ${i + 1}-${j + 1}</td>`;
                }
                tableHTML += '</tr>';
            }
            tableHTML += '</tbody></table>';
            return tableHTML;
        }

        insertBtn.addEventListener('click', () => {
            if (selectedRows > 0 && selectedCols > 0) {
                const editorArea = document.getElementById('editorArea');
                if (editorArea) {
                    editorArea.focus();
                    document.execCommand('insertHTML', false, tablePreview.innerHTML);
                }
                closeModal();
            }
        });

        cancelBtn.addEventListener('click', closeModal);
        closeBtn.addEventListener('click', closeModal);

        function closeModal() {
            tableModal.classList.remove('active');
            document.body.style.overflow = '';
            selectedRows = 0;
            selectedCols = 0;
            tablePreview.innerHTML = '';
            gridInfo.textContent = '0 x 0';
            Array.from(gridSelector.children).forEach(cell => cell.classList.remove('highlighted'));
        }
    }
    executeCommand(command, value = null) {
        this.editorArea.focus();
        document.execCommand(command, false, value);
        this.updateSaveStatus('unsaved');
    }

    formatBlock(tag) {
        this.executeCommand('formatBlock', tag);
    }
    updateFormatButtons() {
        const formatButtons = document.querySelectorAll('.format-btn');
        formatButtons.forEach(btn => {
            btn.classList.remove('active');
        });

        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const parentElement = range.commonAncestorContainer.nodeType === Node.TEXT_NODE
                ? range.commonAncestorContainer.parentElement
                : range.commonAncestorContainer;

            const tagName = parentElement.tagName?.toLowerCase();
            const formatBtn = document.querySelector(`[data-format="${tagName}"]`);
            if (formatBtn) {
                formatBtn.classList.add('active');
            }
        }
    }
    updateToolbarState() {
        const toolButtons = document.querySelectorAll('.tool-btn[data-command]');
        toolButtons.forEach(btn => {
            const command = btn.dataset.command;
            const isActive = document.queryCommandState(command);
            btn.classList.toggle('active', isActive);
        });
    }


    setupSidebar() {
        this.setupDateSelector();
    }
    setupDateSelector() {
        if (this.dateSelector) {
            const today = new Date().toISOString().split('T')[0];
            this.dateSelector.value = today;

            this.dateSelector.addEventListener('change', () => {
                this.updateSaveStatus('unsaved');
            });
        }
    }


    setupLinkModal() {
        const linkModal = document.getElementById('linkModal');
        const closeBtn = document.getElementById('closeLinkModal');
        const cancelBtn = document.getElementById('cancelLink');
        const insertBtn = document.getElementById('insertLinkBtn');
        const toolbarBtn = document.getElementById('insertLink');
        const textInput = document.getElementById('linkText');
        const urlInput = document.getElementById('linkUrl');
        const titleInput = document.getElementById('linkTitle');
        const targetSelect = document.getElementById('linkTarget');
        const colorInput = document.getElementById('linkColor');
        const underlineInput = document.getElementById('linkUnderline');
        const boldInput = document.getElementById('linkBold');
        const linkPreview = document.getElementById('linkPreview');
        const editorArea = this.editorArea;

        const showModal = () => {
            linkModal.classList.add('active');
            document.body.style.overflow = 'hidden';

            let selectedText = '';
            if (editorArea) {
                const selection = window.getSelection();
                if (selection && selection.rangeCount > 0) {
                    selectedText = selection.toString();
                }
            }
            textInput.value = selectedText || '';
            urlInput.value = '';
            titleInput.value = '';
            targetSelect.value = '_blank';
            colorInput.value = '#6366f1';
            underlineInput.checked = true;
            boldInput.checked = false;
            updateLinkPreview();
            textInput.focus();
        };

        const hideModal = () => {
            linkModal.classList.remove('active');
            document.body.style.overflow = '';
        };

        const updateLinkPreview = () => {
            const text = textInput.value || urlInput.value || 'Link';
            const url = urlInput.value || '#';
            const title = titleInput.value || '';
            const target = targetSelect.value;
            const color = colorInput.value;
            const underline = underlineInput.checked;
            const bold = boldInput.checked;
            linkPreview.innerHTML = `<a href="${url}"
                ${title ? `title="${title}"` : ''}
                target="${target}"
                style="
                    color:${color};
                    text-decoration:${underline ? 'underline' : 'none'};
                    font-weight:${bold ? '600' : '500'};
                "
            >${text}</a>`;
        };

        const insertLinkAtCaret = () => {
            const text = textInput.value || urlInput.value || 'Link';
            const url = urlInput.value || '#';
            const title = titleInput.value || '';
            const target = targetSelect.value;
            const color = colorInput.value;
            const underline = underlineInput.checked;
            const bold = boldInput.checked;
            const html = `<a href="${url}"
                ${title ? `title="${title}"` : ''}
                target="${target}"
                style="
                    color:${color};
                    text-decoration:${underline ? 'underline' : 'none'};
                    font-weight:${bold ? '600' : '500'};
                "
            >${text}</a>`;
            if (editorArea) {
                editorArea.focus();
                document.execCommand('insertHTML', false, html);
                if (window.ClassicToast) {
                    window.ClassicToast.success('Link inserted!', 'success');
                }
                this.updateSaveStatus && this.updateSaveStatus('unsaved');
            }
            hideModal();
        };

        if (toolbarBtn) toolbarBtn.addEventListener('click', showModal);
        if (closeBtn) closeBtn.addEventListener('click', hideModal);
        if (cancelBtn) cancelBtn.addEventListener('click', hideModal);
        if (insertBtn) insertBtn.addEventListener('click', insertLinkAtCaret);

        [textInput, urlInput, titleInput, targetSelect, colorInput, underlineInput, boldInput].forEach(el => {
            if (el) el.addEventListener('input', updateLinkPreview);
            if (el && el.type === 'checkbox') el.addEventListener('change', updateLinkPreview);
        });

        linkModal.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && document.activeElement.tagName === 'INPUT') {
                e.preventDefault();
                insertLinkAtCaret();
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                hideModal();
            }
        });
    }






    setupImageModal() {
        // Open Modal from toolbar
        const insertImageToolbar = document.getElementById('insertImage');
        if (insertImageToolbar) {
            insertImageToolbar.addEventListener('click', () => this.openImageModal());
        }
        // Tabs
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchImageTab(btn));
        });
        // Upload
        this.browseImages.addEventListener('click', () => this.imageInput.click());
        this.imageInput.addEventListener('change', e => this.handleImageFiles(e.target.files));
        this.uploadArea.addEventListener('dragover', e => {
            e.preventDefault(); this.uploadArea.classList.add('dragover');
        });
        this.uploadArea.addEventListener('dragleave', e => {
            e.preventDefault(); this.uploadArea.classList.remove('dragover');
        });
        this.uploadArea.addEventListener('drop', e => {
            e.preventDefault(); this.uploadArea.classList.remove('dragover');
            this.handleImageFiles(e.dataTransfer.files);
        });
        this.uploadPreview.addEventListener('click', e => {
            if (e.target.classList.contains('preview-remove')) {
                const idx = parseInt(e.target.dataset.idx);
                this.uploadedFiles.splice(idx, 1);
                this.renderImageUploadPreview();
            }
        });

        // URL
        this.imageUrlInput.addEventListener('input', () => this.handleImageUrlInput());

        // Size
        this.sizeBtns.forEach(btn => {
            btn.addEventListener('click', () => this.selectImageSize(btn));
        });

        // Insert, Close, Cancel
        this.insertImageBtn.addEventListener('click', async () => await this.insertImage());
        this.closeImageModal.addEventListener('click', () => this.closeImageModalFn());
        this.cancelImage.addEventListener('click', () => this.closeImageModalFn());
        this.imageModal.addEventListener('click', e => {
            if (e.target === this.imageModal) this.closeImageModalFn();
        });
    }
    openImageModal() {
        this.imageModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        this.resetImageModal();
    }
    closeImageModalFn() {
        this.imageModal.classList.remove('active');
        document.body.style.overflow = '';
        this.resetImageModal();
    }
    resetImageModal() {
        this.uploadedFiles = [];
        this.urlImage = "";
        this.imageInput.value = "";
        this.uploadPreview.innerHTML = "";
        this.imageUrlInput.value = "";
        this.urlPreview.innerHTML = "";
        this.sizeBtns.forEach(b => b.classList.remove('active'));
        this.sizeBtns[1]?.classList.add('active');
        this.imageSelectedSize = "medium";
        this.uploadTab.classList.add('active');
        this.urlTab.classList.remove('active');
        this.tabBtns[0]?.classList.add('active');
        this.tabBtns[1]?.classList.remove('active');
    }
    switchImageTab(btn) {
        this.tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (btn.dataset.tab === 'upload') {
            this.uploadTab.classList.add('active');
            this.urlTab.classList.remove('active');
        } else {
            this.uploadTab.classList.remove('active');
            this.urlTab.classList.add('active');
        }
    }
    selectImageSize(btn) {
        this.sizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.imageSelectedSize = btn.dataset.size;
    }
    renderImageUploadPreview() {
        this.uploadPreview.innerHTML = '';
        this.uploadedFiles.forEach((file, idx) => {
            const div = document.createElement('div');
            div.className = 'preview-item';
            div.innerHTML = `<img src="${file.data}" alt="${file.name}">
            <button class="preview-remove" data-idx="${idx}" title="Remove">&times;</button>`;
            this.uploadPreview.appendChild(div);
        });
    }
    handleImageFiles(files) {
        [...files].forEach(file => {
            if (!file.type.startsWith('image/')) return;

            const reader = new FileReader();
            reader.onload = e => {
                this.uploadedFiles.push({
                    name: file.name,
                    data: e.target.result,
                    originalFile: file
                });
                this.renderImageUploadPreview();
            };
            reader.readAsDataURL(file);
        });
    }
    handleImageUrlInput() {
        const url = this.imageUrlInput.value.trim();
        if (/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff?)$/i.test(url)) {
            this.urlPreview.innerHTML = `<img src="${url}" alt="URL Image" style="max-width:100%;max-height:150px;">`;
            this.urlImage = url;
        } else {
            this.urlPreview.innerHTML = '';
            this.urlImage = '';
        }
    }
    async insertImage() {
        let html = '';

        // Upload tab - handle multiple files
        if (this.uploadTab.classList.contains('active') && this.uploadedFiles.length) {
            console.log('uploadfileobject:', this.uploadedFiles);
            for (const fileData of this.uploadedFiles) {
                try {
                    let imageRecord;

                    // Use original file if available, otherwise convert data URL
                    if (fileData.originalFile) {
                        imageRecord = await LifeDash.ImageStorageManager.storeImage(this.journalId, fileData.originalFile);
                    } else {
                        // Convert data URL to blob
                        const response = await fetch(fileData.data);
                        const blob = await response.blob();
                        const fileObj = new File([blob], fileData.name, { type: blob.type });
                        imageRecord = await LifeDash.ImageStorageManager.storeImage(this.journalId, fileObj);
                    }
                    console.log(imageRecord);


                    if (imageRecord && imageRecord.id) {
                        const imageData = await LifeDash.ImageStorageManager.getImageById(imageRecord.id);

                        if (imageData && imageData.url) {
                            html += `<img src="${imageData.url}" 
                                 alt="${fileData.name}" 
                                 class="size-${this.imageSelectedSize}"
                                 data-image-id="${imageRecord.id}"
                                 loading="lazy"
                                 height: auto;">`;
                        } else {
                            // Fallback to data URL
                            html += `<img src="${fileData.data}" 
                                 alt="${fileData.name}" 
                                 class="size-${this.imageSelectedSize}"
                                 loading="lazy">`;
                        }
                    }
                } catch (error) {
                    console.error('Failed to store image:', error);
                    // Fallback to data URL
                    html += `<img src="${fileData.data}" 
                         alt="${fileData.name}" 
                         class="size-${this.imageSelectedSize}"
                         loading="lazy">`;

                    ClassicToast.error(`Failed to store image: ${fileData.name}`, { duration: 3000 });
                }
            }
        }

        // URL tab handling
        if (this.urlTab.classList.contains('active') && this.urlImage) {
            html = `<img src="${this.urlImage}" 
                alt="Inserted URL" 
                class="size-${this.imageSelectedSize}"
                loading="lazy">`;
        }

        // Insert into editor
        if (html && this.editorArea) {
            this.editorArea.focus();
            document.execCommand('insertHTML', false, html);
            this.updateSaveStatus('unsaved');

            if (window.ClassicToast) {
                window.ClassicToast.success('Images inserted successfully!');
            }
        }

        this.closeImageModalFn();
    }
    // not useing right now
    async cleanupImages() {
        // Cleans up orphaned images not linked in any journal entry
        try {
            const deletedCount = await LifeDash.ImageStorageManager.cleanupOrphanedImages();
            if (deletedCount > 0) {
                ClassicToast.success(`Cleaned up ${deletedCount} unused images`);
            } else {
                ClassicToast.info('No orphaned images found');
            }
            return deletedCount;
        } catch (error) {
            console.error('Image cleanup failed:', error);
            ClassicToast.error('Image cleanup failed');
            return 0;
        }
    }
    async getImageStorageStats() {
        try {
            const stats = await LifeDash.ImageStorageManager.getStorageStats();
            console.log('Image Storage Stats:', stats);
            return stats;
        } catch (error) {
            console.error('Failed to get storage stats:', error);
            return null;
        }
    }
    async dataURLToBlob(dataURL) {
        const response = await fetch(dataURL);
        return await response.blob();
    }
    async handleImageStorage(file, entryId) {
        try {
            let blob;
            if (file.data.startsWith('data:')) {
                const response = await fetch(file.data);
                blob = await response.blob();
            } else {
                blob = file.data;
            }

            const fileObj = new File([blob], file.name, { type: blob.type });
            const imageRecord = await LifeDash.ImageStorageManager.storeImage(entryId, fileObj);

            return imageRecord;
        } catch (error) {
            console.error('Image storage error:', error);
            throw error;
        }
    }








    setupImageEditing() {
        this.setupImageDoubleClick();
        this.setupImageContextMenu();
        this.setupImageEditorModal();
        this.setupImageLightbox();
    }


    setupImageDoubleClick() {
        this.editorArea.addEventListener('dblclick', (e) => {
            if (e.target.tagName === 'IMG') {
                e.preventDefault();
                this.openImageEditor(e.target);
            }
        });
    }
    // Image Editor Methods
    openImageEditor(imgElement) {
        this.currentEditingImage = imgElement;
        const editableImage = document.getElementById('editableImage');

        if (editableImage) {
            editableImage.src = imgElement.src;
            this.loadImageSettings(imgElement);
            document.getElementById('imageEditorModal').classList.add('active');
        }
    }
    loadImageSettings(imgElement) {
        // Load current dimensions
        const widthInput = document.getElementById('imageWidth');
        const heightInput = document.getElementById('imageHeight');

        if (widthInput && heightInput) {
            widthInput.value = imgElement.naturalWidth || imgElement.width;
            heightInput.value = imgElement.naturalHeight || imgElement.height;
            this.originalAspectRatio = (imgElement.naturalWidth || imgElement.width) / (imgElement.naturalHeight || imgElement.height);
        }

        // Load current alignment
        this.updateAlignmentUI(imgElement);

        // Load current styles
        const borderRadius = document.getElementById('imageBorderRadius');
        const opacity = document.getElementById('imageOpacity');

        if (borderRadius) {
            const br = parseInt(getComputedStyle(imgElement).borderRadius) || 0;
            borderRadius.value = br;
        }

        if (opacity) {
            const op = parseFloat(getComputedStyle(imgElement).opacity) * 100 || 100;
            opacity.value = op;
        }

        // Update preset buttons
        this.updatePresetButtons(imgElement);
    }
    updateAlignmentUI(imgElement) {
        const alignBtns = document.querySelectorAll('.align-btn');
        alignBtns.forEach(btn => btn.classList.remove('active'));

        const floatStyle = getComputedStyle(imgElement).float;
        const displayStyle = getComputedStyle(imgElement).display;
        const marginStyle = getComputedStyle(imgElement).margin;

        if (floatStyle === 'left') {
            document.querySelector('[data-align="left"]')?.classList.add('active');
        } else if (floatStyle === 'right') {
            document.querySelector('[data-align="right"]')?.classList.add('active');
        } else if (displayStyle === 'block' && marginStyle.includes('auto')) {
            document.querySelector('[data-align="center"]')?.classList.add('active');
        }
    }
    updatePresetButtons(imgElement) {
        const presetBtns = document.querySelectorAll('.preset-btn');
        presetBtns.forEach(btn => btn.classList.remove('active'));

        const classes = imgElement.className.split(' ');
        const sizeClass = classes.find(cls => cls.startsWith('size-'));

        if (sizeClass) {
            document.querySelector(`[data-size="${sizeClass.replace('size-', '')}"]`)?.classList.add('active');
        } else {
            document.querySelector('[data-size="original"]')?.classList.add('active');
        }
    }

    setupImageContextMenu() {
        this.editorArea.addEventListener('contextmenu', (e) => {
            if (e.target.tagName === 'IMG') {
                e.preventDefault();
                this.showImageContextMenu(e.target, e.clientX, e.clientY);
            }
        });

        // Close context menu on click elsewhere
        document.addEventListener('click', () => {
            this.hideImageContextMenu();
        });

        // Handle context menu actions
        document.getElementById('imageContextMenu').addEventListener('click', (e) => {
            const action = e.target.closest('.image-context-item')?.dataset.action;
            if (action && this.currentEditingImage) {
                this.handleImageContextAction(action);
            }
        });
    }
    showImageContextMenu(imgElement, x, y) {
        this.currentEditingImage = imgElement;
        const contextMenu = document.getElementById('imageContextMenu');

        contextMenu.style.left = `${x}px`;
        contextMenu.style.top = `${y}px`;
        contextMenu.classList.add('active');
    }
    hideImageContextMenu() {
        document.getElementById('imageContextMenu').classList.remove('active');
    }
    handleImageContextAction(action) {
        switch (action) {
            case 'edit':
                this.openImageEditor(this.currentEditingImage);
                break;
            case 'view':
                this.openLightbox(this.currentEditingImage);
                break;
            case 'copy':
                this.copyImageToClipboard(this.currentEditingImage);
                break;
            case 'download':
                this.downloadImage(this.currentEditingImage);
                break;
            case 'align-left':
                this.quickAlignImage('left');
                break;
            case 'align-center':
                this.quickAlignImage('center');
                break;
            case 'align-right':
                this.quickAlignImage('right');
                break;
            case 'delete':
                this.deleteImage(this.currentEditingImage);
                break;
        }
        this.hideImageContextMenu();
    }
    quickAlignImage(alignment) {
        if (!this.currentEditingImage) return;

        this.currentEditingImage.className = this.currentEditingImage.className.replace(/\balign-\w+/g, '');

        if (alignment !== 'center') {
            this.currentEditingImage.classList.add(`align-${alignment}`);
        } else {
            this.currentEditingImage.style.float = 'none';
            this.currentEditingImage.style.display = 'block';
            this.currentEditingImage.style.margin = '0 auto';
        }

        this.updateSaveStatus('unsaved');
        ClassicToast.success(`Image aligned ${alignment}`);
    }


    setupImageEditorModal() {
        const modal = document.getElementById('imageEditorModal');
        const closeBtn = document.getElementById('closeImageEditor');
        const cancelBtn = document.getElementById('cancelImageEdit');
        const applyBtn = document.getElementById('applyImageChanges');

        // Size controls
        const widthInput = document.getElementById('imageWidth');
        const heightInput = document.getElementById('imageHeight');
        const lockRatio = document.getElementById('lockAspectRatio');
        const presetBtns = document.querySelectorAll('.preset-btn');
        const alignBtns = document.querySelectorAll('.align-btn');
        const borderRadius = document.getElementById('imageBorderRadius');
        const opacity = document.getElementById('imageOpacity');

        // Advanced buttons
        const replaceBtn = document.getElementById('replaceImage');
        const resetBtn = document.getElementById('resetImage');
        const viewOriginalBtn = document.getElementById('viewOriginal');
        const downloadBtn = document.getElementById('downloadImage');

        // Event listeners
        [closeBtn, cancelBtn].forEach(btn => {
            btn?.addEventListener('click', () => this.closeImageEditor());
        });

        applyBtn?.addEventListener('click', () => this.applyImageChanges());

        // Size controls
        widthInput?.addEventListener('input', (e) => this.handleWidthChange(e.target.value));
        heightInput?.addEventListener('input', (e) => this.handleHeightChange(e.target.value));

        // Preset sizes
        presetBtns.forEach(btn => {
            btn.addEventListener('click', () => this.applyPresetSize(btn.dataset.size));
        });

        // Alignment
        alignBtns.forEach(btn => {
            btn.addEventListener('click', () => this.setImageAlignment(btn.dataset.align));
        });

        // Style controls
        borderRadius?.addEventListener('input', (e) => this.setBorderRadius(e.target.value));
        opacity?.addEventListener('input', (e) => this.setOpacity(e.target.value));

        // Advanced options
        replaceBtn?.addEventListener('click', () => this.replaceCurrentImage());
        resetBtn?.addEventListener('click', () => this.resetImageToOriginal());
        viewOriginalBtn?.addEventListener('click', () => this.viewOriginalImage());
        downloadBtn?.addEventListener('click', () => this.downloadCurrentImage());
    }
    setupImageLightbox() {
        const lightbox = document.getElementById('imageLightbox');
        const closeBtn = document.getElementById('closeLightbox');
        const zoomInBtn = document.getElementById('lightboxZoomIn');
        const zoomOutBtn = document.getElementById('lightboxZoomOut');

        closeBtn?.addEventListener('click', () => this.closeLightbox());
        zoomInBtn?.addEventListener('click', () => this.zoomLightbox(1.2));
        zoomOutBtn?.addEventListener('click', () => this.zoomLightbox(0.8));

        // Close lightbox on background click
        lightbox?.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                this.closeLightbox();
            }
        });
    }


    // Image Editor Methods
    openImageEditor(imgElement) {
        this.currentEditingImage = imgElement;
        const editableImage = document.getElementById('editableImage');

        if (editableImage) {
            editableImage.src = imgElement.src;
            this.loadImageSettings(imgElement);
            document.getElementById('imageEditorModal').classList.add('active');
        }
    }
    closeImageEditor() {
        document.getElementById('imageEditorModal').classList.remove('active');
        this.currentEditingImage = null;
    }
    loadImageSettings(imgElement) {
        // Load current dimensions
        const widthInput = document.getElementById('imageWidth');
        const heightInput = document.getElementById('imageHeight');

        if (widthInput && heightInput) {
            widthInput.value = imgElement.naturalWidth || imgElement.width;
            heightInput.value = imgElement.naturalHeight || imgElement.height;
            this.originalAspectRatio = (imgElement.naturalWidth || imgElement.width) / (imgElement.naturalHeight || imgElement.height);
        }

        // Load current alignment
        this.updateAlignmentUI(imgElement);

        // Load current styles
        const borderRadius = document.getElementById('imageBorderRadius');
        const opacity = document.getElementById('imageOpacity');

        if (borderRadius) {
            const br = parseInt(getComputedStyle(imgElement).borderRadius) || 0;
            borderRadius.value = br;
        }

        if (opacity) {
            const op = parseFloat(getComputedStyle(imgElement).opacity) * 100 || 100;
            opacity.value = op;
        }

        // Update preset buttons
        this.updatePresetButtons(imgElement);
    }
    updateAlignmentUI(imgElement) {
        const alignBtns = document.querySelectorAll('.align-btn');
        alignBtns.forEach(btn => btn.classList.remove('active'));

        const floatStyle = getComputedStyle(imgElement).float;
        const displayStyle = getComputedStyle(imgElement).display;
        const marginStyle = getComputedStyle(imgElement).margin;

        if (floatStyle === 'left') {
            document.querySelector('[data-align="left"]')?.classList.add('active');
        } else if (floatStyle === 'right') {
            document.querySelector('[data-align="right"]')?.classList.add('active');
        } else if (displayStyle === 'block' && marginStyle.includes('auto')) {
            document.querySelector('[data-align="center"]')?.classList.add('active');
        }
    }
    updatePresetButtons(imgElement) {
        const presetBtns = document.querySelectorAll('.preset-btn');
        presetBtns.forEach(btn => btn.classList.remove('active'));

        const classes = imgElement.className.split(' ');
        const sizeClass = classes.find(cls => cls.startsWith('size-'));

        if (sizeClass) {
            document.querySelector(`[data-size="${sizeClass.replace('size-', '')}"]`)?.classList.add('active');
        } else {
            document.querySelector('[data-size="original"]')?.classList.add('active');
        }
    }
    handleWidthChange(width) {
        if (!this.currentEditingImage) return;

        const heightInput = document.getElementById('imageHeight');
        const lockRatio = document.getElementById('lockAspectRatio');

        if (lockRatio?.checked && heightInput) {
            const newHeight = Math.round(width / this.originalAspectRatio);
            heightInput.value = newHeight;
        }

        this.previewImageChanges();
    }
    handleHeightChange(height) {
        if (!this.currentEditingImage) return;

        const widthInput = document.getElementById('imageWidth');
        const lockRatio = document.getElementById('lockAspectRatio');

        if (lockRatio?.checked && widthInput) {
            const newWidth = Math.round(height * this.originalAspectRatio);
            widthInput.value = newWidth;
        }

        this.previewImageChanges();
    }
    applyPresetSize(size) {
        if (!this.currentEditingImage) return;

        const editableImage = document.getElementById('editableImage');
        const widthInput = document.getElementById('imageWidth');
        const heightInput = document.getElementById('imageHeight');

        switch (size) {
            case 'small':
                widthInput.value = 200;
                heightInput.value = Math.round(200 / this.originalAspectRatio);
                break;
            case 'medium':
                widthInput.value = 400;
                heightInput.value = Math.round(400 / this.originalAspectRatio);
                break;
            case 'large':
                widthInput.value = 600;
                heightInput.value = Math.round(600 / this.originalAspectRatio);
                break;
            case 'full':
                widthInput.value = '100%';
                heightInput.value = 'auto';
                break;
            case 'original':
                widthInput.value = this.currentEditingImage.naturalWidth;
                heightInput.value = this.currentEditingImage.naturalHeight;
                break;
            case 'custom':
                // Keep current values
                break;
        }

        this.previewImageChanges();
        this.updatePresetButtons(this.currentEditingImage);
    }
    setImageAlignment(alignment) {
        if (!this.currentEditingImage) return;

        const editableImage = document.getElementById('editableImage');

        // Remove existing alignment classes
        ['align-left', 'align-center', 'align-right'].forEach(cls => {
            editableImage.classList.remove(cls);
        });

        // Apply new alignment
        if (alignment !== 'center') {
            editableImage.classList.add(`align-${alignment}`);
        }

        this.updateAlignmentUI(editableImage);
    }
    setBorderRadius(value) {
        const editableImage = document.getElementById('editableImage');
        if (editableImage) {
            editableImage.style.borderRadius = `${value}px`;
        }
    }
    setOpacity(value) {
        const editableImage = document.getElementById('editableImage');
        if (editableImage) {
            editableImage.style.opacity = value / 100;
        }
    }
    previewImageChanges() {
        const editableImage = document.getElementById('editableImage');
        const widthInput = document.getElementById('imageWidth');
        const heightInput = document.getElementById('imageHeight');

        if (editableImage && widthInput && heightInput) {
            if (widthInput.value === '100%') {
                editableImage.style.width = '100%';
                editableImage.style.height = 'auto';
            } else {
                editableImage.style.width = `${widthInput.value}px`;
                editableImage.style.height = `${heightInput.value}px`;
            }
        }
    }
    applyImageChanges() {
        if (!this.currentEditingImage) return;

        const editableImage = document.getElementById('editableImage');
        const widthInput = document.getElementById('imageWidth');
        const heightInput = document.getElementById('imageHeight');
        const borderRadius = document.getElementById('imageBorderRadius');
        const opacity = document.getElementById('imageOpacity');

        // Apply dimensions
        if (widthInput.value === '100%') {
            this.currentEditingImage.style.width = '100%';
            this.currentEditingImage.style.height = 'auto';
            this.currentEditingImage.classList.add('size-full');
            ['size-small', 'size-medium', 'size-large'].forEach(cls => {
                this.currentEditingImage.classList.remove(cls);
            });
        } else {
            this.currentEditingImage.style.width = `${widthInput.value}px`;
            this.currentEditingImage.style.height = `${heightInput.value}px`;

            // Update size class
            const width = parseInt(widthInput.value);
            if (width <= 200) {
                this.currentEditingImage.className = this.currentEditingImage.className.replace(/\bsize-\w+/g, '') + ' size-small';
            } else if (width <= 400) {
                this.currentEditingImage.className = this.currentEditingImage.className.replace(/\bsize-\w+/g, '') + ' size-medium';
            } else if (width <= 600) {
                this.currentEditingImage.className = this.currentEditingImage.className.replace(/\bsize-\w+/g, '') + ' size-large';
            } else {
                this.currentEditingImage.className = this.currentEditingImage.className.replace(/\bsize-\w+/g, '');
            }
        }

        // Apply alignment
        const activeAlign = document.querySelector('.align-btn.active')?.dataset.align;
        if (activeAlign) {
            this.currentEditingImage.className = this.currentEditingImage.className.replace(/\balign-\w+/g, '');
            if (activeAlign !== 'center') {
                this.currentEditingImage.classList.add(`align-${activeAlign}`);
            } else {
                this.currentEditingImage.style.float = 'none';
                this.currentEditingImage.style.display = 'block';
                this.currentEditingImage.style.margin = '0 auto';
            }
        }

        // Apply styles
        if (borderRadius) {
            this.currentEditingImage.style.borderRadius = `${borderRadius.value}px`;
        }
        if (opacity) {
            this.currentEditingImage.style.opacity = opacity.value / 100;
        }

        this.updateSaveStatus('unsaved');
        this.closeImageEditor();
        ClassicToast.success('Image updated successfully!');
    }


    // Lightbox Methods
    openLightbox(imgElement) {
        const lightboxImage = document.getElementById('lightboxImage');
        if (lightboxImage) {
            lightboxImage.src = imgElement.src;
            lightboxImage.style.transform = 'scale(1)';
            document.getElementById('imageLightbox').classList.add('active');
        }
    }
    closeLightbox() {
        document.getElementById('imageLightbox').classList.remove('active');
    }
    zoomLightbox(factor) {
        const lightboxImage = document.getElementById('lightboxImage');
        if (lightboxImage) {
            const currentScale = parseFloat(lightboxImage.style.transform.replace('scale(', '').replace(')', '')) || 1;
            const newScale = currentScale * factor;
            lightboxImage.style.transform = `scale(${newScale})`;
        }
    }


    async deleteImage(imgElement) {
        if (confirm('Are you sure you want to delete this image?')) {
            // If it's a stored image, remove from storage immediately
            const imageId = imgElement.dataset.imageId;
            if (imageId) {
                try {
                    await LifeDash.ImageStorageManager.deleteImageById(imageId);
                    console.log(`Deleted image from storage: ${imageId}`);
                } catch (error) {
                    console.error('Failed to delete image from storage:', error);
                    // Continue with removal from editor even if storage delete fails
                }
            }

            imgElement.remove();
            this.updateSaveStatus('unsaved');
            ClassicToast.success('Image deleted successfully!');
        }
    }
    resetImageToOriginal() {
        if (!this.currentEditingImage) return;

        // Reset to original dimensions and styles
        this.currentEditingImage.style.width = '';
        this.currentEditingImage.style.height = '';
        this.currentEditingImage.style.borderRadius = '';
        this.currentEditingImage.style.opacity = '';
        this.currentEditingImage.style.float = '';
        this.currentEditingImage.style.margin = '';
        this.currentEditingImage.className = this.currentEditingImage.className.replace(/\b(size|align)-\w+/g, '');

        ClassicToast.success('Image reset to original!');
    }
    viewOriginalImage() {
        if (this.currentEditingImage) {
            this.openLightbox(this.currentEditingImage);
        }
    }
    downloadCurrentImage() {
        if (!this.currentEditingImage) return;
        this.downloadImage(this.currentEditingImage);
    }



    // Utility Methods
    async copyImageToClipboard(imgElement) {
        try {
            const response = await fetch(imgElement.src, { mode: "cors" });
            const blob = await response.blob();

            const item = new ClipboardItem({ [blob.type]: blob });

            await navigator.clipboard.write([item]);

            ClassicToast.success("Image copied to clipboard!");
        } catch (error) {
            console.error("Failed:", error);

            ClassicToast.error(
                "Failed to copy image.Your browser or image source may not allow this."
            );
        }
    }
    async downloadImage(imgElement) {
        try {
            const response = await fetch(imgElement.src, { mode: 'cors' });
            const blob = await response.blob();

            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');

            const ext = blob.type.split('/')[1] || "png";
            link.href = url;
            link.download = `image-${Date.now()}.${ext}`;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(url);

            ClassicToast.success("Image download started!");
        } catch (error) {
            ClassicToast.error("Failed to download image.CORS may be blocking it.");
            console.error(error);
        }
    }
    handlePaste(e) {
        // Try both legacy and modern clipboard APIs
        const items = e.clipboardData?.items || (e.clipboardData && e.clipboardData.files);

        if (!items) {
            // Try the modern Clipboard API
            this.handleModernClipboardPaste(e);
            return;
        }

        let hasImages = false;

        // Check for pasted images in legacy API
        for (let i = 0; i < items.length; i++) {
            const item = items[i];

            if (item.type && item.type.startsWith('image/')) {
                hasImages = true;
                e.preventDefault();

                const file = item.getAsFile ? item.getAsFile() : item;
                if (file) {
                    this.handlePastedImage(file);
                }
                break;
            }
        }

        // If no images were pasted, let the default paste behavior happen
        if (!hasImages) {
            this.updateSaveStatus('unsaved');
        }
    }
    async handleModernClipboardPaste(e) {
        try {
            // Check if Clipboard API is available
            if (!navigator.clipboard || !navigator.clipboard.read) {
                return;
            }

            const clipboardItems = await navigator.clipboard.read();

            for (const clipboardItem of clipboardItems) {
                for (const type of clipboardItem.types) {
                    if (type.startsWith('image/')) {
                        e.preventDefault();

                        const blob = await clipboardItem.getType(type);
                        const file = new File([blob], `pasted-image-${Date.now()}.${type.split('/')[1]}`, { type });

                        await this.handlePastedImage(file);
                        return;
                    }
                }
            }
        } catch (error) {
            console.log('Clipboard API not available or permission denied:', error);
            // Fall back to other methods
            this.fallbackPasteHandler(e);
        }
    }
    async handlePastedImage(file) {
        try {
            // Process the pasted image similar to uploaded images
            const imageRecord = await LifeDash.ImageStorageManager.storeImage(this.journalId, file);

            if (imageRecord && imageRecord.id) {
                const imageData = await LifeDash.ImageStorageManager.getImageById(imageRecord.id);

                if (imageData && imageData.url) {
                    // Insert the image at cursor position
                    const imgHTML = `<img src="${imageData.url}" 
                    alt="Pasted image" 
                    class="size-medium"
                    data-image-id="${imageRecord.id}"
                    loading="lazy"
                    style="max-width: 100%; height: auto;">`;

                    this.editorArea.focus();
                    document.execCommand('insertHTML', false, imgHTML);

                    this.updateSaveStatus('unsaved');

                    if (window.ClassicToast) {
                        window.ClassicToast.success('Image pasted successfully!');
                    }
                }
            }
        } catch (error) {
            console.error('Error handling pasted image:', error);

            // Fallback: insert image as data URL
            const reader = new FileReader();
            reader.onload = (e) => {
                const imgHTML = `<img src="${e.target.result}" 
                alt="Pasted image" 
                class="size-medium"
                loading="lazy"
                style="max-width: 100%; height: auto;">`;

                this.editorArea.focus();
                document.execCommand('insertHTML', false, imgHTML);
                this.updateSaveStatus('unsaved');
            };
            reader.readAsDataURL(file);

            if (window.ClassicToast) {
                window.ClassicToast.error('Failed to store pasted image');
            }
        }
    }
    replaceCurrentImage() {
        // Trigger file input for replacement
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*';
        fileInput.onchange = (e) => this.handleImageReplacement(e);
        fileInput.click();
    }
    async handleImageReplacement(e) {
        const file = e.target.files[0];
        if (!file || !this.currentEditingImage) return;

        const oldImageId = this.currentEditingImage.dataset.imageId;

        try {
            const imageRecord = await LifeDash.ImageStorageManager.storeImage(this.journalId, file);
            const imageData = await LifeDash.ImageStorageManager.getImageById(imageRecord.id);

            if (imageData && imageData.url) {
                // Delete the old image from storage
                if (oldImageId) {
                    try {
                        await LifeDash.ImageStorageManager.deleteImageById(oldImageId);
                        console.log(`Replaced old image: ${oldImageId}`);
                    } catch (error) {
                        console.error('Failed to delete old image:', error);
                    }
                }

                this.currentEditingImage.src = imageData.url;
                this.currentEditingImage.dataset.imageId = imageRecord.id;
                ClassicToast.success('Image replaced successfully!');
            }
        } catch (error) {
            console.error('Image replacement failed:', error);
            ClassicToast.error('Failed to replace image');
        }
    }



    async manualCleanupAllOrphanedImages() {
        try {
            const allEntries = await LifeDash.JournalDataManager.getAll();
            let totalCleaned = 0;

            for (const entry of allEntries) {
                // Create a temporary instance to check used images
                const tempEditor = new JournalEditor();
                tempEditor.journalId = entry.id;
                tempEditor.editorArea = document.createElement('div');
                tempEditor.editorArea.innerHTML = entry.content || '';

                const usedImageIds = tempEditor.getUsedImageIdsFromContent();
                const storedImages = await LifeDash.ImageStorageManager.getImagesByEntryId(entry.id);

                const orphanedImages = storedImages.filter(storedImage =>
                    !usedImageIds.includes(storedImage.id)
                );

                for (const image of orphanedImages) {
                    await LifeDash.ImageStorageManager.deleteImageById(image.id);
                    totalCleaned++;
                }
            }

            ClassicToast.success(`Cleaned up ${totalCleaned} orphaned images across all entries`);
            return totalCleaned;
        } catch (error) {
            console.error('Manual cleanup failed:', error);
            ClassicToast.error('Cleanup failed');
            return 0;
        }
    }
    async cleanupUnusedImages() {
        try {
            // Get all images currently stored for this journal
            const allStoredImages = await LifeDash.ImageStorageManager.getImagesByEntryId(this.journalId);

            // Get images currently used in the editor content
            const usedImageIds = this.getUsedImageIdsFromContent();

            // Find orphaned images (stored but not used)
            const orphanedImages = allStoredImages.filter(storedImage =>
                !usedImageIds.includes(storedImage.id)
            );

            // Delete orphaned images
            for (const image of orphanedImages) {
                try {
                    await LifeDash.ImageStorageManager.deleteImageById(image.id);
                    console.log(`Cleaned up orphaned image: ${image.id}`);
                } catch (error) {
                    console.error(`Failed to delete image ${image.id}:`, error);
                }
            }

            if (orphanedImages.length > 0) {
                console.log(`Cleaned up ${orphanedImages.length} orphaned images`);
            }

            return orphanedImages.length;
        } catch (error) {
            console.error('Error cleaning up unused images:', error);
            return 0;
        }
    }
    getUsedImageIdsFromContent() {
        const usedImageIds = [];
        if (this.editorArea) {
            const images = this.editorArea.querySelectorAll('img[data-image-id]');
            images.forEach(img => {
                if (img.dataset.imageId) {
                    usedImageIds.push(img.dataset.imageId);
                }
            });
        }
        return usedImageIds;
    }






    insertHtmlAtCursor(html) {
        this.editorArea.focus();
        document.execCommand('insertHTML', false, html);
        this.updateSaveStatus('unsaved');
    }




    addTag(tagText) {
        if (!this.tags.includes(tagText)) {
            this.tags.push(tagText);
            this.renderTags();
            this.updateSaveStatus('unsaved');
        }
    }
    removeTag(tagText) {
        this.tags = this.tags.filter(tag => tag !== tagText);
        this.renderTags();
        this.updateSaveStatus('unsaved');
    }
    renderTags() {
        if (!this.tagsList) return;

        this.tagsList.innerHTML = this.tags.map(tag => `
            <span class="tag">
                ${tag}
                <button class="tag-remove" data-tag="${tag}" type="button">
                    <i class="ri-close-line"></i>
                </button>
            </span>
        `).join('');

        this.tagsList.querySelectorAll('.tag-remove').forEach(btn => {
            btn.onclick = () => {
                const tag = btn.getAttribute('data-tag');
                this.removeTag(tag);
            };
        });
    }





    showLinkModal() {
        const modal = document.getElementById('linkModal');
        if (modal) {
            modal.classList.add('active');

            const selection = window.getSelection();
            const selectedText = selection.toString();
            if (selectedText) {
                modal.querySelector('#linkText').value = selectedText;
            }
            this.updateLinkPreview();
        }
    }
    showEmojiModal() {
        const modal = document.getElementById('emojiModal');
        if (modal) {
            modal.classList.add('active');
        }
    }
    showTableModal() {
        const modal = document.getElementById('tableModal');
        if (modal) {
            modal.classList.add('active');
        }
    }
    showSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            this.showModal(modal);
        }
    }
    setupEmojiWindow() {
        const emojiCategories = [
            {
                name: "Smileys & People", icon: "😃", emojis: [
                    "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋",
                    "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🤫", "🤔", "🤐", "😐", "😑", "😶", "🙄", "😏", "😒", "😞", "😔", "😟", "😕", "🙁",
                    "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥",
                    "😓", "🤤", "😪", "😴", "😷", "🤒", "🤕", "🤢", "🤮", "🤧", "😵", "🤠", "🥳", "😎", "🤓", "🧐", "😕", "🫠", "🫥", "🫤"
                ]
            },
            {
                name: "Animals & Nature", icon: "🐻", emojis: [
                    "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐽", "🐸", "🐵", "🙈", "🙉", "🙊",
                    "🐒", "🐔", "🐧", "🐦", "🐤", "🐣", "🐥", "🦆", "🦅", "🦉", "🦇", "🐺", "🐗", "🐴", "🦄", "🐝", "🐛", "🦋", "🐌",
                    "🐞", "🐜", "🪲", "🪳", "🦟", "🦗", "🕷️", "🕸️", "🐢", "🐍", "🦎", "🦖", "🦕", "🐙", "🦑", "🦐", "🦞", "🦀", "🐡",
                    "🐠", "🐟", "🐬", "🐳", "🐋", "🦈", "🐊", "🐅", "🐆", "🦓", "🦍", "🦧", "🐘", "🦣", "🦛", "🦏", "🐪", "🐫", "🦒",
                    "🦘", "🦬", "🐃"
                ]
            },
            {
                name: "Food & Drink", icon: "🍔", emojis: [
                    "🍏", "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🍆",
                    "🥑", "🥦", "🥬", "🥒", "🌶️", "🫑", "🌽", "🥕", "🧄", "🧅", "🥔", "🍠", "🥐", "🥯", "🍞", "🥖", "🥨", "🧀", "🥚",
                    "🍳", "🥞", "🧇", "🥓", "🥩", "🍗", "🍖", "🦴", "🌭", "🍔", "🍟", "🍕", "🥪", "🥙", "🧆", "🌮", "🌯", "🥗", "🥘",
                    "🥫", "🍝", "🍜", "🍲", "🍛", "🍣", "🍱", "🥟", "🦪", "🍤", "🍙", "🍚", "🍘", "🍥", "🥠", "🥮", "🍢", "🍡",
                    "🍧", "🍨"
                ]
            },
            {
                name: "Activities", icon: "⚽", emojis: [
                    "⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🏓", "🏸", "🥅", "🏒", "🏑", "🏏", "⛳", "🏹", "🎣",
                    "🤿", "🥊", "🥋", "🎽", "🛹", "🛷", "⛸️", "🥌", "🎿", "⛷️", "🏂", "🪂", "🏋️‍♂️", "🏋️‍♀️", "🤼‍♂️", "🤼‍♀️",
                    "🤸‍♂️", "🤸‍♀️", "⛹️‍♂️", "⛹️‍♀️", "🤺", "🤾‍♂️", "🤾‍♀️", "🏌️‍♂️", "🏌️‍♀️", "🏇", "🧘‍♂️", "🧘‍♀️",
                    "🏄‍♂️", "🏄‍♀️", "🏊‍♂️", "🏊‍♀️", "🤽‍♂️", "🤽‍♀️", "🚣‍♂️", "🚣‍♀️", "🧗‍♂️", "🧗‍♀️", "🚵‍♂️", "🚵‍♀️",
                    "🚴‍♂️", "🚴‍♀️", "🏆", "🥇", "🥈", "🥉", "🏅", "🎖️", "🏵️", "🎗️", "🎫", "🎟️"
                ]
            },
            {
                name: "Travel & Places", icon: "🌍", emojis: [
                    "🚗", "🚕", "🚙", "🚌", "🚎", "🏎️", "🚓", "🚑", "🚒", "🚐", "🛻", "🚚", "🚛", "🚜", "🦽", "🦼", "🛴", "🚲",
                    "🛵", "🏍️", "🛺", "🚔", "🚍", "🚘", "🚖", "🚡", "🚠", "🚟", "🚃", "🚋", "🚞", "🚝", "🚄", "🚅", "🚈", "🚂",
                    "🚆", "🚇", "🚊", "🚉", "✈️", "🛫", "🛬", "🛩️", "💺", "🚁", "🛶", "⛵", "🛥️", "🚤", "🛳️", "⛴️", "🛸",
                    "🚀", "🛎️", "🚠", "🏰", "🏯", "🗼", "🗽", "⛩️", "🕌", "🕍", "⛪", "🛕", "🕋", "⛲", "⛺", "🌋", "🗻", "🏔️",
                    "⛰️", "🏕️", "🏖️", "🏝️", "🏜️", "🏞️", "🏟️", "🏛️"
                ]
            },
            {
                name: "Objects", icon: "💡", emojis: [
                    "⌚", "📱", "📲", "💻", "⌨️", "🖥️", "🖨️", "🖱️", "🖲️", "🕹️", "🗜️", "💽", "💾", "💿", "📀", "📼", "📷",
                    "📸", "📹", "🎥", "📞", "☎️", "📟", "📠", "📺", "📻", "🎙️", "🎚️", "🎛️", "⏱️", "⏲️", "⏰", "🕰️", "⏳",
                    "⌛", "📡", "🔋", "🔌", "💡", "🔦", "🕯️", "🪔", "🧯", "🛢️", "💸", "💵", "💴", "💶", "💷", "🧾", "💰", "🪙",
                    "💎", "⚖️", "🔧", "🔨", "⚒️", "🛠️", "⛏️", "🔩", "⚙️", "🗄️", "🗃️", "🗳️", "🧰", "🧲", "🪛", "🪜"
                ]
            },
            {
                name: "Symbols", icon: "❤️", emojis: [
                    "❤️", "🧡", "💛", "💚", "💙", "💜", "🤎", "🖤", "🤍", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝",
                    "💟", "☮️", "✝️", "☪️", "🕉️", "☸️", "✡️", "🔯", "🕎", "☯️", "☦️", "🛐", "⛎", "♈", "♉", "♊", "♋", "♌",
                    "♍", "♎", "♏", "♐", "♑", "♒", "♓", "🆔", "⚛️", "🉑", "☢️", "☣️", "📛", "🔰", "⭕", "✅", "☑️", "✔️",
                    "❌", "❎", "➕", "➖", "➗", "➰", "➿", "〽️", "✳️", "✴️", "❇️", "©️", "®️", "™️", "🔠", "🔡", "🔢"
                ]
            },
            {
                name: "Flags", icon: "🏳️", emojis: [
                    "🏳️", "🏴", "🏴‍☠️", "🏁", "🚩", "🏳️‍🌈", "🏳️‍⚧️", "🇦🇫", "🇦🇽", "🇦🇱", "🇩🇿", "🇦🇸", "🇦🇩", "🇦🇴", "🇦🇮",
                    "🇦🇬", "🇦🇷", "🇦🇲", "🇦🇺", "🇦🇹", "🇦🇿", "🇧🇸", "🇧🇭", "🇧🇩", "🇧🇧", "🇧🇾", "🇧🇪", "🇧🇿", "🇧🇯", "🇧🇲",
                    "🇧🇴", "🇧🇦", "🇧🇼", "🇧🇷", "🇧🇳", "🇧🇬", "🇧🇫", "🇧🇮", "🇰🇭", "🇨🇲", "🇨🇦", "🇨🇻", "🇨🇫", "🇹🇩", "🇨🇱",
                    "🇨🇳", "🇨🇴", "🇰🇲", "🇨🇬", "🇨🇩", "🇨🇷", "🇨🇮", "🇭🇷", "🇨🇺", "🇨🇾", "🇨🇿", "🇩🇰", "🇩🇯", "🇩🇲", "🇩🇴",
                    "🇪🇨", "🇪🇬", "🇸🇻", "🇬🇶", "🇪🇷", "🇪🇪", "🇸🇿", "🇪🇹", "🇪🇺", "🇫🇰", "🇫🇴", "🇫🇯", "🇫🇮", "🇫🇷", "🇬🇦"
                ]
            }
        ];
        let recentEmojis = JSON.parse(localStorage.getItem("recentEmojis") || "[]");
        let selectedEmojis = [];
        let activeCategory = 0;

        const emojiWindow = document.getElementById('emojiWindow');
        const emojiHeader = document.getElementById('emojiHeader');
        const emojiCategoryTabs = document.getElementById('emojiCategoryTabs');
        const emojiPicker = document.getElementById('emojiPicker');
        const emojiSearch = document.getElementById('emojiSearch');
        const emojiSelectedList = document.getElementById('emojiSelectedList');
        const emojiInsertSelected = document.getElementById('emojiInsertSelected');
        const emojiClearSelected = document.getElementById('emojiClearSelected');
        const emojiMinimize = document.getElementById('emojiMinimize');
        const emojiClose = document.getElementById('emojiClose');
        const toolbarBtn = document.getElementById('insertEmoji');

        let dragOffsetX = 0, dragOffsetY = 0, isDragging = false;
        emojiHeader.addEventListener('mousedown', function (e) {
            isDragging = true;
            dragOffsetX = e.clientX - emojiWindow.offsetLeft;
            dragOffsetY = e.clientY - emojiWindow.offsetTop;
            document.body.style.userSelect = "none";
        });
        window.addEventListener('mousemove', function (e) {
            if (isDragging) {
                let x = Math.max(0, Math.min(window.innerWidth - emojiWindow.offsetWidth, e.clientX - dragOffsetX));
                let y = Math.max(0, Math.min(window.innerHeight - emojiWindow.offsetHeight, e.clientY - dragOffsetY));
                emojiWindow.style.left = x + 'px';
                emojiWindow.style.top = y + 'px';
            }
        });
        window.addEventListener('mouseup', () => { isDragging = false; document.body.style.userSelect = ""; });

        const showWindow = () => {
            emojiWindow.style.display = '';
            emojiWindow.classList.remove('minimized');
            renderTabs();
            renderEmojis();
            renderSelected();
            emojiInsertSelected.disabled = selectedEmojis.length === 0;
            emojiSearch.value = '';
            emojiSearch.focus();
        };
        const hideWindow = () => { emojiWindow.style.display = 'none'; };
        emojiMinimize.addEventListener('click', () => emojiWindow.classList.toggle('minimized'));
        emojiClose.addEventListener('click', hideWindow);
        if (toolbarBtn) toolbarBtn.addEventListener('click', showWindow);

        function renderTabs() {
            let html = `<button class="emoji-category-tab${activeCategory === -1 ? ' active' : ''}" data-idx="-1" title="Recent">🕘</button>`;
            html += emojiCategories.map((cat, i) =>
                `<button class="emoji-category-tab${i === activeCategory ? ' active' : ''}" data-idx="${i}" title="${cat.name}">${cat.icon}</button>`
            ).join('');
            emojiCategoryTabs.innerHTML = html;
        }
        emojiCategoryTabs.addEventListener('click', e => {
            const btn = e.target.closest('.emoji-category-tab');
            if (btn) {
                activeCategory = parseInt(btn.dataset.idx);
                renderTabs();
                renderEmojis();
            }
        });

        function getDisplayedEmojis() {
            let filter = emojiSearch.value.trim();
            if (activeCategory === -1) {
                return recentEmojis.filter(e => !filter || e.includes(filter));
            } else {
                let base = emojiCategories[activeCategory].emojis;
                return filter ? base.filter(e => e.includes(filter)) : base;
            }
        }
        function renderEmojis() {
            let emojis = getDisplayedEmojis();
            emojiPicker.innerHTML = emojis.map(e =>
                `<button class="emoji-btn${selectedEmojis.includes(e) ? ' selected' : ''}" data-emoji="${e}" title="${e}" tabindex="0" aria-label="${e}">${e}</button>`
            ).join('');
        }
        emojiSearch.addEventListener('input', () => renderEmojis());

        emojiPicker.addEventListener('click', e => {
            const btn = e.target.closest('.emoji-btn');
            if (btn) {
                let emoji = btn.dataset.emoji;
                if (selectedEmojis.includes(emoji)) {
                    selectedEmojis = selectedEmojis.filter(e => e !== emoji);
                } else {
                    selectedEmojis.push(emoji);
                }
                renderEmojis();
                renderSelected();
                emojiInsertSelected.disabled = selectedEmojis.length === 0;
            }
        });

        function renderSelected() {
            emojiSelectedList.innerHTML = selectedEmojis.map(e =>
                `<span class="emoji-selected">${e}<button class="emoji-remove" title="Remove" data-emoji="${e}">&times;</button></span>`
            ).join('');
        }
        emojiSelectedList.addEventListener('click', e => {
            const btn = e.target.closest('.emoji-remove');
            if (btn) {
                let emoji = btn.dataset.emoji;
                selectedEmojis = selectedEmojis.filter(em => em !== emoji);
                renderEmojis();
                renderSelected();
                emojiInsertSelected.disabled = selectedEmojis.length === 0;
            }
        });

        emojiClearSelected.addEventListener('click', () => {
            selectedEmojis = [];
            renderEmojis();
            renderSelected();
            emojiInsertSelected.disabled = true;
        });

        emojiInsertSelected.addEventListener('click', () => {
            if (!selectedEmojis.length || !this.editorArea) return;
            let str = selectedEmojis.join(' ');
            this.editorArea.focus();
            document.execCommand('insertText', false, str);
            recentEmojis = Array.from(new Set([...selectedEmojis, ...recentEmojis])).slice(0, 60);
            localStorage.setItem('recentEmojis', JSON.stringify(recentEmojis));
            if (window.ClassicToast) window.ClassicToast.success('Emojis inserted', 'success');
            this.updateSaveStatus && this.updateSaveStatus('unsaved');
            hideWindow();
        });

        emojiWindow.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { e.preventDefault(); hideWindow(); }
            if (e.key === 'Enter' && emojiInsertSelected && !emojiInsertSelected.disabled) {
                e.preventDefault(); emojiInsertSelected.click();
            }
        });
    }



    setupCreateTemplate() {
        if (this.createTemplateBtn) {
            this.createTemplateBtn.addEventListener('click', () => this.openCreateTemplateModal());
        }
        if (this.closeCreateTemplateModal) {
            this.closeCreateTemplateModal.addEventListener('click', () => this.hideCreateTemplateModal());
        }
        if (this.cancelCreateTemplate) {
            this.cancelCreateTemplate.addEventListener('click', () => this.hideCreateTemplateModal());
        }
        if (this.saveTemplateBtn) {
            this.saveTemplateBtn.addEventListener('click', () => this.handleSaveTemplate());
        }
        // Live preview of editor content
        if (this.editorArea && this.templateContentPreview) {
            this.editorArea.addEventListener('input', () => {
                if (this.createTemplateModal.classList.contains('active')) {
                    this.templateContentPreview.innerHTML = this.editorArea.innerHTML;
                }
            });
        }
    }
    openCreateTemplateModal() {
        if (!this.editorArea || !this.editorArea.innerHTML.trim()) {
            ClassicToast.error("There's nothing in the editor to save as a template.");
            return;
        }
        this.templateName.value = '';
        this.templateDescription.value = '';
        this.templateIcon.value = '';
        this.templateCategory.value = '';
        this.templateContentPreview.innerHTML = this.editorArea.innerHTML;
        this.createTemplateModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        this.templateName.focus();
    }
    hideCreateTemplateModal() {
        this.createTemplateModal.classList.remove('active');
        document.body.style.overflow = '';
    }
    async handleSaveTemplate() {
        const title = this.templateName.value.trim();
        const description = this.templateDescription.value.trim();
        const icon = this.templateIcon.value.trim();
        const category = this.templateCategory.value;
        const htmlContent = this.editorArea.innerHTML;

        if (!title) {
            ClassicToast.error("Template name is required.");
            this.templateName.focus();
            return;
        }
        if (!htmlContent || !htmlContent.trim()) {
            ClassicToast.error("Editor is empty.");
            return;
        }
        try {
            // Save using DB
            const templateObj = {
                title,
                description,
                icon,
                category,
                content: htmlContent,
                createdAt: new Date().toISOString(),
                lastModified: new Date().toISOString(),
                usageCount: 0
            };
            await LifeDash.JournalTemplateManager.add(templateObj);
            ClassicToast.success("Template saved!");
            // Optional: reload template buttons
            await this.refreshTemplates?.();
            this.hideCreateTemplateModal();
        } catch (e) {
            ClassicToast.error("Failed to save template.");
            console.error(e);
        }
    }

    setupTemplateManageModal() {
        // Buttons
        this.openManageTemplatesModalBtn = document.getElementById('openManageTemplatesModal');
        this.manageTemplatesModal = document.getElementById('manageTemplatesModal');
        this.closeManageTemplatesModal = document.getElementById('closeManageTemplatesModal');
        this.manageTemplateList = document.getElementById('manageTemplateList');
        this.tmpltTotalCount = document.getElementById('tmplt-total-count');
        this.tmpltTotalSize = document.getElementById('tmplt-total-size');
        this.tmpltAvgSize = document.getElementById('tmplt-avg-size');
        this.tmpltMostUsed = document.getElementById('tmplt-most-used');
        this.tmpltLeastUsed = document.getElementById('tmplt-least-used');
        // Delete confirmation modal
        this.confirmDeleteTemplateModal = document.getElementById('confirmDeleteTemplateModal');
        this.closeConfirmDeleteTemplateModal = document.getElementById('closeConfirmDeleteTemplateModal');
        this.cancelDeleteTemplateBtn = document.getElementById('cancelDeleteTemplateBtn');
        this.confirmDeleteTemplateBtn = document.getElementById('confirmDeleteTemplateBtn');
        this.deleteTemplateDesc = document.getElementById('deleteTemplateDesc');

        // Store for delete
        this._pendingDeleteTemplateId = null;

        // Open manage modal
        if (this.openManageTemplatesModalBtn) {
            this.openManageTemplatesModalBtn.addEventListener('click', () => this.showManageTemplatesModal());
        }
        if (this.closeManageTemplatesModal) {
            this.closeManageTemplatesModal.addEventListener('click', () => this.hideManageTemplatesModal());
        }
        if (this.manageTemplatesModal) {
            this.manageTemplatesModal.addEventListener('click', (e) => {
                if (e.target === this.manageTemplatesModal) this.hideManageTemplatesModal();
            });
        }
        // Delete modal events
        if (this.closeConfirmDeleteTemplateModal)
            this.closeConfirmDeleteTemplateModal.addEventListener('click', () => this.hideDeleteConfirmationModal());
        if (this.cancelDeleteTemplateBtn)
            this.cancelDeleteTemplateBtn.addEventListener('click', () => this.hideDeleteConfirmationModal());
        if (this.confirmDeleteTemplateBtn)
            this.confirmDeleteTemplateBtn.addEventListener('click', () => this.confirmDeleteTemplate());

        // Delegated events for delete/hide/show in template list
        if (this.manageTemplateList) {
            this.manageTemplateList.addEventListener('click', (e) => {
                const delBtn = e.target.closest('.del-btn');
                if (delBtn) {
                    const id = delBtn.dataset.id;
                    this.askDeleteTemplate(id);
                    return;
                }
                const hideBtn = e.target.closest('.hide-btn');
                const showBtn = e.target.closest('.show-btn');
                if (hideBtn) {
                    this.hideTemplateSidebarItem(hideBtn.dataset.id, true);
                }
                if (showBtn) {
                    this.hideTemplateSidebarItem(showBtn.dataset.id, false);
                }
            });
        }
    }
    async showManageTemplatesModal() {
        // Load all templates
        const tpls = await LifeDash.JournalTemplateManager.getAll();
        // Compute stats
        const totalCount = tpls.length;
        let totalSize = 0, mostUsed = null, leastUsed = null, maxUse = 0, minUse = Infinity;
        tpls.forEach(tpl => {
            const size = (tpl.content ? tpl.content.length : 0) +
                (tpl.title ? tpl.title.length : 0) +
                (tpl.description ? tpl.description.length : 0);
            tpl._size = size;
            totalSize += size;
            if (tpl.usageCount > maxUse) {
                maxUse = tpl.usageCount;
                mostUsed = tpl;
            }
            if (tpl.usageCount < minUse) {
                minUse = tpl.usageCount;
                leastUsed = tpl;
            }
        });
        const avgSize = totalCount ? (totalSize / totalCount) : 0;

        if (this.tmpltTotalCount) this.tmpltTotalCount.textContent = totalCount;
        if (this.tmpltTotalSize) this.tmpltTotalSize.textContent = (totalSize / 1024).toFixed(2) + ' KB';
        if (this.tmpltAvgSize) this.tmpltAvgSize.textContent = (avgSize / 1024).toFixed(2) + ' KB';
        if (this.tmpltMostUsed) this.tmpltMostUsed.textContent = mostUsed ? (mostUsed.icon ? mostUsed.icon + ' ' : '') + mostUsed.title + ` (${mostUsed.usageCount})` : '-';
        if (this.tmpltLeastUsed) this.tmpltLeastUsed.textContent = leastUsed ? (leastUsed.icon ? leastUsed.icon + ' ' : '') + leastUsed.title + ` (${leastUsed.usageCount})` : '-';

        // Now render list
        if (this.manageTemplateList) {
            this.manageTemplateList.innerHTML = '';
            tpls.forEach(tpl => {
                // Is hidden in sidebar? (toggled via localStorage by id or custom property)
                const hidden = this.isTemplateHidden(tpl.id);
                const row = document.createElement('div');
                row.className = "manage-template-row";
                // if (hidden) row.setAttribute('hidden', '');  
                row.innerHTML = `
            <div>
                <span class="template-icon">${tpl.icon || ''}</span>
                <span>${tpl.title}</span>
                ${hidden ? '<span class="template-status-label">Hidden</span>' : ''}
            </div>
            <div>
                <span>Size: ${(tpl._size / 1024).toFixed(2)} KB</span> ·
                <span>Used: ${tpl.usageCount || 0}x</span> ·
                <button class="btn-icon del-btn" data-id="${tpl.id}" title="Delete"><i class="ri-delete-bin-6-line"></i></button>
                <button class="btn-icon ${hidden ? 'show-btn' : 'hide-btn'}" data-id="${tpl.id}" title="${hidden ? 'Show in sidebar' : 'Hide from sidebar'}"><i class="ri-eye${hidden ? '-line' : '-off-line'}"></i></button>
            </div>
        `;
                this.manageTemplateList.appendChild(row);
            });
        }
        this.manageTemplatesModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    hideManageTemplatesModal() {
        this.manageTemplatesModal.classList.remove('active');
        document.body.style.overflow = '';
    }
    isTemplateHidden(id) {
        let hiddenIds = JSON.parse(localStorage.getItem("hiddenTemplateIds") || "[]");
        return hiddenIds.includes(id);
    }
    hideTemplateSidebarItem(id, hide = true) {
        let hiddenIds = JSON.parse(localStorage.getItem("hiddenTemplateIds") || "[]");
        if (hide) {
            if (!hiddenIds.includes(id)) hiddenIds.push(id);
        } else {
            hiddenIds = hiddenIds.filter(i => i !== id);
        }
        localStorage.setItem("hiddenTemplateIds", JSON.stringify(hiddenIds));
        this.showManageTemplatesModal();
        this.renderTemplateButtons && this.renderTemplateButtons(); // To sync with sidebar
    }

    askDeleteTemplate(id) {
        this._pendingDeleteTemplateId = id;
        const template = this.dbTemplates.find(t => t.id === id);
        if (this.deleteTemplateDesc) {
            this.deleteTemplateDesc.innerHTML = `Are you sure you want to <b>delete</b> the template <b>${template?.icon || ''} ${template?.title || ''}</b>? This cannot be undone.`;
        }
        this.confirmDeleteTemplateModal.classList.add('active');
    }
    hideDeleteConfirmationModal() {
        this.confirmDeleteTemplateModal.classList.remove('active');
        this._pendingDeleteTemplateId = null;
    }
    async confirmDeleteTemplate() {
        const id = this._pendingDeleteTemplateId;
        if (!id) return;
        try {
            await LifeDash.JournalTemplateManager.delete(id);
            ClassicToast.success("Template deleted.");
            this.hideDeleteConfirmationModal();
            await this.refreshTemplates?.();
            await this.showManageTemplatesModal(); // Refresh modal list
        } catch (e) {
            ClassicToast.error("Failed to delete template.");
        }
    }



    setupKeyboardShortcuts() {
        const keyHandlers = {
            loadTemplate: (i) => this.loadNthTemplate(i),
            saveEntry: () => this.saveEntryManual(),
            insertDate: () => this.insertQuickText(new Date().toLocaleDateString()),
            insertTime: () => this.insertQuickText(new Date().toLocaleTimeString()),
            insertLocation: () => this.insertLocationAction(),
            insertWeather: () => this.insertWeatherAction(),
            showManageTemplates: () => this.showManageTemplatesModal(),
            showSettings: () => this.showSettingsModal(),
            showShortcuts: () => this.showKeyboardShortcuts(),
            showEmojiPicker: () => this.showEmojiModal(),
            showVersionHistory: () => this.showVersionHistory(),
            toggleSidebar: () => document.getElementById('toggleSidebar')?.click(),
            toggleFullscreen: () => this.toggleFullscreen(),
            insertQuickEmoji: (i) => this.insertQuickText(POPULAR_EMOJIS[i]),
            setMood: (i) => this.selectMoodByIndex(i),
            closeModal: () => {
                const modals = document.querySelectorAll('.modal.active');
                if (modals && modals.length) {
                    modals[modals.length - 1].classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        };

        // Helper for parsing e.g., ctrl+shift+1
        function hotkeyMatches(e, key) {
            const parts = key.split('+');
            const ctrl = parts.includes('ctrl');
            const shift = parts.includes('shift');
            const alt = parts.includes('alt');
            const meta = parts.includes('cmd');
            const main = parts[parts.length - 1].toLowerCase();

            // Handle both ctrl and cmd for Mac
            const ctrlOrCmd = e.ctrlKey || e.metaKey;

            return (!!ctrl === ctrlOrCmd) &&
                (!!shift === e.shiftKey) &&
                (!!alt === e.altKey) &&
                ((main === e.key.toLowerCase()) ||
                    (main === 'esc' && e.key === 'Escape') ||
                    (main.match(/^\d$/) && e.key === main));
        }

        document.addEventListener('keydown', (e) => {
            // Don't prevent default behavior in actual form inputs (except for save shortcut)
            const isFormField = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';

            for (const shortcut of JOURNAL_SHORTCUTS) {
                if (hotkeyMatches(e, shortcut.key)) {
                    // Special handling for save - allow it even in form fields
                    if (shortcut.action === 'saveEntry') {
                        e.preventDefault();
                        e.stopPropagation();
                        keyHandlers.saveEntry();
                        break;
                    }

                    // For insert actions, only proceed if we're in the editor
                    const insertOnlyActions = ['insertDate', 'insertTime', 'insertLocation', 'insertWeather', 'insertQuickEmoji'];
                    if (insertOnlyActions.includes(shortcut.action)) {
                        if (!this.editorArea || document.activeElement !== this.editorArea) {
                            continue;
                        }
                    }

                    // For all other shortcuts, don't trigger when in form fields (except save which we handled above)
                    if (isFormField) {
                        continue;
                    }

                    e.preventDefault();
                    e.stopPropagation();

                    try {
                        if (shortcut.args) {
                            keyHandlers[shortcut.action](...shortcut.args);
                        } else {
                            keyHandlers[shortcut.action]();
                        }
                    } catch (error) {
                        console.error('Error executing shortcut:', shortcut.action, error);
                    }
                    break;
                }
            }
        });
    }
    loadNthTemplate(idx) {
        const visibleTemplates = this.dbTemplates.filter(t => !this.isTemplateHidden(t.id));
        if (idx >= 0 && idx < visibleTemplates.length) {
            this.loadTemplate(visibleTemplates[idx].id, 'db');
            ClassicToast.success(`Loaded template: ${visibleTemplates[idx].title}`);
        } else {
            ClassicToast.error(`No template found at position ${idx + 1}`);
        }
    }


    async saveEntryManual() {
        this.updateSaveStatus('saving');

        try {
            await this.saveToStorage();
            this.updateSaveStatus('saved');
            ClassicToast.success('Entry saved successfully!', 'success');
        } catch (error) {
            console.error('Save error:', error);
            this.updateSaveStatus('error');
            ClassicToast.success('Error saving entry', 'error');
        }
    }
    updateSaveStatus(status) {
        if (!this.saveStatus) return;

        this.saveStatus.className = `save-status ${status}`;
        switch (status) {
            case 'saved':
                this.saveStatus.textContent = 'Saved';
                break;
            case 'saving':
                this.saveStatus.textContent = 'Saving...';
                break;
            case 'unsaved':
                this.saveStatus.textContent = 'Unsaved changes';
                break;
            case 'error':
                this.saveStatus.textContent = 'Save error';
                break;
        }
    }

    getCurrentEntryData() {
        const content = this.editorArea?.innerHTML || '';

        // ✅ Extract image IDs from content
        const imageIds = this.getUsedImageIdsFromContent();

        // Calculate current writing time including any active session
        const currentWritingTime = this.writingAccumulated +
            (this.writingStartTime ? (Date.now() - this.writingStartTime) : 0);

        return {
            id: this.journalId || this.generateJournalId(),
            title: this.entryTitle?.value || '',
            content: content,
            mood: this.selectedMood,
            category: this.categorySelect?.value || '',
            tags: this.tags,
            privacy: document.querySelector('input[name="privacy"]:checked')?.value || 'private',
            lastModified: new Date().toISOString(),
            wordCount: (this.editorArea?.textContent || '').trim().split(/\s+/).filter(word => word.length > 0).length,
            date: this.dateSelector?.value ? new Date(this.dateSelector.value).toISOString() : new Date().toISOString(),
            writingTimeMs: currentWritingTime,
            imageReferences: imageIds, // ✅ Track images in entry
            hasImages: imageIds.length > 0
        };
    }

    async saveToStorage() {
        const entryData = this.getCurrentEntryData();

        // ✅ CRITICAL: Save the entry FIRST before creating version
        await LifeDash.JournalDataManager.save(entryData);
        this.currentEntry = entryData;

        // ✅ CREATE VERSION - Extract image references from content
        const imageIds = this.getUsedImageIdsFromContent();

        const version = {
            entryId: entryData.id,
            timestamp: new Date().toISOString(),
            data: entryData, // Store complete entry data
            changes: 'Manual save',
            title: entryData.title,
            imageReferences: imageIds // ✅ Track which images are in this version
        };

        // ✅ Add version (this will also add image references automatically)
        await LifeDash.JournalVersionManager.add(version);

        console.log(`✅ Saved entry and created version with ${imageIds.length} image references`);

        window.dispatchEvent(new CustomEvent('journalDataUpdated'));
    }



    async setupImageSidebar() {
        const refreshBtn = document.getElementById('refreshImages');
        const clearAllBtn = document.getElementById('clearAllImages');

        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshImageCollections());
        }

        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => this.clearAllImagesConfirm());
        }

        // Load images on init
        await this.refreshImageCollections();
    }

    async refreshImageCollections() {
        if (!this.journalId) return;

        try {
            const images = await LifeDash.ImageStorageManager.getImagesByEntryId(this.journalId);

            const collectionGrid = document.getElementById('imageCollections');
            const collectionEmpty = document.getElementById('collectionEmpty');
            const collectionStats = document.getElementById('collectionStats');
            const imageCount = document.getElementById('imageCount');

            if (!collectionGrid) return;

            // Update count
            if (imageCount) {
                imageCount.textContent = images.length;
            }

            if (images.length === 0) {
                collectionGrid.innerHTML = '';
                if (collectionEmpty) collectionEmpty.classList.add('visible');
                if (collectionStats) collectionStats.classList.remove('visible');
                return;
            }

            if (collectionEmpty) collectionEmpty.classList.remove('visible');

            // Render images
            collectionGrid.innerHTML = images.map(image => `
            <div class="collection-item" data-image-id="${image.id}">
                <img src="${image._dataURL}" alt="${image.name}" loading="lazy">
                <div class="collection-item-overlay">
                    <div class="collection-item-actions">
                        <button class="collection-item-btn view" title="View fullscreen" data-action="view">
                            <i class="ri-eye-line"></i>
                        </button>
                        <button class="collection-item-btn insert" title="Insert into editor" data-action="insert">
                            <i class="ri-add-circle-line"></i>
                        </button>
                        <button class="collection-item-btn download" title="Download" data-action="download">
                            <i class="ri-download-line"></i>
                        </button>
                        <button class="collection-item-btn delete" title="Delete" data-action="delete">
                            <i class="ri-delete-bin-line"></i>
                        </button>
                    </div>
                    <div class="collection-item-info">${this.formatFileSize(image.size)}</div>
                </div>
            </div>
        `).join('');

            // Add event listeners
            collectionGrid.querySelectorAll('.collection-item-btn').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const action = btn.dataset.action;
                    const imageId = btn.closest('.collection-item').dataset.imageId;
                    await this.handleImageAction(action, imageId);
                });
            });

            // Update stats
            if (collectionStats) {
                const stats = await this.calculateImageStats(images);
                collectionStats.innerHTML = `
                <div class="collection-stats-item">
                    <span>Total Size:</span>
                    <strong>${stats.totalSize}</strong>
                </div>
                <div class="collection-stats-item">
                    <span>Average Size:</span>
                    <strong>${stats.avgSize}</strong>
                </div>
                <div class="collection-stats-item">
                    <span>Largest:</span>
                    <strong>${stats.largestSize}</strong>
                </div>
            `;
                collectionStats.classList.add('visible');
            }

        } catch (error) {
            console.error('Error refreshing image collections:', error);
            ClassicToast.error('Failed to load images');
        }
    }

    async handleImageAction(action, imageId) {
        const imageData = await LifeDash.ImageStorageManager.getImageById(imageId);

        if (!imageData) {
            ClassicToast.error('Image not found');
            return;
        }

        switch (action) {
            case 'view':
                this.viewImageFullscreen(imageData);
                break;
            case 'insert':
                this.insertImageFromCollection(imageData);
                break;
            case 'download':
                this.downloadImageFromCollection(imageData);
                break;
            case 'delete':
                await this.deleteImageFromCollection(imageId);
                break;
        }
    }

    viewImageFullscreen(imageData) {
        const lightbox = document.getElementById('imageLightbox');
        const lightboxImage = document.getElementById('lightboxImage');

        if (lightbox && lightboxImage) {
            lightboxImage.src = imageData.url;
            lightbox.classList.add('active');
        }
    }

    insertImageFromCollection(imageData) {
        if (!this.editorArea) return;

        const imgHTML = `<img src="${imageData.url}" 
        alt="${imageData.record.name}" 
        class="size-medium"
        data-image-id="${imageData.record.id}"
        loading="lazy"
        style="max-width: 100%; height: auto;">`;

        this.editorArea.focus();
        document.execCommand('insertHTML', false, imgHTML);
        this.updateSaveStatus('unsaved');

        ClassicToast.success('Image inserted into editor');
    }

    async downloadImageFromCollection(imageData) {
        try {
            const response = await fetch(imageData.url);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = imageData.record.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            ClassicToast.success('Image downloaded');
        } catch (error) {
            console.error('Download failed:', error);
            ClassicToast.error('Download failed');
        }
    }

    async deleteImageFromCollection(imageId) {
        if (!confirm('Are you sure you want to delete this image?  This action cannot be undone.')) {
            return;
        }

        try {
            const image = await LifeDash.ImageStorageManager.getImageById(imageId);

            if (!image) {
                ClassicToast.error('Image not found');
                return;
            }

            // ✅ Show what's referencing this image
            console.log(`Image ${imageId} references:`, image.record.referencedBy);
            console.log(`Reference count: ${image.record.referenceCount}`);

            // Check if image is used in editor
            const usedImageIds = this.getUsedImageIdsFromContent();
            const isUsedInEditor = usedImageIds.includes(imageId);

            if (isUsedInEditor) {
                if (!confirm('This image is currently used in your entry. Remove from entry and delete?')) {
                    return;
                }

                // Remove from editor first
                this.removeImageFromEditor(imageId);
            }

            // ✅ FORCE DELETE - Remove all references first
            if (image.record.referencedBy && image.record.referencedBy.length > 0) {
                console.log(`Removing ${image.record.referencedBy.length} references before deletion`);

                // Remove all references manually
                for (const refId of [...image.record.referencedBy]) {
                    await LifeDash.ImageStorageManager.removeReference(imageId, refId);
                }
            }

            // Now the image should have 0 references and auto-delete
            // If it didn't auto-delete, force it
            const imageCheck = await LifeDash.ImageStorageManager.getImageById(imageId);
            if (imageCheck) {
                console.log('Image still exists, forcing deletion');
                await LifeDash.ImageStorageManager.forceDeleteImage(imageId);
            }

            await this.refreshImageCollections();
            ClassicToast.success('Image deleted successfully');
            this.updateSaveStatus('unsaved');

        } catch (error) {
            console.error('Error deleting image:', error);
            ClassicToast.error('Error deleting image');
        }
    }

    removeImageFromEditor(imageId) {
        if (!this.editorArea) return;

        const images = this.editorArea.querySelectorAll(`img[data-image-id="${imageId}"]`);
        images.forEach(img => img.remove());
    }

    async clearAllImagesConfirm() {
        if (!this.journalId) return;

        if (!confirm('Are you sure you want to delete ALL images for this entry? This action cannot be undone.')) {
            return;
        }

        try {
            const images = await LifeDash.ImageStorageManager.getImagesByEntryId(this.journalId);

            for (const image of images) {
                await LifeDash.ImageStorageManager.deleteImageById(image.id);
            }

            // Clear all images from editor
            if (this.editorArea) {
                const editorImages = this.editorArea.querySelectorAll('img[data-image-id]');
                editorImages.forEach(img => img.remove());
            }

            await this.refreshImageCollections();
            ClassicToast.success(`Deleted ${images.length} images`);
            this.updateSaveStatus('unsaved');
        } catch (error) {
            console.error('Error clearing all images:', error);
            ClassicToast.error('Failed to clear images');
        }
    }

    async calculateImageStats(images) {
        const totalSize = images.reduce((sum, img) => sum + img.size, 0);
        const avgSize = images.length > 0 ? totalSize / images.length : 0;
        const largestImage = images.reduce((largest, img) =>
            img.size > largest.size ? img : largest, { size: 0 });

        return {
            totalSize: this.formatFileSize(totalSize),
            avgSize: this.formatFileSize(avgSize),
            largestSize: this.formatFileSize(largestImage.size)
        };
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }




    // ✅ NEW METHOD: Create version data with image references only
    getVersionDataWithImageReferences(entryData) {
        // Clone entry data but replace image content with references
        const versionData = { ...entryData };

        // Don't store full image data in version
        // Just store the content HTML with image IDs
        // The actual images are in ImageStorageManager and referenced by ID

        return versionData;
    }

    async debugImageReferences(imageId) {
        const image = await LifeDash.ImageStorageManager.getImageById(imageId);

        if (!image) {
            console.log('❌ Image not found:', imageId);
            return;
        }

        console.log('🔍 Image Debug Info:');
        console.log('  ID:', imageId);
        console.log('  Name:', image.record.name);
        console.log('  Reference Count:', image.record.referenceCount);
        console.log('  Referenced By:', image.record.referencedBy);

        // Check if references are valid
        for (const refId of image.record.referencedBy || []) {
            if (refId === this.journalId) {
                console.log('  ✅ Referenced by current entry');
            } else if (refId.startsWith('ver_')) {
                const version = await LifeDash.JournalVersionManager.getById(refId);
                console.log(`  ✅ Referenced by version: ${version?.title || refId}`);
            } else {
                console.log('  ⚠️ Unknown reference:', refId);
            }
        }
    }

    async fixImageReferences() {
        if (!confirm('This will rebuild all image references. Continue?')) {
            return;
        }

        try {
            // Get all images for this entry
            const images = await LifeDash.ImageStorageManager.getImagesByEntryId(this.journalId);

            // Get images actually used in content
            const usedImageIds = this.getUsedImageIdsFromContent();

            console.log(`Found ${images.length} stored images, ${usedImageIds.length} used in content`);

            // Fix each image
            for (const image of images) {
                console.log(`Fixing image ${image.id}...`);

                // Clear all references
                if (image.referencedBy) {
                    for (const refId of [...image.referencedBy]) {
                        await LifeDash.ImageStorageManager.removeReference(image.id, refId);
                    }
                }

                // Add back correct reference if used
                if (usedImageIds.includes(image.id)) {
                    await LifeDash.ImageStorageManager.addReference(image.id, this.journalId);
                    console.log(`  ✅ Added reference for ${image.id}`);
                } else {
                    console.log(`  🗑️ Image ${image.id} not used, will be auto-deleted`);
                }
            }

            await this.refreshImageCollections();
            ClassicToast.success('Image references fixed!');

        } catch (error) {
            console.error('Error fixing references:', error);
            ClassicToast.error('Failed to fix references');
        }
    }


    showModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

}




document.addEventListener('DOMContentLoaded', async () => {
    const journal = new JournalEditor();
    await journal.init();
    window.restoreVersion = journal.restoreVersion.bind(journal);
});
