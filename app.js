/**
 * English Classroom - Main Entry Point
 * 
 * This file is now lightweight and only handles initialization.
 * All logic has been moved to:
 * - js/core/ (storage, models)
 * - js/ui/ (ui helpers, components)
 * - js/views/ (render logic)
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if app is defined (bootstrap.js loaded)
    if (window.app) {
        app.init();
    } else {
        console.error('Critical Error: App structure not loaded. Check script order.');
        document.body.innerHTML = '<div style="padding:2rem; color:red;">Application Error: bootstrap.js failed to load.</div>';
    }
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('[SW] Registered:', reg.scope))
            .catch(err => console.log('[SW] Registration failed:', err));
    });
}
