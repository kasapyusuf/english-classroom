/**
 * UI Module
 * Handles shared UI components and interactions
 */
Object.assign(app.ui, {
    currentView: 'dashboard',
    activeStudentTab: 'curriculum',

    init() {
        // Setup global event listeners
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                app.ui.closeModal();
                const overlay = document.getElementById('sidebar-overlay');
                if (overlay && overlay.classList.contains('active')) {
                    app.ui.toggleSidebar();
                }
            }
        });

        // Mobile Sidebar Toggle
        const toggleBtn = document.getElementById('sidebar-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                app.ui.toggleSidebar();
            });
        }
    },

    // --- Navigation ---
    switchView(viewName) {
        // Close sidebar on mobile when switching views
        if (window.innerWidth <= 768) {
            const sidebar = document.querySelector('.sidebar');
            if (sidebar && sidebar.classList.contains('active')) {
                app.ui.toggleSidebar();
            }
        }

        app.ui.currentView = viewName;

        const container = document.getElementById('view-container');
        const title = document.getElementById('page-title');

        // Reset scroll
        container.scrollTop = 0;

        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('active');
            if (el.dataset.view === viewName) el.classList.add('active');
        });

        // Update Title
        const request = app.data.currentMode === 'classroom' ? 'Sınıf Yönetimi' : 'Öğrenci Takip Sistemi';
        const titles = {
            'dashboard': 'Genel Bakış',
            'students': 'Öğrenciler',
            'curriculum': 'Müfredat',
            'classroom-dashboard': 'Sınıf Paneli',
            'classes': 'Sınıflarım',
            'random-picker': 'Sınıf Araçları',
            'student-progress': 'Öğrenci Detayı',
            'schedule': 'Ders Programı',
            'classSchedule': 'Haftalık Program',
            'financials': 'Gelir/Gider',
            'notes': 'Notlar',
            'settings': 'Ayarlar'
        };
        if (title) title.textContent = titles[viewName] || request;

        // Normalize viewName for render function (kebab-case to camelCase)
        // e.g., 'classroom-dashboard' -> 'classroomDashboard'
        const renderMethod = viewName.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

        // Render View with error handling
        try {
            if (app.render[renderMethod]) {
                app.render[renderMethod]();
            } else if (app.render[viewName]) {
                app.render[viewName]();
            } else {
                container.innerHTML = `<div class="error-view" style="padding: 2rem; text-align: center; color: #ef4444;">Sayfa bulunamadı: ${viewName}</div>`;
            }
        } catch (error) {
            console.error('View render error:', error);
            container.innerHTML = `<div class="error-view" style="padding: 2rem; text-align: center; color: #ef4444;"><i class="fa-solid fa-exclamation-triangle"></i> Sayfa yüklenirken hata oluştu. Lütfen sayfayı yenileyin.</div>`;
        }
    },

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.getElementById('sidebar-overlay');
        if (sidebar && overlay) {
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
        }
    },

    switchMode(mode) {
        app.data.currentMode = mode;
        app.storage.save();
        app.ui.updateModeUI();

        // Redirect to appropriate dashboard
        if (mode === 'classroom') {
            app.ui.switchView('classroom-dashboard');
        } else {
            app.ui.switchView('dashboard');
        }
    },

    toggleMode() {
        const nextMode = app.data.currentMode === 'classroom' ? 'tracking' : 'classroom';
        app.ui.switchMode(nextMode);
    },

    updateModeUI() {
        const isClassroom = app.data.currentMode === 'classroom';
        const trackingNav = document.getElementById('tracking-nav');
        const classroomNav = document.getElementById('classroom-nav');
        const modeText = document.getElementById('mode-text');
        const logoText = document.querySelector('.logo h1');

        if (trackingNav) trackingNav.style.display = isClassroom ? 'none' : 'flex';
        if (classroomNav) classroomNav.style.display = isClassroom ? 'flex' : 'none';
        if (modeText) modeText.textContent = isClassroom ? "👨‍🏫 Özel Ders Moduna Geç" : "⭐ Sınıf Moduna Geç";
        if (logoText) logoText.textContent = isClassroom ? 'Sınıf Modu' : 'English Classroom';

        document.title = isClassroom ? 'English Classroom - Sınıf Yönetimi' : 'English Classroom - Öğrenci Takip Sistemi';
    },

    // --- Modals ---
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            // Focus first input
            const input = modal.querySelector('input');
            if (input) input.focus();
        }
    },

    closeModal() {
        document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    },

    // --- Toast Notification ---
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast-notification ${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fa-solid ${type === 'success' ? 'fa-circle-check' :
                type === 'error' ? 'fa-circle-exclamation' :
                    type === 'warning' ? 'fa-triangle-exclamation' :
                        'fa-circle-info'}"></i>
                <span>${app.utils.escapeHtml(message)}</span>
            </div>
        `;

        container.appendChild(toast);

        // Trigger animation
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        // Auto hide
        setTimeout(() => {
            toast.classList.add('hiding');
            toast.addEventListener('transitionend', () => {
                toast.remove();
            });
        }, 3000);
    },

    // --- Custom Modal Handlers (Async) ---
    promptResolver: null,
    confirmResolver: null,

    showCustomPrompt(title, message, defaultValue = '', secret = false) {
        return new Promise((resolve) => {
            app.ui.promptResolver = resolve;

            document.getElementById('prompt-title').textContent = title;
            document.getElementById('prompt-message').textContent = message;

            const input = document.getElementById('prompt-input');
            input.type = secret ? 'password' : 'text';
            input.autocomplete = secret ? 'new-password' : 'off';
            input.value = defaultValue;

            app.ui.openModal('custom-prompt-modal');
            input.focus();

            // Handle Enter key in prompt input
            input.onkeydown = (e) => {
                if (e.key === 'Enter') app.ui.confirmCustomPrompt();
            };
        });
    },

    confirmCustomPrompt() {
        const value = document.getElementById('prompt-input').value;
        document.getElementById('prompt-input').value = '';
        if (app.ui.promptResolver) {
            app.ui.promptResolver(value);
            app.ui.promptResolver = null;
        }
        app.ui.closeModal();
    },

    closeCustomPrompt() {
        document.getElementById('prompt-input').value = '';
        if (app.ui.promptResolver) {
            app.ui.promptResolver(null);
            app.ui.promptResolver = null;
        }
        app.ui.closeModal();
    },

    showCustomConfirm(title, message) {
        if (message === undefined) [title, message] = ['Onay', title];
        return new Promise((resolve) => {
            app.ui.confirmResolver = resolve;

            document.getElementById('confirm-title').textContent = title;
            document.getElementById('confirm-message').textContent = message;

            app.ui.openModal('custom-confirm-modal');
        });
    },

    resolveCustomConfirm(result) {
        if (app.ui.confirmResolver) {
            app.ui.confirmResolver(result);
            app.ui.confirmResolver = null;
        }
        app.ui.closeModal();
    },

    // --- Compatible Wrappers ---
    async showConfirm(title, message) {
        return await app.ui.showCustomConfirm(title, message);
    },

    // --- Prompts (Refactored to Async) ---
    async addUnitPrompt(group) {
        const title = await app.ui.showCustomPrompt('Yeni Ünite', 'Ünite başlığını giriniz:');
        if (title) {
            app.models.addUnit(group, title);
            app.render.curriculum();
        }
    },

    async editPackagePrompt(studentId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        const currentTotal = student.package ? student.package.total : '';
        const currentPrice = student.package ? student.package.price : '';

        const total = await app.ui.showCustomPrompt('Paket Düzenle', 'Paket Ders Sayısı:', currentTotal);
        if (total === null) return;

        const price = await app.ui.showCustomPrompt('Paket Düzenle', 'Paket Ücreti (TL):', currentPrice);
        if (price === null) return;

        if (total && price) {
            app.models.updatePackage(studentId, { total, price });
            app.render.studentProgress();
        }
    },

    addSchedulePrompt() {
        // Reset form
        this.selectedScheduleDay = null;
        document.querySelectorAll('.day-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById('schedule-time').value = '';
        document.getElementById('schedule-price').value = '';

        // Populate students dropdown
        const studentSelect = document.getElementById('schedule-student');
        const students = app.data.students || [];
        studentSelect.innerHTML = '<option value="">Öğrenci seçin...</option>' +
            students.map(s => `<option value="${s.id}" data-price="${app.utils.escapeHtml(s.package ? s.package.price : 0)}">${app.utils.escapeHtml(s.name)}</option>`).join('');

        // Auto-fill price when student selected
        studentSelect.onchange = function () {
            const option = this.options[this.selectedIndex];
            const price = option.dataset.price;
            if (price && price !== '0') {
                document.getElementById('schedule-price').value = price;
            }
        };

        app.ui.openModal('scheduleModal');
    },

    selectedScheduleDay: null,

    selectDay(day) {
        this.selectedScheduleDay = day;
        document.querySelectorAll('.day-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.day-btn[data-day="${day}"]`).classList.add('active');
    },

    saveScheduleItem() {
        if (!this.selectedScheduleDay) {
            app.ui.showToast('Lütfen bir gün seçin.', 'warning');
            return;
        }

        const time = document.getElementById('schedule-time').value;
        const studentId = document.getElementById('schedule-student').value;
        const price = document.getElementById('schedule-price').value;

        if (!time) {
            app.ui.showToast('Lütfen saat girin.', 'warning');
            return;
        }

        if (!studentId) {
            app.ui.showToast('Lütfen öğrenci seçin.', 'warning');
            return;
        }

        const student = app.data.students.find(s => s.id === studentId);

        app.models.addScheduleItem({
            day: this.selectedScheduleDay,
            time: time,
            studentId: studentId,
            price: price || 0,
            studentName: student ? student.name : 'Öğrenci'
        });

        app.ui.closeModal('scheduleModal');
        app.render.schedule();
        app.ui.showToast('Ders başarıyla eklendi!', 'success');
    },

    // === Classroom Schedule Functions ===
    addClassSchedulePrompt() {
        // Reset form
        this.selectedClassScheduleDay = null;
        document.querySelectorAll('.class-day').forEach(btn => btn.classList.remove('active'));
        document.getElementById('class-schedule-time').value = '';
        document.getElementById('class-schedule-subject').value = '';
        document.getElementById('class-schedule-topic').value = '';

        // Populate classes dropdown
        const classSelect = document.getElementById('class-schedule-class');
        const classes = app.data.classes || [];
        classSelect.innerHTML = '<option value="">Sınıf seçin...</option>' +
            classes.map(c => `<option value="${c.id}">${app.utils.escapeHtml(c.name)}</option>`).join('');

        app.ui.openModal('classScheduleModal');
    },

    selectedClassScheduleDay: null,

    selectClassDay(day) {
        this.selectedClassScheduleDay = day;
        document.querySelectorAll('.class-day').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.class-day[data-day="${day}"]`).classList.add('active');
    },

    saveClassScheduleItem() {
        if (!this.selectedClassScheduleDay) {
            app.ui.showToast('Lütfen bir gün seçin.', 'warning');
            return;
        }

        const time = document.getElementById('class-schedule-time').value;
        const classId = document.getElementById('class-schedule-class').value;
        const subject = document.getElementById('class-schedule-subject').value.trim();
        const topic = document.getElementById('class-schedule-topic').value.trim();

        if (!time || !classId || !subject) {
            app.ui.showToast('Lütfen tüm zorunlu alanları doldurun.', 'warning');
            return;
        }

        const classObj = app.data.classes.find(c => c.id === classId);

        app.models.addClassScheduleItem({
            day: this.selectedClassScheduleDay,
            time: time,
            classId: classId,
            className: classObj ? classObj.name : 'Sınıf',
            subject: subject,
            topic: topic
        });

        app.ui.closeModal('classScheduleModal');
        app.render.classSchedule();
        app.ui.showToast('Ders başarıyla eklendi!', 'success');
    },

    // === Transaction Functions ===
    addTransactionPrompt(type) {
        const modal = document.getElementById('transactionModal');
        const title = document.getElementById('transactionModalTitle');
        const typeInput = document.getElementById('transaction-type');
        const submitBtn = document.getElementById('transaction-submit-btn');
        const catSelect = document.getElementById('transaction-category');
        const studentGroup = document.getElementById('student-select-group');
        const studentSelect = document.getElementById('transaction-student');

        // Reset form
        document.getElementById('transaction-amount').value = '';
        document.getElementById('transaction-description').value = '';
        document.getElementById('transaction-date').value = new Date().toISOString().substring(0, 10);

        typeInput.value = type;

        if (type === 'income') {
            title.textContent = 'Gelir Ekle';
            title.innerHTML = '<i class="fa-solid fa-arrow-down" style="color:#16a34a;"></i> Gelir Ekle';
            submitBtn.style.background = '#16a34a';
            document.getElementById('transaction-description').placeholder = 'Örn: Ocak Ayı Ödemesi, Kitap Satışı';

            // Categories for Income (Education Focused)
            const categories = [
                'Ders Ücreti',
                'Kaynak Kitap Satışı',
                'Materyal/Fotokopi Ücreti',
                'Danışmanlık Geliri',
                'Diğer Gelirler'
            ];
            catSelect.innerHTML = categories.map(c => `<option value="${c}">${c}</option>`).join('');

            // Show student select logic
            studentGroup.style.display = 'block';
            const students = app.data.students || [];
            studentSelect.innerHTML = '<option value="">Öğrenci Seçin (Opsiyonel)</option>' +
                students.map(s => `<option value="${s.id}">${app.utils.escapeHtml(s.name)}</option>`).join('');

        } else {
            title.textContent = 'Gider Ekle';
            title.innerHTML = '<i class="fa-solid fa-arrow-up" style="color:#ef4444;"></i> Gider Ekle';
            submitBtn.style.background = '#ef4444';
            document.getElementById('transaction-description').placeholder = 'Örn: Fotokopi kağıdı, Whiteboard kalemleri';

            // Categories for Expense (Education Focused)
            const categories = [
                'Kırtasiye ve Ofis',
                'Eğitim Materyalleri (Kitap/Kart)',
                'Fotokopi ve Baskı',
                'Dijital Abonelikler (Zoom/App)',
                'Derslik İkramları (Çay/Kahve)',
                'Temizlik ve Hijyen',
                'Demirbaş',
                'Reklam ve Tanıtım',
                'Kira/Fatura',
                'Diğer Giderler'
            ];
            catSelect.innerHTML = categories.map(c => `<option value="${c}">${c}</option>`).join('');

            // Hide student select
            studentGroup.style.display = 'none';
        }

        app.ui.openModal('transactionModal');
    },

    saveTransaction() {
        const type = document.getElementById('transaction-type').value;
        const amount = parseFloat(document.getElementById('transaction-amount').value);
        const description = document.getElementById('transaction-description').value.trim();
        const category = document.getElementById('transaction-category').value;
        const date = document.getElementById('transaction-date').value;
        const studentId = document.getElementById('transaction-student').value;

        if (!amount || !description || !date) {
            app.ui.showToast('Lütfen tüm zorunlu alanları doldurun.', 'warning');
            return;
        }

        if (type === 'income' && studentId) {
            // If student is selected, save as student payment
            app.models.addStudentPayment(studentId, {
                amount,
                date,
                type: category, // Use category as payment type
                note: description
            });
        } else {
            // Otherwise save as general transaction
            app.models.addTransaction({
                type,
                amount,
                description,
                category,
                date
            });
        }

        app.ui.closeModal('transactionModal');
        app.render.financials();
        app.ui.showToast(`${type === 'income' ? 'Gelir' : 'Gider'} başarıyla eklendi!`, 'success');
    },

    async addClassPrompt() {
        const name = await app.ui.showCustomPrompt('Sınıf Ekle', 'Sınıf Adı:');
        if (name) {
            app.models.addClass(name);
            // Refresh the current view, assuming we are on classes view
            if (app.ui.currentView === 'classes') {
                app.render.classes();
            } else {
                app.render.classroomDashboard();
            }
        }
    },

    async addStudentToClassPrompt(classId) {
        const name = await app.ui.showCustomPrompt('Öğrenci Ekle', 'Öğrenci Adı Adı Soyadı:');
        if (name) {
            app.models.addStudentToClass(classId, name);
            app.render.classDetail(classId);
            app.ui.showToast('Öğrenci sınıfa eklendi', 'success');
        }
    },

    addGeneralNotePrompt() {
        // Reset form
        document.getElementById('note-title').value = '';
        document.getElementById('note-content').value = '';
        this.selectedNoteColor = 'yellow';
        document.querySelectorAll('.color-option').forEach(btn => btn.classList.remove('active'));
        document.querySelector('.color-option[data-color="yellow"]').classList.add('active');

        app.ui.openModal('noteModal');
    },

    selectedNoteColor: 'yellow',

    selectNoteColor(color) {
        this.selectedNoteColor = color;
        document.querySelectorAll('.color-option').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`.color-option[data-color="${color}"]`).classList.add('active');
    },

    saveNote() {
        const title = document.getElementById('note-title').value.trim();
        const content = document.getElementById('note-content').value.trim();

        if (!title || !content) {
            app.ui.showToast('Başlık ve içerik gereklidir.', 'warning');
            return;
        }

        app.models.addGeneralNote({
            title,
            content,
            color: this.selectedNoteColor
        });

        app.ui.closeModal('noteModal');
        app.render.notes();
        app.ui.showToast('Not başarıyla eklendi!', 'success');
    },

    async addHomeworkPrompt(studentId) {
        const title = await app.ui.showCustomPrompt('Yeni Ödev', 'Ödev başlığını giriniz:');
        if (!title) return;

        app.models.addHomework(studentId, { title, dateAssigned: new Date().toISOString() });
        app.render.studentProgress();
    },

    async addThemeAttachmentPrompt(studentId, themeId) {
        const title = await app.ui.showCustomPrompt('Materyal Ekle', 'Başlık:');
        if (!title) return;

        const url = await app.ui.showCustomPrompt('Materyal Ekle', 'Link/URL:');
        if (!url) return;
        if (!app.utils.materialUrl(url)) {
            app.ui.showToast('Geçerli bir HTTP veya HTTPS bağlantısı girin.', 'warning');
            return;
        }

        app.models.saveThemeAttachment(studentId, themeId, {
            id: crypto.randomUUID(),
            title,
            url,
            type: 'link',
            date: new Date().toISOString(),
            completed: false
        });
        app.render.studentProgress();
    },

    // === Student Detail Tab Modal Handlers ===

    // Homework Modal
    addHomeworkPrompt(studentId) {
        document.getElementById('homework-student-id').value = studentId;
        document.getElementById('homework-title').value = '';
        document.getElementById('homework-description').value = '';
        document.getElementById('homework-due-date').value = '';
        document.getElementById('homework-priority').value = 'normal';
        document.getElementById('homework-unit').value = '';
        app.ui.openModal('homeworkModal');
    },

    saveHomework() {
        const studentId = document.getElementById('homework-student-id').value;
        const title = document.getElementById('homework-title').value.trim();
        const description = document.getElementById('homework-description').value.trim();
        const dueDate = document.getElementById('homework-due-date').value;
        const priority = document.getElementById('homework-priority').value;
        const unit = document.getElementById('homework-unit').value.trim();

        if (!title) {
            app.ui.showToast('Ödev başlığı gereklidir!', 'warning');
            return;
        }

        app.models.addHomework(studentId, {
            title,
            description,
            dueDate,
            priority,
            unit,
            dateAssigned: new Date().toISOString()
        });

        app.ui.closeModal('homeworkModal');
        app.ui.showToast('Ödev başarıyla eklendi!', 'success');
        app.render.studentProgress();
    },

    // Lesson Log Modal
    addLessonLogPrompt(studentId) {
        document.getElementById('lesson-student-id').value = studentId;
        document.getElementById('lesson-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('lesson-duration').value = '45';
        document.getElementById('lesson-topic').value = '';
        document.getElementById('lesson-words').value = '';
        document.getElementById('lesson-notes').value = '';
        document.getElementById('lesson-parent-note').value = '';

        // Reset checkboxes
        document.querySelectorAll('.activity-checkboxes input[type="checkbox"]').forEach(cb => cb.checked = false);

        app.ui.openModal('lessonLogModal');
    },

    saveLessonLog() {
        const studentId = document.getElementById('lesson-student-id').value;
        const date = document.getElementById('lesson-date').value;
        const duration = parseInt(document.getElementById('lesson-duration').value) || 45;
        const topic = document.getElementById('lesson-topic').value.trim();
        const wordsStr = document.getElementById('lesson-words').value.trim();
        const notes = document.getElementById('lesson-notes').value.trim();
        const parentNote = document.getElementById('lesson-parent-note').value.trim();

        // Get activities
        const activities = [];
        document.querySelectorAll('.activity-checkboxes input[type="checkbox"]:checked').forEach(cb => {
            activities.push(cb.value);
        });

        const wordsLearned = wordsStr ? wordsStr.split(',').map(w => w.trim()).filter(w => w) : [];

        if (!topic) {
            app.ui.showToast('İşlenen konu gereklidir!', 'warning');
            return;
        }

        app.models.addLessonLog(studentId, {
            date: date || new Date().toISOString(),
            duration,
            topic,
            wordsLearned,
            activities,
            note: notes,
            parentNote
        });

        app.ui.closeModal('lessonLogModal');
        app.ui.showToast('Ders kaydı başarıyla eklendi!', 'success');
        app.render.studentProgress();
    },

    // Material Modal
    addMaterialPrompt(studentId) {
        document.getElementById('material-student-id').value = studentId;
        document.getElementById('material-title').value = '';
        document.getElementById('material-type').value = 'worksheet';
        document.getElementById('material-url').value = '';
        document.getElementById('material-description').value = '';
        document.getElementById('material-unit').value = '';
        app.ui.openModal('materialModal');
    },

    saveMaterial() {
        const studentId = document.getElementById('material-student-id').value;
        const title = document.getElementById('material-title').value.trim();
        const type = document.getElementById('material-type').value;
        const url = document.getElementById('material-url').value.trim();
        const description = document.getElementById('material-description').value.trim();
        const unit = document.getElementById('material-unit').value.trim();

        if (!title) {
            app.ui.showToast('Materyal adı gereklidir!', 'warning');
            return;
        }

        if (url && !app.utils.materialUrl(url)) {
            app.ui.showToast('Geçerli bir HTTP veya HTTPS bağlantısı girin.', 'warning');
            return;
        }

        app.models.addMaterial(studentId, {
            title,
            type,
            url,
            description,
            unit
        });

        app.ui.closeModal('materialModal');
        app.ui.showToast('Materyal başarıyla eklendi!', 'success');
        app.render.studentProgress();
    },

    // Exam Modal
    addExamPrompt(studentId) {
        document.getElementById('exam-student-id').value = studentId;
        document.getElementById('exam-title').value = '';
        document.getElementById('exam-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('exam-type').value = 'quiz';
        document.getElementById('exam-total-questions').value = '';
        document.getElementById('exam-correct-answers').value = '';
        document.getElementById('exam-score').value = '';
        document.getElementById('exam-weak-topics').value = '';
        document.getElementById('exam-notes').value = '';
        app.ui.openModal('examModal');
    },

    saveExam() {
        const studentId = document.getElementById('exam-student-id').value;
        const title = document.getElementById('exam-title').value.trim();
        const date = document.getElementById('exam-date').value;
        const examType = document.getElementById('exam-type').value;
        const totalQuestions = parseInt(document.getElementById('exam-total-questions').value) || null;
        const correctAnswers = parseInt(document.getElementById('exam-correct-answers').value) || null;
        const score = parseInt(document.getElementById('exam-score').value);
        const weakTopicsStr = document.getElementById('exam-weak-topics').value.trim();
        const notes = document.getElementById('exam-notes').value.trim();

        const weakTopics = weakTopicsStr ? weakTopicsStr.split(',').map(t => t.trim()).filter(t => t) : [];

        if (!title || isNaN(score)) {
            app.ui.showToast('Sınav adı ve puan gereklidir!', 'warning');
            return;
        }

        if (score < 0 || score > 100) {
            app.ui.showToast('Puan 0-100 arasında olmalıdır!', 'warning');
            return;
        }

        app.models.addExam(studentId, {
            title,
            date: date || new Date().toISOString(),
            examType,
            totalQuestions,
            correctAnswers,
            score,
            weakTopics,
            notes
        });

        app.ui.closeModal('examModal');
        app.ui.showToast('Sınav sonucu başarıyla kaydedildi!', 'success');
        app.render.studentProgress();
    },

    // Flashcard Modal
    addFlashcardPrompt(studentId) {
        document.getElementById('flashcard-student-id').value = studentId;
        document.getElementById('flashcard-term').value = '';
        document.getElementById('flashcard-translation').value = '';
        document.getElementById('flashcard-example').value = '';
        document.getElementById('flashcard-category').value = '';
        app.ui.openModal('flashcardModal');
    },

    saveFlashcard() {
        const studentId = document.getElementById('flashcard-student-id').value;
        const term = document.getElementById('flashcard-term').value.trim();
        const translation = document.getElementById('flashcard-translation').value.trim();
        const example = document.getElementById('flashcard-example').value.trim();
        const category = document.getElementById('flashcard-category').value;

        if (!term || !translation) {
            app.ui.showToast('Kelime ve anlamı gereklidir!', 'warning');
            return;
        }

        app.models.addFlashcard(studentId, {
            term,
            translation,
            example,
            category
        });

        app.ui.closeModal('flashcardModal');
        app.ui.showToast('Kelime kartı başarıyla eklendi!', 'success');
        app.render.studentProgress();
    },

    startFlashcardReview(studentId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student || !student.flashcards) return;

        const todayCards = student.flashcards.filter(c => new Date(c.nextReview) <= new Date());
        if (todayCards.length === 0) {
            app.ui.showToast('Bugün tekrar edilecek kart yok!', 'info');
            return;
        }

        // Store review state
        app.data.flashcardReview = {
            studentId,
            cards: [...todayCards],
            currentIndex: 0,
            showAnswer: false
        };

        this.renderFlashcardReview();
    },

    renderFlashcardReview() {
        const review = app.data.flashcardReview;
        if (!review) return;

        const card = review.cards[review.currentIndex];
        const remaining = review.cards.length - review.currentIndex;

        const container = document.getElementById('view-container');
        container.innerHTML = `
            <div class="flashcard-review-container" style="max-width: 600px; margin: 0 auto; padding: 2rem; text-align: center;">
                <div style="margin-bottom: 1.5rem;">
                    <span style="background: var(--primary-light); color: var(--primary); padding: 0.5rem 1rem; border-radius: 20px; font-weight: 600;">
                        ${review.currentIndex + 1} / ${review.cards.length}
                    </span>
                    <span style="margin-left: 1rem; color: #6b7280;">${remaining} kart kaldı</span>
                </div>

                <div class="flashcard-display" data-click="toggleFlashcardAnswer" style="
                    background: white;
                    padding: 3rem 2rem;
                    border-radius: var(--radius-lg);
                    box-shadow: 0 10px 40px rgba(0,0,0,0.1);
                    cursor: pointer;
                    min-height: 200px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    transition: transform 0.3s ease;
                ">
                    <h2 style="font-size: 2.5rem; margin: 0; color: var(--text-main);">${app.utils.escapeHtml(card.term)}</h2>
                    ${review.showAnswer ? `
                        <div style="margin-top: 2rem; padding-top: 2rem; border-top: 2px dashed #e5e7eb; width: 100%;">
                            <p style="font-size: 1.8rem; color: var(--primary); margin: 0;">${app.utils.escapeHtml(card.translation)}</p>
                        </div>
                    ` : `
                        <p style="color: #9ca3af; margin-top: 2rem; font-size: 0.9rem;">
                            <i class="fa-solid fa-hand-pointer"></i> Cevabı görmek için tıklayın
                        </p>
                    `}
                </div>

                ${review.showAnswer ? `
                    <div style="display: flex; gap: 1rem; margin-top: 2rem; justify-content: center;">
                        <button data-click="markCardIncorrect" style="
                            flex: 1;
                            max-width: 200px;
                            padding: 1rem 2rem;
                            background: #fee2e2;
                            color: #dc2626;
                            border: none;
                            border-radius: var(--radius-md);
                            font-weight: 600;
                            font-size: 1rem;
                            cursor: pointer;
                        ">
                            <i class="fa-solid fa-xmark"></i> Bilmedim
                        </button>
                        <button data-click="markCardCorrect" style="
                            flex: 1;
                            max-width: 200px;
                            padding: 1rem 2rem;
                            background: #d1fae5;
                            color: #059669;
                            border: none;
                            border-radius: var(--radius-md);
                            font-weight: 600;
                            font-size: 1rem;
                            cursor: pointer;
                        ">
                            <i class="fa-solid fa-check"></i> Bildim
                        </button>
                    </div>
                ` : ''}

                <button data-click="showReview" data-click-args="${app.utils.escapeHtml(JSON.stringify([review.studentId]))}" style="
                    margin-top: 2rem;
                    background: none;
                    border: none;
                    color: #6b7280;
                    cursor: pointer;
                    font-size: 0.9rem;
                ">
                    <i class="fa-solid fa-arrow-left"></i> Geri Dön
                </button>
            </div>
        `;
    },

    toggleFlashcardAnswer() {
        if (!app.data.flashcardReview) return;
        app.data.flashcardReview.showAnswer = true;
        this.renderFlashcardReview();
    },

    reviewCardResult(success) {
        const review = app.data.flashcardReview;
        if (!review) return;

        const card = review.cards[review.currentIndex];
        app.models.reviewFlashcard(review.studentId, card.id, success);

        // Move to next card or finish
        review.currentIndex++;
        review.showAnswer = false;

        if (review.currentIndex >= review.cards.length) {
            // Finished review
            app.ui.showToast('Tebrikler! Tüm kartları tamamladınız!', 'success');
            app.data.currentStudentId = review.studentId;
            app.ui.activeStudentTab = 'flashcards';
            app.data.flashcardReview = null;
            app.render.studentProgress();
        } else {
            this.renderFlashcardReview();
        }
    },

    // --- Specific Tab Logic ---
    switchCurriculumTab(tab) {
        app.data.curriculumTab = tab;
        app.render.curriculum();
    },

    selectMuf(muf) {
        app.data.selectedMuf = muf;
        app.data.selectedLevel = muf === 'muf2' ? 'level1' : 'year5';
        app.render.curriculum();
    },

    selectLevel(level) {
        app.data.selectedLevel = level;
        app.render.curriculum();
    },

    expandTheme(themeId) {
        if (app.data.expandedTheme === themeId) {
            app.data.expandedTheme = null;
        } else {
            app.data.expandedTheme = themeId;
        }
        app.render.studentProgress();
    },

    toggleTheme(studentId, themeId) {
        const student = app.data.students.find(s => s.id === studentId);
        if (!student) return;

        if (student.curriculum.completedThemes.includes(themeId)) {
            app.models.uncompleteTheme(studentId, themeId);
        } else {
            app.models.completeTheme(studentId, themeId);
        }
        app.render.studentProgress();
    },

    // --- Modal Openers ---
    openUnitModal(group) {
        document.getElementById('modal-group-input').value = group;
        app.ui.openModal('unitModal');
    },

    openWordModal(group, unitId) {
        const unit = app.data.curriculum[group].find(u => u.id === unitId);
        if (!unit) return;

        document.getElementById('wordForm').reset();
        document.getElementById('word-modal-title').textContent = unit.title;
        document.getElementById('hidden-word-group').value = group;
        document.getElementById('hidden-word-unit').value = unitId;
        app.render.wordList(unit.words, group, unitId, unit.structures);
        app.ui.openModal('wordModal');
    },

    addWordToUnit() {
        const group = document.getElementById('hidden-word-group').value;
        const unitId = document.getElementById('hidden-word-unit').value;
        const term = document.getElementById('word-term').value.trim();
        const translation = document.getElementById('word-translation').value.trim();
        const hintsStr = document.getElementById('word-hints').value.trim();

        if (!term || !translation) {
            app.ui.showToast('Lütfen kelime ve anlamını girin', 'warning');
            return;
        }

        const hints = hintsStr ? hintsStr.split(',').map(h => h.trim()).filter(h => h) : [];

        // Check for duplicates
        if (app.models.checkDuplicateWord && app.models.checkDuplicateWord(group, unitId, term)) {
            app.ui.showToast('Bu kelime zaten ekli', 'warning');
            return;
        }

        const newWord = {
            term,
            translation,
            hints
        };

        app.models.addWord(group, unitId, newWord);

        // Clear inputs but keep modal open
        document.getElementById('word-term').value = '';
        document.getElementById('word-translation').value = '';
        document.getElementById('word-hints').value = '';
        document.getElementById('word-term').focus();

        // Re-render list immediately
        const unit = app.data.curriculum[group].find(u => u.id === unitId);
        app.render.wordList(unit.words, group, unitId, unit.structures);

        app.ui.showToast('Kelime eklendi', 'success');

        // Update main view in background
        app.render.curriculum();
    },

    showProgramAnalysis() {
        const mufData = CURRICULUM_DATA['muf2'];
        if (!mufData || !mufData.programInfo) return;

        const info = mufData.programInfo;

        const content = `
            <div class="program-analysis-content" style="max-height: 70vh; overflow-y: auto;">
                <div class="analysis-section" style="margin-bottom: 2rem;">
                    <h4 style="color: #be185d; border-bottom: 2px solid #fce7f3; padding-bottom: 0.5rem; margin-bottom: 1rem;">
                        <i class="fa-solid fa-layer-group"></i> Seviyelere Göre Etkinlikler
                    </h4>
                    <div style="display: grid; gap: 1rem;">
                        ${info.spiralStructure.map(s => `
                            <div style="background: #fdf2f8; padding: 1rem; border-radius: 8px; border-left: 4px solid #be185d;">
                                <h5 style="color: #831843; font-weight: 600; margin-bottom: 0.5rem;">${s.level}</h5>
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.5rem; font-size: 0.9rem;">
                                    <div><strong>Odak:</strong> ${s.focus}</div>
                                    <div><strong>Yöntem:</strong> ${s.method}</div>
                                    <div><strong>Hedef:</strong> ${s.goal}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="analysis-section">
                    <h4 style="color: #be185d; border-bottom: 2px solid #fce7f3; padding-bottom: 0.5rem; margin-bottom: 1rem;">
                        <i class="fa-solid fa-bullseye"></i> Gelişim Alanları ve Kazanımlar
                    </h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                        <div class="objective-card" style="border: 1px solid #e5e7eb; padding: 1rem; border-radius: 8px;">
                            <h5 style="color: #4b5563; font-weight: 600; margin-bottom: 0.5rem;">Bilişsel Gelişim</h5>
                            <ul style="list-style: disc; padding-left: 1.2rem; font-size: 0.9rem; color: #6b7280;">
                                ${info.objectives.cognitive.map(i => `<li>${i}</li>`).join('')}
                            </ul>
                        </div>
                        <div class="objective-card" style="border: 1px solid #e5e7eb; padding: 1rem; border-radius: 8px;">
                            <h5 style="color: #4b5563; font-weight: 600; margin-bottom: 0.5rem;">Dil Gelişimi</h5>
                            <ul style="list-style: disc; padding-left: 1.2rem; font-size: 0.9rem; color: #6b7280;">
                                ${info.objectives.language.map(i => `<li>${i}</li>`).join('')}
                            </ul>
                        </div>
                        <div class="objective-card" style="border: 1px solid #e5e7eb; padding: 1rem; border-radius: 8px;">
                            <h5 style="color: #4b5563; font-weight: 600; margin-bottom: 0.5rem;">Sosyal-Duygusal</h5>
                            <ul style="list-style: disc; padding-left: 1.2rem; font-size: 0.9rem; color: #6b7280;">
                                ${info.objectives.social.map(i => `<li>${i}</li>`).join('')}
                            </ul>
                        </div>
                         <div class="objective-card" style="border: 1px solid #e5e7eb; padding: 1rem; border-radius: 8px;">
                            <h5 style="color: #4b5563; font-weight: 600; margin-bottom: 0.5rem;">Motor & Özbakım</h5>
                            <ul style="list-style: disc; padding-left: 1.2rem; font-size: 0.9rem; color: #6b7280;">
                                ${info.objectives.motor.map(i => `<li>${i}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;

        let modal = document.getElementById('programAnalysisModal');
        if (!modal) {
            const modalHtml = `
                <div id="programAnalysisModal" class="modal">
                    <div class="modal-content" style="max-width: 800px;">
                        <span class="close-modal" data-click="closeModalDefault">&times;</span>
                        <h3>Okul Öncesi Etkinlik Önerileri</h3>
                        <div id="programAnalysisBody"></div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        document.getElementById('programAnalysisBody').innerHTML = content;
        app.ui.openModal('programAnalysisModal');
    },

    openMebWordModal(muf, level, themeId) {
        const theme = CURRICULUM_DATA[muf]?.levels[level]?.themes.find(t => t.id === themeId);
        if (!theme) return;

        // Edits belong to local data. Keep the bundled examples unchanged.
        const units = app.data.curriculum[muf] ||= [];
        if (!units.some(unit => unit.id === themeId)) {
            const words = theme.words.map((word, i) => ({ ...word, id: theme.id + '-' + i }));
            units.push({ ...theme, words });
        }
        this.openWordModal(muf, themeId);
    },

    // --- PDF Actions ---
    downloadProfilePDF() {
        if (app.utils.generateProfilePDF) {
            app.utils.generateProfilePDF(app.data.currentStudentId);
        } else {
            alert('PDF oluşturucu henüz yüklenmedi.');
        }
    },

    // --- Complex Actions (Async) ---
    async deleteStudentWithConfirm(studentId) {
        const confirmed = await app.ui.showCustomConfirm('Öğrenciyi Sil', 'Bu öğrenciyi silmek istediğinize emin misiniz? Bu işlem geri alınamaz.');
        if (confirmed) {
            app.models.deleteStudent(studentId);
            app.ui.switchView('students');
            app.ui.showToast('Öğrenci silindi', 'success');
        }
    },

    // --- Attendance Modal Logic ---
    openAttendanceModal() {
        // Populate class select
        const select = document.getElementById('modal-att-class-select');
        const list = document.getElementById('modal-attendance-list');

        if (select) {
            select.innerHTML = '<option value="">Seçiniz...</option>' +
                (app.data.classes || []).map(c => `<option value="${c.id}">${app.utils.escapeHtml(c.name)}</option>`).join('');
            select.value = '';
        }

        if (list) {
            list.innerHTML = '<p class="empty-msg">Öğrenci listesini görmek için sınıf seçin.</p>';
        }

        app.ui.openModal('attendanceModal');
    },

    renderAttendanceList(classId) {
        const list = document.getElementById('modal-attendance-list');
        if (!classId) {
            list.innerHTML = '<p class="empty-msg">Öğrenci listesini görmek için sınıf seçin.</p>';
            return;
        }

        const cls = app.data.classes.find(c => c.id === classId);
        if (!cls || cls.students.length === 0) {
            list.innerHTML = '<p class="empty-msg">Bu sınıfta öğrenci bulunmamaktadır.</p>';
            return;
        }

        list.innerHTML = cls.students.map(s => `
            <div class="att-student-row">
                <div class="att-info">
                    ${app.utils.escapeHtml(s.name)}
                </div>
                <label class="toggle-switch">
                    <input type="checkbox" class="att-modal-checkbox" value="${s.id}" checked>
                    <span class="slider"></span>
                </label>
            </div>
        `).join('');
    },

    saveModalAttendance() {
        const classId = document.getElementById('modal-att-class-select').value;
        if (!classId) {
            app.ui.showToast('Lütfen önce bir sınıf seçin.', 'warning');
            return;
        }

        const checkboxes = document.querySelectorAll('.att-modal-checkbox:checked');
        const presentIds = Array.from(checkboxes).map(cb => cb.value);

        if (presentIds.length === 0) {
            app.ui.showToast('Hiçbir öğrenci seçilmedi (Yok yazılacak).', 'info');
        }

        app.models.saveAttendance(classId, presentIds);
        app.ui.closeModal('attendanceModal');
    },

    // --- Student Picker Wheel Logic ---
    loadPickerStudents() {
        const classId = document.getElementById('picker-class-select').value;
        const resultDiv = document.getElementById('picker-result');
        const spinBtn = document.getElementById('spin-btn');

        if (!classId) {
            resultDiv.innerHTML = '<p style="color: var(--text-light);">Sınıf seçin ve çarkı çevirin</p>';
            spinBtn.style.display = 'none';
            return;
        }

        const cls = app.data.classes.find(c => c.id === classId);
        if (!cls || cls.students.length === 0) {
            resultDiv.innerHTML = '<p style="color: var(--text-light);">Bu sınıfta öğrenci yok</p>';
            spinBtn.style.display = 'none';
            return;
        }

        resultDiv.innerHTML = '<p style="color: var(--text-secondary); font-size: 1.1rem;">Hazır! Çarkı çevirmek için butona tıklayın.</p>';
        spinBtn.style.display = 'block';
    },

    spinWheel() {
        const classId = document.getElementById('picker-class-select').value;
        if (!classId) return;

        const cls = app.data.classes.find(c => c.id === classId);
        if (!cls || cls.students.length === 0) return;

        const resultDiv = document.getElementById('picker-result');
        const spinBtn = document.getElementById('spin-btn');

        // Disable button during spin
        spinBtn.disabled = true;
        spinBtn.style.opacity = '0.5';

        // Simulate spinning animation
        let counter = 0;
        const maxIterations = 20;
        const interval = setInterval(() => {
            const randomStudent = cls.students[Math.floor(Math.random() * cls.students.length)];
            resultDiv.innerHTML = `
                <div style="animation: fadeIn 0.2s;">
                    <div style="width: 100px; height: 100px; background: var(--primary-light); color: var(--primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 800; margin: 0 auto 1rem;">
                        ${app.utils.escapeHtml(randomStudent.name.substring(0, 2).toUpperCase())}
                    </div>
                    <h3 style="color: var(--text-main); margin: 0;">${app.utils.escapeHtml(randomStudent.name)}</h3>
                </div>
            `;
            counter++;

            if (counter >= maxIterations) {
                clearInterval(interval);
                // Final selection
                const winner = cls.students[Math.floor(Math.random() * cls.students.length)];
                resultDiv.innerHTML = `
                    <div style="animation: bounceIn 0.5s;">
                        <div style="width: 120px; height: 120px; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: 800; margin: 0 auto 1.5rem; box-shadow: var(--shadow-lg);">
                            ${app.utils.escapeHtml(winner.name.substring(0, 2).toUpperCase())}
                        </div>
                        <h2 style="color: var(--primary); margin: 0; font-size: 1.8rem;">${app.utils.escapeHtml(winner.name)}</h2>
                        <p style="color: var(--text-light); margin-top: 0.5rem;">Seçildi! 🎉</p>
                    </div>
                `;
                spinBtn.disabled = false;
                spinBtn.style.opacity = '1';
            }
        }, 100);
    },

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';

            // Special handling for picker modal
            if (modalId === 'pickerModal') {
                const select = document.getElementById('picker-class-select');
                if (select) {
                    select.innerHTML = '<option value="">Seçiniz...</option>' +
                        (app.data.classes || []).map(c => `<option value="${c.id}">${app.utils.escapeHtml(c.name)}</option>`).join('');
                }
            }

            // Focus first input
            const input = modal.querySelector('input');
            if (input) input.focus();
        }
    }
});
