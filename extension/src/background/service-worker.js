'use strict';

const STORAGE_PREFIX = 'page::';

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

function getStorageKey(urlString) {
    const normalizedUrl = normalizeUrl(urlString);
    return normalizedUrl ? `${STORAGE_PREFIX}${normalizedUrl}` : null;
}

async function getPageAnnotations(urlString) {
    const storageKey = getStorageKey(urlString);

    if (!storageKey) {
        return {
            urlKey: null,
            annotations: [],
        };
    }

    const result = await chrome.storage.local.get(storageKey);
    const annotations = Array.isArray(result[storageKey]) ? result[storageKey] : [];

    return {
        urlKey: storageKey.slice(STORAGE_PREFIX.length),
        annotations,
    };
}

async function saveAnnotation(annotation) {
    const urlKey = normalizeUrl(annotation && annotation.urlKey);

    if (!urlKey) {
        throw new Error('Could not normalize the annotation URL.');
    }

    const storageKey = `${STORAGE_PREFIX}${urlKey}`;
    const result = await chrome.storage.local.get(storageKey);
    const currentAnnotations = Array.isArray(result[storageKey]) ? result[storageKey] : [];
    const nextAnnotations = currentAnnotations
        .filter((item) => item && item.id !== annotation.id)
        .concat(annotation)
        .sort((left, right) => {
            const leftDate = new Date(left.updatedAt || left.createdAt || 0).getTime();
            const rightDate = new Date(right.updatedAt || right.createdAt || 0).getTime();
            return leftDate - rightDate;
        });

    await chrome.storage.local.set({
        [storageKey]: nextAnnotations,
    });

    return {
        urlKey,
        annotationCount: nextAnnotations.length,
    };
}

async function deleteAnnotation(urlString, annotationId) {
    const storageKey = getStorageKey(urlString);

    if (!storageKey) {
        throw new Error('Could not normalize the URL to delete the annotation.');
    }

    const result = await chrome.storage.local.get(storageKey);
    const currentAnnotations = Array.isArray(result[storageKey]) ? result[storageKey] : [];
    const nextAnnotations = currentAnnotations.filter((item) => item && item.id !== annotationId);

    await chrome.storage.local.set({
        [storageKey]: nextAnnotations,
    });

    return {
        urlKey: storageKey.slice(STORAGE_PREFIX.length),
        annotationCount: nextAnnotations.length,
    };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    (async () => {
        switch (message && message.type) {
            case 'annotations/get-page':
                return getPageAnnotations(message.url);
            case 'annotations/save':
                return saveAnnotation(message.annotation);
            case 'annotations/delete':
                return deleteAnnotation(message.url, message.annotationId);
            default:
                throw new Error('Unsupported message type.');
        }
    })()
        .then((data) => {
            sendResponse({
                ok: true,
                data,
            });
        })
        .catch((error) => {
            sendResponse({
                ok: false,
                error: error instanceof Error ? error.message : 'Unknown error.',
            });
        });

    return true;
});
