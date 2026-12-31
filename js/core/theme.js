/**
 * Theme Module
 * Handles dark/light mode and theme customization
 */
Object.assign(app, {
    theme: {
        current: 'light',
        colors: {
            red: { primary: '#ff4747', primaryDark: '#cc2020', primaryLight: '#fff1f1' },
            blue: { primary: '#3b82f6', primaryDark: '#2563eb', primaryLight: '#eff6ff' },
            green: { primary: '#10b981', primaryDark: '#059669', primaryLight: '#ecfdf5' },
            purple: { primary: '#8b5cf6', primaryDark: '#7c3aed', primaryLight: '#f5f3ff' },
            orange: { primary: '#f97316', primaryDark: '#ea580c', primaryLight: '#fff7ed' }
        },
        currentColor: 'red',

        init() {
            // Load saved preferences
            const savedTheme = localStorage.getItem('englishClassroom_theme') || 'light';
            const savedColor = localStorage.getItem('englishClassroom_color') || 'red';

            // Check system preference
            if (savedTheme === 'system') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                this.current = prefersDark ? 'dark' : 'light';
            } else {
                this.current = savedTheme;
            }

            this.currentColor = savedColor;
            this.apply();

            // Listen for system theme changes
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (localStorage.getItem('englishClassroom_theme') === 'system') {
                    this.current = e.matches ? 'dark' : 'light';
                    this.apply();
                }
            });
        },

        toggle() {
            this.current = this.current === 'dark' ? 'light' : 'dark';
            localStorage.setItem('englishClassroom_theme', this.current);
            this.apply();
            app.ui.showToast(`${this.current === 'dark' ? 'Karanlık' : 'Aydınlık'} mod aktif`, 'info');
        },

        setTheme(theme) {
            localStorage.setItem('englishClassroom_theme', theme);
            if (theme === 'system') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                this.current = prefersDark ? 'dark' : 'light';
            } else {
                this.current = theme;
            }
            this.apply();
        },

        setColor(colorName) {
            if (this.colors[colorName]) {
                this.currentColor = colorName;
                localStorage.setItem('englishClassroom_color', colorName);
                this.apply();
                app.ui.showToast('Tema rengi değiştirildi', 'success');
            }
        },

        apply() {
            const root = document.documentElement;
            const color = this.colors[this.currentColor];

            // Apply theme colors
            root.style.setProperty('--primary', color.primary);
            root.style.setProperty('--primary-dark', color.primaryDark);
            root.style.setProperty('--primary-light', color.primaryLight);

            // Apply dark/light mode
            if (this.current === 'dark') {
                root.classList.add('dark-mode');
                root.style.setProperty('--bg-color', '#0f172a');
                root.style.setProperty('--bg-white', '#1e293b');
                root.style.setProperty('--sidebar-bg', '#1e293b');
                root.style.setProperty('--card-bg', '#1e293b');
                root.style.setProperty('--text-main', '#f1f5f9');
                root.style.setProperty('--text-secondary', '#94a3b8');
                root.style.setProperty('--text-light', '#64748b');
                root.style.setProperty('--border-color', '#334155');
            } else {
                root.classList.remove('dark-mode');
                root.style.setProperty('--bg-color', '#f8fafc');
                root.style.setProperty('--bg-white', '#ffffff');
                root.style.setProperty('--sidebar-bg', '#ffffff');
                root.style.setProperty('--card-bg', '#ffffff');
                root.style.setProperty('--text-main', '#1e293b');
                root.style.setProperty('--text-secondary', '#64748b');
                root.style.setProperty('--text-light', '#94a3b8');
                root.style.setProperty('--border-color', '#e2e8f0');
            }

            // Update meta theme-color
            const metaTheme = document.querySelector('meta[name="theme-color"]');
            if (metaTheme) {
                metaTheme.content = color.primary;
            }
        }
    }
});
