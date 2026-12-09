import { exportSettingsBackup, previewSettingsBackup, restoreSettingsBackup } from '../config.js';
import resolveCommand from '../resolveCommand.js';
import { buttonItem, overlayMessageRenderer, overlayPanelItemListRenderer, showModal, showToast } from './ytUI.js';
import { t } from 'i18next';

let pendingRestore;
let fileOperationActive = false;
const close = { signalAction: { signal: 'POPUP_BACK' } };

function action(label, actionName) {
    return buttonItem({ title: t('settings.backup.' + label) }, {},
        [{ customAction: { action: actionName } }]);
}

function status(key) {
    showToast(t('settings.backup.title'), t('settings.backup.' + key));
}

export function showBackupSettings() {
    pendingRestore = undefined;
    showModal(t('settings.backup.title'), overlayPanelItemListRenderer([
        action('exportDownloads', 'EXPORT_WETUBE_DOWNLOADS'),
        action('export', 'EXPORT_WETUBE_SETTINGS'),
        action('import', 'IMPORT_WETUBE_SETTINGS'),
        action('importFileManager', 'IMPORT_WETUBE_FILE_MANAGER'),
    ], 0), 'wetube-backup');
}

export async function pickBackupFile(operation) {
    const bridge = window.h5vcc?.tizentube;
    if (!bridge?.SettingsDocument) return status('unavailable');
    if (fileOperationActive) return;
    pendingRestore = undefined;
    fileOperationActive = true;
    try {
        const contents = operation.startsWith('export') ? exportSettingsBackup() : '';
        let result = bridge.SettingsDocument(operation, contents);
        while (result === 'pending') {
            await new Promise(resolve => setTimeout(resolve, 350));
            result = bridge.SettingsDocument('result', '');
        }
        if (result === 'saved') return status('saved');
        if (result === 'permissionDenied') return status('permissionDenied');
        if (result.startsWith('savedDownloads:')) {
            return showToast(t('settings.backup.title'), t('settings.backup.savedDownloads', {
                filename: result.slice('savedDownloads:'.length),
            }));
        }
        if (result === 'cancelled') return;
        if (result === 'unavailable') return status('unavailable');
        if (!result.startsWith('loaded:')) return status('error');
        const json = result.slice('loaded:'.length);
        previewSettingsBackup(json);
        pendingRestore = json;
        showModal(t('settings.backup.confirmTitle'), overlayPanelItemListRenderer([
            overlayMessageRenderer(t('settings.backup.confirmText')),
            action('cancel', 'CANCEL_WETUBE_RESTORE'),
            action('restore', 'CONFIRM_WETUBE_RESTORE'),
        ], 1), 'wetube-backup-confirm');
    } catch {
        status('error');
    } finally {
        fileOperationActive = false;
    }
}

export function finishBackupRestore(confirmed) {
    const json = pendingRestore;
    pendingRestore = undefined;
    resolveCommand(close);
    if (!confirmed || !json) return;
    try {
        restoreSettingsBackup(json);
        status('restored');
    } catch {
        status('error');
    }
}
