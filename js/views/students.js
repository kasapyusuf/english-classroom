/**
 * View: Students
 */
Object.assign(app.render, {
    students() {
        const container = document.getElementById('view-container');

        // Initial render wrapper
        const renderList = (searchTerm = '', ageFilter = 'all') => {
            try {
                let filtered = app.data.students || [];

                // Create Fuse-like search or simple includes
                if (searchTerm) {
                    const term = searchTerm.toLowerCase();
                    filtered = filtered.filter(s =>
                        (s.name && s.name.toLowerCase().includes(term)) ||
                        (s.notes && s.notes.toLowerCase().includes(term))
                    );
                }

                if (ageFilter !== 'all') {
                    filtered = filtered.filter(s => s.ageGroup === ageFilter);
                }

                if (!app.render.components || !app.render.components.studentCard) {
                    console.error('StudentCard component not found');
                    return '<p style="color:red">Bileşen yüklenemedi.</p>';
                }

                const list = filtered.map(student => {
                    try {
                        return app.render.components.studentCard(student);
                    } catch (err) {
                        console.error('Error rendering student card:', err, student);
                        return ''; // Skip faulty cards
                    }
                }).join('');

                const grid = document.getElementById('student-grid-container');
                if (grid) {
                    grid.innerHTML = list.length ? list : '<p style="grid-column:1/-1; text-align:center; color:#9ca3af; padding:2rem;">Aradığınız kriterlere uygun öğrenci bulunamadı.</p>';
                }
                return list; // Return for initial render
            } catch (error) {
                console.error('Error in renderList:', error);
                const grid = document.getElementById('student-grid-container');
                if (grid) grid.innerHTML = '<p style="color:red">Liste oluşturulurken hata oluştu.</p>';
                return '';
            }
        };

        container.innerHTML = `
            <div class="students-page-header">
                <div class="search-filters">
                    <div class="search-box">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <input type="text" id="student-search" placeholder="Öğrenci ara...">
                    </div>
                    <select id="age-filter" class="filter-select">
                        <option value="all">Tüm Yaş Grupları</option>
                        <option value="kids">Çocuklar (6-9)</option>
                        <option value="teens">Gençler (10-14)</option>
                        <option value="young_adults">Yetişkinler (15+)</option>
                    </select>
                </div>

                <button class="add-student-btn" data-click="openModal" data-click-args="[&quot;studentModal&quot;]">
                    <i class="fa-solid fa-plus"></i> Yeni Öğrenci
                </button>
            </div>

            <div id="student-grid-container" class="student-grid">
                <!-- Initial load will be handled safest by calling renderList immediately after injection if we change this part, 
                     but for now let's inline safeguard it too -->
               ${(app.data.students && app.data.students.length) ?
                app.data.students.map(s => {
                    try {
                        return app.render.components.studentCard ? app.render.components.studentCard(s) : '';
                    } catch (e) { return ''; }
                }).join('')
                : '<p>Kayıtlı öğrenci bulunmamaktadır.</p>'}
            </div>
        `;

        // Attach event listeners
        const searchInput = document.getElementById('student-search');
        const ageSelect = document.getElementById('age-filter');

        const handleFilter = () => {
            renderList(searchInput.value, ageSelect.value);
        };

        if (searchInput) {
            searchInput.addEventListener('input', handleFilter);
        }
        if (ageSelect) {
            ageSelect.addEventListener('change', handleFilter);
        }
    }
});
