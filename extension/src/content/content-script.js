'use strict';

(() => {
    if (window.__runoteLoaded__) {
        return;
    }

    window.__runoteLoaded__ = true;

    if (
        !document.documentElement ||
        !document.body ||
        !window.CSS ||
        !window.CSS.highlights ||
        typeof Highlight !== 'function'
    ) {
        return;
    }

    const APP_ID = 'runote';
    const HOST_ID = `${APP_ID}-host`;
    const HIGHLIGHT_STYLE_ID = `${APP_ID}-highlight-style`;
    const SETTINGS_KEY = 'settings';
    const NOTE_LIMIT = 220;
    const TOOLTIP_HIDE_DELAY_MS = 180;
    const DEFAULT_SETTINGS = Object.freeze({
        selectionMenuEnabled: false,
    });
    const COLORS = [
        {
            id: 'yellow',
            label: 'Yellow',
            background: 'rgba(250, 214, 84, 0.48)',
            border: '#d39a00',
        },
        {
            id: 'green',
            label: 'Green',
            background: 'rgba(72, 187, 120, 0.35)',
            border: '#2f855a',
        },
        {
            id: 'blue',
            label: 'Blue',
            background: 'rgba(66, 153, 225, 0.32)',
            border: '#2b6cb0',
        },
        {
            id: 'orange',
            label: 'Orange',
            background: 'rgba(237, 137, 54, 0.34)',
            border: '#c05621',
        },
        {
            id: 'pink',
            label: 'Pink',
            background: 'rgba(236, 72, 153, 0.27)',
            border: '#b83280',
        },
    ];
    const COLOR_LOOKUP = Object.fromEntries(COLORS.map((color) => [color.id, color]));

    const annotationEntries = new Map();
    const highlightGroups = new Map();
    const state = {
        urlKey: normalizeUrl(location.href),
        mode: 'idle',
        selectedColor: COLORS[0].id,
        pendingRange: null,
        editingAnnotationId: null,
        tooltipAnnotationId: null,
        tooltipHovered: false,
        tooltipHideTimeoutId: null,
        probeScheduled: false,
        pointerX: 0,
        pointerY: 0,
        pointerTarget: null,
        selectionMenuEnabled: DEFAULT_SETTINGS.selectionMenuEnabled,
        annotationsLoaded: false,
        annotationsLoadingPromise: null,
        highlightsVisible: false,
    };

    const ui = createUi();

    installHighlightStyles();
    renderPaletteButtons();
    bindUiEvents();
    bindDocumentEvents();
    bindStorageEvents();
    loadSettings().catch((error) => {
        console.error('[runote] Failed to load settings:', error);
    });

    function bindStorageEvents() {
        chrome.storage.onChanged.addListener((changes, areaName) => {
            if (areaName !== 'local' || !changes[SETTINGS_KEY]) {
                return;
            }

            applySettings(changes[SETTINGS_KEY].newValue);
        });
    }

    async function loadSettings() {
        const result = await chrome.storage.local.get(SETTINGS_KEY);
        applySettings(result[SETTINGS_KEY]);
    }

    function applySettings(nextSettings) {
        const previousEnabled = state.selectionMenuEnabled;

        state.selectionMenuEnabled = Boolean(
            nextSettings && typeof nextSettings.selectionMenuEnabled === 'boolean'
                ? nextSettings.selectionMenuEnabled
                : DEFAULT_SETTINGS.selectionMenuEnabled,
        );

        if (!state.selectionMenuEnabled && state.mode !== 'idle') {
            hideToolbar();
        }

        if (!state.selectionMenuEnabled) {
            hideTooltip();
            hideAllHighlights();
            return;
        }

        if (previousEnabled !== state.selectionMenuEnabled || !state.annotationsLoaded) {
            ensureAnnotationsLoaded().catch((error) => {
                console.error('[runote] Failed to sync annotations:', error);
            });
            return;
        }

        showAllHighlights();
    }

    function normalizeUrl(urlString) {
        try {
            const parsed = new URL(urlString);

            if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
                return null;
            }

            parsed.hash = '';
            return parsed.toString();
        } catch (error) {
            return null;
        }
    }

    function createUi() {
        const host = document.createElement('div');
        host.id = HOST_ID;
        host.setAttribute('aria-hidden', 'true');
        host.style.cssText = [
            'position:fixed',
            'inset:0',
            'z-index:2147483647',
            'pointer-events:none',
            'background:transparent',
        ].join(';');

        const shadow = host.attachShadow({
            mode: 'open',
        });

        shadow.innerHTML = `
      <style>
        :host {
          all: initial;
        }

        #overlay {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          pointer-events: none;
          color-scheme: dark;
          font-family: "Avenir Next", "Segoe UI", sans-serif;
          --runote-surface: #1a1a1a;
          --runote-surface-border: rgba(148, 163, 184, 0.2);
          --runote-text-main: #f8fafc;
          --runote-text-soft: #cbd5e1;
          --runote-text-muted: #94a3b8;
          --runote-accent: #f59e0b;
        }

        .panel {
          position: fixed;
          left: 0;
          top: 0;
          width: min(320px, calc(100vw - 24px));
          border: 1px solid var(--runote-surface-border);
          border-radius: 16px;
          background: var(--runote-surface);
          box-shadow:
            0 20px 60px rgba(2, 6, 23, 0.55),
            0 8px 24px rgba(2, 6, 23, 0.35);
          color: var(--runote-text-main);
          pointer-events: auto;
          backdrop-filter: blur(10px);
        }

        .panel[hidden] {
          display: none;
        }

        .panel-body {
          display: grid;
          gap: 12px;
          padding: 14px;
        }

        .toolbar-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .title-wrap {
          display: grid;
          gap: 2px;
        }

        .eyebrow {
          margin: 0;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--runote-accent);
        }

        .title {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
          color: var(--runote-text-main);
        }

        .ghost-button,
        .secondary-button,
        .primary-button,
        .danger-button,
        .tooltip-action {
          appearance: none;
          border: 0;
          border-radius: 999px;
          cursor: pointer;
          font: inherit;
          transition:
            transform 120ms ease,
            background-color 120ms ease,
            color 120ms ease,
            opacity 120ms ease;
        }

        .ghost-button {
          width: 30px;
          height: 30px;
          font-size: 20px;
          line-height: 1;
          color: var(--runote-text-muted);
          background: rgba(51, 65, 85, 0.72);
        }

        .ghost-button:hover {
          background: rgba(71, 85, 105, 0.9);
          color: var(--runote-text-main);
        }

        .palette {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 8px;
        }

        .color-button {
          display: grid;
          place-items: center;
          justify-items: center;
          align-content: center;
          gap: 6px;
          width: 100%;
          min-height: 58px;
          padding: 8px 6px;
          border: 1px solid rgba(148, 163, 184, 0.22);
          border-radius: 14px;
          background: rgba(15, 23, 42, 0.92);
          cursor: pointer;
          color: var(--runote-text-main);
          font: inherit;
          text-align: center;
        }

        .color-button:hover {
          transform: translateY(-1px);
        }

        .color-button.is-active {
          border-color: var(--runote-accent);
          box-shadow: inset 0 0 0 1px var(--runote-accent);
        }

        .swatch {
          width: 18px;
          height: 18px;
          border-radius: 999px;
          border: 2px solid rgba(248, 250, 252, 0.22);
        }

        .color-label {
          display: block;
          width: 100%;
          font-size: 11px;
          font-weight: 600;
          text-align: center;
          line-height: 1.15;
        }

        .field {
          display: grid;
          gap: 8px;
        }

        .field label {
          font-size: 12px;
          font-weight: 700;
          color: var(--runote-text-soft);
        }

        .note-input {
          min-height: 88px;
          resize: vertical;
          border: 1px solid rgba(148, 163, 184, 0.28);
          border-radius: 12px;
          background: #24292e;
          padding: 10px 12px;
          font: inherit;
          font-size: 13px;
          line-height: 1.45;
          color: var(--runote-text-main);
          outline: none;
        }

        .note-input::placeholder {
          color: rgba(148, 163, 184, 0.78);
        }

        .note-input:focus {
          border-color: rgba(245, 158, 11, 0.88);
          box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.16);
        }

        .meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .counter {
          font-size: 12px;
          color: var(--runote-text-muted);
        }

        .status {
          min-height: 18px;
          font-size: 12px;
          color: var(--runote-text-muted);
        }

        .status.is-error {
          color: #fca5a5;
        }

        .status.is-success {
          color: #86efac;
        }

        .actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }

        .secondary-button,
        .primary-button,
        .danger-button,
        .tooltip-action {
          padding: 9px 14px;
          font-size: 12px;
          font-weight: 700;
        }

        .secondary-button {
          background: rgba(51, 65, 85, 0.92);
          color: var(--runote-text-main);
        }

        .secondary-button:hover {
          background: rgba(71, 85, 105, 0.98);
        }

        .primary-button {
          background: var(--runote-accent);
          color: #111827;
        }

        .primary-button:hover {
          background: #fbbf24;
          transform: translateY(-1px);
        }

        .danger-button {
          margin-right: auto;
          background: rgba(239, 68, 68, 0.14);
          color: #fca5a5;
        }

        .danger-button:hover {
          background: rgba(239, 68, 68, 0.24);
        }

        .tooltip {
          width: min(280px, calc(100vw - 24px));
          box-shadow: none;
        }

        .tooltip-note {
          font-size: 13px;
          line-height: 1.5;
          color: var(--runote-text-main);
          white-space: pre-wrap;
          word-break: break-word;
        }

        .tooltip-note.is-empty {
          color: var(--runote-text-muted);
          font-style: italic;
        }

        .tooltip-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }

        .tooltip-action {
          background: rgba(51, 65, 85, 0.92);
          color: var(--runote-text-main);
        }

        .tooltip-action:hover {
          background: rgba(71, 85, 105, 0.98);
        }

        .tooltip-action.is-danger {
          background: rgba(239, 68, 68, 0.14);
          color: #fca5a5;
        }

        .tooltip-action.is-danger:hover {
          background: rgba(239, 68, 68, 0.24);
        }
      </style>
      <div id="overlay">
        <section id="toolbar" class="panel" hidden>
          <div class="panel-body">
            <div class="toolbar-head">
              <div class="title-wrap">
                <p id="toolbar-eyebrow" class="eyebrow">New</p>
                <p id="toolbar-title" class="title">Save highlight</p>
              </div>
              <button id="toolbar-close" class="ghost-button" type="button" aria-label="Close panel">&times;</button>
            </div>
            <div id="toolbar-palette" class="palette" aria-label="Highlight colors"></div>
            <div class="field">
              <label for="runote-note-input">Optional note</label>
              <textarea
                id="runote-note-input"
                class="note-input"
                maxlength="${NOTE_LIMIT}"
                placeholder="Add context, a reminder, or a short definition."
              ></textarea>
            </div>
            <div class="meta-row">
              <span id="runote-status" class="status"></span>
              <span id="runote-counter" class="counter">0/${NOTE_LIMIT}</span>
            </div>
            <div class="actions">
              <button id="toolbar-delete" class="danger-button" type="button" hidden>Delete</button>
              <button id="toolbar-cancel" class="secondary-button" type="button">Cancel</button>
              <button id="toolbar-save" class="primary-button" type="button">Save</button>
            </div>
          </div>
        </section>

        <section id="tooltip" class="panel tooltip" hidden>
          <div class="panel-body">
            <div id="tooltip-note" class="tooltip-note"></div>
            <div class="tooltip-actions">
              <button id="tooltip-edit" class="tooltip-action" type="button">Edit</button>
              <button id="tooltip-delete" class="tooltip-action is-danger" type="button">Delete</button>
            </div>
          </div>
        </section>
      </div>
    `;

        document.body.appendChild(host);

        return {
            host,
            shadow,
            toolbar: shadow.getElementById('toolbar'),
            toolbarEyebrow: shadow.getElementById('toolbar-eyebrow'),
            toolbarTitle: shadow.getElementById('toolbar-title'),
            toolbarClose: shadow.getElementById('toolbar-close'),
            palette: shadow.getElementById('toolbar-palette'),
            noteInput: shadow.getElementById('runote-note-input'),
            noteCounter: shadow.getElementById('runote-counter'),
            status: shadow.getElementById('runote-status'),
            toolbarDelete: shadow.getElementById('toolbar-delete'),
            toolbarCancel: shadow.getElementById('toolbar-cancel'),
            toolbarSave: shadow.getElementById('toolbar-save'),
            tooltip: shadow.getElementById('tooltip'),
            tooltipNote: shadow.getElementById('tooltip-note'),
            tooltipEdit: shadow.getElementById('tooltip-edit'),
            tooltipDelete: shadow.getElementById('tooltip-delete'),
        };
    }

    function installHighlightStyles() {
        if (document.getElementById(HIGHLIGHT_STYLE_ID)) {
            return;
        }

        const style = document.createElement('style');
        style.id = HIGHLIGHT_STYLE_ID;

        style.textContent = COLORS.map((color) => {
            const plainName = getHighlightName(color.id, false);
            const noteName = getHighlightName(color.id, true);

            return `
        ::highlight(${plainName}) {
          background: ${color.background};
          color: inherit;
        }

        ::highlight(${noteName}) {
          background: ${color.background};
          color: inherit;
          text-decoration: underline dotted rgba(15, 23, 42, 0.55);
          text-underline-offset: 2px;
        }
      `;
        }).join('\n');

        if (document.head) {
            document.head.appendChild(style);
            return;
        }

        document.documentElement.appendChild(style);
    }

    function bindUiEvents() {
        ui.toolbarClose.addEventListener('click', () => {
            hideToolbar();
        });

        ui.toolbarCancel.addEventListener('click', () => {
            hideToolbar();
        });

        ui.toolbarSave.addEventListener('click', () => {
            handleSave().catch((error) => {
                setToolbarStatus(
                    error instanceof Error ? error.message : 'Could not save.',
                    'error',
                );
            });
        });

        ui.toolbarDelete.addEventListener('click', () => {
            if (!state.editingAnnotationId) {
                return;
            }

            handleDelete(state.editingAnnotationId).catch((error) => {
                setToolbarStatus(
                    error instanceof Error ? error.message : 'Could not delete.',
                    'error',
                );
            });
        });

        ui.noteInput.addEventListener('input', () => {
            updateCounter();
            clearToolbarStatus();
        });

        ui.tooltip.addEventListener('mouseenter', () => {
            state.tooltipHovered = true;
            cancelTooltipHide();
        });

        ui.tooltip.addEventListener('mouseleave', () => {
            state.tooltipHovered = false;
            scheduleTooltipHide(120);
        });

        ui.tooltipEdit.addEventListener('click', () => {
            if (!state.tooltipAnnotationId) {
                return;
            }

            openEditToolbar(state.tooltipAnnotationId);
        });

        ui.tooltipDelete.addEventListener('click', () => {
            if (!state.tooltipAnnotationId) {
                return;
            }

            handleDelete(state.tooltipAnnotationId).catch((error) => {
                console.error('[runote] Failed to delete annotation:', error);
            });
        });
    }

    function bindDocumentEvents() {
        document.addEventListener('mouseup', handleMouseUp, true);
        document.addEventListener('keyup', handleKeyUp, true);
        document.addEventListener('mousedown', handleMouseDown, true);
        document.addEventListener('mousemove', handleMouseMove, true);
        document.addEventListener('scroll', handleViewportChange, true);
        window.addEventListener('resize', handleViewportChange, true);
    }

    function handleMouseUp(event) {
        if (event.button !== 0 || isEventFromExtensionUi(event)) {
            return;
        }

        window.setTimeout(() => {
            inspectSelection();
        }, 0);
    }

    function handleKeyUp(event) {
        if (isEventFromExtensionUi(event)) {
            return;
        }

        if (event.key === 'Escape') {
            hideToolbar();
            hideTooltip();
            clearSelection();
            return;
        }

        window.setTimeout(() => {
            inspectSelection();
        }, 0);
    }

    function handleMouseDown(event) {
        if (isEventFromExtensionUi(event)) {
            return;
        }

        cancelTooltipHide();

        if (state.mode !== 'idle') {
            hideToolbar();
        }

        if (!state.tooltipHovered) {
            hideTooltip();
        }
    }

    function handleMouseMove(event) {
        state.pointerX = event.clientX;
        state.pointerY = event.clientY;
        state.pointerTarget = event.target;
        requestHoverProbe();
    }

    function handleViewportChange() {
        if (state.mode === 'edit' && state.editingAnnotationId) {
            const entry = annotationEntries.get(state.editingAnnotationId);

            if (entry) {
                positionPanel(ui.toolbar, getPreferredRect(entry.range));
            }
        }

        if (state.mode === 'create' && state.pendingRange) {
            positionPanel(ui.toolbar, getPreferredRect(state.pendingRange));
        }

        if (state.tooltipAnnotationId) {
            const entry = annotationEntries.get(state.tooltipAnnotationId);

            if (entry) {
                positionPanel(ui.tooltip, getPreferredRect(entry.range));
            }
        }
    }

    function requestHoverProbe() {
        if (state.probeScheduled) {
            return;
        }

        state.probeScheduled = true;

        window.requestAnimationFrame(() => {
            state.probeScheduled = false;
            probeHoverTarget();
        });
    }

    function probeHoverTarget() {
        if (!state.selectionMenuEnabled) {
            cancelTooltipHide();
            hideTooltip();
            return;
        }

        if (state.mode !== 'idle') {
            cancelTooltipHide();
            hideTooltip();
            return;
        }

        if (state.pointerTarget && isNodeInsideExtensionUi(state.pointerTarget)) {
            cancelTooltipHide();
            return;
        }

        const hit = findAnnotationAtPoint(state.pointerX, state.pointerY);

        if (!hit) {
            if (!state.tooltipHovered) {
                scheduleTooltipHide();
            }

            return;
        }

        cancelTooltipHide();
        showTooltip(hit.annotationId, hit.rect);
    }

    function scheduleTooltipHide(delay = TOOLTIP_HIDE_DELAY_MS) {
        cancelTooltipHide();

        if (state.mode !== 'idle' || state.tooltipHovered) {
            return;
        }

        state.tooltipHideTimeoutId = window.setTimeout(() => {
            state.tooltipHideTimeoutId = null;

            if (state.mode !== 'idle' || state.tooltipHovered) {
                return;
            }

            const hit = findAnnotationAtPoint(state.pointerX, state.pointerY);

            if (hit) {
                showTooltip(hit.annotationId, hit.rect);
                return;
            }

            hideTooltip();
        }, delay);
    }

    function cancelTooltipHide() {
        if (!state.tooltipHideTimeoutId) {
            return;
        }

        window.clearTimeout(state.tooltipHideTimeoutId);
        state.tooltipHideTimeoutId = null;
    }

    function renderPaletteButtons() {
        ui.palette.replaceChildren();

        for (const color of COLORS) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'color-button';
            button.dataset.color = color.id;
            button.setAttribute('aria-pressed', String(color.id === state.selectedColor));
            button.title = color.label;

            const swatch = document.createElement('span');
            swatch.className = 'swatch';
            swatch.style.background = color.background;
            swatch.style.borderColor = color.border;

            const label = document.createElement('span');
            label.className = 'color-label';
            label.textContent = color.label;

            button.append(swatch, label);
            button.addEventListener('click', () => {
                setSelectedColor(color.id);
                clearToolbarStatus();
            });
            ui.palette.appendChild(button);
        }

        setSelectedColor(state.selectedColor);
    }

    function setSelectedColor(colorId) {
        if (!COLOR_LOOKUP[colorId]) {
            return;
        }

        state.selectedColor = colorId;

        for (const button of ui.palette.querySelectorAll('.color-button')) {
            const isActive = button.dataset.color === colorId;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
        }
    }

    function updateCounter() {
        ui.noteCounter.textContent = `${ui.noteInput.value.length}/${NOTE_LIMIT}`;
    }

    function setToolbarStatus(message, tone) {
        ui.status.textContent = message || '';
        ui.status.className = 'status';

        if (tone === 'error') {
            ui.status.classList.add('is-error');
        }

        if (tone === 'success') {
            ui.status.classList.add('is-success');
        }
    }

    function clearToolbarStatus() {
        setToolbarStatus('', null);
    }

    function inspectSelection() {
        if (!state.selectionMenuEnabled) {
            return;
        }

        if (state.mode === 'edit') {
            return;
        }

        const selection = document.getSelection();

        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
            return;
        }

        const range = selection.getRangeAt(0).cloneRange();

        if (!canUseRange(range)) {
            return;
        }

        openCreateToolbar(range);
    }

    function canUseRange(range) {
        if (!range || range.collapsed) {
            return false;
        }

        const text = range.toString();

        if (!text || !text.trim()) {
            return false;
        }

        const ancestor =
            range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
                ? range.commonAncestorContainer
                : range.commonAncestorContainer.parentElement;

        if (!ancestor || !document.body.contains(ancestor)) {
            return false;
        }

        if (
            ancestor.closest(
                "input, textarea, select, option, button, [contenteditable=''], [contenteditable='true']",
            )
        ) {
            return false;
        }

        return true;
    }

    function openCreateToolbar(range) {
        state.mode = 'create';
        state.pendingRange = range.cloneRange();
        state.editingAnnotationId = null;
        state.tooltipHovered = false;
        cancelTooltipHide();

        ui.toolbarEyebrow.textContent = 'New';
        ui.toolbarTitle.textContent = 'Save highlight';
        ui.toolbarDelete.hidden = true;
        ui.noteInput.value = '';
        updateCounter();
        setSelectedColor(state.selectedColor);
        clearToolbarStatus();
        hideTooltip();
        showPanel(ui.toolbar, getPreferredRect(state.pendingRange));
    }

    function openEditToolbar(annotationId) {
        const entry = annotationEntries.get(annotationId);

        if (!entry) {
            return;
        }

        state.mode = 'edit';
        state.pendingRange = null;
        state.editingAnnotationId = annotationId;
        state.tooltipHovered = false;
        cancelTooltipHide();

        ui.toolbarEyebrow.textContent = 'Edit';
        ui.toolbarTitle.textContent = 'Update highlight';
        ui.toolbarDelete.hidden = false;
        ui.noteInput.value = entry.record.note || '';
        updateCounter();
        setSelectedColor(entry.record.color);
        clearToolbarStatus();
        hideTooltip();
        showPanel(ui.toolbar, getPreferredRect(entry.range));
    }

    function showPanel(panel, anchorRect) {
        panel.hidden = false;
        positionPanel(panel, anchorRect);
    }

    function positionPanel(panel, anchorRect) {
        if (!anchorRect) {
            panel.style.left = '12px';
            panel.style.top = '12px';
            return;
        }

        const margin = panel === ui.tooltip ? 6 : 12;
        const panelRect = panel.getBoundingClientRect();
        const preferredLeft = anchorRect.left + anchorRect.width / 2 - panelRect.width / 2;
        const left = clamp(preferredLeft, margin, window.innerWidth - panelRect.width - margin);

        let top = anchorRect.top - panelRect.height - margin;

        if (top < margin) {
            top = Math.min(
                window.innerHeight - panelRect.height - margin,
                anchorRect.bottom + margin,
            );
        }

        if (top < margin) {
            top = margin;
        }

        panel.style.left = `${Math.round(left)}px`;
        panel.style.top = `${Math.round(top)}px`;
    }

    function hideToolbar() {
        state.mode = 'idle';
        state.pendingRange = null;
        state.editingAnnotationId = null;
        ui.toolbar.hidden = true;
        clearToolbarStatus();
    }

    function showTooltip(annotationId, targetRect) {
        const entry = annotationEntries.get(annotationId);

        if (!entry) {
            return;
        }

        state.tooltipAnnotationId = annotationId;
        ui.tooltipNote.textContent = entry.record.note || 'No note.';
        ui.tooltipNote.classList.toggle('is-empty', !entry.record.note);
        ui.tooltip.hidden = false;
        positionPanel(ui.tooltip, targetRect || getPreferredRect(entry.range));
    }

    function hideTooltip() {
        cancelTooltipHide();
        state.tooltipAnnotationId = null;
        ui.tooltip.hidden = true;
    }

    async function handleSave() {
        if (!state.urlKey) {
            throw new Error('This page is not supported by the current prototype.');
        }

        const note = ui.noteInput.value.trim().slice(0, NOTE_LIMIT);
        const color = state.selectedColor;

        if (state.mode === 'create' && state.pendingRange) {
            const range = state.pendingRange.cloneRange();
            const exactEntry = findExactEntry(range);

            if (exactEntry) {
                await updateExistingAnnotation(exactEntry.record.id, {
                    note,
                    color,
                });
                setToolbarStatus('The existing highlight was updated.', 'success');
                window.setTimeout(() => {
                    hideToolbar();
                    clearSelection();
                }, 160);
                return;
            }

            const overlappingEntry = findOverlappingEntry(range);

            if (overlappingEntry) {
                throw new Error('Overlapping highlights are not supported yet.');
            }

            const now = new Date().toISOString();
            const record = {
                id: createId(),
                urlKey: state.urlKey,
                quote: range.toString(),
                color,
                note,
                createdAt: now,
                updatedAt: now,
                anchor: serializeRange(range),
            };

            await sendMessageToBackground({
                type: 'annotations/save',
                annotation: record,
            });

            addAnnotation(record, range);
            setToolbarStatus('Highlight saved.', 'success');
            state.selectedColor = color;

            window.setTimeout(() => {
                hideToolbar();
                clearSelection();
            }, 140);

            return;
        }

        if (state.mode === 'edit' && state.editingAnnotationId) {
            await updateExistingAnnotation(state.editingAnnotationId, {
                note,
                color,
            });
            setToolbarStatus('Changes saved.', 'success');

            window.setTimeout(() => {
                hideToolbar();
            }, 140);
        }
    }

    async function updateExistingAnnotation(annotationId, patch) {
        const entry = annotationEntries.get(annotationId);

        if (!entry) {
            throw new Error('The highlight to edit was not found.');
        }

        const record = {
            ...entry.record,
            color: patch.color,
            note: patch.note,
            updatedAt: new Date().toISOString(),
        };

        await sendMessageToBackground({
            type: 'annotations/save',
            annotation: record,
        });

        detachHighlight(entry);
        addAnnotation(record, entry.range);
    }

    async function handleDelete(annotationId) {
        const entry = annotationEntries.get(annotationId);

        if (!entry) {
            return;
        }

        const shouldDelete = window.confirm('Delete this highlight?');

        if (!shouldDelete) {
            return;
        }

        await sendMessageToBackground({
            type: 'annotations/delete',
            url: state.urlKey,
            annotationId,
        });

        removeAnnotation(annotationId);
        hideToolbar();
        hideTooltip();
        clearSelection();
    }

    function addAnnotation(record, range) {
        const clonedRange = range.cloneRange();
        const highlightName = getHighlightName(record.color, Boolean(record.note));
        const group = ensureHighlightGroup(highlightName);

        group.add(clonedRange);
        annotationEntries.set(record.id, {
            record,
            range: clonedRange,
            highlightName,
        });
    }

    function removeAnnotation(annotationId) {
        const entry = annotationEntries.get(annotationId);

        if (!entry) {
            return;
        }

        detachHighlight(entry);
        annotationEntries.delete(annotationId);
    }

    function detachHighlight(entry) {
        const group = highlightGroups.get(entry.highlightName);

        if (group) {
            group.delete(entry.range);
        }
    }

    function ensureHighlightGroup(highlightName) {
        let group = highlightGroups.get(highlightName);

        if (!group) {
            group = new Highlight();
            highlightGroups.set(highlightName, group);

            if (state.highlightsVisible) {
                CSS.highlights.set(highlightName, group);
            }
        }

        return group;
    }

    function showAllHighlights() {
        for (const [highlightName, group] of highlightGroups) {
            CSS.highlights.set(highlightName, group);
        }

        state.highlightsVisible = true;
    }

    function hideAllHighlights() {
        for (const highlightName of highlightGroups.keys()) {
            CSS.highlights.delete(highlightName);
        }

        state.highlightsVisible = false;
    }

    function getHighlightName(colorId, hasNote) {
        return `${APP_ID}-${colorId}-${hasNote ? 'note' : 'plain'}`;
    }

    function getPreferredRect(range) {
        const rects = Array.from(range.getClientRects()).filter(
            (rect) => rect.width > 0 || rect.height > 0,
        );

        if (rects.length > 0) {
            return rects[0];
        }

        const bounding = range.getBoundingClientRect();
        return bounding.width > 0 || bounding.height > 0 ? bounding : null;
    }

    function createId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }

        return `anno-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    function serializeRange(range) {
        return {
            startPath: buildNodePath(range.startContainer),
            startOffset: range.startOffset,
            endPath: buildNodePath(range.endContainer),
            endOffset: range.endOffset,
            quote: range.toString(),
            prefix: getPrefix(range, 32),
            suffix: getSuffix(range, 32),
        };
    }

    function buildNodePath(node) {
        const path = [];
        let current = node;

        while (current && current !== document.body) {
            const parent = current.parentNode;

            if (!parent) {
                break;
            }

            path.unshift(Array.prototype.indexOf.call(parent.childNodes, current));
            current = parent;
        }

        return path;
    }

    function resolveNodePath(path) {
        let current = document.body;

        for (const index of path || []) {
            if (!current || !current.childNodes || !current.childNodes[index]) {
                return null;
            }

            current = current.childNodes[index];
        }

        return current;
    }

    function getPrefix(range, size) {
        const workingRange = document.createRange();
        workingRange.selectNodeContents(document.body);
        workingRange.setEnd(range.startContainer, range.startOffset);
        return workingRange.toString().slice(-size);
    }

    function getSuffix(range, size) {
        const workingRange = document.createRange();
        workingRange.selectNodeContents(document.body);
        workingRange.setStart(range.endContainer, range.endOffset);
        return workingRange.toString().slice(0, size);
    }

    async function ensureAnnotationsLoaded() {
        if (!state.urlKey) {
            return;
        }

        if (state.annotationsLoaded) {
            showAllHighlights();
            return;
        }

        if (state.annotationsLoadingPromise) {
            await state.annotationsLoadingPromise;
            return;
        }

        state.annotationsLoadingPromise = loadStoredAnnotations();

        try {
            await state.annotationsLoadingPromise;
        } finally {
            state.annotationsLoadingPromise = null;
        }
    }

    async function loadStoredAnnotations() {
        if (!state.urlKey) {
            return;
        }

        const response = await sendMessageToBackground({
            type: 'annotations/get-page',
            url: state.urlKey,
        });

        if (response && response.urlKey) {
            state.urlKey = response.urlKey;
        }

        const storedAnnotations = Array.isArray(response && response.annotations)
            ? response.annotations
            : [];

        for (const record of storedAnnotations) {
            const range = restoreRange(record.anchor);

            if (!range) {
                continue;
            }

            addAnnotation(record, range);
        }

        state.annotationsLoaded = true;

        if (state.selectionMenuEnabled) {
            showAllHighlights();
        }
    }

    function restoreRange(anchor) {
        if (!anchor) {
            return null;
        }

        const pathRange = restoreRangeFromPath(anchor);

        if (pathRange) {
            return pathRange;
        }

        return restoreRangeFromQuote(anchor);
    }

    function restoreRangeFromPath(anchor) {
        const startNode = resolveNodePath(anchor.startPath);
        const endNode = resolveNodePath(anchor.endPath);

        if (!startNode || !endNode) {
            return null;
        }

        try {
            const range = document.createRange();
            range.setStart(startNode, anchor.startOffset);
            range.setEnd(endNode, anchor.endOffset);

            if (!range.toString() || !range.toString().trim()) {
                return null;
            }

            return range;
        } catch (error) {
            return null;
        }
    }

    function restoreRangeFromQuote(anchor) {
        if (!anchor.quote) {
            return null;
        }

        const index = buildTextIndex();
        const quote = anchor.quote;
        let offset = index.fullText.indexOf(quote);

        while (offset !== -1) {
            const matchesPrefix =
                !anchor.prefix ||
                index.fullText
                    .slice(Math.max(0, offset - anchor.prefix.length), offset)
                    .endsWith(anchor.prefix);
            const quoteEnd = offset + quote.length;
            const matchesSuffix =
                !anchor.suffix ||
                index.fullText
                    .slice(quoteEnd, quoteEnd + anchor.suffix.length)
                    .startsWith(anchor.suffix);

            if (matchesPrefix && matchesSuffix) {
                const startPosition = resolveTextPosition(index.nodes, offset);
                const endPosition = resolveTextPosition(index.nodes, quoteEnd);

                if (startPosition && endPosition) {
                    const range = document.createRange();
                    range.setStart(startPosition.node, startPosition.offset);
                    range.setEnd(endPosition.node, endPosition.offset);
                    return range;
                }
            }

            offset = index.fullText.indexOf(quote, offset + 1);
        }

        return null;
    }

    function buildTextIndex() {
        const nodes = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                if (!node.nodeValue) {
                    return NodeFilter.FILTER_REJECT;
                }

                const parent = node.parentElement;

                if (!parent) {
                    return NodeFilter.FILTER_REJECT;
                }

                if (parent.closest('script, style, noscript, textarea, select, option')) {
                    return NodeFilter.FILTER_REJECT;
                }

                return NodeFilter.FILTER_ACCEPT;
            },
        });

        let fullText = '';
        let currentNode = walker.nextNode();

        while (currentNode) {
            nodes.push({
                node: currentNode,
                start: fullText.length,
                end: fullText.length + currentNode.nodeValue.length,
            });

            fullText += currentNode.nodeValue;
            currentNode = walker.nextNode();
        }

        return {
            nodes,
            fullText,
        };
    }

    function resolveTextPosition(nodes, offset) {
        if (!nodes.length) {
            return null;
        }

        if (offset === 0) {
            return {
                node: nodes[0].node,
                offset: 0,
            };
        }

        for (const entry of nodes) {
            if (offset >= entry.start && offset <= entry.end) {
                return {
                    node: entry.node,
                    offset: Math.min(entry.node.nodeValue.length, offset - entry.start),
                };
            }
        }

        const lastEntry = nodes[nodes.length - 1];

        return {
            node: lastEntry.node,
            offset: lastEntry.node.nodeValue.length,
        };
    }

    function findAnnotationAtPoint(x, y) {
        for (const [annotationId, entry] of annotationEntries) {
            const rects = Array.from(entry.range.getClientRects());

            for (const rect of rects) {
                if (rectContainsPoint(rect, x, y)) {
                    return {
                        annotationId,
                        rect,
                    };
                }
            }
        }

        return null;
    }

    function rectContainsPoint(rect, x, y) {
        const tolerance = 1;

        return (
            x >= rect.left - tolerance &&
            x <= rect.right + tolerance &&
            y >= rect.top - tolerance &&
            y <= rect.bottom + tolerance
        );
    }

    function findOverlappingEntry(range) {
        for (const entry of annotationEntries.values()) {
            if (rangesOverlap(range, entry.range)) {
                return entry;
            }
        }

        return null;
    }

    function findExactEntry(range) {
        for (const entry of annotationEntries.values()) {
            if (rangesEqual(range, entry.range)) {
                return entry;
            }
        }

        return null;
    }

    function rangesOverlap(leftRange, rightRange) {
        try {
            return (
                leftRange.compareBoundaryPoints(Range.END_TO_START, rightRange) > 0 &&
                leftRange.compareBoundaryPoints(Range.START_TO_END, rightRange) < 0
            );
        } catch (error) {
            return false;
        }
    }

    function rangesEqual(leftRange, rightRange) {
        try {
            return (
                leftRange.compareBoundaryPoints(Range.START_TO_START, rightRange) === 0 &&
                leftRange.compareBoundaryPoints(Range.END_TO_END, rightRange) === 0
            );
        } catch (error) {
            return false;
        }
    }

    function clearSelection() {
        const selection = document.getSelection();

        if (selection) {
            selection.removeAllRanges();
        }
    }

    function isEventFromExtensionUi(event) {
        return event.composedPath().includes(ui.host);
    }

    function isNodeInsideExtensionUi(node) {
        if (!node) {
            return false;
        }

        if (node === ui.host) {
            return true;
        }

        return ui.shadow.contains(node);
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function sendMessageToBackground(message) {
        return new Promise((resolve, reject) => {
            chrome.runtime.sendMessage(message, (response) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(translateRuntimeError(chrome.runtime.lastError.message)));
                    return;
                }

                if (!response) {
                    reject(new Error('There was no response from the service worker.'));
                    return;
                }

                if (!response.ok) {
                    reject(new Error(response.error || 'Internal extension error.'));
                    return;
                }

                resolve(response.data);
            });
        });
    }

    function translateRuntimeError(message) {
        if (!message) {
            return 'Could not communicate with the extension.';
        }

        if (message.includes('Extension context invalidated')) {
            return 'The extension was reloaded. Refresh this page and try again.';
        }

        return message;
    }
})();
