import { SettingActionRenderer, SettingsCategory } from './ytUI.js';
import { t } from 'i18next';

function PatchSettings(settingsObject) {
    const weTubeOpenAction = SettingActionRenderer(
        t('settings.ttSettings.title'),
        'wetube_open_action',
        {
            customAction: {
                action: 'TT_SETTINGS_SHOW',
                parameters: []
            }
        },
        t('settings.ttSettings.summary'),
        'https://www.gstatic.com/ytlr/img/parent_code.png'
    )

    const weTubeCategory = SettingsCategory(
        'wetube_category',
        [weTubeOpenAction]
    );
    // Add it as the first item in the settings object
    settingsObject.items.unshift(weTubeCategory);

}

export {
    PatchSettings
}