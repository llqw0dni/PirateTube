import { configRead } from '../config.js';

const style = document.createElement('style');
const nonce = document.querySelector('style[nonce], script[nonce]')?.nonce;
if (nonce) style.nonce = nonce;
let css = '';

function updateStyle() {
    css = `
    ytlr-guide-response yt-focus-container {
        background-color: ${configRead('focusContainerColor')};
    }

    #container {
        background-color: ${configRead('routeColor')} !important;
    }
`;
    const existingStyle = document.querySelector('style[nonce]');
    if (existingStyle) {
        existingStyle.textContent += css;
    } else {
        style.textContent = css;
    }
};

document.head.appendChild(style);
updateStyle();
export default updateStyle;
