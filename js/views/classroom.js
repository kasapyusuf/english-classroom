/**
 * View: Classroom Mode
 */
Object.assign(app.render, {
    classroomDashboard() {
        const container = document.getElementById('view-container');
        const classes = app.data.classes || [];
        const logs = app.data.logs || [];

        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon purple"><i class="fa-solid fa-chalkboard-user"></i></div>
                    <div class="stat-info">
                        <h4>Sınıflar</h4>
                        <p>${classes.length}</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon blue"><i class="fa-solid fa-users"></i></div>
                    <div class="stat-info">
                        <h4>Toplam Öğrenci</h4>
                        <p>${classes.reduce((sum, c) => sum + c.students.length, 0)}</p>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-widgets-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; margin-top: 2rem;">
                ${app.render.renderTimerWidget ? app.render.renderTimerWidget() : ''}
                ${app.render.renderAttendanceWidget ? app.render.renderAttendanceWidget() : ''}
            </div>
            
            <div class="activity-section" style="background: white; padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-sm); margin-top: 2rem;">
                <h3 style="margin-bottom: 1.5rem; display:flex; align-items:center; gap:0.5rem;">
                    <i class="fa-solid fa-clock-rotate-left" style="color:var(--primary);"></i> Son Aktiviteler
                </h3>
                <div class="activity-list" style="max-height: 400px; overflow-y: auto;">
                    ${logs.slice(0, 10).map(log => `
                        <div class="activity-item" style="display: flex; gap: 1rem; padding: 0.8rem 0; border-bottom: 1px solid #f3f4f6;">
                            <div class="log-icon ${app.utils.escapeHtml(log.type || 'info')}" style="width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; flex-shrink: 0;">
                                <i class="fa-solid ${log.type === 'success' ? 'fa-check' : log.type === 'warning' ? 'fa-clock' : 'fa-info'}"></i>
                            </div>
                            <div class="log-content">
                                <div style="font-size: 0.9rem; font-weight: 500;">${app.utils.escapeHtml(log.action)}</div>
                                <div style="font-size: 0.8rem; color: #6b7280;">${app.utils.escapeHtml(log.details)}</div>
                                <div style="font-size: 0.7rem; color: #9ca3af;">${new Date(log.date).toLocaleTimeString('tr-TR')}</div>
                            </div>
                        </div>
                    `).join('')}
                    ${logs.length === 0 ? '<p style="text-align: center; color: #9ca3af; padding: 1rem;">Henüz aktivite yok.</p>' : ''}
                </div>
            </div>
        `;
    },

    classes() {
        const container = document.getElementById('view-container');
        const classes = app.data.classes || [];

        container.innerHTML = `
            <div class="view-header">
                <h3>Sınıflarım</h3>
                <button class="add-btn" data-click="addClassPrompt">
                    <i class="fa-solid fa-plus"></i> Yeni Sınıf
                </button>
            </div>
            
            <div class="classroom-grid">
                ${classes.map(c => `
                    <div class="class-card">
                        <div class="class-header">
                            <h3>${app.utils.escapeHtml(c.name)}</h3>
                            <span class="student-count">${c.students.length} Öğrenci</span>
                        </div>
                        <div class="class-actions">
                             <button class="action-btn sm" data-click="switchView" data-click-args="[&quot;random-picker&quot;]">
                                <i class="fa-solid fa-dharmachakra"></i> Araçlar
                            </button>
                             <button class="action-btn sm primary" data-click="classDetail" data-click-args="${app.utils.escapeHtml(JSON.stringify([c.id]))}">
                                <i class="fa-solid fa-eye"></i> Detay
                            </button>
                        </div>
                    </div>
                `).join('')}
                
                <div class="add-class-card" data-click="addClassPrompt">
                    <div style="background:var(--primary-light); width:60px; height:60px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:var(--primary); margin-bottom:1rem;">
                        <i class="fa-solid fa-plus"></i>
                    </div>
                    <span style="font-weight:600; color:var(--text-main);">Yeni Sınıf Ekle</span>
                    <span style="font-size:0.85rem; text-align:center; max-width:200px;">Sınıfınızı oluşturun ve öğrencilerinizi eklemeye başlayın.</span>
                </div>
            </div>
        `;
    },

    classDetail(classId) {
        const cls = app.data.classes.find(c => c.id === classId);
        if (!cls) return;

        const container = document.getElementById('view-container');

        // Store current tab in app.data if not set
        if (!app.data.classDetailTab) app.data.classDetailTab = 'students';

        container.innerHTML = `
            <div class="class-detail-page">
                <div class="header">
                    <button class="back-btn" data-click="classes"><i class="fa-solid fa-arrow-left"></i> Sınıflara Dön</button>
                    <div style="text-align:center;">
                        <h2>${app.utils.escapeHtml(cls.name)}</h2>
                        <span style="color:var(--text-light); font-size:0.9rem;">${cls.students.length} Öğrenci</span>
                    </div>
                    <button class="add-student-btn" data-click="addStudentToClassPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([classId]))}">
                        <i class="fa-solid fa-user-plus"></i> Öğrenci Ekle
                    </button>
                </div>
                
                <div class="tab-nav">
                    <button class="tab-item ${app.data.classDetailTab === 'students' ? 'active' : ''}" data-click="selectClassTab" data-click-args="${app.utils.escapeHtml(JSON.stringify([classId, 'students']))}">
                        <i class="fa-solid fa-users"></i> Öğrenciler
                    </button>
                    <button class="tab-item ${app.data.classDetailTab === 'attendance' ? 'active' : ''}" data-click="selectClassTab" data-click-args="${app.utils.escapeHtml(JSON.stringify([classId, 'attendance']))}">
                        <i class="fa-solid fa-clipboard-check"></i> Yoklama Geçmişi
                    </button>
                </div>
                
                <div class="tab-content">
                    ${app.data.classDetailTab === 'students' ? this.renderStudentsList(cls, classId) : this.renderAttendanceHistory(cls, classId)}
                </div>
            </div>
        `;
    },

    renderStudentsList(cls, classId) {
        if (cls.students.length === 0) {
            return `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-light); background: rgba(255,255,255,0.5); border-radius:12px; border: 2px dashed var(--border-color);">
                    <i class="fa-solid fa-users-slash" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>Bu sınıfta henüz öğrenci yok.</p>
                    <button data-click="addStudentToClassPrompt" data-click-args="${app.utils.escapeHtml(JSON.stringify([classId]))}" style="margin-top:1rem; color:var(--primary); background:none; border:none; font-weight:600; cursor:pointer;">
                        + İlk Öğrenciyi Ekle
                    </button>
                </div>
            `;
        }

        return `
            <div class="class-students-list">
                ${cls.students.map(s => `
                    <div class="class-student-item">
                        <div class="avatar">${app.utils.escapeHtml(s.name.substring(0, 2).toUpperCase())}</div>
                        <span>${app.utils.escapeHtml(s.name)}</span>
                    </div>
                `).join('')}
            </div>
        `;
    },

    renderAttendanceHistory(cls, classId) {
        const history = app.models.getAttendanceHistory(classId);

        if (history.length === 0) {
            return `
                <div style="text-align: center; padding: 3rem; color: var(--text-light);">
                    <i class="fa-solid fa-calendar-xmark" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                    <p style="font-size: 1.1rem; margin-bottom: 0.5rem;">Henüz yoklama kaydı yok</p>
                    <p style="font-size: 0.9rem;">Dashboard'dan yoklama almaya başlayın.</p>
                </div>
            `;
        }

        return `
            <div class="attendance-history-list">
                ${history.map(record => `
                    <div class="attendance-record">
                        <div class="attendance-date">
                            <i class="fa-solid fa-calendar-day"></i>
                            <span>${app.utils.escapeHtml(record.date)}</span>
                            <span class="attendance-stats">${record.present.length}/${cls.students.length} Mevcut</span>
                        </div>
                        <div class="attendance-students">
                            ${record.present.map(name => `
                                <div class="student-status present">
                                    <i class="fa-solid fa-circle-check"></i>
                                    <span>${app.utils.escapeHtml(name)}</span>
                                </div>
                            `).join('')}
                            ${record.absent.map(name => `
                                <div class="student-status absent">
                                    <i class="fa-solid fa-circle-xmark"></i>
                                    <span>${app.utils.escapeHtml(name)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },

    // Random Picker/Wheel View
    // Classroom Tools Dashboard
    randomPicker() {
        const container = document.getElementById('view-container');
        container.innerHTML = `
            <div class="view-header">
                <h3><i class="fa-solid fa-shapes"></i> Sınıf Araçları</h3>
                <p class="text-muted">Öğrencilerin ilgisini çekecek interaktif oyunlar ve araçlar.</p>
            </div>

            <div class="tools-grid-dashboard">
                <!-- 1. Görev Çarkı -->
                <div class="tool-card-item" data-click="openSpinner">
                    <div class="tool-icon-wrapper color-1">
                        <i class="fa-solid fa-dharmachakra"></i>
                    </div>
                    <h4>Görev Çarkım</h4>
                    <p>Renkler, sayılar ve hayvanlarla eğlenceli görevler.</p>
                </div>

                <!-- 2. Nesne Dedektifi -->
                <div class="tool-card-item" data-click="openDetective">
                    <div class="tool-icon-wrapper color-2">
                        <i class="fa-solid fa-magnifying-glass"></i>
                    </div>
                    <h4>Nesne Dedektifi</h4>
                    <p>Sınıfta belirli özelliklere sahip nesneleri bulma oyunu.</p>
                </div>

                <!-- 3. Hareket Matriksi -->
                <div class="tool-card-item" data-click="openMovement">
                    <div class="tool-icon-wrapper color-3">
                        <i class="fa-solid fa-person-running"></i>
                    </div>
                    <h4>Hareket Matriksi</h4>
                    <p>Hayvan taklitleri ve eğlenceli hareket kombinasyonları.</p>
                </div>

                <!-- 4. Kelime Avcısı -->
                <div class="tool-card-item" data-click="openPictureCards">
                    <div class="tool-icon-wrapper color-4">
                        <i class="fa-solid fa-image"></i>
                    </div>
                    <h4>Kelime Avcısı</h4>
                    <p>Resme bak ve İngilizce karşılığını bul.</p>
                </div>

                <!-- 5. Hikaye Küpleri -->
                <div class="tool-card-item" data-click="openStoryCubes">
                    <div class="tool-icon-wrapper color-5">
                        <i class="fa-solid fa-cubes"></i>
                    </div>
                    <h4>Hikaye Küpleri</h4>
                    <p>Rastgele karakter, nesne ve yer ile hikaye oluştur.</p>
                </div>

                <!-- 6. Öğrenci Seçici (Eski Çark) -->
                <div class="tool-card-item" data-click="openModal" data-click-args="[&quot;pickerModal&quot;]">
                    <div class="tool-icon-wrapper color-6">
                        <i class="fa-solid fa-user-tag"></i>
                    </div>
                    <h4>Öğrenci Seçici</h4>
                    <p>Sınıf içinden rastgele bir öğrenci seç.</p>
                </div>
            </div>
        `;
    }
});
