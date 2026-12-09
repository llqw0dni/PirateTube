import { configChangeEmitter, configRead, defaultThemeBackground } from '../config.js';

const root = document.documentElement;

export default function updateStyle() {
    root.style.setProperty('--wetube-guide-background', configRead('focusContainerColor'));
    root.style.setProperty('--wetube-route-background', configRead('routeColor'));
    root.style.setProperty('--wetube-original-background', defaultThemeBackground);
    root.toggleAttribute('data-wetube-oled', configRead('enableOLEDTheme'));
}

configChangeEmitter.addEventListener('configChange', ({ detail }) => {
    if (['focusContainerColor', 'routeColor', 'enableOLEDTheme'].includes(detail.key)) updateStyle();
});

updateStyle();
