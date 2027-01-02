/**
 * View: Financials
 */
Object.assign(app.render, {
    financials() {
        const container = document.getElementById('view-container');
        const transactions = app.data.transactions || [];
        const students = app.data.students || [];

        // Also include student payments as income
        const studentPayments = [];
        students.forEach(s => {
            if (s.payments && s.payments.length) {
                s.payments.forEach(p => {
                    studentPayments.push({
                        id: p.id || `payment-${s.id}-${p.date}`,
                        type: 'income',
                        category: 'Öğrenci Ödemesi',
                        description: s.name,
                        amount: parseFloat(p.amount) || 0,
                        date: p.date,
                        isStudentPayment: true,
                        studentId: s.id
                    });
                });
            }
        });

        // Combine all transactions
        const allTransactions = [...transactions, ...studentPayments];

        // Calculate totals
        const totalIncome = allTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
        const totalExpense = allTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
        const balance = totalIncome - totalExpense;

        // Current month
        const currentMonth = new Date().toISOString().substring(0, 7);
        const monthIncome = allTransactions.filter(t => t.type === 'income' && t.date.startsWith(currentMonth)).reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
        const monthExpense = allTransactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth)).reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

        // Sort by date desc
        allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        container.innerHTML = `
            <div class="financial-dashboard" style="max-width: 1000px; margin: 0 auto;">
                <!-- Action Buttons -->
                <div style="display:flex; gap:1rem; margin-bottom:1.5rem; flex-wrap:wrap;">
                    <button data-click="addTransactionPrompt" data-click-args="[&quot;income&quot;]" style="background:#16a34a; color:white; border:none; padding:0.8rem 1.5rem; border-radius:8px; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:0.5rem;">
                        <i class="fa-solid fa-plus"></i> Gelir Ekle
                    </button>
                    <button data-click="addTransactionPrompt" data-click-args="[&quot;expense&quot;]" style="background:#ef4444; color:white; border:none; padding:0.8rem 1.5rem; border-radius:8px; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:0.5rem;">
                        <i class="fa-solid fa-minus"></i> Gider Ekle
                    </button>
                </div>

                <!-- Stats Cards -->
                <div class="stats-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; margin-bottom:2rem;">
                    <div class="stat-card" style="background:var(--bg-white); padding:1.25rem; border-radius:12px; box-shadow:0 4px 6px -1px rgba(0,0,0,0.1); border-left:4px solid #16a34a;">
                        <h3 style="margin:0; color:var(--text-secondary); font-size:0.8rem;">Toplam Gelir</h3>
                        <p style="font-size:1.5rem; font-weight:bold; color:#16a34a; margin:0.3rem 0;">+${totalIncome.toLocaleString('tr-TR')} ₺</p>
                    </div>
                    <div class="stat-card" style="background:var(--bg-white); padding:1.25rem; border-radius:12px; box-shadow:0 4px 6px -1px rgba(0,0,0,0.1); border-left:4px solid #ef4444;">
                        <h3 style="margin:0; color:var(--text-secondary); font-size:0.8rem;">Toplam Gider</h3>
                        <p style="font-size:1.5rem; font-weight:bold; color:#ef4444; margin:0.3rem 0;">-${totalExpense.toLocaleString('tr-TR')} ₺</p>
                    </div>
                    <div class="stat-card" style="background:var(--bg-white); padding:1.25rem; border-radius:12px; box-shadow:0 4px 6px -1px rgba(0,0,0,0.1); border-left:4px solid var(--primary);">
                        <h3 style="margin:0; color:var(--text-secondary); font-size:0.8rem;">Net Bakiye</h3>
                        <p style="font-size:1.5rem; font-weight:bold; color:${balance >= 0 ? '#16a34a' : '#ef4444'}; margin:0.3rem 0;">${balance >= 0 ? '+' : ''}${balance.toLocaleString('tr-TR')} ₺</p>
                    </div>
                    <div class="stat-card" style="background:var(--bg-white); padding:1.25rem; border-radius:12px; box-shadow:0 4px 6px -1px rgba(0,0,0,0.1); border-left:4px solid var(--secondary);">
                        <h3 style="margin:0; color:var(--text-secondary); font-size:0.8rem;">Bu Ay (Net)</h3>
                        <p style="font-size:1.5rem; font-weight:bold; color:${(monthIncome - monthExpense) >= 0 ? '#16a34a' : '#ef4444'}; margin:0.3rem 0;">${(monthIncome - monthExpense) >= 0 ? '+' : ''}${(monthIncome - monthExpense).toLocaleString('tr-TR')} ₺</p>
                    </div>
                </div>

                <!-- Transactions List -->
                <div class="transactions-section" style="background:var(--bg-white); padding:1.5rem; border-radius:12px; box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);">
                    <h3 style="margin-top:0; margin-bottom:1rem;">Son İşlemler</h3>
                    <div class="transactions-list" style="max-height:500px; overflow-y:auto;">
                        ${allTransactions.length > 0 ? allTransactions.slice(0, 20).map(t => `
                            <div class="transaction-item" style="display:flex; justify-content:space-between; align-items:center; padding:1rem; border-bottom:1px solid #f3f4f6;">
                                <div style="display:flex; align-items:center; gap:1rem;">
                                    <div style="width:40px; height:40px; background:${t.type === 'income' ? '#dcfce7' : '#fee2e2'}; color:${t.type === 'income' ? '#16a34a' : '#ef4444'}; border-radius:50%; display:flex; align-items:center; justify-content:center;">
                                        <i class="fa-solid ${t.type === 'income' ? 'fa-arrow-down' : 'fa-arrow-up'}"></i>
                                    </div>
                                    <div>
                                        <div style="font-weight:600; color:#1f2937;">${app.utils.escapeHtml(t.description)}</div>
                                        <div style="font-size:0.8rem; color:#6b7280;">${app.utils.escapeHtml(t.category)} • ${new Date(t.date).toLocaleDateString('tr-TR')}</div>
                                    </div>
                                </div>
                                <div style="display:flex; align-items:center; gap:1rem;">
                                    <span style="font-weight:bold; color:${t.type === 'income' ? '#16a34a' : '#ef4444'};">${t.type === 'income' ? '+' : '-'}${app.utils.escapeHtml(t.amount.toLocaleString('tr-TR'))} ₺</span>
                                    <button data-click="deletePayment" data-click-args="${app.utils.escapeHtml(JSON.stringify([t.isStudentPayment, t.studentId, t.id]))}" style="background:none; border:none; cursor:pointer; color:#9ca3af; padding:0.3rem;" title="Sil">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        `).join('') : '<p style="text-align:center; color:#9ca3af; padding:2rem;">Henüz işlem yok. Yukarıdaki butonlardan gelir veya gider ekleyebilirsiniz.</p>'}
                    </div>
                </div>
            </div>
        `;
    }
});
