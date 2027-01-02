// Screen lock only. Browser storage and exported records remain unencrypted.
(() => {
    const key = 'englishClassroom_pin';
    const prefix = 'pbkdf2-sha256-v1';
    const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    async function derive(pin, salt) {
        const input = await crypto.subtle.importKey(
            'raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']
        );
        const output = await crypto.subtle.deriveBits({
            name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256'
        }, input, 256);
        return hex(new Uint8Array(output));
    }

    // Only read pre-migration records. Never store a new PIN in the old format.
    function legacyValue(pin) {
        let value = 0;
        for (let i = 0; i < pin.length; i++) value = (31 * value + pin.charCodeAt(i)) | 0;
        return String(value);
    }

    app.security = {
        isLocked: false,
        busy: false,
        pinHash: null,
        sessionTimeout: null,
        TIMEOUT_MINUTES: 30,

        init() {
            this.pinHash = localStorage.getItem(key);
            if (this.pinHash) this.lock();
            this.setupActivityListeners();
            window.addEventListener('storage', event => {
                if (event.key !== key || !event.newValue) return;
                this.pinHash = event.newValue;
                this.lock();
            });
            document.getElementById('pin-input').addEventListener('keydown', event => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    this.unlock(event.target.value);
                }
            });
        },

        async persist(pin) {
            const salt = crypto.getRandomValues(new Uint8Array(16));
            const next = [prefix, hex(salt), await derive(pin, salt)].join(':');
            localStorage.setItem(key, next);
            this.pinHash = next;
        },

        async setPin(pin) {
            if (this.busy || this.isLocked || this.hasPin()) return false;
            if (typeof pin !== 'string' || pin.length < 4 || pin.length > 64) {
                app.ui.showToast('PIN uzunluğu 4 ile 64 karakter arasında olmalı.', 'warning');
                return false;
            }
            this.busy = true;
            try {
                await this.persist(pin);
                this.resetSessionTimeout();
                app.ui.showToast('PIN başarıyla ayarlandı', 'success');
                return true;
            } catch {
                app.ui.showToast('PIN kaydedilemedi. HTTPS veya localhost kullanın ve depolama iznini kontrol edin.', 'error');
                return false;
            } finally {
                this.busy = false;
            }
        },

        async removePin() {
            if (this.isLocked || this.busy || !this.hasPin()) return;
            const pin = await app.ui.showCustomPrompt('PIN kaldır', 'Mevcut PIN’i girin.', '', true);
            if (!pin || this.isLocked || this.busy) return;
            this.busy = true;
            try {
                const current = this.pinHash;
                if (!(await this.verify(pin))) return app.ui.showToast('Yanlış PIN', 'error');
                if (this.isLocked || current !== localStorage.getItem(key)) return;
                localStorage.removeItem(key);
                this.pinHash = null;
                clearTimeout(this.sessionTimeout);
                app.render.settings();
                app.ui.showToast('PIN kaldırıldı', 'info');
            } catch {
                app.ui.showToast('PIN kaldırılamadı.', 'error');
            } finally {
                this.busy = false;
            }
        },

        async verify(pin) {
            if (!pin || !this.pinHash) return false;
            if (/^-?\d+$/.test(this.pinHash)) return legacyValue(pin) === this.pinHash;
            const [version, salt, expected] = this.pinHash.split(':');
            if (version !== prefix || !/^[0-9a-f]{32}$/.test(salt)) return false;
            return await derive(pin, Uint8Array.from(salt.match(/../g), pair => parseInt(pair, 16))) === expected;
        },

        lock() {
            if (!this.pinHash) return;
            this.isLocked = true;
            document.getElementById('toast-container')?.replaceChildren();
            document.body.classList.add('app-locked');
            document.getElementById('lock-screen').classList.add('active');
            const input = document.getElementById('pin-input');
            input.value = '';
            input.focus();
            clearTimeout(this.sessionTimeout);
        },

        async unlock(pin) {
            if (!this.isLocked || this.busy) return false;
            this.busy = true;
            document.getElementById('pin-input').value = '';
            try {
                const current = this.pinHash;
                if (!(await this.verify(pin)) || current !== localStorage.getItem(key)) {
                    app.ui.showToast('PIN geçersiz veya değişti. Tekrar deneyin.', 'error');
                    return false;
                }
                if (/^-?\d+$/.test(current) && window.crypto?.subtle) await this.persist(pin);
                this.isLocked = false;
                document.body.classList.remove('app-locked');
                document.getElementById('lock-screen').classList.remove('active');
                this.resetSessionTimeout();
                app.ui.showToast('Hoş geldiniz!', 'success');
                return true;
            } catch {
                app.ui.showToast('PIN doğrulanamadı. HTTPS veya localhost kullanın.', 'error');
                return false;
            } finally {
                this.busy = false;
            }
        },

        setupActivityListeners() {
            for (const event of ['mousedown', 'keydown', 'touchstart', 'scroll']) {
                document.addEventListener(event, () => this.resetSessionTimeout(), { passive: true });
            }
        },

        resetSessionTimeout() {
            if (!this.pinHash || this.isLocked) return;
            clearTimeout(this.sessionTimeout);
            this.sessionTimeout = setTimeout(() => this.lock(), this.TIMEOUT_MINUTES * 60 * 1000);
        },

        hasPin() {
            return !!this.pinHash;
        }
    };
})();
