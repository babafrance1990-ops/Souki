// Génère des annonces FICTIVES pour la base de TEST (souki-test) : aucune donnée réelle.
// Usage (sur votre PC, depuis le dossier souki) :
//   node scripts/seed-test-ads.mjs 600 > scripts/seed-test.sql
//   npx wrangler d1 execute souki-test --env test --remote --file scripts/seed-test.sql
// Ne jamais lancer ce script sur la base de production (souki-db).

import zlib from 'node:zlib';

// PNG de couleur unie, généré sans fichier externe (aucune image réelle)
const CRC_T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC_T[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); };
function solidPng(r, g, b, w = 120, h = 120) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const row = Buffer.alloc(1 + w * 3); for (let x = 0; x < w; x++) { row[1 + x * 3] = r; row[2 + x * 3] = g; row[3 + x * 3] = b; }
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const PALETTE = [[11, 107, 58], [0, 166, 237], [216, 90, 48], [212, 83, 126], [239, 159, 39], [83, 74, 183]];

const n = Math.max(1, Math.min(2000, parseInt(process.argv[2] || '600', 10)));
const CATS = ['auto', 'immo', 'phone', 'menager', 'multi', 'anim', 'maison', 'equip', 'alim', 'mode', 'serv', 'beaute'];
const HOODS = ['Tevragh Zeina', 'Ksar', 'Sebkha', 'Dar Naim', 'Arafat', 'Toujounine'];
const TITLES = ['Téléphone bon état', 'Voiture bien entretenue', 'Appartement F3 calme', 'Réfrigérateur 2 portes', 'Climatiseur 12000 BTU', 'Canapé 3 places', 'Chaussures neuves', 'Machine à laver', 'Table et chaises', 'Ordinateur portable'];
const now = Date.now();
const owner = 'seed-owner-test';
const esc = (s) => String(s).replace(/'/g, "''");

const out = [];
PALETTE.forEach((c, k) => { const hex = solidPng(...c).toString('hex'); out.push(`INSERT OR REPLACE INTO media (id, ad_id, user_id, mime, bytes, created) VALUES ('seedimg${k}', 'seed-img', '${owner}', 'image/png', X'${hex}', ${now});`); });
out.push(`INSERT OR IGNORE INTO users (id, phone, name, city, shop, favs, pass_hash, salt, fails, lock_until, created) VALUES ('${owner}', '+22200000000', 'Vendeur test', 'nkc', NULL, '[]', 'x', 'x', 0, 0, ${now});`);
for (let i = 0; i < n; i++) {
  const id = 'seed' + String(i).padStart(5, '0') + Math.random().toString(36).slice(2, 6);
  const cat = CATS[i % CATS.length];
  const title = TITLES[i % TITLES.length] + ' ' + (i + 1);
  const ad = {
    title, cat, city: 'nkc', hood: HOODS[i % HOODS.length],
    price: String(1000 + ((i * 137) % 90000)), unit: 'old', desc: title + ' - annonce de test fictive.',
    photos: ['/api/media/seedimg' + (i % PALETTE.length)], seller: 'Vendeur test', phone: '',
  };
  const created = now - i * 60000;
  out.push(`INSERT INTO ads (id, user_id, data, status, created) VALUES ('${id}', '${owner}', '${esc(JSON.stringify(ad))}', 'online', ${created});`);
}
console.log(out.join('\n'));
