/**
 * Security Module
 * Handles PIN protection and session management
 */
Object.assign(app, {
    security: {
        isLocked: false,
        pinHash: null,
        sessionTimeout: null,
        TIMEOUT_MINUTES: 30,

        init() {
            // Load PIN if set
            this.pinHash = localStorage.getItem('englishClassroom_pin');

            // Check if PIN is set and lock on init
            if (this.pinHash) {
                this.lock();
            }

            // Setup activity listeners for session timeout
            this.setupActivityListeners();
        },

        // Simple hash function for PIN
        hashPin(pin) {
            let hash = 0;
            for (let i = 0; i < pin.length; i++) {
                const char = pin.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash;
            }
            return hash.toString();
        },

        setPin(pin) {
            if (pin.length < 4) {
                app.ui.showToast('PIN en az 4 karakter olmalı', 'warning');
                return false;
            }

            this.pinHash = this.hashPin(pin);
            localStorage.setItem('englishClassroom_pin', this.pinHash);
            app.ui.showToast('PIN başarıyla ayarlandı', 'success');
            return true;
        },

        removePin() {
            this.pinHash = null;
            localStorage.removeItem('englishClassroom_pin');
            this.isLocked = false;
            app.ui.showToast('PIN kaldırıldı', 'info');
        },

        verify(pin) {
            if (!this.pinHash) return true;
            return this.hashPin(pin) === this.pinHash;
        },

        lock() {
            if (!this.pinHash) return;

            this.isLocked = true;
            document.body.classList.add('app-locked');

            // Show lock screen
            const lockScreen = document.getElementById('lock-screen');
            if (lockScreen) {
                lockScreen.classList.add('active');
                const input = lockScreen.querySelector('input');
                if (input) input.focus();
            }

            // Clear timeout
            if (this.sessionTimeout) {
                clearTimeout(this.sessionTimeout);
            }
        },

        unlock(pin) {
            if (!this.verify(pin)) {
                app.ui.showToast('Yanlış PIN', 'error');
                return false;
            }

            this.isLocked = false;
            document.body.classList.remove('app-locked');

            const lockScreen = document.getElementById('lock-screen');
            if (lockScreen) {
                lockScreen.classList.remove('active');
            }

            // Start session timeout
            this.resetSessionTimeout();
            app.ui.showToast('Hoş geldiniz!', 'success');
            return true;
        },

        setupActivityListeners() {
            const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
            events.forEach(event => {
                document.addEventListener(event, () => this.resetSessionTimeout(), { passive: true });
            });
        },

        resetSessionTimeout() {
            if (!this.pinHash || this.isLocked) return;

            if (this.sessionTimeout) {
                clearTimeout(this.sessionTimeout);
            }

            this.sessionTimeout = setTimeout(() => {
                this.lock();
                app.ui.showToast('Oturum zaman aşımı - tekrar giriş yapın', 'warning');
            }, this.TIMEOUT_MINUTES * 60 * 1000);
        },

        hasPin() {
            return !!this.pinHash;
        }
    }
});
