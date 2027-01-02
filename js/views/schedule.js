/**
 * View: Schedule
 */
Object.assign(app.render, {
    schedule() {
        const container = document.getElementById('view-container');
        const schedule = app.data.schedule || [];
        const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

        container.innerHTML = `
            <div class="schedule-page">
                <div class="schedule-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem;">
                    <h2>Haftalık Ders Programı</h2>
                    <button data-click="addSchedulePrompt" style="background:var(--primary); color:white; border:none; padding:0.8rem 1.5rem; border-radius:8px; cursor:pointer; font-weight:600;">
                        <i class="fa-solid fa-plus"></i> Ders Ekle
                    </button>
                </div>
                
                <div class="schedule-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:1.5rem;">
                    ${days.map(day => {
            const dayItems = schedule.filter(i => i.day.toLowerCase() === day.toLowerCase())
                .sort((a, b) => a.time.localeCompare(b.time));

            return `
                            <div class="day-card" style="background:white; border-radius:12px; padding:1.5rem; box-shadow:0 10px 15px -3px rgba(0,0,0,0.1); border-top: 4px solid var(--primary);">
                                <h3 style="margin-top:0; border-bottom:1px solid #eee; padding-bottom:0.8rem; margin-bottom:1rem; color: #374151; font-weight:700;">${day}</h3>
                                ${dayItems.length ? `
                                    <div class="day-items" style="display:flex; flex-direction:column; gap:0.8rem;">
                                        ${dayItems.map(item => `
                                            <div class="schedule-item" style="display:flex; align-items:center; gap:0.8rem; padding:0.8rem; background:#f3f4f6; border-radius:8px; font-size:0.95rem; border:1px solid #e5e7eb;">
                                                <span style="font-weight:800; color:var(--primary); min-width:50px;">${app.utils.escapeHtml(item.time)}</span>
                                                <div style="flex-grow:1; display:flex; flex-direction:column;">
                                                    <span style="font-weight:600; color:#1f2937;">${app.utils.escapeHtml(item.studentName || 'Öğrenci')}</span>
                                                    <span style="font-size:0.8rem; color:#6b7280;">${app.utils.escapeHtml(item.price)}₺</span>
                                                </div>
                                                <div style="display:flex; align-items:center; gap:5px;">
                                                    <button data-click="togglePayment" data-click-args="${app.utils.escapeHtml(JSON.stringify([item.id]))}" style="border:none; background:none; cursor:pointer;" title="${item.isPaid ? 'Ödendi' : 'Ödenmedi'}">
                                                        <i class="fa-solid fa-circle-check" style="font-size:1.2rem; color:${item.isPaid ? '#10b981' : '#d1d5db'}; transition: color 0.2s;"></i>
                                                    </button>
                                                    <button data-click="deleteScheduleItem" data-click-args="${app.utils.escapeHtml(JSON.stringify([item.id]))}" style="border:none; background:none; cursor:pointer; color:#ef4444; opacity:0.8; transition: opacity 0.2s;" data-mouseover="showControl" data-mouseout="softenControl">
                                                        <i class="fa-solid fa-trash"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : '<p style="color:#9ca3af; font-size:0.9rem; font-style:italic; text-align:center;">Bugün boş</p>'}
                            </div>
                        `;
        }).join('')}
                </div>
            </div>
         `;
    },

    // Classroom Schedule (Sınıf modu için)
    classSchedule() {
        const container = document.getElementById('view-container');
        const schedule = app.data.classSchedule || [];
        const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];

        container.innerHTML = `
            <div class="schedule-page">
                <div class="schedule-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem;">
                    <h2>Haftalık Ders Programı</h2>
                    <button data-click="addClassSchedulePrompt" style="background:var(--primary); color:white; border:none; padding:0.8rem 1.5rem; border-radius:8px; cursor:pointer; font-weight:600;">
                        <i class="fa-solid fa-plus"></i> Ders Ekle
                    </button>
                </div>
                
                <div class="schedule-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:1.5rem;">
                    ${days.map(day => {
            const dayItems = schedule.filter(i => i.day.toLowerCase() === day.toLowerCase())
                .sort((a, b) => a.time.localeCompare(b.time));

            return `
                            <div class="day-card" style="background:white; border-radius:12px; padding:1.5rem; box-shadow:0 10px 15px -3px rgba(0,0,0,0.1); border-top: 4px solid var(--success);">
                                <h3 style="margin-top:0; border-bottom:1px solid #eee; padding-bottom:0.8rem; margin-bottom:1rem; color: #374151; font-weight:700;">${day}</h3>
                                ${dayItems.length ? `
                                    <div class="day-items" style="display:flex; flex-direction:column; gap:0.8rem;">
                                        ${dayItems.map(item => `
                                            <div class="schedule-item" style="display:flex; align-items:flex-start; gap:0.8rem; padding:0.8rem; background:#f0fdf4; border-radius:8px; font-size:0.95rem; border:1px solid #bbf7d0;">
                                                <span style="font-weight:800; color:var(--success); min-width:50px;">${app.utils.escapeHtml(item.time)}</span>
                                                <div style="flex-grow:1; display:flex; flex-direction:column; gap:0.2rem;">
                                                    <span style="font-weight:600; color:#1f2937;">${app.utils.escapeHtml(item.className || 'Sınıf')}</span>
                                                    <span style="font-size:0.85rem; color:var(--primary); font-weight:500;">${app.utils.escapeHtml(item.subject || '')}</span>
                                                    ${item.topic ? `<span style="font-size:0.8rem; color:#6b7280;">${app.utils.escapeHtml(item.topic)}</span>` : ''}
                                                </div>
                                                <button data-click="deleteClassScheduleItem" data-click-args="${app.utils.escapeHtml(JSON.stringify([item.id]))}" style="border:none; background:none; cursor:pointer; color:#ef4444; opacity:0.8; transition: opacity 0.2s;" data-mouseover="showControl" data-mouseout="softenControl">
                                                    <i class="fa-solid fa-trash"></i>
                                                </button>
                                            </div>
                                        `).join('')}
                                    </div>
                                ` : '<p style="color:#9ca3af; font-size:0.9rem; font-style:italic; text-align:center;">Bugün boş</p>'}
                            </div>
                        `;
        }).join('')}
                </div>
            </div>
         `;
    }
});
