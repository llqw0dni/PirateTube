import qrcode from 'qrcode-npm';
import moneroLogo from './monero-logo.svg';

const donationAddress = '85DHtxUm8SyiYsTFdFuCFaUFVvofheFXUUULr4qcUKnj25L5yXyc872QtKcmCj1XpM97B9yp5upqT4uLTbBr4eVeDpPbUGs';
let supportImage;

export function getSupportImage() {
    if (supportImage) return supportImage;

    const qr = qrcode.qrcode(8, 'Q');
    qr.addData(`monero:${donationAddress}`);
    qr.make();

    const modules = qr.getModuleCount();
    const quietZone = 4;
    const logoHeight = 14;
    const size = modules + 2 * quietZone + logoHeight;
    const qrLeft = quietZone + logoHeight / 2;
    const logo = moneroLogo.replace('<svg ', `<svg x="${(size - logoHeight) / 2}" y="0" width="${logoHeight}" height="${logoHeight}" `);
    const squares = [];
    for (let row = 0; row < modules; row++) {
        for (let column = 0; column < modules; column++) {
            if (qr.isDark(row, column)) squares.push(`M${column + qrLeft} ${row + quietZone + logoHeight}h1v1h-1z`);
        }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size * 8}" height="${size * 8}" viewBox="0 0 ${size} ${size}"><rect width="100%" height="100%" fill="white"/>${logo}<path fill="black" shape-rendering="crispEdges" d="${squares.join('')}"/></svg>`;
    supportImage = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    return supportImage;
}
