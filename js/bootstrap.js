/**
 * English Classroom - Bootstrap
 * Initializes the global 'app' namespace and structure.
 */

window.app = {
    // Data Store
    data: {
        students: [],
        curriculum: {
            kids: [],
            teens: [],
            young_adults: []
        },
        selectedCurriculum: 'muf2', // Default: Okul Öncesi
        currentMode: 'tracking', // 'tracking' or 'classroom'
        classes: [],
        schedule: [], // Lesson schedule data
        generalNotes: [],
        logs: [], // Activity logs for dashboard
        activityLog: [], // Alternative activity log storage
        themeDetailsCache: {}, // Cache for fetched theme details
        expandedTheme: null // Track expanded theme in UI
    },

    // Core Modules
    storage: {},
    models: {},

    // UI Modules
    ui: {
        components: {}, // Reusable UI components
        modals: {}      // Modal management
    },

    // Render Modules (Views)
    render: {
        components: {} // Render helpers
    },

    // Utils
    utils: {},

    /**
     * Main Initialization
     * Called after all scripts are loaded
     */
    init() {
        console.log('App Initializing...');

        // Load data from storage
        if (this.storage && this.storage.load) {
            this.storage.load();
        } else {
            console.error('Storage module not loaded!');
        }

        // Initialize Theme
        if (this.theme && this.theme.init) {
            this.theme.init();
        }

        // Initialize Notifications
        if (this.notifications && this.notifications.init) {
            this.notifications.init();
        }

        // Initialize Security
        if (this.security && this.security.init) {
            this.security.init();
        }

        // Initialize UI
        if (this.ui && this.ui.init) {
            this.ui.init();
        }

        // Setup Form Event Listeners
        this.setupFormListeners();

        // Setup Keyboard Shortcuts
        this.setupKeyboardShortcuts();

        // Add Theme Toggle Button
        this.addThemeToggle();

        // Update Mode UI
        if (this.ui && this.ui.updateModeUI) {
            this.ui.updateModeUI();
        }

        // Render Initial View
        if (this.data.currentMode === 'classroom') {
            if (this.render.classroomDashboard) {
                this.render.classroomDashboard();
            }
        } else {
            if (this.render.dashboard) {
                this.render.dashboard();
            }
        }

        console.log('App Initialized');
    },

    /**
     * Add theme toggle floating button
     */
    addThemeToggle() {
        const existing = document.querySelector('.theme-toggle');
        if (existing) return;

        const btn = document.createElement('button');
        btn.className = 'theme-toggle';
        btn.setAttribute('aria-label', 'Tema değiştir');
        btn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        btn.onclick = () => {
            if (this.theme) {
                this.theme.toggle();
                btn.innerHTML = this.theme.current === 'dark'
                    ? '<i class="fa-solid fa-sun"></i>'
                    : '<i class="fa-solid fa-moon"></i>';
            }
        };
        document.body.appendChild(btn);

        // Update icon based on current theme
        if (this.theme && this.theme.current === 'dark') {
            btn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }
    },

    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (app.security?.isLocked) return;
            // Don't trigger if typing in input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            // Ctrl/Cmd + D = Toggle Dark Mode
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault();
                if (this.theme) this.theme.toggle();
            }

            // Ctrl/Cmd + S = Save/Export Data
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                if (this.models && this.models.exportData) {
                    this.models.exportData();
                }
            }

            // Escape = Close modals
            if (e.key === 'Escape') {
                if (this.ui && this.ui.closeModal) {
                    this.ui.closeModal();
                }
            }

            // 1-6 = Quick navigation
            if (!e.ctrlKey && !e.metaKey && !e.altKey) {
                const shortcuts = {
                    '1': 'dashboard',
                    '2': 'students',
                    '3': 'curriculum',
                    '4': 'schedule',
                    '5': 'financials',
                    '6': 'settings'
                };
                if (shortcuts[e.key] && this.ui && this.ui.switchView) {
                    this.ui.switchView(shortcuts[e.key]);
                }
            }
        });
    },

    /**
     * Setup form event listeners
     */
    setupFormListeners() {
        // Unit Form
        const unitForm = document.getElementById('unitForm');
        if (unitForm) {
            unitForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const group = document.getElementById('modal-group-input').value;
                const title = unitForm.querySelector('input[name="title"]').value.trim();

                if (title && group) {
                    this.models.addUnit(group, title);
                    this.render.curriculum();
                    this.ui.closeModal();
                    this.ui.showToast('Ünite eklendi', 'success');
                    unitForm.reset();
                } else {
                    this.ui.showToast('Lütfen tüm alanları doldurun', 'warning');
                }
            });
        }

        // Student Form
        const studentForm = document.getElementById('studentForm');
        if (studentForm) {
            studentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = studentForm.querySelector('input[name="name"]').value.trim();
                const ageGroup = studentForm.querySelector('select[name="ageGroup"]').value;
                const notes = studentForm.querySelector('textarea[name="notes"]')?.value || '';
                const pkgTotal = studentForm.querySelector('input[name="packageTotal"]')?.value || 0;
                const pkgPrice = studentForm.querySelector('input[name="packagePrice"]')?.value || 0;

                if (name && ageGroup) {
                    this.models.addStudent({
                        name,
                        ageGroup,
                        notes,
                        package: {
                            total: parseInt(pkgTotal) || 0,
                            used: 0,
                            price: parseInt(pkgPrice) || 0
                        }
                    });
                    this.render.students();
                    this.ui.closeModal();
                    this.ui.showToast('Öğrenci eklendi', 'success');
                    studentForm.reset();
                } else {
                    this.ui.showToast('Ad ve yaş grubu gerekli', 'warning');
                }
            });
        }
    }
};
