/**
 * View: Notes
 */
Object.assign(app.render, {
    notesFilter: 'all', // 'all', 'active', 'completed'

    notes() {
        const container = document.getElementById('view-container');
        const allNotes = app.data.generalNotes || [];

        // Filter notes based on current filter
        let notes = allNotes;
        if (this.notesFilter === 'active') {
            notes = allNotes.filter(n => !n.completed);
        } else if (this.notesFilter === 'completed') {
            notes = allNotes.filter(n => n.completed);
        }

        // Counts for filter badges
        const activeCount = allNotes.filter(n => !n.completed).length;
        const completedCount = allNotes.filter(n => n.completed).length;

        container.innerHTML = `
            <div class="notes-page">
                <div class="notes-toolbar" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1.5rem;">
                    <div class="notes-filters" style="display:flex; gap:0.5rem;">
                        <button class="filter-btn ${this.notesFilter === 'all' ? 'active' : ''}" onclick="app.render.notesFilter = 'all'; app.render.notes();">
                            Tümü <span class="badge">${allNotes.length}</span>
                        </button>
                        <button class="filter-btn ${this.notesFilter === 'active' ? 'active' : ''}" onclick="app.render.notesFilter = 'active'; app.render.notes();">
                            Aktif <span class="badge">${activeCount}</span>
                        </button>
                        <button class="filter-btn ${this.notesFilter === 'completed' ? 'active' : ''}" onclick="app.render.notesFilter = 'completed'; app.render.notes();">
                            Tamamlanan <span class="badge">${completedCount}</span>
                        </button>
                    </div>
                    <button class="action-btn primary" onclick="app.ui.addGeneralNotePrompt()" style="padding: 0.8rem 1.5rem; font-size: 1rem; box-shadow: var(--shadow-md);">
                        <i class="fa-solid fa-plus"></i> Yeni Not Ekle
                    </button>
                </div>
                
                <div class="notes-grid">
                    ${notes.length ? notes.map(note => `
                        <div class="note-card color-${app.utils.escapeHtml(note.color || 'yellow')} ${note.completed ? 'completed' : ''}">
                            <div class="note-header">
                                <h3 style="${note.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${app.utils.escapeHtml(note.title)}</h3>
                                <div class="note-actions" style="display:flex; gap:0.5rem;">
                                    <button onclick="app.models.toggleNoteComplete('${note.id}'); app.render.notes();" 
                                        class="note-action-btn" title="${note.completed ? 'Geri Al' : 'Tamamla'}"
                                        style="color: ${note.completed ? 'var(--success)' : '#9ca3af'};">
                                        <i class="fa-solid fa-circle-check"></i>
                                    </button>
                                    <button onclick="app.ui.showCustomConfirm('Bu notu silmek istediğinize emin misiniz?').then(ok => { if(ok) { app.models.deleteGeneralNote('${note.id}'); app.render.notes(); }})" 
                                        class="note-action-btn delete" title="Sil">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="note-content" style="${note.completed ? 'opacity: 0.6;' : ''}">${app.utils.escapeHtml(note.content)}</div>
                            <div class="note-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:0.75rem; padding-top:0.75rem; border-top:1px solid rgba(0,0,0,0.1);">
                                <span class="note-date" style="font-size:0.75rem; color:#6b7280;">${new Date(note.date).toLocaleDateString('tr-TR')}</span>
                                ${note.completed ? '<span style="font-size:0.75rem; color:var(--success); font-weight:600;"><i class="fa-solid fa-check"></i> Tamamlandı</span>' : ''}
                            </div>
                        </div>
                    `).join('') : `
                        <div class="empty-state" style="grid-column: 1/-1; text-align:center; padding:3rem; color:#9ca3af;">
                            <i class="fa-solid fa-note-sticky" style="font-size:3rem; opacity:0.3; margin-bottom:1rem;"></i>
                            <p>${this.notesFilter === 'completed' ? 'Henüz tamamlanan not yok.' : this.notesFilter === 'active' ? 'Aktif not bulunmuyor.' : 'Henüz not eklenmedi.'}</p>
                        </div>
                    `}
                </div>
            </div>
        `;
    }
});
