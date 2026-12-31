/**
 * View: Dashboard
 */
Object.assign(app.render, {
    dashboard() {
        const container = document.getElementById('view-container');
        const students = app.data.students || [];
        const studentCount = students.length;
        const logs = app.data.logs || [];

        // Financial Data calculation
        const schedule = app.data.schedule || [];
        const totalIncome = schedule.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
        const paidIncome = schedule.filter(i => i.isPaid).reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);

        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon blue"><i class="fa-solid fa-users"></i></div>
                    <div class="stat-info">
                        <h4>Toplam Öğrenci</h4>
                        <p>${studentCount}</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon green"><i class="fa-solid fa-money-bill-trend-up"></i></div>
                    <div class="stat-info">
                        <h4>Beklenen Gelir</h4>
                        <p>${totalIncome.toLocaleString('tr-TR')} TL</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon purple"><i class="fa-solid fa-hand-holding-dollar"></i></div>
                    <div class="stat-info">
                        <h4>Tahsil Edilen</h4>
                        <p>${paidIncome.toLocaleString('tr-TR')} TL</p>
                    </div>
                </div>
            </div>

            <div class="charts-section" style="background: white; padding: 1.5rem; border-radius: 16px; box-shadow: var(--shadow-sm); margin-top: 2rem;">
                <h3 style="margin-bottom: 1.5rem;">İstatistikler</h3>
                ${!studentCount && !schedule.length ? '<p>İlk öğrenciyi veya dersi eklediğinde grafikler burada görünecek.</p>' :
                    typeof Chart === 'undefined' ? '<p>Grafikler yüklenemedi. Özet tutarlar yukarıda.</p>' : `
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 1rem;">
                    <div style="height: 260px; min-width: 0;">
                        <canvas id="incomeChart"></canvas>
                    </div>
                    <div style="height: 260px; min-width: 0;">
                        <canvas id="studentDistChart"></canvas>
                    </div>
                </div>`}
            </div>

            <h3 style="margin-top: 2rem;">Son Eklenen Öğrenciler</h3>
            <div class="student-grid" style="margin-top: 1rem">
                ${students.slice(-3).reverse().map(student => app.render.components.studentCard(student)).join('')}
                ${studentCount === 0 ? '<p style="grid-column: 1/-1; color: #9ca3af; text-align: center; padding: 2rem;">Henüz öğrenci eklenmedi.</p>' : ''}
            </div>
        `;

        // Render charts after HTML is injected
        setTimeout(() => app.render.renderDashboardCharts(), 100);
    },

    renderDashboardCharts() {
        try {
            const incomeCtx = document.getElementById('incomeChart')?.getContext('2d');
            const distCtx = document.getElementById('studentDistChart')?.getContext('2d');

            if (!incomeCtx || !distCtx) return;

            // Destroy existing charts if they exist to prevent memory leaks
            if (window.incomeChartInstance) {
                window.incomeChartInstance.destroy();
            }
            if (window.studentDistChartInstance) {
                window.studentDistChartInstance.destroy();
            }

            // Income Chart Data
            const schedule = app.data.schedule || [];
            const paid = schedule.filter(i => i.isPaid).reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
            const unpaid = schedule.filter(i => !i.isPaid).reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);

            window.incomeChartInstance = new Chart(incomeCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Tahsil Edilen', 'Bekleyen'],
                    datasets: [{
                        data: [paid, unpaid],
                        backgroundColor: ['#10b981', '#f59e0b'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom' },
                        title: { display: true, text: 'Ödeme Durumu' }
                    }
                }
            });

            // Student Distribution
            const students = app.data.students || [];
            const kids = students.filter(s => s.ageGroup === 'kids').length;
            const teens = students.filter(s => s.ageGroup === 'teens').length;
            const adults = students.filter(s => s.ageGroup === 'young_adults').length;

            window.studentDistChartInstance = new Chart(distCtx, {
                type: 'bar',
                data: {
                    labels: ['Çocuklar', 'Gençler', 'Yetişkinler'],
                    datasets: [{
                        label: 'Öğrenci Sayısı',
                        data: [kids, teens, adults],
                        backgroundColor: ['#3b82f6', '#8b5cf6', '#ec4899'],
                        borderRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        title: { display: true, text: 'Yaş Grubu Dağılımı' }
                    },
                    scales: {
                        y: { beginAtZero: true, ticks: { stepSize: 1 } }
                    }
                }
            });
        } catch (error) {
            console.error('Chart render error:', error);
        }
    }
});
