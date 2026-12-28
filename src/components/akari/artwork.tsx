import React from 'react';

/** 金魚ちょうちんと町並みの挿絵。外部入力を含まない固定のSVG文字列だけを描画する。 */
export type ArtKind = 'night' | 'bus' | 'machiya' | 'fish';

const fish = (attrs = '') =>
  `<g ${attrs}><path d="M84 46C98 30 112 24 119 26c-3 8-6 14-6 20s4 14 6 24c-12 0-26-8-35-20Z" fill="#fff"/><path d="M88 46c10-10 20-16 28-17-3 7-5 12-5 17 0 7 3 13 6 21-11-2-22-10-29-21Z" fill="#e0341d"/><ellipse cx="54" cy="48" rx="38" ry="28" fill="#fffaf2"/><path d="M18 40C24 26 38 20 54 20c21 0 38 12 38 28 0 4-1 8-3 11-8-8-16-9-26-8-12 1-18-9-28-9-7 0-11 1-17-2Z" fill="#e0341d"/><path d="M40 22c-7 16-7 36 0 52M56 20c-4 18-4 38 0 56M72 24c4 16 4 32 0 48" fill="none" stroke="#8d1508" stroke-opacity=".25" stroke-width="1.5"/><path d="M56 60c4 10 12 18 20 20-2-8-4-16-10-22Z" fill="#e0341d"/><path d="M44 74l-4 22 8-4 6 6 2-23Z" fill="#fff"/><path d="M48 75l-2 17 6 3 1-20Z" fill="#e0341d"/><circle cx="29" cy="45" r="10" fill="#fff" stroke="#1b1e26" stroke-width="2"/><circle cx="28" cy="45" r="5.5" fill="#1b1e26"/><circle cx="26" cy="43" r="1.8" fill="#fff"/><path d="M15 53c3 2 6 2 8 0" fill="none" stroke="#1b1e26" stroke-width="2" stroke-linecap="round"/><rect x="46" y="16" width="16" height="6" rx="2" fill="#1b1e26"/></g>`;

const tiles = (x: number, y: number, w: number, n: number) => {
  const step = w / n;
  return Array.from({ length: n }, (_, i) =>
    `<path d="M${x + i * step} ${y}h${step - 2}v7a${step / 2 - 1} 4 0 0 1-${step - 2} 0Z" fill="#4b5564"/>`
  ).join('');
};

/** 軒先に吊るした小さなちょうちん */
const L = (x: number, y: number, s = 0.34) =>
  `<path d="M${x} ${y - 30}v32" stroke="#333" stroke-width="1"/>${fish(`transform="translate(${x - 54 * s} ${y}) scale(${s})"`)}`;

