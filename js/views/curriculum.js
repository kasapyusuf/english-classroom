/**
 * View: Curriculum
 */
Object.assign(app.render, {
    curriculum() {
        const container = document.getElementById('view-container');

        // Check if CURRICULUM_DATA is available
        if (typeof CURRICULUM_DATA === 'undefined') {
            container.innerHTML = '<div class="error-view" style="padding: 2rem; text-align: center; color: #ef4444;"><i class="fa-solid fa-exclamation-triangle"></i> Müfredat verileri yüklenemedi.</div>';
            return;
        }

        try {
            const activeTab = app.data.curriculumTab || 'meb';
            const selectedMuf = app.data.selectedMuf || 'muf2';
            const selectedLevel = app.data.selectedLevel || (selectedMuf === 'muf2' ? 'level1' : 'year5');

            // Sample Tab Content
            const renderMebTab = () => {
                const mufData = CURRICULUM_DATA[selectedMuf];
                const levels = mufData.levels;
                const currentLevel = levels[selectedLevel];
                const localUnits = app.data.curriculum[selectedMuf] || [];
                const themes = (currentLevel?.themes || []).map(theme =>
                    localUnits.find(unit => unit.id === theme.id) || theme
                );

                const levelOptions = Object.entries(levels).map(([key, val]) =>
                    `<option value="${key}" ${key === selectedLevel ? 'selected' : ''}>${val.title}</option>`
                ).join('');

                return `
                <div class="meb-header">
                    <div class="meb-selector">
                        <button class="muf-btn ${selectedMuf === 'muf2' ? 'active' : ''}" onclick="app.ui.selectMuf('muf2')">
                            <i class="fa-solid fa-child"></i> Okul Öncesi
                        </button>
                        <button class="muf-btn ${selectedMuf === 'muf1' ? 'active' : ''}" onclick="app.ui.selectMuf('muf1')">
                            <i class="fa-solid fa-school"></i> Ortaokul
                        </button>
                    </div>
                    <select class="level-select" onchange="app.ui.selectLevel(this.value)">
                        ${levelOptions}
                    </select>
                </div>
                
                ${mufData.programInfo ? `
                    <div class="program-info-banner" style="background: #fdf2f8; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid #fce7f3;">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <div>
                                <h4 style="color:#be185d; margin-bottom:0.5rem;"><i class="fa-solid fa-layer-group"></i> ${mufData.description}</h4>
                                <p style="font-size:0.9rem; color:#831843;">Etkinlikleri grubun ilgi alanına ve gelişimine göre uyarlayın.</p>
                            </div>
                            <button onclick="app.ui.showProgramAnalysis()" style="background:#be185d; color:white; border:none; padding:0.5rem 1rem; border-radius:6px; cursor:pointer;">
                                <i class="fa-solid fa-chart-pie"></i> Etkinlik Önerileri
                            </button>
                        </div>
                    </div>
                ` : `<p class="meb-desc"><i class="fa-solid fa-info-circle"></i> ${mufData.description}</p>`}

                <div class="theme-grid">
                    ${themes.map((theme, idx) => `
                        <div class="theme-card" onclick="app.ui.openMebWordModal('${selectedMuf}', '${selectedLevel}', '${theme.id}')">
                            <div class="theme-number">${idx + 1}</div>
                            <h4>${app.utils.escapeHtml(theme.title)}</h4>
                            <div style="font-size:0.8rem; color:#6b7280; margin-top:0.5rem;">
                                <span class="word-count"><i class="fa-solid fa-font"></i> ${theme.words.length} Kelime</span>
                                ${theme.structures ? `<span style="margin-left:0.5rem;"><i class="fa-solid fa-comments"></i> ${theme.structures.length} Yapı</span>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            };

            // Custom Tab Content
            const renderCustomTab = () => {
                const renderGroup = (groupKey, title, colorClass) => {
                    const units = app.data.curriculum[groupKey] || [];
                    return `
                    <div class="curriculum-column">
                        <div class="column-header ${colorClass}">
                            <h3>${title}</h3>
                            <button onclick="app.ui.openUnitModal('${groupKey}')" class="add-unit-sm"><i class="fa-solid fa-plus"></i></button>
                        </div>
                        <div class="unit-list">
                            ${units.length ? units.map(u => app.render.components.unitCard(u, groupKey)).join('') : '<p class="empty-msg">Ünite yok</p>'}
                        </div>
                    </div>
                `;
                };
                return `
                <div class="curriculum-grid">
                    ${renderGroup('kids', 'Çocuklar (6-9)', 'blue')}
                    ${renderGroup('teens', 'Gençler (10-14)', 'pink')}
                    ${renderGroup('young_adults', 'Yetişkinler (15+)', 'red')}
                </div>
            `;
            };

            container.innerHTML = `
            <div class="curriculum-tabs">
                <button class="tab-btn ${activeTab === 'meb' ? 'active' : ''}" onclick="app.ui.switchCurriculumTab('meb')">
                    <i class="fa-solid fa-graduation-cap"></i> Örnek Temalar
                </button>
                <button class="tab-btn ${activeTab === 'custom' ? 'active' : ''}" onclick="app.ui.switchCurriculumTab('custom')">
                    <i class="fa-solid fa-puzzle-piece"></i> Özel Üniteler
                </button>
            </div>
            <div class="curriculum-content">
                ${activeTab === 'meb' ? renderMebTab() : renderCustomTab()}
            </div>
        `;
        } catch (error) {
            console.error('Curriculum render error:', error);
            container.innerHTML = '<div class="error-view" style="padding: 2rem; text-align: center; color: #ef4444;"><i class="fa-solid fa-exclamation-triangle"></i> Müfredat yüklenirken hata oluştu.</div>';
        }
    },

    wordList(words, group, unitId, structures = []) {
        const listContainer = document.getElementById('wordList');
        if (!listContainer) return;

        structures = app.data.curriculum[group]?.find(unit => unit.id === unitId)?.structures || structures;
        let content = '';

        // Structures Section (if available)
        if (structures && structures.length > 0) {
            content += `
                <div class="structures-section" style="margin-bottom: 1.5rem; background: #f0fdf4; padding: 1rem; border-radius: 8px; border: 1px solid #dcfce7;">
                    <h5 style="color: #166534; margin-bottom: 0.8rem; font-weight: 600;"><i class="fa-solid fa-comments"></i> Kalıp İfadeler & Yapılar</h5>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        ${structures.map(s => `<span style="background: white; padding: 0.4rem 0.8rem; border-radius: 20px; color: #15803d; font-size: 0.9rem; border: 1px solid #bbf7d0;">${app.utils.escapeHtml(s)}</span>`).join('')}
                    </div>
                </div>
            `;
        }

        if (!words || words.length === 0) {
            content += `
                <div style="text-align: center; padding: 3rem 1rem; color: #9ca3af; background: white; border-radius: 12px; border: 2px dashed #e5e7eb;">
                    <i class="fa-solid fa-layer-group" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p style="margin: 0;">Bu ünitede henüz kelime yok.</p>
                </div>
            `;
        } else {
            content += words.map(w => `
                <div class="word-item" style="background: white; border: 1px solid #e5e7eb; border-radius: 12px; padding: 1rem; display: flex; justify-content: space-between; align-items: flex-start; transition: transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.borderColor='#d1d5db'; this.style.boxShadow='0 2px 4px rgba(0,0,0,0.05)';" onmouseout="this.style.borderColor='#e5e7eb'; this.style.boxShadow='none';">
                    <div class="word-content" style="flex: 1;">
                        <div class="word-main" style="display: flex; align-items: baseline; gap: 0.8rem; margin-bottom: 0.5rem;">
                            <span style="font-weight: 700; color: #1f2937; font-size: 1.1rem;">${app.utils.escapeHtml(w.term)}</span>
                            <span style="color: #9ca3af; font-size: 0.9rem;"><i class="fa-solid fa-arrow-right"></i></span>
                            <span style="color: #4b5563; font-weight: 500;">${app.utils.escapeHtml(w.translation)}</span>
                        </div>
                        <div class="word-hints" style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
                            ${(w.hints || []).map(h => `<span class="hint-tag" style="background: #f3f4f6; color: #4b5563; font-size: 0.8rem; padding: 0.2rem 0.6rem; border-radius: 6px;">${app.utils.escapeHtml(h)}</span>`).join('')}
                        </div>
                    </div>
                    <button class="delete-word-btn" onclick="app.models.deleteWord('${group}', '${unitId}', '${w.id}'); app.render.wordList(app.data.curriculum['${group}'].find(u => u.id === '${unitId}').words, '${group}', '${unitId}'); app.render.curriculum();" style="background: none; border: none; color: #ef4444; cursor: pointer; padding: 0.5rem; opacity: 0.6; transition: opacity 0.2s;" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0.6" title="Sil">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            `).join('');
        }

        listContainer.innerHTML = content;
    },
});
