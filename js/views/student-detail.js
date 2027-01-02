/**
 * View: Student Detail (Progress)
 */
Object.assign(app.render, {
    studentProgress() {
        const student = app.data.students.find(s => s.id === app.data.currentStudentId);
        if (!student) {
            app.ui.switchView('students');
            return;
        }

        const container = document.getElementById('view-container');
        const progress = app.models.getStudentProgress(student.id);

        // --- Helper Render Functions ---

        const renderHeader = () => `
            <div class="student-profile-header">
                <div class="profile-info">
                    <div class="profile-avatar">${app.utils.escapeHtml(student.name.substring(0, 2).toUpperCase())}</div>
                    <div>
                        <h2>${app.utils.escapeHtml(student.name)}</h2>
                        <span class="badge badge-${app.utils.escapeHtml(student.ageGroup)}">${student.ageGroup === 'kids' ? 'Çocuk' : student.ageGroup === 'teens' ? 'Genç' : 'Yetişkin'}</span>
                        <span style="color:#6b7280; font-size:0.9rem; margin-left:1rem;">Kayıt: ${new Date(student.joinedDate).toLocaleDateString('tr-TR')}</span>
                    </div>
                </div>
                <div class="profile-actions">
                    <button class="action-btn danger" data-click="deleteStudent" data-click-args="${app.utils.escapeHtml(JSON.stringify([student.id]))}">
                        <i class="fa-solid fa-trash"></i> Sil
                    </button>
                    ${app.utils.generateProfilePDF ? `
                    <button class="action-btn primary" data-click="downloadProfilePDF">
                        <i class="fa-solid fa-file-pdf"></i> PDF Rapor
                    </button>` : ''}
                </div>
            </div>
        `;

        const renderStats = () => `
            <div class="stats-grid" style="margin-bottom: 2rem;">
                <div class="stat-card">
                    <div class="stat-icon blue"><i class="fa-solid fa-bars-progress"></i></div>
                    <div class="stat-info">
                        <h4>İlerleme</h4>
                        <p>%${progress.percentage}</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon purple"><i class="fa-solid fa-check-double"></i></div>
                    <div class="stat-info">
                        <h4>Tamamlanan</h4>
                        <p>${progress.completed} / ${progress.total}</p>
                    </div>
                </div>
                <div class="stat-card" style="cursor:pointer;" data-click="editPackagePrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([student.id]))}">
                    <div class="stat-icon green"><i class="fa-solid fa-box-open"></i></div>
                    <div class="stat-info">
                        <h4>Paket Durumu</h4>
                        <p>${student.package ? `${app.utils.escapeHtml(student.package.used || 0)} / ${app.utils.escapeHtml(student.package.total)}` : 'Tanımsız'}</p>
                    </div>
                </div>
            </div>
        `;

        const renderTabs = () => `
            <div class="tabs">
                <button class="tab-btn ${app.ui.activeStudentTab === 'curriculum' ? 'active' : ''}" data-click="selectStudentTab" data-click-args="[&quot;curriculum&quot;]">Müfredat</button>
                <button class="tab-btn ${app.ui.activeStudentTab === 'homework' ? 'active' : ''}" data-click="selectStudentTab" data-click-args="[&quot;homework&quot;]">Ödevler</button>
                <button class="tab-btn ${app.ui.activeStudentTab === 'logs' ? 'active' : ''}" data-click="selectStudentTab" data-click-args="[&quot;logs&quot;]">Ders Kayıtları</button>
                <button class="tab-btn ${app.ui.activeStudentTab === 'flashcards' ? 'active' : ''}" data-click="selectStudentTab" data-click-args="[&quot;flashcards&quot;]">Kelime Kartları</button>
                <button class="tab-btn ${app.ui.activeStudentTab === 'materials' ? 'active' : ''}" data-click="selectStudentTab" data-click-args="[&quot;materials&quot;]">Materyaller</button>
                <button class="tab-btn ${app.ui.activeStudentTab === 'exams' ? 'active' : ''}" data-click="selectStudentTab" data-click-args="[&quot;exams&quot;]">Denemeler</button>
            </div>
        `;

        const renderCurriculumTab = () => {
            // Safety check for curriculum
            if (!student.curriculum) {
                student.curriculum = {
                    level: 'level1',
                    completedThemes: [],
                    currentThemeIndex: 0,
                    themeNotes: {},
                    themeAttachments: {}
                };
            }
            if (!student.curriculum.completedThemes) {
                student.curriculum.completedThemes = [];
            }

            return `
            <div class="progress-list">
                ${progress.themes.map((theme, idx) => {
                const isCompleted = student.curriculum.completedThemes.includes(theme.id);
                const isExpanded = app.data.expandedTheme === theme.id;
                const note = app.models.getThemeNote ? app.models.getThemeNote(student.id, theme.id) : '';
                const attachments = app.models.getThemeAttachments ? app.models.getThemeAttachments(student.id, theme.id) : [];

                return `
                        <div class="progress-item ${isCompleted ? 'completed' : ''}">
                            <div class="progress-header" data-click="expandTheme" data-click-args="${app.utils.escapeHtml(JSON.stringify([theme.id]))}">
                                <div class="progress-title">
                                    <span class="theme-number">${idx + 1}</span>
                                    <h4>${app.utils.escapeHtml(theme.title)}</h4>
                                </div>
                                <div class="progress-check">
                                    ${isCompleted ? '<i class="fa-solid fa-circle-check" style="color:var(--success)"></i> Tamamlandı' : '<i class="fa-regular fa-circle"></i>'}
                                </div>
                            </div>
                            
                            ${isExpanded ? `
                                <div class="progress-details" style="display:block; padding: 1rem; border-top: 1px solid #eee; background: #f9fafb;">
                                    <div style="margin-bottom:1rem; display:flex; gap:1rem;">
                                        <button class="action-btn ${isCompleted ? 'secondary' : 'primary'}" data-click="toggleTheme" data-click-args="${app.utils.escapeHtml(JSON.stringify([student.id, theme.id]))}">
                                            ${isCompleted ? 'Tamamlanmadı Olarak İşaretle' : 'Tamamlandı Olarak İşaretle'}
                                        </button>
                                        <button class="action-btn secondary" data-click="openMebWordModal" data-click-args="${app.utils.escapeHtml(JSON.stringify([student.curriculum.level.startsWith('level') ? 'muf2' : 'muf1', student.curriculum.level, theme.id]))}">
                                            <i class="fa-solid fa-list"></i> Kelimeleri Gör
                                        </button>
                                    </div>

                                    <div class="theme-notes-section">
                                        <h5><i class="fa-solid fa-note-sticky"></i> Eğitmen Notu</h5>
                                        <textarea 
                                            class="theme-note-input" 
                                            placeholder="Bu ünite ile ilgili notlarınız..."
                                            data-change="saveThemeNote" data-change-args="${app.utils.escapeHtml(JSON.stringify([student.id, theme.id]))}"
                                        >${app.utils.escapeHtml(note || '')}</textarea>
                                    </div>

                                    <div class="theme-attachments-section" style="margin-top:1rem;">
                                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
                                            <h5><i class="fa-solid fa-paperclip"></i> Materyaller / Ödevler</h5>
                                            <button class="btn-xs" data-click="addThemeAttachmentPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([student.id, theme.id]))}">
                                                <i class="fa-solid fa-plus"></i> Ekle
                                            </button>
                                        </div>
                                        ${attachments.length ? `
                                            <ul class="attachment-list">
                                                ${attachments.map(att => `
                                                    <li class="attachment-item">
                                                        <a href="${app.utils.escapeHtml(app.utils.materialUrl(att.url))}" target="_blank" rel="noopener noreferrer" class="${att.completed ? 'completed' : ''}">
                                                            <i class="fa-solid ${att.type === 'pdf' ? 'fa-file-pdf' : 'fa-link'}"></i> ${app.utils.escapeHtml(att.title)}
                                                        </a>
                                                        <input type="checkbox" ${att.completed ? 'checked' : ''} data-change="toggleAttachmentComplete" data-change-args="${app.utils.escapeHtml(JSON.stringify([student.id, theme.id, att.id]))}">
                                                    </li>
                                                `).join('')}
                                            </ul>
                                        ` : '<p style="color:#9ca3af; font-size:0.9rem;">Ekli materyal yok.</p>'}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    `;
            }).join('')}
            </div>
        `;
        };

        // ====== HOMEWORK TAB ======
        const renderHomeworkTab = (s) => {
            const homework = s.homework || [];
            const pendingCount = homework.filter(h => !h.completed).length;
            const completedCount = homework.filter(h => h.completed).length;

            const priorityColors = {
                'high': { bg: '#fee2e2', border: '#dc2626', text: '#dc2626', label: 'ÖNEMLİ' },
                'normal': { bg: '#fef3c7', border: '#f59e0b', text: '#b45309', label: 'NORMAL' },
                'low': { bg: '#f3f4f6', border: '#9ca3af', text: '#6b7280', label: 'DÜŞÜK' }
            };

            return `
                <div class="tab-header-row" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem;">
                    <div>
                        <h3 style="margin:0; color:#f59e0b;"><i class="fa-solid fa-clipboard-list"></i> Ödevler</h3>
                        <p style="margin:0.25rem 0 0; color:#6b7280; font-size:0.9rem;">
                            ${pendingCount > 0 ? `<span style="color:#f59e0b; font-weight:600;">${pendingCount} bekleyen</span> • ` : ''}
                            ${completedCount} tamamlanmış
                        </p>
                    </div>
                    <button class="action-btn primary" style="background:#f59e0b;" data-click="addHomeworkPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id]))}">
                        <i class="fa-solid fa-plus"></i> Yeni Ödev
                    </button>
                </div>
                ${homework.length ? `
                    <div class="homework-list">
                        ${homework.sort((a, b) => a.completed - b.completed || new Date(a.dueDate || b.dateAssigned) - new Date(b.dueDate || a.dateAssigned)).map(h => {
                const p = priorityColors[h.priority] || priorityColors['normal'];
                const isOverdue = h.dueDate && !h.completed && new Date(h.dueDate) < new Date();
                return `
                            <div class="homework-item ${h.completed ? 'completed' : ''}" style="
                                display:flex; 
                                flex-direction:column;
                                padding:1.25rem; 
                                margin-bottom:0.75rem; 
                                background:${h.completed ? '#f0fdf4' : 'white'}; 
                                border-radius:var(--radius-md); 
                                border:1px solid ${h.completed ? '#bbf7d0' : '#e5e7eb'};
                                border-left:4px solid ${h.completed ? 'var(--success)' : p.border};
                                ${isOverdue ? 'box-shadow: 0 0 0 2px #fecaca;' : ''}
                            ">
                                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                                    <div style="flex:1;">
                                        <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.5rem;">
                                            ${!h.completed && h.priority ? `<span class="priority-badge ${app.utils.escapeHtml(h.priority)}" style="background:${p.bg}; color:${p.text};">${p.label}</span>` : ''}
                                            ${isOverdue ? `<span style="background:#fee2e2; color:#dc2626; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.75rem; font-weight:600;">GECİKMİŞ</span>` : ''}
                                            ${h.unit ? `<span style="background:#dbeafe; color:#2563eb; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.75rem;">${app.utils.escapeHtml(h.unit)}</span>` : ''}
                                        </div>
                                        <h4 style="margin:0; font-size:1.1rem; ${h.completed ? 'text-decoration:line-through; color:#9ca3af' : 'color:var(--text-main)'}">${app.utils.escapeHtml(h.title)}</h4>
                                        ${h.description ? `<p style="margin:0.5rem 0 0; font-size:0.9rem; color:#6b7280;">${app.utils.escapeHtml(h.description)}</p>` : ''}
                                    </div>
                                    <div style="display:flex; gap:0.5rem; align-items:center;">
                                        <label class="toggle-switch">
                                            <input type="checkbox" ${h.completed ? 'checked' : ''} data-change="toggleHomework" data-change-args="${app.utils.escapeHtml(JSON.stringify([s.id, h.id]))}">
                                            <span class="slider"></span>
                                        </label>
                                        <button class="btn-icon danger" data-click="deleteHomework" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id, h.id]))}" title="Sil">
                                            <i class="fa-solid fa-trash"></i>
                                        </button>
                                    </div>
                                </div>
                                <div style="display:flex; gap:1rem; margin-top:0.75rem; font-size:0.85rem; color:#6b7280;">
                                    <span><i class="fa-regular fa-calendar"></i> Verildi: ${new Date(h.dateAssigned || h.date).toLocaleDateString('tr-TR')}</span>
                                    ${h.dueDate ? `<span style="color:${isOverdue ? '#dc2626' : '#6b7280'}; font-weight:${isOverdue ? '600' : '400'};"><i class="fa-solid fa-clock"></i> Son: ${new Date(h.dueDate).toLocaleDateString('tr-TR')}</span>` : ''}
                                </div>
                            </div>
                        `}).join('')}
                    </div>
                ` : `
                    <div class="empty-state" style="text-align:center; padding:3rem; color:#9ca3af;">
                        <i class="fa-solid fa-clipboard-list" style="font-size:3rem; margin-bottom:1rem; opacity:0.5;"></i>
                        <p>Henüz ödev eklenmemiş.</p>
                        <p style="font-size:0.9rem;">Yukarıdaki "Yeni Ödev" butonunu kullanarak ödev ekleyebilirsiniz.</p>
                    </div>
                `}
            `;
        };


        // ====== LESSON LOGS TAB ======
        const renderLogsTab = (s) => {
            const logs = s.lessonLogs || [];
            const activityLabels = {
                'speaking': '🗣️ Konuşma',
                'listening': '👂 Dinleme',
                'reading': '📖 Okuma',
                'writing': '✍️ Yazma',
                'game': '🎮 Oyun',
                'song': '🎵 Şarkı'
            };
            return `
                <div class="tab-header-row" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem;">
                    <div>
                        <h3 style="margin:0; color:#3b82f6;"><i class="fa-solid fa-book-open-reader"></i> Ders Kayıtları</h3>
                        <p style="margin:0.25rem 0 0; color:#6b7280; font-size:0.9rem;">Toplam ${logs.length} ders | ${app.utils.escapeHtml(logs.reduce((sum, l) => sum + (l.duration || 45), 0))} dakika</p>
                    </div>
                    <button class="action-btn primary" style="background:#3b82f6;" data-click="addLessonLogPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id]))}">
                        <i class="fa-solid fa-plus"></i> Ders Ekle
                    </button>
                </div>
                ${logs.length ? `
                    <div class="lesson-log-list">
                        ${logs.sort((a, b) => new Date(b.date) - new Date(a.date)).map(log => `
                            <div class="lesson-log-item" style="padding:1.25rem; margin-bottom:0.75rem; background:white; border-radius:var(--radius-md); border:1px solid #e5e7eb; box-shadow:0 2px 4px rgba(0,0,0,0.05);">
                                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem;">
                                    <div style="display:flex; align-items:center; gap:1rem;">
                                        <div style="width:50px; height:50px; background:linear-gradient(135deg, #3b82f6, #1d4ed8); border-radius:var(--radius-md); display:flex; align-items:center; justify-content:center; color:white; font-weight:700;">
                                            ${new Date(log.date).getDate()}
                                        </div>
                                        <div>
                                            <span style="font-weight:600; color:var(--text-main);">
                                                ${new Date(log.date).toLocaleDateString('tr-TR', { weekday: 'long', month: 'long', year: 'numeric' })}
                                            </span>
                                            <div style="font-size:0.85rem; color:#6b7280;">
                                                <i class="fa-regular fa-clock"></i> ${app.utils.escapeHtml(log.duration || 45)} dakika
                                            </div>
                                        </div>
                                    </div>
                                    <button class="btn-icon danger" data-click="deleteLessonLog" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id, log.id]))}" title="Sil">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                                
                                ${log.topic ? `
                                    <div style="background:#f8fafc; padding:0.75rem 1rem; border-radius:var(--radius-sm); margin-bottom:0.75rem; border-left:3px solid #3b82f6;">
                                        <h4 style="margin:0; color:var(--text-main); font-size:1rem;"><i class="fa-solid fa-book" style="color:#3b82f6; margin-right:0.5rem;"></i>${app.utils.escapeHtml(log.topic)}</h4>
                                    </div>
                                ` : ''}
                                
                                ${log.activities && log.activities.length ? `
                                    <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
                                        ${log.activities.map(a => `<span style="background:#dbeafe; color:#1d4ed8; padding:0.3rem 0.6rem; border-radius:4px; font-size:0.8rem;">${app.utils.escapeHtml(activityLabels[a] || a)}</span>`).join('')}
                                    </div>
                                ` : ''}
                                
                                ${log.wordsLearned && log.wordsLearned.length ? `
                                    <div style="margin-bottom:0.75rem;">
                                        <span style="font-size:0.85rem; color:#6b7280; font-weight:500;"><i class="fa-solid fa-lightbulb" style="color:#f59e0b;"></i> Öğrenilen Kelimeler:</span>
                                        <div style="display:flex; flex-wrap:wrap; gap:0.35rem; margin-top:0.35rem;">
                                            ${log.wordsLearned.map(w => `<span style="background:#fef3c7; color:#b45309; padding:0.25rem 0.6rem; border-radius:4px; font-size:0.85rem; font-weight:500;">${app.utils.escapeHtml(w)}</span>`).join('')}
                                        </div>
                                    </div>
                                ` : ''}
                                
                                ${log.note ? `
                                    <div style="padding:0.75rem; background:#f3f4f6; border-radius:var(--radius-sm); margin-bottom:0.5rem;">
                                        <p style="margin:0; color:#4b5563; font-size:0.9rem;"><i class="fa-solid fa-pen" style="color:#6b7280; margin-right:0.5rem;"></i>${app.utils.escapeHtml(log.note)}</p>
                                    </div>
                                ` : ''}
                                
                                ${log.parentNote ? `
                                    <div style="padding:0.75rem; background:#dcfce7; border-radius:var(--radius-sm); border:1px dashed #16a34a;">
                                        <p style="margin:0; color:#166534; font-size:0.85rem;"><i class="fa-solid fa-comment" style="margin-right:0.5rem;"></i><strong>Veliye Not:</strong> ${app.utils.escapeHtml(log.parentNote)}</p>
                                    </div>
                                ` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <div class="empty-state" style="text-align:center; padding:3rem; color:#9ca3af;">
                        <i class="fa-solid fa-book-open-reader" style="font-size:3rem; margin-bottom:1rem; opacity:0.5;"></i>
                        <p>Henüz ders kaydı bulunmuyor.</p>
                        <p style="font-size:0.9rem;">Her dersten sonra kayıt ekleyerek ilerlemeyi takip edebilirsiniz.</p>
                    </div>
                `}
            `;
        };


        // ====== FLASHCARDS TAB ======
        const renderFlashcardsTab = (s) => {
            const cards = s.flashcards || [];
            const todayCards = cards.filter(c => new Date(c.nextReview) <= new Date());

            return `
                <div class="tab-header-row" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem;">
                    <h3 style="margin:0; color:var(--primary);"><i class="fa-solid fa-clone"></i> Kelime Kartları</h3>
                    <button class="action-btn primary" data-click="addFlashcardPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id]))}">
                        <i class="fa-solid fa-plus"></i> Yeni Kart
                    </button>
                </div>

                ${todayCards.length > 0 ? `
                    <div class="flashcard-review-section" style="background:linear-gradient(135deg, #fef3c7, #fde68a); padding:1.5rem; border-radius:var(--radius-lg); margin-bottom:1.5rem;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div>
                                <h4 style="margin:0; color:#92400e;"><i class="fa-solid fa-brain"></i> Bugün Tekrar Edilecek</h4>
                                <p style="margin:0.5rem 0 0; color:#b45309;">${todayCards.length} kart hazır</p>
                            </div>
                            <button class="action-btn" style="background:#f59e0b; color:white;" data-click="startFlashcardReview" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id]))}">
                                <i class="fa-solid fa-play"></i> Başla
                            </button>
                        </div>
                    </div>
                ` : ''}

                ${cards.length ? `
                    <div class="flashcard-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:1rem;">
                        ${cards.map(card => {
                const boxColors = ['#fee2e2', '#fef3c7', '#d1fae5', '#dbeafe', '#ede9fe'];
                const boxColor = boxColors[Math.min(card.box - 1, 4)];
                return `
                                <div class="flashcard-item" style="padding:1rem; background:${boxColor}; border-radius:var(--radius-md); position:relative;">
                                    <div style="position:absolute; top:0.5rem; right:0.5rem; font-size:0.7rem; background:rgba(0,0,0,0.1); padding:0.2rem 0.5rem; border-radius:4px;">
                                        Kutu ${app.utils.escapeHtml(card.box)}
                                    </div>
                                    <h4 style="margin:0 0 0.5rem; color:var(--text-main);">${app.utils.escapeHtml(card.term)}</h4>
                                    <p style="margin:0; color:#6b7280; font-size:0.9rem;">${app.utils.escapeHtml(card.translation)}</p>
                                    <div style="margin-top:0.75rem; font-size:0.8rem; color:#9ca3af;">
                                        <i class="fa-regular fa-clock"></i> Sonraki: ${new Date(card.nextReview).toLocaleDateString('tr-TR')}
                                    </div>
                                    <button class="btn-icon danger" style="position:absolute; bottom:0.5rem; right:0.5rem;" data-click="deleteFlashcard" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id, card.id]))}" title="Sil">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            `;
            }).join('')}
                    </div>
                ` : `
                    <div class="empty-state" style="text-align:center; padding:3rem; color:#9ca3af;">
                        <i class="fa-solid fa-clone" style="font-size:3rem; margin-bottom:1rem; opacity:0.5;"></i>
                        <p>Henüz kelime kartı eklenmemiş.</p>
                        <p style="font-size:0.9rem;">Leitner sistemi ile etkili kelime öğrenimi için kart ekleyin.</p>
                    </div>
                `}
            `;
        };

        // ====== MATERIALS TAB ======
        const renderMaterialsTab = (s) => {
            const materials = s.materials || [];
            const typeInfo = {
                'worksheet': { icon: 'fa-file-alt', color: '#f59e0b', bg: '#fef3c7', label: 'Çalışma Kağıdı' },
                'video': { icon: 'fa-video', color: '#7c3aed', bg: '#ede9fe', label: 'Video' },
                'audio': { icon: 'fa-headphones', color: '#ec4899', bg: '#fce7f3', label: 'Ses Kaydı' },
                'flashcards': { icon: 'fa-clone', color: '#3b82f6', bg: '#dbeafe', label: 'Flashcard' },
                'game': { icon: 'fa-gamepad', color: '#10b981', bg: '#d1fae5', label: 'Oyun' },
                'book': { icon: 'fa-book', color: '#6366f1', bg: '#e0e7ff', label: 'Kitap' },
                'pdf': { icon: 'fa-file-pdf', color: '#dc2626', bg: '#fee2e2', label: 'PDF' },
                'link': { icon: 'fa-link', color: '#0ea5e9', bg: '#e0f2fe', label: 'Link' }
            };

            return `
                <div class="tab-header-row" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem;">
                    <div>
                        <h3 style="margin:0; color:#8b5cf6;"><i class="fa-solid fa-folder-open"></i> Materyaller</h3>
                        <p style="margin:0.25rem 0 0; color:#6b7280; font-size:0.9rem;">Toplam ${materials.length} materyal</p>
                    </div>
                    <button class="action-btn primary" style="background:#8b5cf6;" data-click="addMaterialPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id]))}">
                        <i class="fa-solid fa-plus"></i> Materyal Ekle
                    </button>
                </div>

                ${materials.length ? `
                    <div class="materials-list">
                        ${materials.map(m => {
                const t = typeInfo[m.type] || typeInfo['link'];
                return `
                            <div class="material-item" style="display:flex; align-items:center; padding:1.25rem; margin-bottom:0.75rem; background:white; border-radius:var(--radius-md); border:1px solid #e5e7eb; box-shadow:0 1px 3px rgba(0,0,0,0.05);">
                                <div style="width:55px; height:55px; background:${t.bg}; border-radius:var(--radius-md); display:flex; align-items:center; justify-content:center; margin-right:1rem; flex-shrink:0;">
                                    <i class="fa-solid ${t.icon}" style="font-size:1.5rem; color:${t.color};"></i>
                                </div>
                                <div style="flex:1; min-width:0;">
                                    <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.25rem;">
                                        <span style="background:${t.bg}; color:${t.color}; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.75rem; font-weight:500;">${t.label}</span>
                                        ${m.unit ? `<span style="background:#f3f4f6; color:#6b7280; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.75rem;">${app.utils.escapeHtml(m.unit)}</span>` : ''}
                                    </div>
                                    <h4 style="margin:0; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${app.utils.escapeHtml(m.title)}</h4>
                                    ${m.description ? `<p style="margin:0.25rem 0 0; font-size:0.85rem; color:#6b7280; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${app.utils.escapeHtml(m.description)}</p>` : ''}
                                    <span style="font-size:0.8rem; color:#9ca3af;"><i class="fa-regular fa-calendar"></i> ${new Date(m.dateAdded).toLocaleDateString('tr-TR')}</span>
                                </div>
                                <div style="display:flex; gap:0.5rem; margin-left:1rem;">
                                    ${app.utils.materialUrl(m.url) ? `
                                        <a href="${app.utils.escapeHtml(app.utils.materialUrl(m.url))}" target="_blank" rel="noopener noreferrer" class="action-btn" style="padding:0.5rem 1rem; background:#8b5cf6; color:white; text-decoration:none; border-radius:var(--radius-sm);">
                                            <i class="fa-solid fa-external-link"></i> Aç
                                        </a>
                                    ` : ''}
                                    <button class="btn-icon danger" data-click="deleteMaterial" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id, m.id]))}" title="Sil">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        `}).join('')}
                    </div>
                ` : `
                    <div class="empty-state" style="text-align:center; padding:3rem; color:#9ca3af;">
                        <i class="fa-solid fa-folder-open" style="font-size:3rem; margin-bottom:1rem; opacity:0.5;"></i>
                        <p>Henüz materyal eklenmemiş.</p>
                        <p style="font-size:0.9rem;">Çalışma kağıtları, videolar, oyunlar ve diğer kaynakları ekleyebilirsiniz.</p>
                    </div>
                `}
            `;
        };


        // ====== EXAMS TAB ======
        const renderExamsTab = (s) => {
            const exams = s.exams || [];
            const avgScore = exams.length ? Math.round(exams.reduce((sum, e) => sum + e.score, 0) / exams.length) : 0;

            return `
                <div class="tab-header-row" style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem;">
                    <h3 style="margin:0; color:var(--primary);"><i class="fa-solid fa-file-lines"></i> Denemeler</h3>
                    <button class="action-btn primary" data-click="addExamPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id]))}">
                        <i class="fa-solid fa-plus"></i> Deneme Ekle
                    </button>
                </div>

                ${exams.length ? `
                    <div class="exam-summary" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:1rem; margin-bottom:1.5rem;">
                        <div style="background:#dbeafe; padding:1rem; border-radius:var(--radius-md); text-align:center;">
                            <h4 style="margin:0; color:#1d4ed8; font-size:2rem;">${exams.length}</h4>
                            <p style="margin:0.25rem 0 0; color:#3b82f6; font-size:0.9rem;">Toplam Deneme</p>
                        </div>
                        <div style="background:${avgScore >= 70 ? '#d1fae5' : avgScore >= 50 ? '#fef3c7' : '#fee2e2'}; padding:1rem; border-radius:var(--radius-md); text-align:center;">
                            <h4 style="margin:0; color:${avgScore >= 70 ? '#059669' : avgScore >= 50 ? '#d97706' : '#dc2626'}; font-size:2rem;">%${avgScore}</h4>
                            <p style="margin:0.25rem 0 0; color:#6b7280; font-size:0.9rem;">Ortalama Başarı</p>
                        </div>
                    </div>

                    <div class="exams-list">
                        ${exams.sort((a, b) => new Date(b.date) - new Date(a.date)).map(exam => `
                            <div class="exam-item" style="display:flex; align-items:center; padding:1rem; margin-bottom:0.75rem; background:white; border-radius:var(--radius-md); border-left:4px solid ${exam.score >= 70 ? 'var(--success)' : exam.score >= 50 ? '#f59e0b' : '#ef4444'};">
                                <div style="width:60px; height:60px; background:${exam.score >= 70 ? '#d1fae5' : exam.score >= 50 ? '#fef3c7' : '#fee2e2'}; border-radius:50%; display:flex; align-items:center; justify-content:center; margin-right:1rem;">
                                    <span style="font-weight:700; font-size:1.2rem; color:${exam.score >= 70 ? '#059669' : exam.score >= 50 ? '#d97706' : '#dc2626'};">${app.utils.escapeHtml(exam.score)}%</span>
                                </div>
                                <div style="flex:1;">
                                    <h4 style="margin:0; color:var(--text-main);">${app.utils.escapeHtml(exam.title)}</h4>
                                    <p style="margin:0.25rem 0 0; font-size:0.85rem; color:#6b7280;">
                                        <i class="fa-regular fa-calendar"></i> ${new Date(exam.date).toLocaleDateString('tr-TR')}
                                        ${exam.totalQuestions ? ` | ${app.utils.escapeHtml(exam.correctAnswers)}/${app.utils.escapeHtml(exam.totalQuestions)} doğru` : ''}
                                    </p>
                                    ${exam.notes ? `<p style="margin:0.5rem 0 0; font-size:0.85rem; color:#9ca3af;">${app.utils.escapeHtml(exam.notes)}</p>` : ''}
                                </div>
                                <button class="btn-icon danger" data-click="deleteExam" data-click-args="${app.utils.escapeHtml(JSON.stringify([s.id, exam.id]))}" title="Sil">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <div class="empty-state" style="text-align:center; padding:3rem; color:#9ca3af;">
                        <i class="fa-solid fa-file-lines" style="font-size:3rem; margin-bottom:1rem; opacity:0.5;"></i>
                        <p>Henüz deneme sonucu eklenmemiş.</p>
                        <p style="font-size:0.9rem;">Yapılan deneme sınavlarının sonuçlarını buradan takip edebilirsiniz.</p>
                    </div>
                `}
            `;
        };

        // Placeholder renders for other tabs (simplified for modularization step)
        // In real refactor, these would be expanded.
        const renderOtherTab = (tabName) => {
            // For now, implementing basic list renderers or placeholders
            if (tabName === 'homework') return renderHomeworkTab(student);
            if (tabName === 'logs') return renderLogsTab(student);
            if (tabName === 'flashcards') return renderFlashcardsTab(student);
            if (tabName === 'materials') return renderMaterialsTab(student);
            if (tabName === 'exams') return renderExamsTab(student);
            return `<div class="empty-state">Bu sekme yapım aşamasında.</div>`;
        };

        container.innerHTML = `
            ${renderHeader()}
            ${renderStats()}
            ${renderTabs()}
            <div class="tab-content" style="background:white; padding:1.5rem; border-radius:12px; box-shadow:0 2px 5px rgba(0,0,0,0.05);">
                ${app.ui.activeStudentTab === 'curriculum' ? renderCurriculumTab() : renderOtherTab(app.ui.activeStudentTab)}
            </div>
        `;
    }
});
