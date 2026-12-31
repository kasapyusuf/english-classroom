/**
 * View: Settings (Enhanced)
 */
Object.assign(app.render, {
    settings() {
        const container = document.getElementById('view-container');
        const storageStats = app.storage.getStats ? app.storage.getStats() : null;
        const backups = app.storage.getBackups ? app.storage.getBackups() : [];
        const hasPin = app.security && app.security.hasPin ? app.security.hasPin() : false;

        container.innerHTML = `
            <div class="settings-page" style="max-width: 900px; margin: 0 auto;">
                
                <!-- Theme Settings -->
                <div class="settings-section">
                    <h3><i class="fa-solid fa-palette"></i> Tema Ayarları</h3>
                    <div class="settings-grid">
                        <div class="settings-card">
                            <i class="fa-solid fa-moon"></i>
                            <h4>Karanlık Mod</h4>
                            <p>Göz yorgunluğunu azaltmak için karanlık temayı etkinleştirin.</p>
                            <div class="toggle-container">
                                <label class="switch">
                                    <input type="checkbox" id="dark-mode-toggle" ${app.theme && app.theme.current === 'dark' ? 'checked' : ''} onchange="app.theme.toggle()">
                                    <span class="slider round"></span>
                                </label>
                                <span id="theme-status">${app.theme && app.theme.current === 'dark' ? 'Açık' : 'Kapalı'}</span>
                            </div>
                        </div>
                        <div class="settings-card">
                            <i class="fa-solid fa-swatchbook"></i>
                            <h4>Renk Teması</h4>
                            <p>Uygulama ana rengini seçin.</p>
                            <div class="color-options" style="display:flex; gap:0.5rem; margin-top:1rem;">
                                ${['red', 'blue', 'green', 'purple', 'orange'].map(color => `
                                    <button onclick="app.theme.setColor('${color}')" 
                                        class="color-btn ${app.theme && app.theme.currentColor === color ? 'active' : ''}" 
                                        style="width:36px; height:36px; border-radius:50%; border:3px solid ${app.theme && app.theme.currentColor === color ? 'var(--text-main)' : 'transparent'}; cursor:pointer; background:${color === 'red' ? '#ff4747' :
                color === 'blue' ? '#3b82f6' :
                    color === 'green' ? '#10b981' :
                        color === 'purple' ? '#8b5cf6' : '#f97316'
            };">
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Security Settings -->
                <div class="settings-section">
                    <h3><i class="fa-solid fa-shield-halved"></i> Güvenlik</h3>
                    <div class="settings-grid">
                        <div class="settings-card">
                            <i class="fa-solid fa-lock"></i>
                            <h4>PIN Koruması</h4>
                            <p>${hasPin ? 'PIN koruması aktif.' : 'Uygulamayı PIN ile koruyun.'}</p>
                            ${hasPin ? `
                                <button class="settings-btn danger" onclick="app.security.removePin(); app.render.settings();">
                                    <i class="fa-solid fa-unlock"></i> PIN'i Kaldır
                                </button>
                            ` : `
                                <button class="settings-btn primary" onclick="app.render.showPinSetup()">
                                    <i class="fa-solid fa-key"></i> PIN Ayarla
                                </button>
                            `}
                        </div>
                        <div class="settings-card">
                            <i class="fa-solid fa-bell"></i>
                            <h4>Bildirimler</h4>
                            <p>Ders hatırlatmaları için bildirim izni.</p>
                            <button class="settings-btn primary" onclick="app.notifications.requestPermission()">
                                <i class="fa-solid fa-bell-slash"></i> İzin Ver
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Storage Stats -->
                ${storageStats ? `
                <div class="settings-section">
                    <h3><i class="fa-solid fa-chart-pie"></i> Depolama Kullanımı</h3>
                    <div class="storage-stats" style="background:var(--bg-color); padding:1.5rem; border-radius:12px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                            <span style="font-weight:600;">Toplam Kullanım</span>
                            <span style="color:var(--primary); font-weight:700;">${storageStats.totalKB} KB</span>
                        </div>
                        <div class="progress-bar" style="height:12px; background:#e5e7eb; border-radius:6px; overflow:hidden;">
                            <div style="width:${parseFloat(storageStats.quotaUsed)}%; height:100%; background:var(--primary); border-radius:6px;"></div>
                        </div>
                        <p style="font-size:0.8rem; color:var(--text-light); margin-top:0.5rem;">Tahmini kullanım (5 MB üzerinden): ${storageStats.quotaUsed}</p>
                        
                        <div style="margin-top:1rem; display:grid; grid-template-columns:repeat(auto-fill, minmax(120px, 1fr)); gap:0.5rem;">
                            ${Object.entries(storageStats.items).map(([name, size]) => `
                                <div style="background:white; padding:0.5rem; border-radius:8px; text-align:center;">
                                    <div style="font-size:0.7rem; color:var(--text-light); text-transform:capitalize;">${name}</div>
                                    <div style="font-weight:600; font-size:0.9rem;">${(size / 1024).toFixed(1)} KB</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                ` : ''}

                <!-- Backup Management -->
                <div class="settings-section">
                    <h3><i class="fa-solid fa-database"></i> Veri Yönetimi</h3>
                    <div class="settings-grid">
                        <div class="settings-card">
                            <i class="fa-solid fa-download"></i>
                            <h4>Yedekle</h4>
                            <p>Ders kayıtlarını, notları ve ödemeleri JSON olarak indirin. PIN ve görünüm ayarları dahil edilmez.</p>
                            <button class="settings-btn primary" onclick="app.models.exportData()">
                                <i class="fa-solid fa-file-export"></i> Yedek İndir
                            </button>
                        </div>
                        <div class="settings-card">
                            <i class="fa-solid fa-upload"></i>
                            <h4>Geri Yükle</h4>
                            <p>Yedek dosyasından verilerinizi geri yükleyin.</p>
                            <input type="file" id="import-file" style="display:none" accept=".json" onchange="app.models.importData(this)">
                            <button class="settings-btn primary" onclick="document.getElementById('import-file').click()">
                                <i class="fa-solid fa-file-import"></i> Yedek Yükle
                            </button>
                        </div>
                        <div class="settings-card" style="border-color:#fee2e2; background:#fef2f2;">
                            <i class="fa-solid fa-trash-can" style="color:#ef4444;"></i>
                            <h4>Sıfırla</h4>
                            <p>Tüm verileri siler ve başlangıç ayarlarına döner.</p>
                            <button class="settings-btn danger" onclick="app.models.factoryReset()">
                                <i class="fa-solid fa-triangle-exclamation"></i> Fabrika Ayarlarına Dön
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Auto Backups -->
                ${backups.length > 0 ? `
                <div class="settings-section">
                    <h3><i class="fa-solid fa-clock-rotate-left"></i> Otomatik Yedekler</h3>
                    <div style="background:var(--bg-color); padding:1rem; border-radius:12px;">
                        ${backups.map((b, idx) => `
                            <div style="display:flex; justify-content:space-between; align-items:center; padding:0.75rem; background:white; border-radius:8px; margin-bottom:0.5rem;">
                                <div>
                                    <div style="font-weight:600;">Yedek #${idx + 1}</div>
                                    <div style="font-size:0.8rem; color:var(--text-light);">${new Date(b.timestamp).toLocaleString('tr-TR')}</div>
                                </div>
                                <button onclick="if(confirm('Bu yedek mevcut kayıtların yerini alacak. Devam edilsin mi?')) { app.storage.restoreBackup('${b.timestamp}'); }" 
                                    style="background:var(--primary); color:white; border:none; padding:0.5rem 1rem; border-radius:8px; cursor:pointer; font-weight:600;">
                                    <i class="fa-solid fa-rotate-left"></i> Geri Yükle
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
                ` : ''}

                <!-- Keyboard Shortcuts -->
                <div class="settings-section">
                    <h3><i class="fa-solid fa-keyboard"></i> Klavye Kısayolları</h3>
                    <div style="background:var(--bg-color); padding:1.5rem; border-radius:12px;">
                        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:1rem;">
                            <div><kbd>Ctrl</kbd> + <kbd>D</kbd> = Karanlık mod</div>
                            <div><kbd>Ctrl</kbd> + <kbd>S</kbd> = Yedekle</div>
                            <div><kbd>Esc</kbd> = Modal kapat</div>
                            <div><kbd>1-6</kbd> = Sayfa geçişi</div>
                        </div>
                    </div>
                </div>
                
                <!-- About -->
                <div class="settings-section">
                    <h3><i class="fa-solid fa-circle-info"></i> Uygulama Hakkında</h3>
                    <p><strong>English Classroom</strong> - Öğrenci Takip Sistemi v1.3</p>
                    <p style="color:#6b7280; font-size:0.9rem;">Kayıtlar ve JSON yedekleri şifrelenmez. PIN yalnızca ekranı kilitler. Denemek için örnek veriler kullanın.</p>
                </div>
            </div>
        `;

        // Add toggle switch styles
        this.addSettingsStyles();
    },

    showPinSetup() {
        app.ui.showCustomPrompt('PIN Ayarla', 'En az 4 haneli bir PIN girin:', '').then(pin => {
            if (pin && pin.length >= 4) {
                if (app.security && app.security.setPin) {
                    app.security.setPin(pin);
                    app.render.settings();
                }
            } else if (pin) {
                app.ui.showToast('PIN en az 4 karakter olmalı', 'warning');
            }
        });
    },

    addSettingsStyles() {
        if (document.getElementById('settings-styles')) return;

        const style = document.createElement('style');
        style.id = 'settings-styles';
        style.textContent = `
            .settings-page { padding: 1rem 0; }
            .settings-section { margin-bottom: 2rem; }
            .settings-section h3 { margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem; }
            .settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; }
            .settings-card {
                background: var(--card-bg);
                padding: 1.5rem;
                border-radius: 12px;
                border: 1px solid var(--border-color);
            }
            .settings-card i { font-size: 1.5rem; color: var(--primary); margin-bottom: 0.5rem; display: block; }
            .settings-card h4 { margin: 0.5rem 0; }
            .settings-card p { color: var(--text-light); font-size: 0.9rem; margin-bottom: 1rem; }
            .settings-btn {
                padding: 0.6rem 1.2rem;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                transition: all 0.2s;
            }
            .settings-btn.primary { background: var(--primary); color: white; }
            .settings-btn.danger { background: #ef4444; color: white; }
            .settings-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
            
            .switch { position: relative; display: inline-block; width: 50px; height: 26px; }
            .switch input { opacity: 0; width: 0; height: 0; }
            .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: 0.3s; }
            .slider.round { border-radius: 26px; }
            .slider.round:before { border-radius: 50%; }
            .slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 3px; bottom: 3px; background-color: white; transition: 0.3s; border-radius: 50%; }
            input:checked + .slider { background-color: var(--primary); }
            input:checked + .slider:before { transform: translateX(24px); }
            .toggle-container { display: flex; align-items: center; gap: 1rem; margin-top: 1rem; }
            
            kbd { display: inline-block; padding: 0.2rem 0.5rem; font-size: 0.8rem; font-family: monospace; background: white; border: 1px solid var(--border-color); border-radius: 4px; box-shadow: 0 1px 0 var(--border-color); }
        `;
        document.head.appendChild(style);
    }
});
