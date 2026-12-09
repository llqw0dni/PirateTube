import { configChangeEmitter, configRead, defaultThemeBackground } from '../config.js';
import themeCSS from './theme.css';

const root = document.documentElement;
const style = document.createElement('style');
const nonce = document.querySelector('style[nonce], script[nonce]')?.nonce;
if (nonce) style.nonce = nonce;
style.textContent = themeCSS;
document.head.appendChild(style);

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
