/**
 * Models Module
 * Handles data manipulation and business logic
 */
Object.assign(app.models, {
    logActivity(action, details, type = 'info') {
        if (!app.data.logs) app.data.logs = [];

        const log = {
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            action,
            details,
            type
        };

        // Keep logs limited to last 50 entries to prevent bloat
        app.data.logs.unshift(log);
        if (app.data.logs.length > 50) {
            app.data.logs = app.data.logs.slice(0, 50);
        }

        app.storage.save();
    },

    addStudent(name, ageGroup, notes) {
        if (!name || !name.trim()) {
            app.ui.showToast('Öğrenci adı boş olamaz!', 'warning');
            return null;
        }
        // Map ageGroup to default curriculum level
        const levelMap = {
            'kids': 'level1',      // 3-4 yaş
            'teens': 'level2',     // 4-5 yaş  
            'young_adults': 'level3' // 5-6 yaş
        };
        const newStudent = {
            id: crypto.randomUUID(),
            name,
            ageGroup,
            notes,
            joinedDate: new Date().toISOString(),
            curriculum: {
                level: levelMap[ageGroup] || 'level1',
                completedThemes: [],
                currentThemeIndex: 0
            }
        };
        app.data.students.push(newStudent);
        app.models.logActivity('Yeni Öğrenci', `${name} eklendi.`, 'success');
        app.storage.save();
        return newStudent;
    },

    deleteStudent(id) {
        app.data.students = app.data.students.filter(s => s.id !== id);
        app.storage.save();
    },

    addUnit(group, title) {
        if (!title || !title.trim()) {
            app.ui.showToast('Ünite başlığı boş olamaz!', 'warning');
            return null;
        }
        const newUnit = {
            id: crypto.randomUUID(),
            title,
            words: []
        };
        app.data.curriculum[group].push(newUnit);
        app.storage.save();
        return newUnit;
    },

    deleteUnit(group, unitId) {
        app.data.curriculum[group] = app.data.curriculum[group].filter(u => u.id !== unitId);
        app.storage.save();
    },

    addWord(group, unitId, { term, translation, hints = [] }) {
        if (!term || !translation) {
            app.ui.showToast('Kelime ve anlamı gereklidir!', 'warning');
            return;
        }
        const unit = app.data.curriculum[group].find(u => u.id === unitId);
        if (unit) {
            unit.words.push({
                id: crypto.randomUUID(),
                term,
                translation,
                hints
            });
            app.storage.save();
        }
    },

    deleteWord(group, unitId, wordId) {
        const unit = app.data.curriculum[group].find(u => u.id === unitId);
        if (unit) {
            unit.words = unit.words.filter(w => w.id !== wordId);
            app.storage.save();
        }
    },

    // Curriculum Progress Functions
    completeTheme(studentId, themeId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.curriculum.completedThemes.includes(themeId)) {
            student.curriculum.completedThemes.push(themeId);
            student.curriculum.currentThemeIndex++;
            app.storage.save();
        }
    },

    uncompleteTheme(studentId, themeId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        student.curriculum.completedThemes = student.curriculum.completedThemes.filter(t => t !== themeId);
        app.storage.save();
    },

    setStudentLevel(studentId, level) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        student.curriculum.level = level;
        student.curriculum.completedThemes = [];
        student.curriculum.currentThemeIndex = 0;
        app.storage.save();
    },

    getStudentProgress(studentId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return null;

        const level = student.curriculum.level;
        let themes = [];

        if (level === 'custom') {
            themes = app.data.curriculum['custom'] || [];
        } else {
            const group = level?.startsWith('year') ? 'muf1' : 'muf2';
            themes = CURRICULUM_DATA[group].levels[level]?.themes || [];
        }

        const completed = student.curriculum.completedThemes.length;
        const total = themes.length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

        return { completed, total, percentage, themes, level };
    },

    // Theme Notes & Attachments
    saveThemeNote(studentId, themeId, note) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.curriculum.themeNotes) {
            student.curriculum.themeNotes = {};
        }
        student.curriculum.themeNotes[themeId] = note;
        app.storage.save();
    },

    saveThemeAttachment(studentId, themeId, fileData) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.curriculum.themeAttachments) {
            student.curriculum.themeAttachments = {};
        }
        if (!student.curriculum.themeAttachments[themeId]) {
            student.curriculum.themeAttachments[themeId] = [];
        }
        student.curriculum.themeAttachments[themeId].push(fileData);
        app.storage.save();
    },

    deleteThemeAttachment(studentId, themeId, attachmentIndex) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (student.curriculum.themeAttachments && student.curriculum.themeAttachments[themeId]) {
            student.curriculum.themeAttachments[themeId].splice(attachmentIndex, 1);
            app.storage.save();
        }
    },

    getThemeNote(studentId, themeId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.curriculum || !student.curriculum.themeNotes) return '';
        return student.curriculum.themeNotes[themeId] || '';
    },

    getThemeAttachments(studentId, themeId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.curriculum || !student.curriculum.themeAttachments) return [];
        return student.curriculum.themeAttachments[themeId] || [];
    },

    toggleAttachmentComplete(studentId, themeId, attachmentId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.curriculum || !student.curriculum.themeAttachments) return;

        const attachments = student.curriculum.themeAttachments[themeId];
        if (!attachments) return;

        const attachment = attachments.find(a => a.id === attachmentId);
        if (attachment) {
            attachment.completed = !attachment.completed;
            app.storage.save();
        }
    },

    // Classroom Mode Functions
    addClass(name) {
        if (!name) return;
        const newClass = {
            id: crypto.randomUUID(),
            name,
            students: [],
            points: {} // studentId -> points
        };
        app.data.classes.push(newClass);
        app.storage.save();
    },

    addStudentToClass(classId, name) {
        const classObj = app.data.classes.find(c => c.id === classId);
        if (classObj) {
            const student = {
                id: crypto.randomUUID(),
                name,
                points: 0
            };
            classObj.students.push(student);
            app.storage.save();
        }
    },

    givePoint(classId, studentId, amount) {
        const classObj = app.data.classes.find(c => c.id === classId);
        if (classObj) {
            const student = classObj.students.find(s => s.id === studentId);
            if (student) {
                student.points = (student.points || 0) + amount;
                app.storage.save();
            }
        }
    },

    saveAttendance(classId, presentStudentIds) {
        const classObj = app.data.classes.find(c => c.id === classId);
        if (!classObj) return;

        const date = new Date().toLocaleDateString('tr-TR');
        let count = 0;

        // Store attendance directly on class students
        classObj.students.forEach(student => {
            // Initialize lessonLogs array if not exists
            if (!student.lessonLogs) student.lessonLogs = [];

            if (presentStudentIds.includes(student.id)) {
                // Add attendance log directly to class student
                student.lessonLogs.push({
                    topic: 'Günlük Yoklama',
                    note: `${date} tarihinde derse katıldı.`,
                    date: new Date().toISOString()
                });
                count++;
            }
        });

        app.storage.save();
        app.models.logActivity('Yoklama', `${classObj.name} sınıfı için yoklama alındı. (${count} öğrenci mevcut)`, 'success');
        app.ui.showToast(`${count} öğrenci için yoklama kaydedildi.`, 'success');
    },

    getAttendanceHistory(classId) {
        const cls = app.data.classes.find(c => c.id === classId);
        if (!cls) return [];

        const records = {};

        // Loop through class students and check their lessonLogs directly
        cls.students.forEach(student => {
            if (student.lessonLogs) {
                student.lessonLogs
                    .filter(log => log.topic === 'Günlük Yoklama')
                    .forEach(log => {
                        const dateMatch = log.note.match(/(\d{1,2}\.\d{1,2}\.\d{4})/);
                        if (!dateMatch) return;

                        const date = dateMatch[1];
                        if (!records[date]) {
                            records[date] = {
                                date: date,
                                present: [],
                                absent: []
                            };
                        }
                        records[date].present.push(student.name);
                    });
            }
        });

        // Mark students as absent if they're not in present list
        Object.keys(records).forEach(date => {
            const presentNames = records[date].present;
            cls.students.forEach(student => {
                if (!presentNames.includes(student.name)) {
                    records[date].absent.push(student.name);
                }
            });
        });

        // Convert to array and sort by date (newest first)
        return Object.values(records).sort((a, b) => {
            const partsA = a.date.split('.');
            const partsB = b.date.split('.');
            const dateA = new Date(partsA[2], partsA[1] - 1, partsA[0]);
            const dateB = new Date(partsB[2], partsB[1] - 1, partsB[0]);
            return dateB - dateA;
        });
    },

    // Schedule Functions
    addScheduleItem(item) {
        if (!app.data.schedule) app.data.schedule = [];
        app.data.schedule.push({
            id: crypto.randomUUID(),
            ...item
        });

        const studentName = item.studentName || 'Öğrenci';
        const day = item.day || 'Gün';
        app.models.logActivity('Ders Planlandı', `${studentName} için ${day} gününe ders eklendi.`, 'warning');
        app.storage.save();
    },

    deleteScheduleItem(id) {
        if (!app.data.schedule) return;
        app.data.schedule = app.data.schedule.filter(i => i.id !== id);
        app.storage.save();
    },

    togglePayment(id) {
        const item = app.data.schedule.find(i => i.id === id);
        if (item) {
            item.isPaid = !item.isPaid;

            // Auto-create or remove income transaction in financials
            if (!app.data.transactions) app.data.transactions = [];

            if (item.isPaid) {
                // Create income transaction when marked as paid
                const transactionId = `lesson-${item.id}`;

                // Check if transaction already exists
                const existingTx = app.data.transactions.find(t => t.linkedLessonId === item.id);
                if (!existingTx) {
                    app.data.transactions.push({
                        id: crypto.randomUUID(),
                        linkedLessonId: item.id,
                        type: 'income',
                        amount: parseFloat(item.price) || 0,
                        description: `Ders Ücreti: ${item.studentName || 'Öğrenci'} (${item.day} ${item.time})`,
                        category: 'Ders Ücreti',
                        date: new Date().toISOString(),
                        studentId: item.studentId || null,
                        source: 'schedule'
                    });

                    app.models.logActivity(
                        'Ders Ödemesi Alındı',
                        `${item.studentName} - ${item.price}₺`,
                        'success'
                    );
                }
            } else {
                // Remove linked transaction when unmarked
                const txIndex = app.data.transactions.findIndex(t => t.linkedLessonId === item.id);
                if (txIndex !== -1) {
                    app.data.transactions.splice(txIndex, 1);

                    app.models.logActivity(
                        'Ders Ödemesi İptal',
                        `${item.studentName} - ${item.price}₺`,
                        'warning'
                    );
                }
            }

            app.storage.save();
        }
    },

    // Classroom Schedule Functions (Sınıf Modu)
    addClassScheduleItem(item) {
        if (!app.data.classSchedule) app.data.classSchedule = [];
        app.data.classSchedule.push({
            id: crypto.randomUUID(),
            ...item
        });

        const className = item.className || 'Sınıf';
        const day = item.day || 'Gün';
        app.models.logActivity('Sınıf Dersi', `${className} için ${day} gününe ders eklendi.`, 'success');
        app.storage.save();
    },

    deleteClassScheduleItem(id) {
        if (!app.data.classSchedule) return;
        app.data.classSchedule = app.data.classSchedule.filter(i => i.id !== id);
        app.storage.save();
    },

    // Notes Functions
    addGeneralNote(note) {
        if (!app.data.generalNotes) app.data.generalNotes = [];
        app.data.generalNotes.push({
            id: crypto.randomUUID(),
            ...note,
            date: new Date().toISOString()
        });
        app.storage.save();
    },

    deleteGeneralNote(id) {
        app.data.generalNotes = app.data.generalNotes.filter(n => n.id !== id);
        app.storage.save();
    },

    toggleNoteComplete(id) {
        const note = app.data.generalNotes.find(n => n.id === id);
        if (note) {
            note.completed = !note.completed;
            note.completedDate = note.completed ? new Date().toISOString() : null;
            app.storage.save();
        }
    },

    // Transaction Functions
    addTransaction(transaction) {
        if (!app.data.transactions) app.data.transactions = [];
        app.data.transactions.push({
            id: crypto.randomUUID(),
            ...transaction
        });

        app.models.logActivity(
            transaction.type === 'income' ? 'Gelir Eklendi' : 'Gider Eklendi',
            `${transaction.description} (${transaction.amount} TL)`,
            transaction.type === 'income' ? 'success' : 'warning'
        );
        app.storage.save();
    },

    deleteTransaction(id) {
        if (!app.data.transactions) return;

        // Check if this transaction is linked to a lesson
        const transaction = app.data.transactions.find(t => t.id === id);
        if (transaction && transaction.linkedLessonId) {
            const lesson = app.data.schedule.find(i => i.id === transaction.linkedLessonId);
            if (lesson) {
                lesson.isPaid = false;
            }
        }

        app.data.transactions = app.data.transactions.filter(t => t.id !== id);
        app.storage.save();
    },

    // Student Payment Functions
    addStudentPayment(studentId, payment) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.payments) student.payments = [];
        student.payments.push({
            id: crypto.randomUUID(),
            ...payment
        });

        app.models.logActivity('Ödeme Alındı', `${student.name} ödeme yaptı: ${payment.amount} TL`, 'success');
        app.storage.save();
    },

    deleteStudentPayment(studentId, paymentId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.payments) return;

        student.payments = student.payments.filter(p => p.id !== paymentId);
        app.storage.save();
        app.models.logActivity('Ödeme Silindi', `${student.name} ödemesi silindi.`, 'warning');
    },

    // Homework Functions
    addHomework(studentId, homework) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.homework) student.homework = [];

        student.homework.push({
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            completed: false,
            ...homework
        });
        app.storage.save();
    },

    toggleHomework(studentId, homeworkId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.homework) return;

        const hw = student.homework.find(h => h.id === homeworkId);
        if (hw) {
            hw.completed = !hw.completed;
            app.storage.save();
        }
    },

    deleteHomework(studentId, homeworkId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.homework) return;

        student.homework = student.homework.filter(h => h.id !== homeworkId);
        app.storage.save();
    },

    // Lesson Logging
    addLessonLog(studentId, log) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.lessonLogs) student.lessonLogs = [];

        student.lessonLogs.push({
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            ...log
        });

        // Update package usage if applicable
        if (student.package && student.package.total > 0) {
            student.package.used = (student.package.used || 0) + 1;
        }

        app.models.logActivity('Ders İşlendi', `${student.name} ile ders yapıldı.`, 'info');
        app.storage.save();
    },

    updatePackage(studentId, packageData) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        student.package = {
            total: parseInt(packageData.total),
            price: parseFloat(packageData.price),
            used: 0,
            startDate: new Date().toISOString()
        };
        app.storage.save();
    },

    // Flashcards
    addFlashcard(studentId, card) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.flashcards) student.flashcards = [];
        student.flashcards.push({
            id: crypto.randomUUID(),
            ...card,
            box: 1, // Leapit method box 1
            nextReview: new Date().toISOString()
        });
        app.storage.save();
    },

    reviewFlashcard(studentId, cardId, success) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.flashcards) return;

        const card = student.flashcards.find(c => c.id === cardId);
        if (card) {
            if (success) {
                card.box = Math.min(card.box + 1, 5);
            } else {
                card.box = 1;
            }
            // Set next review date based on box (1 day, 3 days, 1 week, 2 weeks, 1 month)
            const delays = [1, 3, 7, 14, 30];
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + delays[card.box - 1]);
            card.nextReview = nextDate.toISOString();

            app.storage.save();
        }
    },

    deleteFlashcard(studentId, cardId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.flashcards) return;

        student.flashcards = student.flashcards.filter(c => c.id !== cardId);
        app.storage.save();
    },

    deleteLessonLog(studentId, logId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.lessonLogs) return;

        student.lessonLogs = student.lessonLogs.filter(l => l.id !== logId);
        app.storage.save();
    },

    // Materials Functions
    addMaterial(studentId, material) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.materials) student.materials = [];
        student.materials.push({
            id: crypto.randomUUID(),
            dateAdded: new Date().toISOString(),
            ...material
        });
        app.storage.save();
    },

    deleteMaterial(studentId, materialId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.materials) return;

        student.materials = student.materials.filter(m => m.id !== materialId);
        app.storage.save();
    },

    // Exam Functions
    addExam(studentId, exam) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (!student.exams) student.exams = [];
        student.exams.push({
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            ...exam
        });
        app.models.logActivity('Deneme Kaydedildi', `${student.name} için deneme sonucu eklendi.`, 'info');
        app.storage.save();
    },

    deleteExam(studentId, examId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.exams) return;

        student.exams = student.exams.filter(e => e.id !== examId);
        app.storage.save();
    },

    // Export/Import/Reset
    exportData() {
        try {
            const exportObj = {
                version: '1.3',
                exportDate: new Date().toISOString(),
                data: app.storage.snapshot()
            };

            const dataStr = JSON.stringify(exportObj, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `english-classroom-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            app.ui.showToast('Yedek başarıyla indirildi!', 'success');
        } catch (error) {
            console.error('Export error:', error);
            app.ui.showToast('Yedekleme sırasında hata oluştu.', 'error');
        }
    },

    async importData(input) {
        const file = input.files[0];
        if (!file) return;
        input.value = '';
        let records;
        let date;
        try {
            if (!file.size || file.size > 12 * 1024 * 1024) throw new Error('Invalid backup size');
            const backup = JSON.parse(await file.text());
            records = app.storage.readRecords(backup.data);
            date = new Date(backup.exportDate);
        } catch {
            app.ui.showToast('Yedek dosyası geçersiz. Mevcut kayıtlar değiştirilmedi.', 'error');
            return;
        }

        const summary = records.students.length + ' öğrenci, ' + records.classes.length + ' sınıf, '
            + records.generalNotes.length + ' not ve ' + records.transactions.length + ' işlem';
        const confirmed = await app.ui.showConfirm(
            'Yedeği geri yükle',
            (Number.isFinite(date.getTime()) ? date.toLocaleDateString('tr-TR') + ' tarihli yedek ' : 'Yedek ')
            + summary + ' içeriyor. Mevcut kayıtlarınız bu yedekle değiştirilsin mi?'
        );
        if (!confirmed || !app.storage.replaceRecords(records)) return;
        app.render.settings();
        app.ui.showToast('Yedek geri yüklendi.', 'success');
    },

    async factoryReset() {
        const confirmed = await app.ui.showConfirm(
            '⚠️ Fabrika Ayarlarına Dön',
            'DİKKAT: Bu işlem TÜM verilerinizi kalıcı olarak silecek!\n\n• Tüm öğrenciler\n• Tüm ders kayıtları\n• Tüm finansal veriler\n• Tüm notlar ve ayarlar\n\nBu işlem geri alınamaz. Devam etmek istiyor musunuz?'
        );

        if (!confirmed) return;

        // Double confirmation for safety
        const doubleConfirm = await app.ui.showConfirm(
            '🔴 Son Onay',
            'Emin misiniz? Tüm veriler silinecek ve geri getirilemeyecek!'
        );

        if (!doubleConfirm) return;

        try {
            clearTimeout(app.storage.saveTimeout);
            app.storage.saveTimeout = null;
            clearInterval(app.storage.backupIntervalId);
            for (const key of Object.keys(localStorage)) {
                if (key.startsWith('englishClassroom_')) localStorage.removeItem(key);
            }
            window.location.reload();
        } catch (error) {
            console.error('Factory reset error:', error);
            app.ui.showToast('Sıfırlama sırasında hata oluştu.', 'error');
        }
    }
});
