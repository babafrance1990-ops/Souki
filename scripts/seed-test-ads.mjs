// Génère des annonces FICTIVES pour la base de TEST (souki-test) : aucune donnée réelle.
// Usage (sur votre PC, depuis le dossier souki) :
//   node scripts/seed-test-ads.mjs 600 > scripts/seed-test.sql
//   npx wrangler d1 execute souki-test --env test --remote --file scripts/seed-test.sql
// Ne jamais lancer ce script sur la base de production (souki-db).

const n = Math.max(1, Math.min(2000, parseInt(process.argv[2] || '600', 10)));
const CATS = ['auto', 'immo', 'phone', 'menager', 'multi', 'anim', 'maison', 'equip', 'alim', 'mode', 'serv', 'beaute'];
const HOODS = ['Tevragh Zeina', 'Ksar', 'Sebkha', 'Dar Naim', 'Arafat', 'Toujounine'];
const TITLES = ['Téléphone bon état', 'Voiture bien entretenue', 'Appartement F3 calme', 'Réfrigérateur 2 portes', 'Climatiseur 12000 BTU', 'Canapé 3 places', 'Chaussures neuves', 'Machine à laver', 'Table et chaises', 'Ordinateur portable'];
const now = Date.now();
const owner = 'seed-owner-test';
const esc = (s) => String(s).replace(/'/g, "''");

const out = [];
out.push(`INSERT OR IGNORE INTO users (id, phone, name, city, shop, favs, pass_hash, salt, fails, lock_until, created) VALUES ('${owner}', '+22200000000', 'Vendeur test', 'nkc', NULL, '[]', 'x', 'x', 0, 0, ${now});`);
for (let i = 0; i < n; i++) {
  const id = 'seed' + String(i).padStart(5, '0') + Math.random().toString(36).slice(2, 6);
  const cat = CATS[i % CATS.length];
  const title = TITLES[i % TITLES.length] + ' ' + (i + 1);
  const ad = {
    title, cat, city: 'nkc', hood: HOODS[i % HOODS.length],
    price: String(1000 + ((i * 137) % 90000)), unit: 'old', desc: title + ' - annonce de test fictive.',
    photos: [], seller: 'Vendeur test', phone: '',
  };
  const created = now - i * 60000;
  out.push(`INSERT INTO ads (id, user_id, data, status, created) VALUES ('${id}', '${owner}', '${esc(JSON.stringify(ad))}', 'online', ${created});`);
}
console.log(out.join('\n'));
