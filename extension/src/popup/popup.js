'use strict';

const SETTINGS_KEY = 'settings';
const DEFAULT_SETTINGS = Object.freeze({
    selectionMenuEnabled: false,
});

document.addEventListener('DOMContentLoaded', () => {
    initializePopup().catch((error) => {
        console.error('[runote] Failed to initialize the popup:', error);
    });
});

async function initializePopup() {
    const toggle = document.getElementById('selection-toggle');
    const status = document.getElementById('toggle-status');

    if (!toggle || !status) {
        return;
    }

    let settings = await loadSettings();
    renderToggleState(toggle, status, settings.selectionMenuEnabled);

    toggle.addEventListener('change', async () => {
        settings = {
            ...settings,
            selectionMenuEnabled: toggle.checked,
        };

        renderToggleState(toggle, status, settings.selectionMenuEnabled, true);

        try {
            await chrome.storage.local.set({
                [SETTINGS_KEY]: settings,
            });
            renderToggleState(toggle, status, settings.selectionMenuEnabled);
        } catch (error) {
            settings = await loadSettings();
            renderToggleState(toggle, status, settings.selectionMenuEnabled);
            console.error('[runote] Could not save settings:', error);
        }
    });
}

async function loadSettings() {
    const result = await chrome.storage.local.get(SETTINGS_KEY);
    const storedSettings = result[SETTINGS_KEY];

    return {
        ...DEFAULT_SETTINGS,
        ...(storedSettings && typeof storedSettings === 'object' ? storedSettings : {}),
    };
}

function renderToggleState(toggle, status, enabled, isSaving = false) {
    toggle.checked = enabled;

    if (isSaving) {
        status.textContent = 'Saving settings...';
        status.dataset.state = 'muted';
        return;
    }

    if (enabled) {
        status.textContent =
            'Enabled. Saved highlights are visible and selecting text will open the note panel.';
        status.dataset.state = 'active';
        return;
    }

    status.textContent =
        'Disabled. Saved highlights and tooltips are hidden, and the panel will not appear on selection.';
    status.dataset.state = 'muted';
}
