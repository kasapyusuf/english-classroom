/**
 * View: Classroom Tools
 * Handles interactive games and tools for the classroom
 */
app.tools = {
    // --- State ---
    state: {
        spinnerMode: 'color', // color, number, animal
        spinnerhistory: [],
        storyCubes: [],
        picture: null,
        timerInterval: null
    },

    // --- Data ---
    data: {
        spinner: {
            color: [
                { id: 'blue', text: 'Mavi', color: '#3b82f6', task: 'Mavi bir şeye dokun!' },
                { id: 'red', text: 'Kırmızı', color: '#ef4444', task: 'Kırmızı bir nesne bul!' },
                { id: 'green', text: 'Yeşil', color: '#22c55e', task: 'Yeşil bir şeyi göster!' },
                { id: 'yellow', text: 'Sarı', color: '#facc15', task: 'Sarı bir eşyaya dokun!' },
                { id: 'purple', text: 'Mor', color: '#a855f7', task: 'Mor renkli bir şey bul!' },
                { id: 'orange', text: 'Turuncu', color: '#f97316', task: 'Turuncu bir nesne göster!' },
                { id: 'white', text: 'Beyaz', color: '#ffffff', task: 'Beyaz bir şey bul!' },
                { id: 'black', text: 'Siyah', color: '#1f2937', task: 'Siyah bir şeye dokun!' }
            ],
            number: [
                { id: 1, text: '1', task: '1 kere zıpla!' },
                { id: 2, text: '2', task: '2 arkadaşına "Merhaba" de!' },
                { id: 3, text: '3', task: '3 adım geri git!' },
                { id: 5, text: '5', task: '5 saniye tek ayak üstünde dur!' },
                { id: 10, text: '10', task: '10\'a kadar say!' }
            ],
            animal: [
                { id: 'frog', text: 'Kurbağa', icon: 'fa-frog', task: 'Kurbağa gibi zıpla!' },
                { id: 'cat', text: 'Kedi', icon: 'fa-cat', task: 'Kedi gibi miyavla!' },
                { id: 'dog', text: 'Köpek', icon: 'fa-dog', task: 'Köpek gibi ses çıkar!' },
                { id: 'bird', text: 'Kuş', icon: 'fa-dove', task: 'Kuş gibi kanat çırp!' },
                { id: 'lion', text: 'Aslan', icon: 'fa-paw', task: 'Aslan gibi kükre!' }
            ]
        },
        detective: [
            { text: 'Yumuşak', icon: 'fa-feather' },
            { text: 'Sert', icon: 'fa-cube' },
            { text: 'Pürüzlü', icon: 'fa-shapes' },
            { text: 'Parlak', icon: 'fa-sun' },
            { text: 'Büyük', icon: 'fa-expand' },
            { text: 'Küçük', icon: 'fa-compress' },
            { text: 'Kare', icon: 'fa-square' },
            { text: 'Yuvarlak', icon: 'fa-circle' }
        ],
        movement: {
            animals: [
                { name: 'At', icon: 'fa-horse' },
                { name: 'Balık', icon: 'fa-fish' },
                { name: 'Örümcek', icon: 'fa-spider' },
                { name: 'Kurbağa', icon: 'fa-frog' },
                { name: 'Kuş', icon: 'fa-dove' },
                { name: 'Robot', icon: 'fa-robot' }
            ],
            actions: [
                { name: 'Dans Et', icon: 'fa-music' },
                { name: 'Yavaş Yürü', icon: 'fa-person-walking' },
                { name: 'Hızlı Koş', icon: 'fa-person-running' },
                { name: 'Zıpla', icon: 'fa-arrow-up' },
                { name: 'Uyu', icon: 'fa-bed' },
                { name: 'Yemek Ye', icon: 'fa-utensils' }
            ]
        },
        story: {
            characters: [
                { name: 'Korsan', icon: 'fa-skull-crossbones' },
                { name: 'Doktor', icon: 'fa-user-doctor' },
                { name: 'Kedi', icon: 'fa-cat' },
                { name: 'Uzaylı', icon: 'fa-user-astronaut' },
                { name: 'Süper Kahraman', icon: 'fa-mask' },
                { name: 'Robot', icon: 'fa-robot' }
            ],
            objects: [
                { name: 'Anahtar', icon: 'fa-key' },
                { name: 'Elma', icon: 'fa-apple-whole' },
                { name: 'Harita', icon: 'fa-map' },
                { name: 'Telefon', icon: 'fa-mobile' },
                { name: 'Top', icon: 'fa-futbol' },
                { name: 'Kitap', icon: 'fa-book' }
            ],
            places: [
                { name: 'Orman', icon: 'fa-tree' },
                { name: 'Okul', icon: 'fa-school' },
                { name: 'Uzay', icon: 'fa-rocket' },
                { name: 'Hastane', icon: 'fa-hospital' },
                { name: 'Plaj', icon: 'fa-umbrella-beach' },
                { name: 'Kale', icon: 'fa-chess-rook' }
            ]
        },
        pictures: [
            { icon: '🐈', name: 'Kedi', word: 'cat' },
            { icon: '🐕', name: 'Köpek', word: 'dog' },
            { icon: '🚗', name: 'Araba', word: 'car' },
            { icon: '🔔', name: 'Zil', word: 'bell' },
            { icon: '🐦', name: 'Kuş', word: 'bird' },
            { icon: '🚂', name: 'Tren', word: 'train' },
            { icon: '🦁', name: 'Aslan', word: 'lion' },
            { icon: '🐎', name: 'At', word: 'horse' },
            { icon: '🐸', name: 'Kurbağa', word: 'frog' },
            { icon: '🦆', name: 'Ördek', word: 'duck' },
            { icon: '✈️', name: 'Uçak', word: 'plane' },
            { icon: '🌧️', name: 'Yağmur', word: 'rain' },
            { icon: '⚡', name: 'Şimşek', word: 'lightning' },
            { icon: '👶', name: 'Bebek', word: 'baby' },
            { icon: '🥁', name: 'Davul', word: 'drum' }
        ]
    },

    init() {
        // Initialize tool modals if needed
    },

    // --- 1. Task Spinner (Görev Çarkım) ---
    openSpinner() {
        const content = `
            <div class="tool-modal-content">
                <div class="tool-header">
                    <h3><i class="fa-solid fa-sync"></i> Görev Çarkım</h3>
                    <div class="mode-switches">
                        <button class="mode-btn active" data-click="setSpinnerMode" data-click-args="[&quot;color&quot;]">Renk</button>
                        <button class="mode-btn" data-click="setSpinnerMode" data-click-args="[&quot;number&quot;]">Sayı</button>
                        <button class="mode-btn" data-click="setSpinnerMode" data-click-args="[&quot;animal&quot;]">Hayvan</button>
                    </div>
                </div>
                
                <div class="spinner-container large-spinner-container">
                    <div id="spinner-wheel" class="spinner-wheel large-spinner">
                        <div class="spinner-arrow large-arrow"></div>
                        <div class="spinner-content large-content">?</div>
                    </div>
                </div>

                <div id="spinner-task-display" class="task-display">
                    <p class="instruction">Çarkı çevirmek için butona basın!</p>
                </div>

                <div class="tool-controls">
                    <button class="tool-btn primary big" data-click="spinTaskWheel">
                        <i class="fa-solid fa-rotate"></i> ÇEVİR
                    </button>
                </div>
            </div>
        `;
        app.ui.openCustomModal('taskSpinnerModal', content);
        this.setSpinnerMode('color'); // Reset to default
    },

    setSpinnerMode(mode, btnElement) {
        this.state.spinnerMode = mode;

        // Update UI buttons
        if (btnElement) {
            document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
            btnElement.classList.add('active');
        }

        // Visual feedback
        const wheel = document.getElementById('spinner-wheel');
        wheel.className = `spinner-wheel large-spinner mode-${mode}`;

        // Reset Display
        document.getElementById('spinner-task-display').innerHTML = '<p class="instruction">Çarkı çevirmek için butona basın!</p>';
        wheel.querySelector('.spinner-content').innerHTML = this.getModeIcon(mode);
    },

    getModeIcon(mode) {
        switch (mode) {
            case 'color': return '<i class="fa-solid fa-palette"></i>';
            case 'number': return '<i class="fa-solid fa-arrow-up-1-9"></i>';
            case 'animal': return '<i class="fa-solid fa-paw"></i>';
            default: return '?';
        }
    },

    spinTaskWheel() {
        const wheel = document.getElementById('spinner-wheel');
        const display = document.getElementById('spinner-task-display');
        const items = this.data.spinner[this.state.spinnerMode];

        // Animation
        wheel.classList.add('spinning');
        display.innerHTML = '<p class="instruction">Dönüyor...</p>';

        // Random selection
        const selected = items[Math.floor(Math.random() * items.length)];

        setTimeout(() => {
            wheel.classList.remove('spinning');

            // Show Result
            let visual = '';
            if (this.state.spinnerMode === 'color') {
                visual = `<div class="result-color large" style="background:${selected.color}"></div>`;
            } else if (this.state.spinnerMode === 'animal') {
                visual = `<div class="result-icon large"><i class="fa-solid ${selected.icon}"></i></div>`;
            } else {
                visual = `<div class="result-number large">${selected.text}</div>`;
            }

            display.innerHTML = `
                <div class="result-card bounce-in">
                    ${visual}
                    <!-- Text hidden for non-readers or made secondary -->
                    <h4 class="secondary-text">${selected.text}</h4> 
                    <button class="celebrate-btn small" data-click="triggerConfetti">
                        <i class="fa-solid fa-hands-clapping"></i> Harika!
                    </button>
                </div>
            `;

            // Update center of wheel
            wheel.querySelector('.spinner-content').innerHTML = visual;

        }, 1500);
    },

    // --- 2. Object Detective (Nesne Dedektifi) ---
    openDetective() {
        const content = `
            <div class="tool-modal-content">
                <div class="tool-header">
                    <h3><i class="fa-solid fa-magnifying-glass"></i> Nesne Dedektifi</h3>
                </div>
                
                <div id="detective-display" class="detective-display">
                    <div class="detective-magnifier large-magnifier">
                        <i class="fa-solid fa-question"></i>
                    </div>
                </div>

                <div class="tool-controls">
                    <button class="tool-btn primary big" data-click="newDetectiveTask">
                        <i class="fa-solid fa-shuffle"></i> Yeni
                    </button>
                </div>
            </div>
        `;
        app.ui.openCustomModal('detectiveModal', content);
    },

    newDetectiveTask() {
        const display = document.getElementById('detective-display');
        const items = this.data.detective;
        const selected = items[Math.floor(Math.random() * items.length)];

        display.innerHTML = `
            <div class="detective-card pop-in">
                <div class="attribute-icon large-icon">
                    <i class="fa-solid ${selected.icon}"></i>
                </div>
                <p class="teacher-note">${selected.text}</p>
                <div class="timer-container-mini">
                    <div id="detective-timer-bar" class="timer-bar active"></div>
                </div>
            </div>
        `;

        // Start real countdown
        this.startTimer(15, 'detective-timer-bar');
    },

    startTimer(seconds, elementId) {
        if (this.state.timerInterval) clearInterval(this.state.timerInterval);

        const bar = document.getElementById(elementId);
        if (!bar) return;

        let remaining = seconds;
        bar.style.width = '100%';
        bar.style.transition = 'none';

        this.state.timerInterval = setInterval(() => {
            remaining -= 0.1;
            const percent = (remaining / seconds) * 100;
            bar.style.width = percent + '%';

            if (remaining <= 0) {
                clearInterval(this.state.timerInterval);
                this.state.timerInterval = null;
                bar.style.width = '0%';
                app.ui.showToast('Süre Doldu!', 'info');
                // Play a subtle chime?
            }
        }, 100);
    },

    // --- 3. Movement Matrix (Hareket Matriksi) ---
    openMovement() {
        const content = `
            <div class="tool-modal-content">
                <div class="tool-header">
                    <h3><i class="fa-solid fa-person-running"></i> Hareket Matriksi</h3>
                </div>
                
                <div class="matrix-container">
                    <div class="matrix-slot large-slot" id="slot-animal">
                        <div class="slot-content"><i class="fa-solid fa-question"></i></div>
                    </div>
                    <div class="matrix-operator large-operator">+</div>
                    <div class="matrix-slot large-slot" id="slot-action">
                        <div class="slot-content"><i class="fa-solid fa-question"></i></div>
                    </div>
                </div>

                <div id="matrix-result" class="matrix-result"></div>

                <div class="tool-controls">
                    <button class="tool-btn primary big" data-click="generateMovement">
                        <i class="fa-solid fa-bolt"></i> Göster
                    </button>
                </div>
            </div>
        `;
        app.ui.openCustomModal('movementModal', content);
    },

    generateMovement() {
        const animSlot = document.querySelector('#slot-animal .slot-content');
        const actSlot = document.querySelector('#slot-action .slot-content');
        const resultDiv = document.getElementById('matrix-result');

        // Simple animation effect
        animSlot.classList.add('shaking');
        actSlot.classList.add('shaking');

        setTimeout(() => {
            const animals = this.data.movement.animals;
            const actions = this.data.movement.actions;

            const animal = animals[Math.floor(Math.random() * animals.length)];
            const action = actions[Math.floor(Math.random() * actions.length)];

            animSlot.classList.remove('shaking');
            actSlot.classList.remove('shaking');

            animSlot.innerHTML = `<i class="fa-solid ${animal.icon} large-icon"></i>`;
            actSlot.innerHTML = `<i class="fa-solid ${action.icon} large-icon"></i>`;

            resultDiv.innerHTML = `
                <div class="matrix-sentence fade-in">
                    ${animal.name} gibi ${action.name}!
                </div>
            `;

            app.tools.triggerConfetti();

        }, 800);
    },

    // --- 4. Picture cards ---
    openPictureCards() {
        app.ui.openCustomModal('pictureCardsModal', `
            <div class="tool-modal-content">
                <div class="tool-header">
                    <h3><i class="fa-solid fa-image"></i> Kelime Avcısı</h3>
                </div>
                <div class="picture-card" aria-live="polite">
                    <p>Resimdeki kelimeyi İngilizce söyle.</p>
                    <span id="picture-prompt" role="img"></span>
                    <strong id="picture-answer" lang="en"></strong>
                </div>
                <div class="tool-controls">
                    <button class="tool-btn secondary" data-click="revealPicture" id="picture-reveal">
                        <i class="fa-solid fa-eye"></i> Göster
                    </button>
                    <button class="tool-btn primary" data-click="nextPicture">
                        <i class="fa-solid fa-forward"></i> Sonraki
                    </button>
                </div>
            </div>
        `);
        this.nextPicture();
    },

    nextPicture() {
        const pool = this.data.pictures.filter(card => card !== this.state.picture);
        const card = pool[Math.floor(Math.random() * pool.length)];
        this.state.picture = card;
        const prompt = document.getElementById('picture-prompt');
        prompt.textContent = card.icon;
        prompt.setAttribute('aria-label', card.name);
        document.getElementById('picture-answer').textContent = '';
        document.getElementById('picture-reveal').disabled = false;
    },

    revealPicture() {
        document.getElementById('picture-answer').textContent = this.state.picture.word;
        document.getElementById('picture-reveal').disabled = true;
        this.triggerConfetti();
    },

    stopEverything() {
        if (this.state.timerInterval) {
            clearInterval(this.state.timerInterval);
            this.state.timerInterval = null;
        }
    },

    // --- 5. Story Cubes (Hikaye Küpleri) ---
    openStoryCubes() {
        const content = `
            <div class="tool-modal-content">
                <div class="tool-header">
                    <h3><i class="fa-solid fa-cubes"></i> Hikaye Küpleri</h3>
                </div>
                
                <div class="cubes-container">
                    <div class="story-cube large-cube" id="cube-1">
                        <div class="cube-face"><i class="fa-solid fa-question"></i></div>
                    </div>
                    <div class="story-cube large-cube" id="cube-2">
                        <div class="cube-face"><i class="fa-solid fa-question"></i></div>
                    </div>
                    <div class="story-cube large-cube" id="cube-3">
                        <div class="cube-face"><i class="fa-solid fa-question"></i></div>
                    </div>
                </div>

                <div class="tool-controls">
                    <button class="tool-btn primary big" data-click="rollCubes">
                        <i class="fa-solid fa-dice"></i> AT
                    </button>
                </div>
            </div>
        `;
        app.ui.openCustomModal('storyModal', content);
    },

    rollCubes() {
        const cubes = [
            { el: document.getElementById('cube-1'), data: this.data.story.characters },
            { el: document.getElementById('cube-2'), data: this.data.story.objects },
            { el: document.getElementById('cube-3'), data: this.data.story.places }
        ];

        cubes.forEach((cube, index) => {
            cube.el.classList.add('rolling');

            setTimeout(() => {
                cube.el.classList.remove('rolling');
                const item = cube.data[Math.floor(Math.random() * cube.data.length)];
                cube.el.querySelector('.cube-face').innerHTML = `<i class="fa-solid ${item.icon}"></i>`;
            }, 600 + (index * 200));
        });
    },

    // --- Shared Utilities ---
    triggerConfetti() {
        app.ui.showToast('🎉 Harika! 🎉', 'success');

        const colors = ['#ff4747', '#22c55e', '#3b82f6', '#facc15', '#a855f7', '#f97316'];
        const shapes = ['circle', 'square', 'triangle'];

        for (let i = 0; i < 50; i++) {
            const conf = document.createElement('div');
            const shape = shapes[Math.floor(Math.random() * shapes.length)];
            conf.className = `confetti-piece ${shape}`;
            conf.style.left = Math.random() * 100 + 'vw';
            conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];

            // Randomize animation properties
            const duration = Math.random() * 2 + 1.5;
            const delay = Math.random() * 0.5;
            conf.style.animationDuration = duration + 's';
            conf.style.animationDelay = delay + 's';

            document.body.appendChild(conf);
            setTimeout(() => conf.remove(), (duration + delay) * 1000);
        }
    }
};

// Helper mainly for modal injection
app.ui.openCustomModal = function (id, content) {
    let modal = document.getElementById(id);
    if (!modal) {
        modal = document.createElement('div');
        modal.id = id;
        modal.className = 'modal custom-tool-modal';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-content tool-modal-wrapper">
            <button class="close-btn-absolute" data-click="stopEverything" data-click-args="${app.utils.escapeHtml(JSON.stringify([id]))}">
                <i class="fa-solid fa-xmark"></i>
            </button>
            ${content}
        </div>
    `;

    app.ui.openModal(id);
};