const SCENES: Record<ArtKind, string> = {
  night: `<rect width="400" height="260" fill="#1c2a55"/><rect y="120" width="400" height="140" fill="#2b3b6c"/><circle cx="330" cy="48" r="20" fill="#ffe9b8"/><path d="M0 74h190l22 24H0Z" fill="#28324a"/>${tiles(0,96,210,14)}<path d="M0 105h196v110H0Z" fill="#f3e4cf"/><path d="M0 105h196v26H0Z" fill="#d9a878"/><path d="M12 142h74v73H12Z" fill="#5a3421"/><path d="M20 150h58v65H20Z" fill="#ffc46b"/><path d="M30 150v65M40 150v65M50 150v65M60 150v65M70 150v65" stroke="#5a3421" stroke-width="3"/><path d="M106 148h76v36h-76Z" fill="#ffd890"/><path d="M100 184h88v31h-88Z" fill="#7a4a2d"/><rect y="215" width="400" height="45" fill="#6d5a58"/><path d="M96 136h96l-8 14h-80Z" fill="#e0341d"/><path d="M112 136h16l-4 14h-15ZM144 136h16l-2 14h-14ZM176 136h16l-8 14h-10Z" fill="#fff"/>${L(222,106)}${L(272,112)}${L(322,106)}${L(372,112)}<path d="M196 78c70 14 140 14 204 4" stroke="#0e1530" stroke-width="2" fill="none"/><path d="M226 200h52v5h-52ZM232 205v22M272 205v22M306 206h52v5h-52ZM312 211v20M352 211v20" stroke="#3b2417" stroke-width="4" fill="#8a5835"/><circle cx="216" cy="180" r="9" fill="#f2c9a4"/><path d="M204 222c0-22 4-32 12-32s12 10 12 32Z" fill="#fff"/><circle cx="290" cy="180" r="9" fill="#e9b78f"/><path d="M278 222c0-22 4-32 12-32s12 10 12 32Z" fill="#6cc5d6"/>`,
  bus: `<rect width="400" height="260" fill="#aee0ef"/><path d="M0 150c60-46 110-40 170-12 60-40 150-50 230-6v128H0Z" fill="#6fb98a"/><path d="M0 176c100-22 260-24 400 0v84H0Z" fill="#8ccf9b"/><path d="M24 92h118v90H24Z" fill="#fffaf2"/><path d="M12 92l22-26h98l22 26Z" fill="#4b5564"/><path d="M36 112h28v24H36ZM76 112h28v24H76ZM116 112h16v24h-16Z" fill="#5b8ea8"/><path d="M64 146h38v36H64Z" fill="#5a3421"/><rect y="196" width="400" height="64" fill="#65707f"/><path d="M0 228h40M80 228h40M160 228h40M240 228h40M320 228h40" stroke="#fff" stroke-width="4"/><path d="M180 122q0-14 14-14h148q22 0 26 24l6 44v32H180Z" fill="#e0341d"/><path d="M180 176h194v32H180Z" fill="#fffaf2"/><path d="M194 122h40v42h-40ZM242 122h40v42h-40ZM290 122h40v42h-40ZM338 122h10q10 0 12 12l4 30h-26Z" fill="#cfeef6"/><circle cx="214" cy="150" r="8" fill="#f2c9a4"/><path d="M202 164c0-8 6-10 12-10s12 2 12 10Z" fill="#23407e"/><circle cx="262" cy="150" r="8" fill="#e9b78f"/><path d="M250 164c0-8 6-10 12-10s12 2 12 10Z" fill="#f4b731"/><circle cx="220" cy="210" r="17" fill="#1b1e26"/><circle cx="220" cy="210" r="7" fill="#c9ced6"/><circle cx="334" cy="210" r="17" fill="#1b1e26"/><circle cx="334" cy="210" r="7" fill="#c9ced6"/><circle cx="366" cy="186" r="5" fill="#ffd54a"/>`,
  machiya: `<rect width="400" height="260" fill="#f7cf7a"/><circle cx="340" cy="56" r="26" fill="#fff3cf"/><path d="M40 78 200 26l160 52Z" fill="#3f4856"/>${tiles(36,76,328,22)}<path d="M52 86h296v134H52Z" fill="#fffaf2"/><path d="M62 96h276v50H62Z" fill="#fbe3c0"/><path d="M62 156h276v64H62Z" fill="#fde9cd"/><path d="M52 146h296v10H52ZM196 86h8v134h-8Z" fill="#7a4a2d"/><path d="M84 128h64v5H84ZM90 133v13M142 133v13M238 128h72v5h-72ZM244 133v13M304 133v13" stroke="#7a4a2d" stroke-width="4"/><path d="M100 112h28v16h-28ZM258 112h28v16h-28Z" fill="#23407e"/><circle cx="74" cy="114" r="8" fill="#f2c9a4"/><path d="M64 146c0-18 4-24 10-24s10 6 10 24Z" fill="#e0341d"/><circle cx="322" cy="114" r="8" fill="#e9b78f"/><path d="M312 146c0-18 4-24 10-24s10 6 10 24Z" fill="#2c8f7b"/><path d="M70 196h70v5H70ZM76 201v19M134 201v19" stroke="#7a4a2d" stroke-width="4"/><path d="M88 188h10v8H88ZM112 188h10v8h-10Z" fill="#fff"/><circle cx="160" cy="182" r="9" fill="#e9b78f"/><path d="M148 220c0-20 5-29 12-29s12 9 12 29Z" fill="#23407e"/><circle cx="236" cy="198" r="8" fill="#f2c9a4"/><path d="M227 220c0-11 4-15 9-15s9 4 9 15Z" fill="#f4b731"/><path d="M262 204h16v16h-16ZM280 204h16v16h-16ZM271 188h16v16h-16Z" fill="#6cc5d6"/><path d="M280 204h16v16h-16Z" fill="#e0341d"/><path d="M312 220v-26" stroke="#4e7d4a" stroke-width="3"/><circle cx="312" cy="186" r="13" fill="#5fa662"/><rect y="220" width="400" height="40" fill="#c99b63"/>`,
  fish: `<rect width="400" height="260" fill="#9fdbe3"/><path d="M0 188c60-22 110-22 170 0s150 20 230-4v76H0Z" fill="#fffaf2"/><path d="M0 206h400v54H0Z" fill="#23407e"/><path d="M0 206h400v18H0Z" fill="#fffaf2"/><path d="M-6 224l18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18 18-18 18 18" fill="none" stroke="#fffaf2" stroke-width="4"/>${fish('transform="translate(70 34) scale(1.75)"')}${fish('transform="translate(290 30) scale(.6)"')}${fish('transform="translate(18 26) scale(.45)"')}<path d="M268 116h70a10 10 0 0 1 10 10v96a10 10 0 0 1-10 10h-70a10 10 0 0 1-10-10v-96a10 10 0 0 1 10-10Z" fill="#1b1e26" transform="rotate(8 300 170)"/><path d="M266 126h74v92h-74Z" fill="#c7eef2" transform="rotate(8 300 170)"/>${fish('transform="translate(272 142) scale(.55) rotate(8)"')}`
};

const LANTERN = { __html: fish() };

export const Lantern: React.FC = () => (
  <svg viewBox="0 0 122 100" aria-hidden="true" dangerouslySetInnerHTML={LANTERN} />
);

export const Art: React.FC<{ kind: ArtKind }> = ({ kind }) => (
  <svg
    className="ak-art"
    viewBox="0 0 400 260"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: SCENES[kind] }}
  />
);
