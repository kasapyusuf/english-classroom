/**
 * UI Components
 * Reusable render functions for UI elements
 */
Object.assign(app.render.components, {
    studentCard(student) {
        if (!student) return '';

        // Safety check for name
        const displayName = student.name ? student.name : 'İsimsiz Öğrenci';
        const avatarInitial = displayName.substring(0, 2).toUpperCase();

        // Calculate progress if not available directly
        let progress = { percentage: 0 };
        try {
            if (app.models && app.models.getStudentProgress) {
                progress = app.models.getStudentProgress(student.id);
            } else if (student.curriculum) {
                // Fallback logic
            }
        } catch (e) {
            console.warn('Progress calc error:', e);
        }

        // Ensure progress is an object
        if (!progress) progress = { percentage: 0 };

        // Determine badge color/text based on ageGroup
        const badgeClass = student.ageGroup === 'kids' ? 'badge-kids' :
            student.ageGroup === 'teens' ? 'badge-teens' : 'badge-adults';
        const badgeText = student.ageGroup === 'kids' ? 'Çocuk' :
            student.ageGroup === 'teens' ? 'Genç' : 'Yetişkin';

        return `
            <div class="student-card" data-click="showStudentProgress" data-click-args="${app.utils.escapeHtml(JSON.stringify([student.id]))}">
                <div class="student-header">
                    <div class="student-avatar">
                        ${app.utils.escapeHtml(avatarInitial)}
                    </div>
                    <span class="student-badge ${badgeClass}">${badgeText}</span>
                </div>
                <h3>${app.utils.escapeHtml(displayName)}</h3>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress.percentage}%"></div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: #6b7280; margin-top: 0.5rem;">
                    <span>İlerleme</span>
                    <span>%${progress.percentage}</span>
                </div>
                ${(student.package && student.package.total > 0) ? `
                   <div style="margin-top:0.8rem; font-size:0.8rem; padding-top:0.5rem; border-top:1px solid #f3f4f6;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.2rem;">
                            <span style="color:${(student.package.used || 0) >= student.package.total ? '#ef4444' : '#6b7280'}">
                                <i class="fa-solid fa-box-open"></i> ${app.utils.escapeHtml(student.package.used || 0)}/${app.utils.escapeHtml(student.package.total)}
                            </span>
                        </div>
                   </div>
                ` : ''}
            </div>
        `;
    },

    unitCard(unit, groupKey) {
        return `
            <div class="unit-card">
                <div class="unit-header">
                    <h4 data-click="openWordModal" data-click-args="${app.utils.escapeHtml(JSON.stringify([groupKey, unit.id]))}">${app.utils.escapeHtml(unit.title)}</h4>
                    <button class="delete-unit-btn" data-click="deleteUnit" data-click-args="${app.utils.escapeHtml(JSON.stringify([groupKey, unit.id]))}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
                <div class="unit-stats" data-click="openWordModal" data-click-args="${app.utils.escapeHtml(JSON.stringify([groupKey, unit.id]))}">
                    <span>${unit.words.length} kelime</span>
                    <i class="fa-solid fa-chevron-right"></i>
                </div>
            </div>
        `;
    }
});
