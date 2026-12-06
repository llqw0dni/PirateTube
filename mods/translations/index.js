import i18n from 'i18next';
import resources from './i18nResources.js';

function applyWeTubeBranding(strings) {
  for (const [key, value] of Object.entries(strings)) {
    if (typeof value === 'string') {
      strings[key] = value.replace(/https?:\/\/\S+|(?:TizenTube(?: Cobalt)?|ТизенТубе)/g, match =>
        match.startsWith('http') ? match : 'WeTube'
      );
    } else if (value && !Array.isArray(value)) {
      applyWeTubeBranding(value);
    }
  }
}

for (const { translation } of Object.values(resources)) applyWeTubeBranding(translation);

InitI18next(window?.yt?.config_?.HL || navigator.language.replace(/(\-.*)/g, ''));

function InitI18next(lng) {
  i18n
    .init({
      lng,
      fallbackLng: 'en',
      resources,
      debug: false,
      interpolation: {
        escapeValue: false,
      }
    });
}
export default i18n;
