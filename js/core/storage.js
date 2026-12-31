// Persist only classroom records. Preferences, PINs and transient UI state stay out of exports.
Object.assign(app.storage, {
    KEYS: { records: 'englishClassroom_records', backups: 'englishClassroom_backups' },
    saveTimeout: null,
    backupIntervalId: null,
    unreadable: false,

    snapshot(source = app.data) {
        const { students, curriculum, classes, currentMode, generalNotes, schedule, logs,
            transactions = [], classSchedule = [] } = source;
        return { students, curriculum, classes, currentMode, generalNotes, schedule, logs,
            transactions, classSchedule };
    },

    readRecords(source) {
        const check = valid => {
            if (!valid) throw new Error('Invalid classroom records');
        };
        const object = item => item !== null && typeof item === 'object' && !Array.isArray(item);
        const text = value => typeof value === 'string';
        const list = (items, valid) => Array.isArray(items) && items.every(valid);
        const rows = (items, valid = () => true) => {
            check(list(items, item => object(item) && text(item.id) && /^[\w-]+$/.test(item.id) && valid(item)));
            check(new Set(items.map(item => item.id)).size === items.length);
        };
        check(object(source) && object(source.curriculum));
        const data = this.snapshot(source);
        check(['tracking', 'classroom'].includes(data.currentMode));
        rows(data.students, student => text(student.name) && object(student.curriculum)
            && /^(?:level[1-3]|year[5-8]|custom)$/.test(student.curriculum.level) && list(student.curriculum.completedThemes, text));
        for (const student of data.students) {
            for (const field of ['payments', 'lessonLogs', 'homework', 'materials', 'exams', 'flashcards']) {
                if (field in student) rows(student[field]);
            }
            for (const material of student.materials || []) {
                check(!material.url || Boolean(app.utils.materialUrl(material.url)));
            }
            if (student.notes !== undefined) check(text(student.notes));
            for (const log of student.lessonLogs || []) {
                check(list(log.activities || [], text) && list(log.wordsLearned || [], text));
            }
            for (const attachments of Object.values(student.curriculum.themeAttachments || {})) {
                rows(attachments, item => text(item.title) && Boolean(app.utils.materialUrl(item.url)));
            }
        }
        rows(data.classes, group => text(group.name) && Array.isArray(group.students));
        for (const group of data.classes) {
            rows(group.students, student => text(student.name) && list(student.lessonLogs || [], object));
        }
        rows(data.generalNotes, note => text(note.title) && text(note.content));
        rows(data.schedule, item => text(item.day) && text(item.time));
        rows(data.classSchedule, item => text(item.day) && text(item.time));
        rows(data.logs, item => text(item.date));
        rows(data.transactions, item => text(item.date) && Number.isFinite(Number(item.amount)));
        for (const key of ['kids', 'teens', 'young_adults', 'muf1', 'muf2']) {
            const units = data.curriculum[key];
            if (units === undefined && key.startsWith('muf')) continue;
            rows(units, unit => text(unit.title) && Array.isArray(unit.words));
            for (const unit of units) {
                check(list(unit.structures || [], text));
                rows(unit.words, word => text(word.term) && text(word.translation) && list(word.hints || [], text));
            }
        }
        return data;
    },

    load() {
        try {
            const raw = localStorage.getItem(this.KEYS.records);
            if (raw !== null) Object.assign(app.data, this.readRecords(JSON.parse(raw)));
            app.data.classSchedule ||= [];
            app.data.transactions ||= [];
        } catch {
            this.unreadable = true;
            app.ui.showToast('Kayıtlar okunamadı. Üzerine yazılmaması için otomatik kayıt durduruldu.', 'error');
        }
        if (!this.backupIntervalId) {
            this.backupIntervalId = setInterval(() => this.createBackup(), 5 * 60 * 1000);
            const flush = () => {
                if (this.saveTimeout !== null) this.saveNow();
            };
            window.addEventListener('pagehide', flush);
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) flush();
            });
        }
    },

    save() {
        clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => this.saveNow(), 500);
    },

    saveNow() {
        clearTimeout(this.saveTimeout);
        this.saveTimeout = null;
        if (this.unreadable) {
            app.ui.showToast('Otomatik kayıt kapalı. Verilerinizi JSON olarak dışa aktarın.', 'error');
            return false;
        }
        return this.write(this.snapshot());
    },

    // A single storage write avoids partly restored records when the browser quota is full.
    write(data) {
        try {
            localStorage.setItem(this.KEYS.records, JSON.stringify(data));
            return true;
        } catch {
            app.ui.showToast('Tarayıcıya kaydedilemedi. JSON yedeği alın ve boş alanı kontrol edin.', 'error');
            return false;
        }
    },

    replaceRecords(data) {
        if (!this.write(data)) return false;
        this.unreadable = false;
        clearTimeout(this.saveTimeout);
        this.saveTimeout = null;
        Object.assign(app.data, data);
        app.ui.updateModeUI();
        return true;
    },

    createBackup() {
        if (this.unreadable) return;
        try {
            const backups = this.getBackups();
            const data = this.snapshot();
            if (JSON.stringify(backups[0]?.data) === JSON.stringify(data)) return;
            backups.unshift({ timestamp: new Date().toISOString(), data });
            localStorage.setItem(this.KEYS.backups, JSON.stringify(backups.slice(0, 3)));
        } catch {
            app.ui.showToast('Otomatik yedek oluşturulamadı. Ayarlardan JSON yedeği indirebilirsiniz.', 'warning');
        }
    },

    getBackups() {
        try {
            const items = JSON.parse(localStorage.getItem(this.KEYS.backups) || '[]');
            return Array.isArray(items) ? items.filter(item => item?.data && typeof item.timestamp === 'string' && /^[0-9TZ:.\-]+$/.test(item.timestamp)) : [];
        } catch {
            return [];
        }
    },

    restoreBackup(timestamp) {
        const backup = this.getBackups().find(item => item.timestamp === timestamp);
        try {
            const records = this.readRecords(backup?.data);
            if (!this.replaceRecords(records)) return;
            app.render.settings();
            app.ui.showToast('Otomatik yedek geri yüklendi.', 'success');
        } catch {
            app.ui.showToast('Yedek bulunamadı veya geçersiz. Ayarları yeniden açın.', 'error');
        }
    },

    getStats() {
        try {
            const items = {};
            let total = 0;
            for (const [name, key] of Object.entries(this.KEYS)) {
                const size = new Blob([localStorage.getItem(key) || '']).size;
                items[name === 'records' ? 'Kayıtlar' : 'Yedekler'] = size;
                total += size;
            }
            return { items, total, totalKB: (total / 1024).toFixed(2),
                quotaUsed: ((total / (5 * 1024 * 1024)) * 100).toFixed(1) + '%' };
        } catch {
            return null;
        }
    }
});
