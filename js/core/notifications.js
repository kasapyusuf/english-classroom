/**
 * Notifications Module
 * Handles browser notifications for lesson reminders
 */
Object.assign(app, {
    notifications: {
        permission: 'default',
        scheduledReminders: [],

        async init() {
            // Check if notifications are supported
            if (!('Notification' in window)) {
                console.log('[Notifications] Not supported in this browser');
                return;
            }

            this.permission = Notification.permission;

            // Load scheduled reminders
            const saved = localStorage.getItem('englishClassroom_reminders');
            if (saved) {
                try {
                    const reminders = JSON.parse(saved);
                    if (!Array.isArray(reminders)) return;
                    this.scheduledReminders = reminders
                        .filter(item => item && typeof item.time === 'string')
                        .map(({ id, lessonId, day, time, minutesBefore, createdAt }) =>
                            ({ id, lessonId, day, time, minutesBefore, createdAt }));
                    if (reminders.some(item => item?.studentName)) this.save();
                    this.scheduleAll();
                } catch {
                    app.ui.showToast('Hatırlatıcılar okunamadı.', 'warning');
                }
            }
        },

        async requestPermission() {
            if (!('Notification' in window)) {
                app.ui.showToast('Tarayıcınız bildirimleri desteklemiyor', 'warning');
                return false;
            }

            try {
                const permission = await Notification.requestPermission();
                this.permission = permission;

                if (permission === 'granted') {
                    app.ui.showToast('Bildirimler aktif edildi', 'success');
                    return true;
                } else {
                    app.ui.showToast('Bildirim izni reddedildi', 'warning');
                    return false;
                }
            } catch (error) {
                console.error('[Notifications] Permission error:', error);
                return false;
            }
        },

        async send(title, body, tag = 'default') {
            if (this.permission !== 'granted') {
                const granted = await this.requestPermission();
                if (!granted) return;
            }

            try {
                // Use service worker if available
                if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
                    navigator.serviceWorker.controller.postMessage({
                        type: 'SHOW_NOTIFICATION',
                        title,
                        body,
                        tag
                    });
                } else {
                    // Fallback to direct notification
                    new Notification(title, {
                        body,
                        icon: '🎓',
                        tag,
                        requireInteraction: true
                    });
                }
            } catch (error) {
                console.error('[Notifications] Send error:', error);
            }
        },

        // Schedule a lesson reminder
        scheduleReminder(lessonId, studentName, day, time, minutesBefore = 15) {
            const reminder = {
                id: `reminder_${lessonId}`,
                lessonId,
                day,
                time,
                minutesBefore,
                createdAt: new Date().toISOString()
            };

            // Remove existing reminder for same lesson
            this.scheduledReminders = this.scheduledReminders.filter(r => r.lessonId !== lessonId);
            this.scheduledReminders.push(reminder);

            // Save and schedule
            this.save();
            this.scheduleOne(reminder);

            app.ui.showToast(`${studentName} dersi için hatırlatıcı ayarlandı`, 'success');
        },

        cancelReminder(lessonId) {
            this.scheduledReminders = this.scheduledReminders.filter(r => r.lessonId !== lessonId);
            this.save();
        },

        save() {
            localStorage.setItem('englishClassroom_reminders', JSON.stringify(this.scheduledReminders));
        },

        scheduleAll() {
            this.scheduledReminders.forEach(r => this.scheduleOne(r));
        },

        scheduleOne(reminder) {
            const now = new Date();
            const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
            const targetDayIndex = days.indexOf(reminder.day);

            if (targetDayIndex === -1) return;

            // Calculate next occurrence
            let targetDate = new Date();
            const currentDayIndex = now.getDay();
            let daysUntil = targetDayIndex - currentDayIndex;
            if (daysUntil < 0) daysUntil += 7;
            if (daysUntil === 0) {
                // Check if time has passed today
                const [hours, minutes] = reminder.time.split(':').map(Number);
                const lessonTime = new Date();
                lessonTime.setHours(hours, minutes, 0, 0);
                if (now > lessonTime) {
                    daysUntil = 7;
                }
            }

            targetDate.setDate(now.getDate() + daysUntil);
            const [hours, minutes] = reminder.time.split(':').map(Number);
            targetDate.setHours(hours, minutes - reminder.minutesBefore, 0, 0);

            const msUntil = targetDate.getTime() - now.getTime();

            if (msUntil > 0 && msUntil < 7 * 24 * 60 * 60 * 1000) { // Within a week
                setTimeout(() => {
                    if (!this.scheduledReminders.includes(reminder)) return;
                    this.send(
                        '📚 Ders Hatırlatması',
                        `Dersiniz ${reminder.minutesBefore} dakika sonra başlıyor!`,
                        reminder.id
                    );
                    // Reschedule for next week
                    this.scheduleOne(reminder);
                }, msUntil);
            }
        },

        // Get reminders count for UI
        getActiveCount() {
            return this.scheduledReminders.length;
        }
    }
});
