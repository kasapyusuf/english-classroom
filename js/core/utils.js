/**
 * Utils Module
 * Performance utilities: memoization, debounce, throttle, lazy loading
 */
Object.assign(app.utils, {
    // Memoization cache
    _cache: new Map(),
    _cacheMaxSize: 100,

    /**
     * Memoize function results
     */
    memoize(fn, keyFn = (...args) => JSON.stringify(args)) {
        return (...args) => {
            const key = keyFn(...args);

            if (this._cache.has(key)) {
                return this._cache.get(key);
            }

            const result = fn(...args);

            // LRU-like cleanup
            if (this._cache.size >= this._cacheMaxSize) {
                const firstKey = this._cache.keys().next().value;
                this._cache.delete(firstKey);
            }

            this._cache.set(key, result);
            return result;
        };
    },

    /**
     * Clear memoization cache
     */
    clearCache() {
        this._cache.clear();
    },

    /**
     * Debounce function
     */
    debounce(fn, delay = 300) {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn(...args), delay);
        };
    },

    /**
     * Throttle function
     */
    throttle(fn, limit = 300) {
        let inThrottle;
        return (...args) => {
            if (!inThrottle) {
                fn(...args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Lazy load images
     */
    lazyLoadImages() {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                            observer.unobserve(img);
                        }
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                observer.observe(img);
            });
        }
    },

    /**
     * Format date consistently
     */
    formatDate(date, options = {}) {
        const d = date instanceof Date ? date : new Date(date);
        return d.toLocaleDateString('tr-TR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            ...options
        });
    },

    /**
     * Format currency
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY',
            minimumFractionDigits: 0
        }).format(amount);
    },

    /**
     * Generate unique ID
     */
    generateId() {
        return crypto.randomUUID ? crypto.randomUUID() :
            'id_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    },

    /**
     * Deep clone object
     */
    deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj);
        if (Array.isArray(obj)) return obj.map(item => this.deepClone(item));

        const cloned = {};
        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                cloned[key] = this.deepClone(obj[key]);
            }
        }
        return cloned;
    },

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(value) {
        return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
    },

    materialUrl(value) {
        try {
            const url = new URL(value);
            if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password) {
                return url.href;
            }
        } catch {
            // Incomplete links are not actionable.
        }
        return '';
    },

    /**
     * Get initials from name
     */
    getInitials(name, maxLength = 2) {
        if (!name) return '?';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, maxLength);
    },

    /**
     * Calculate progress percentage
     */
    calculateProgress(completed, total) {
        if (total === 0) return 0;
        return Math.round((completed / total) * 100);
    },

    /**
     * Request animation frame throttle
     */
    rafThrottle(fn) {
        let ticking = false;
        return (...args) => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    fn(...args);
                    ticking = false;
                });
                ticking = true;
            }
        };
    },

    /**
     * Check if element is in viewport
     */
    isInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    },

    /**
     * Parse and validate number
     */
    parseNumber(value, defaultValue = 0) {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? defaultValue : parsed;
    }
});
