import { search as searchAds } from './shared/search.js';
import { groupById, inCat } from './shared/catGroups.js';
// Liste des catégories et types pour la catégorie proposée par l'IA (identifiants des sous-catégories de l'appli)
const CAT_LIST = "alim: dattes=Dattes et fruits secs; fruits=Fruits et légumes; viande=Viande et poisson; lait=Lait et produits laitiers; cereales=Riz, céréales et farine; huile=Huiles et beurre; the=Thé, sucre et épices; miel=Miel et produits naturels; maison=Plats et gâteaux faits maison; gros=Vente en gros\\nequip: constr=Construction; sanit=Carrelage et sanitaire; elec=Électricité; outils=Outils; agri=Agriculture et irrigation; commerce=Équipement de commerce et restaurant; portes=Portes, fenêtres et aluminium; secu=Sécurité et protection; other=Autres\\nbeaute: parfum=Parfums et encens; makeup=Maquillage; soins=Soins visage et corps; cheveux=Cheveux; meches=Mèches et perruques; henne=Henné et produits traditionnels; rasage=Rasage et épilation; appbeaute=Appareils de beauté; coffret=Coffrets cadeaux; medical=Matériel médical\\nauto: car=Voiture; rental=Location de voiture; bus=Bus / minibus; truck=Camion; moto=Moto / scooter; bike=Vélo; parts=Équipement auto (pièces); service=Service mécanique\\nphone: smart=Smartphone; basic=Téléphone simple; tab=Tablette; acctel=Accessoire téléphone\\nmulti: laptop=Ordinateur portable; desktop=Ordinateur de bureau; tv=Télévision; console=Console de jeux; accpc=Accessoire informatique; solar=Solaire & batteries; gen=Groupe électrogène; other=Autre appareil\\nmenager: fridge=Réfrigérateur; washer=Machine à laver; clim=Climatiseur; freezer=Congélateur; oven=Four; cooker=Cuisinière / gazinière; micro=Micro-ondes; fan=Ventilateur; heater=Chauffe-eau; small=Petit électroménager; other_i=Autre\\nmaison: salon=Salon; ameub=Ameublement; table=Tables et chaises; tapis=Tapis et moquette; deco=Décoration; cuisine=Cuisine et service à thé\\nmode: tradF=Melhfa et tenues femmes; tradM=Daraa et tenues hommes; clothesF=Vêtements femmes; clothesM=Vêtements hommes; shoesF=Chaussures femmes; shoesM=Chaussures hommes; bags=Sacs et valises; watches=Montres; jewelry=Bijoux; glasses=Lunettes\\nfam: bebeEquip=Équipement bébé; mobEnfant=Mobilier enfant; vetBebe=Vêtements bébé; vetEnfant=Vêtements enfants; vetMat=Vêtements maternité; chausEnfant=Chaussures enfants; bijouxEnfant=Montres & bijoux enfants; accEnfant=Accessoires & bagagerie enfants; jouets=Jeux & jouets; babysit=Baby-sitting; aideDom=Aide à domicile\\ncovoit: offer=Conducteur : je propose des places; demand=Passager : je cherche un trajet\\nanim: mouton=Mouton; chevre=Chèvre; chameau=Chameau; vache=Vache; volaille=Volaille; autre=Autre\\njob: offer=Offre; demand=Demande\\nserv: elec=Électricien; plomb=Plombier; macon=Maçonnerie; peint=Peinture; clim=Climatisation & froid; repFrigo=Réparation de frigos; repTel=Réparation de téléphones; couture=Couture; cours=Cours particuliers; transport=Transport & déménagement; fete=Location pour fêtes; menage=Ménage & nettoyage; domest=Employée de maison; autreS=Autre service\\nimmo: apt=Appartement; house=Maison; villa=Villa; duplex=Duplex; room=Chambre; shop=Boutique; office=Bureau; warehouse=Entrepôt; land=Terrain; building=Immeuble; farm=Ferme (+ deal: sale|rent)\\nautre: (no type)";
const CAT_OK = {"alim": ["dattes", "fruits", "viande", "lait", "cereales", "huile", "the", "miel", "maison", "gros", "sanit", "elec", "outils", "agri", "commerce", "portes", "secu", "other", "makeup", "soins", "cheveux", "meches", "henne", "rasage", "appbeaute", "coffret", "medical", "rental", "bus", "truck", "moto", "bike", "parts", "service", "basic", "tab", "acctel", "desktop", "tv", "console", "accpc", "solar", "gen", "other", "washer", "clim", "freezer", "oven", "cooker", "micro", "fan", "heater", "small", "other_i", "ameub", "table", "tapis", "deco", "cuisine", "tradM", "clothesF", "clothesM", "shoesF", "shoesM", "bags", "watches", "jewelry", "glasses", "mobEnfant", "vetBebe", "vetEnfant", "vetMat", "chausEnfant", "bijouxEnfant", "accEnfant", "jouets", "babysit", "aideDom", "demand", "chevre", "chameau", "vache", "volaille", "autre", "demand", "plomb", "macon", "peint", "clim", "repFrigo", "repTel", "couture", "cours", "transport", "fete", "menage", "domest", "autreS", "house", "villa", "duplex", "room", "shop", "office", "warehouse", "land", "building", "farm"]};
import { recognise } from './vision.js';
// Bi3li API — Cloudflare Pages Function, base de données D1 (binding "DB").
// Toutes les routes /api/* passent ici.

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS wa_otp (nonce TEXT PRIMARY KEY, phone TEXT NOT NULL, purpose TEXT NOT NULL, code TEXT NOT NULL, created INTEGER NOT NULL, tries INTEGER DEFAULT 0, done INTEGER DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS wa_log (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, st TEXT)',
  // Notifications de l'application mobile (React Native / Expo) : un jeton par téléphone
  'CREATE TABLE IF NOT EXISTS push_tokens (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, platform TEXT DEFAULT \'\', lang TEXT DEFAULT \'ar\', t INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS push_tokens_user ON push_tokens(user_id)',
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, phone TEXT UNIQUE NOT NULL, name TEXT NOT NULL, city TEXT DEFAULT '', shop TEXT, favs TEXT DEFAULT '[]', pass_hash TEXT NOT NULL, salt TEXT NOT NULL, fails INTEGER DEFAULT 0, lock_until INTEGER DEFAULT 0, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ads (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, data TEXT NOT NULL, status TEXT DEFAULT 'online', created INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ads_created ON ads(created DESC)`,
  `CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, ad_id TEXT, user_id TEXT NOT NULL, mime TEXT NOT NULL, bytes BLOB NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS convs (id TEXT PRIMARY KEY, ad_id TEXT NOT NULL, buyer_id TEXT NOT NULL, seller_id TEXT NOT NULL, title TEXT, updated INTEGER NOT NULL, buyer_read INTEGER DEFAULT 0, seller_read INTEGER DEFAULT 0, UNIQUE(ad_id, buyer_id))`,
  `CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, conv_id TEXT NOT NULL, sender_id TEXT NOT NULL, txt TEXT NOT NULL, t INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS messages_conv ON messages(conv_id, t)`,
  `CREATE TABLE IF NOT EXISTS follows (follower_id TEXT NOT NULL, target_id TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (follower_id, target_id))`,
  `CREATE TABLE IF NOT EXISTS reviews (target_id TEXT NOT NULL, author_id TEXT NOT NULL, stars INTEGER NOT NULL, txt TEXT, t INTEGER NOT NULL, PRIMARY KEY (target_id, author_id))`,
  `CREATE TABLE IF NOT EXISTS videos (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, ad_id TEXT, mime TEXT NOT NULL, size INTEGER NOT NULL, n INTEGER NOT NULL, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS video_chunks (vid TEXT NOT NULL, idx INTEGER NOT NULL, bytes BLOB NOT NULL, PRIMARY KEY (vid, idx))`,
  `CREATE TABLE IF NOT EXISTS wa_codes (code TEXT PRIMARY KEY, phone TEXT NOT NULL, purpose TEXT NOT NULL, nonce TEXT NOT NULL, created INTEGER NOT NULL, done INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS ad_contacts (ad_id TEXT NOT NULL, user_id TEXT NOT NULL, kind TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (ad_id, user_id, kind))`,
  `CREATE TABLE IF NOT EXISTS imgsearch (who TEXT NOT NULL, t INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS search_log (q TEXT NOT NULL, hits INTEGER NOT NULL, t INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, ad_id TEXT NOT NULL, reporter_id TEXT, reason TEXT, t INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS prospects (id TEXT PRIMARY KEY, phone TEXT NOT NULL, name TEXT NOT NULL, src TEXT DEFAULT '', note TEXT DEFAULT '', item TEXT, txt TEXT DEFAULT '', thumb TEXT DEFAULT '', status TEXT DEFAULT 'new', tries INTEGER DEFAULT 0, contacted INTEGER DEFAULT 0, user_id TEXT, ad_id TEXT, created INTEGER NOT NULL, updated INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS prospects_phone ON prospects(phone)`,
  // Agent marketing (admin) : brouillons de publications, jamais publiés automatiquement
  `CREATE TABLE IF NOT EXISTS mkt (id TEXT PRIMARY KEY, t INTEGER NOT NULL, week TEXT, channel TEXT NOT NULL, lang TEXT NOT NULL, body TEXT NOT NULL, hint TEXT DEFAULT '', status TEXT DEFAULT 'draft', ad_ids TEXT DEFAULT '[]')`,
  // Blocage entre utilisateurs (exigé par Apple) : user_id ne reçoit plus de messages de target_id, et inversement
  `CREATE TABLE IF NOT EXISTS blocks (user_id TEXT NOT NULL, target_id TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (user_id, target_id))`,
  // Reels : vidéo courte (30 à 60 s) publiée par un compte, masquée automatiquement après 3 signalements
  `CREATE TABLE IF NOT EXISTS reels (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, video_id TEXT NOT NULL, ad_id TEXT, caption TEXT DEFAULT '', start_sec INTEGER DEFAULT 0, dur_sec INTEGER NOT NULL, visible_until INTEGER, status TEXT DEFAULT 'live', views INTEGER DEFAULT 0, created INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS reels_created ON reels(created)`,
  `CREATE TABLE IF NOT EXISTS reel_reports (reel_id TEXT NOT NULL, reporter_id TEXT NOT NULL, reason TEXT DEFAULT '', t INTEGER NOT NULL, PRIMARY KEY (reel_id, reporter_id))`,
  `CREATE TABLE IF NOT EXISTS reel_likes (reel_id TEXT NOT NULL, user_id TEXT NOT NULL, PRIMARY KEY (reel_id, user_id))`,
  `CREATE TABLE IF NOT EXISTS reel_views (reel_id TEXT NOT NULL, user_id TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (reel_id, user_id, day))`,
  `CREATE TABLE IF NOT EXISTS reel_saves (reel_id TEXT NOT NULL, user_id TEXT NOT NULL, PRIMARY KEY (reel_id, user_id))`,
  `CREATE TABLE IF NOT EXISTS music_tracks (id TEXT PRIMARY KEY, title TEXT NOT NULL, artist TEXT DEFAULT '', licence TEXT DEFAULT '', proof TEXT DEFAULT '', audio TEXT NOT NULL, created INTEGER NOT NULL, active INTEGER DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS reel_comments (id TEXT PRIMARY KEY, reel_id TEXT NOT NULL, user_id TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS reel_comments_reel ON reel_comments(reel_id, created)`,
];
const MIGRATIONS = [`ALTER TABLE reels ADD COLUMN music_title TEXT DEFAULT ''`, `ALTER TABLE reels ADD COLUMN music TEXT DEFAULT ''`, `ALTER TABLE reels ADD COLUMN music_start INTEGER DEFAULT 0`, `ALTER TABLE reels ADD COLUMN music_vol REAL DEFAULT 1`, `ALTER TABLE reels ADD COLUMN muted INTEGER DEFAULT 0`, `ALTER TABLE reels ADD COLUMN speed REAL DEFAULT 1`, `ALTER TABLE reels ADD COLUMN repeat_on INTEGER DEFAULT 1`, `ALTER TABLE reels ADD COLUMN stickers TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN draw TEXT DEFAULT ''`, `ALTER TABLE reels ADD COLUMN overlay_pos TEXT DEFAULT ''`, `ALTER TABLE follows ADD COLUMN notify INTEGER DEFAULT 0`, `ALTER TABLE users ADD COLUMN blocked INTEGER DEFAULT 0`, `ALTER TABLE users ADD COLUMN avatar TEXT`, `ALTER TABLE users ADD COLUMN last_seen INTEGER DEFAULT 0`, `ALTER TABLE messages ADD COLUMN img TEXT`, `ALTER TABLE messages ADD COLUMN voice TEXT`, `ALTER TABLE users ADD COLUMN searches TEXT DEFAULT '[]'`, `ALTER TABLE ads ADD COLUMN views INTEGER DEFAULT 0`, `ALTER TABLE ads ADD COLUMN contacts INTEGER DEFAULT 0`, `ALTER TABLE users ADD COLUMN verified INTEGER DEFAULT 0`, `ALTER TABLE users ADD COLUMN lockn INTEGER DEFAULT 0`, `ALTER TABLE prospects ADD COLUMN photos TEXT DEFAULT '[]'`, `ALTER TABLE users ADD COLUMN role TEXT DEFAULT ''`, `ALTER TABLE prospects ADD COLUMN owner_id TEXT`, `ALTER TABLE prospects ADD COLUMN nowa INTEGER DEFAULT 0`, `ALTER TABLE prospects ADD COLUMN pverified INTEGER DEFAULT 0`, `ALTER TABLE users ADD COLUMN verified_by TEXT`, `ALTER TABLE users ADD COLUMN teamok INTEGER DEFAULT 1`, `ALTER TABLE ads ADD COLUMN posted_by TEXT`, `ALTER TABLE users ADD COLUMN phone_changed INTEGER DEFAULT 0`, `ALTER TABLE users ADD COLUMN terms_at INTEGER DEFAULT 0`, `ALTER TABLE reels ADD COLUMN overlay TEXT DEFAULT ''`, `ALTER TABLE reels ADD COLUMN rotate INTEGER DEFAULT 0`, `ALTER TABLE reels ADD COLUMN kind TEXT DEFAULT 'video'`, `ALTER TABLE reels ADD COLUMN photos TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN overlays TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN overlay_size REAL DEFAULT 1`, `ALTER TABLE reels ADD COLUMN overlay_color TEXT DEFAULT '#ffffff'`, `ALTER TABLE reels ADD COLUMN durations TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN photo_draw TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN photo_stickers TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN photo_tstyles TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN music_end INTEGER DEFAULT 0`, `ALTER TABLE reels ADD COLUMN poster TEXT DEFAULT ''`, `ALTER TABLE videos ADD COLUMN mpu TEXT DEFAULT ''`, `ALTER TABLE videos ADD COLUMN parts TEXT DEFAULT '[]'`, `ALTER TABLE reels ADD COLUMN audience TEXT DEFAULT 'all'`, `ALTER TABLE users ADD COLUMN cover TEXT DEFAULT ''`];
let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  for (const m of MIGRATIONS) { try { await db.prepare(m).run(); } catch (e) { /* déjà appliquée */ } }
  schemaReady = true;
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const fail = (code, status = 400) => json({ error: code }, status);
// Sous-catégorie obligatoire (mêmes champs que l'appli) : une annonce d'une catégorie qui a une liste doit en avoir une, « Autre » compris
const SUB_FIELD = { alim: 'lsub', equip: 'qsub', beaute: 'bsub', auto: 'vkind', multi: 'mtype', phone: 'mtype', menager: 'hitem', maison: 'hsub', mode: 'mosub', fam: 'fsub', anim: 'species', job: 'joffer', serv: 'ssub' };
const subMissing = (ad) => !!SUB_FIELD[ad.cat] && !ad[SUB_FIELD[ad.cat]];
const uid = (p) => p + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
const fmtPhone = (p) => p.replace(/(\d{2})(?=\d)/g, '$1 ');

function b64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(s) { const bin = atob(s); const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }

async function hashPass(pass, saltB64) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(saltB64), iterations: 100000 }, key, 256);
  return b64(new Uint8Array(bits));
}
function sameStr(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

function adminList(env) {
  // numéros administrateurs : ADMIN_PHONES (séparés par des virgules), sinon le numéro du support WhatsApp ; on garde les 8 derniers chiffres (+222 / 00222 acceptés)
  const raw = String(env.ADMIN_PHONES || '') + ',' + String(env.SUPPORT_WHATSAPP || '');
  return raw.split(/[,;]+/).map((x) => x.replace(/\D/g, '').slice(-8)).filter((x) => x.length === 8);
}
const WEAK_PINS = ['0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999', '1234', '4321', '0123', '1212', '1122', '6969', '2580'];
function pinOk(p) { return /^\d{4}$/.test(p) && !WEAK_PINS.includes(p); }
function waOn(env) { return !!(env.WA_NUMBER && env.WA_VERIFY_TOKEN); }
async function waReply(env, to, text) {
  if (!env.WA_TOKEN || !env.WA_PHONE_ID) return;
  try {
    await fetch('https://graph.facebook.com/v25.0/' + env.WA_PHONE_ID + '/messages', {
      method: 'POST', headers: { authorization: 'Bearer ' + env.WA_TOKEN, 'content-type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }),
    });
  } catch (e) { /* tant pis */ }
}
// Témoin de diagnostic : ce que le site a fait des derniers messages reçus de Meta (visible dans /api/health, sans numéro complet)
async function waLog(db, st) { try { await db.prepare('INSERT INTO wa_log (t, st) VALUES (?, ?)').bind(Date.now(), String(st).slice(0, 80)).run(); await db.prepare('DELETE FROM wa_log WHERE id NOT IN (SELECT id FROM wa_log ORDER BY id DESC LIMIT 20)').run(); } catch (e) { /* ignore */ } }
// Vérification et réparation de la liaison WhatsApp (appelée par /api/health?check=1, au plus une fois par minute)
let waCheckAt = 0;
async function waCheck(env) {
  if (!env.WA_TOKEN || !env.WA_PHONE_ID) return { err: 'WA_TOKEN ou WA_PHONE_ID manquant' };
  if (Date.now() - waCheckAt < 60000) return { err: 'patientez 1 minute' };
  waCheckAt = Date.now();
  const G = 'https://graph.facebook.com/v25.0/';
  const h = { authorization: 'Bearer ' + String(env.WA_TOKEN).trim() };
  const out = {};
  const get = async (u, init) => { try { const r = await fetch(G + u, { headers: h, ...(init || {}) }); const j = await r.json(); return j.error ? { erreur: j.error.message } : j; } catch (e) { return { erreur: String(e && e.message || e) }; } };
  out.numero = await get(env.WA_PHONE_ID + '?fields=display_phone_number,verified_name,status,platform_type,code_verification_status,quality_rating,name_status');
  const waba = String(env.WA_WABA_ID || '1826147895089884');
  out.abonnement = await get(waba + '/subscribed_apps', { method: 'POST' });
  out.apps_abonnees = await get(waba + '/subscribed_apps');
  if (out.apps_abonnees && Array.isArray(out.apps_abonnees.data)) out.apps_abonnees = out.apps_abonnees.data.map((a) => (a.whatsapp_business_api_data || {}).name || (a.whatsapp_business_api_data || {}).id);
  return out;
}
// Code envoyé PAR Bi3li sur le WhatsApp du client (modèle « authentification » approuvé par Meta, nom dans WA_OTP_TEMPLATE)
const UNVERIFIED_MAX = 3;
function otpOn(env) { return !!(env.WA_TOKEN && env.WA_PHONE_ID && env.WA_OTP_TEMPLATE); }
// Codes par SMS (ChinqIT Verify) : actif dès que le secret CHINQIT_KEY est présent dans Cloudflare.
// ChinqIT crée le code, l'envoie, gère l'expiration (10 min) et les essais ; on garde seulement la demande (wa_otp, code = 'SMS').
function smsOn(env) { return !!env.CHINQIT_KEY; }
async function chinqit(env, path, body) {
  try {
    const r = await fetch('https://sms.chinqit.com/api/v2/' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'X-API-Key': env.CHINQIT_KEY }, body: JSON.stringify(body) });
    let d = {}; try { d = await r.json(); } catch {}
    return { ok: r.ok && d.success !== false, status: r.status, data: d };
  } catch (e) { return { ok: false, status: 0, data: { message: String(e && e.message || e) } }; }
}
async function waSendOtp(env, phone, code, lang) {
  const send = async (lc) => {
    const r = await fetch('https://graph.facebook.com/v25.0/' + env.WA_PHONE_ID + '/messages', {
      method: 'POST', headers: { authorization: 'Bearer ' + String(env.WA_TOKEN).trim(), 'content-type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to: '222' + phone, type: 'template', template: { name: env.WA_OTP_TEMPLATE, language: { code: lc },
        components: [{ type: 'body', parameters: [{ type: 'text', text: code }] }, { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] }] } }),
    });
    const j = await r.json().catch(() => ({}));
    return j.error ? { err: j.error } : { ok: true };
  };
  const langs = lang === 'fr' ? ['fr', 'ar'] : ['ar', 'fr'];
  let res = await send(langs[0]);
  if (res.err && res.err.code === 132001) res = await send(langs[1]); // modèle absent dans cette langue
  return res;
}
async function waSigOk(env, raw, sig) {
  if (!env.WA_APP_SECRET) return true;
  if (!sig || !sig.startsWith('sha256=')) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(env.WA_APP_SECRET).trim()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, '0')).join('');
  return sameStr(hex, sig.slice(7));
}
function isRecruiter(env, u) { return isAdmin(env, u) || (!!u && u.role === 'recruiter'); }
function isAdmin(env, u) {
  return !!u && adminList(env).includes(String(u.phone || '').replace(/\D/g, '').slice(-8));
}
function publicUser(u, env) {
  return { verified: !!u.verified, admin: isAdmin(env || {}, u), recruiter: isRecruiter(env || {}, u), avatar: u.avatar || '', cover: u.cover || '', id: u.id, phone: fmtPhone(u.phone), name: u.name, city: u.city || '', since: u.created, shop: u.shop ? JSON.parse(u.shop) : null, favs: JSON.parse(u.favs || '[]'), searches: JSON.parse(u.searches || '[]'), teamok: u.teamok !== 0, terms: !!u.terms_at };
}
async function newSession(db, userId) {
  const token = crypto.randomUUID() + crypto.randomUUID();
  await db.prepare('INSERT INTO sessions (token, user_id, created) VALUES (?, ?, ?)').bind(token, userId, Date.now()).run();
  return token;
}
async function isBlocked(db, a, b) {
  return !!(await db.prepare('SELECT 1 FROM blocks WHERE (user_id = ? AND target_id = ?) OR (user_id = ? AND target_id = ?)').bind(a, b, b, a).first());
}
async function currentUser(db, req) {
  const h = req.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return null;
  const u = await db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND COALESCE(u.blocked, 0) = 0').bind(token).first();
  if (u && Date.now() - (u.last_seen || 0) > 300000) { try { await db.prepare('UPDATE users SET last_seen = ? WHERE id = ?').bind(Date.now(), u.id).run(); } catch (e) { /* ignore */ } }
  return u;
}
function adOut(row) {
  const a = JSON.parse(row.data);
  a.id = row.id; a.owner = row.user_id; a.t = row.created; a.status = row.status;
  return a;
}
// Logo de la boutique = photo actuelle du compte, lue à chaque affichage (même pour les boutiques enregistrées avant)
function withLogo(a, avatar) {
  if (a.shop) a.shop.avatar = avatar || '';
  return a;
}

// Stockage des fichiers : Cloudflare R2 (binding "MEDIA") quand il existe, sinon dans la base D1 comme avant.
// Les adresses restent les mêmes (/api/media/ID, /api/videos/ID) : rien ne change pour les annonces existantes.
let R2 = null;
async function r2del(keys) { if (R2 && keys.length) { try { await R2.delete(keys); } catch (e) { /* objet déjà absent */ } } }
async function dropMedia(db, ids) {
  if (!ids.length) return;
  await db.batch(ids.map((id) => db.prepare('DELETE FROM media WHERE id = ?').bind(id)));
  await r2del(ids.map((id) => 'm/' + id));
}
// Aperçu d'un reel : rattaché au reel, sinon le nettoyage de nuit (photos « tmp » de plus de 2 jours) le supprime
async function keepPoster(db, poster, userId) {
  const mid = String(poster).split('/').pop();
  await db.prepare("UPDATE media SET ad_id = 'reel' WHERE id = ? AND user_id = ? AND (ad_id IS NULL OR ad_id = 'tmp')").bind(mid, userId).run();
}
// Sauvegarde les photos / le message vocal envoyés en "data:" et les remplace par une URL /api/media/...
async function storeMedia(db, userId, adId, dataUrl, maxBytes) {
  const m = /^data:([\w.+\/-]+)(?:;[^,]*)?;base64,(.+)$/.exec(dataUrl || '');
  if (!m) return null;
  const bytes = unb64(m[2]);
  if (bytes.length > maxBytes) throw new Error('too_big');
  const id = uid('f');
  if (R2) {
    await R2.put('m/' + id, bytes, { httpMetadata: { contentType: m[1], cacheControl: 'public, max-age=31536000, immutable' } });
    await db.prepare('INSERT INTO media (id, ad_id, user_id, mime, bytes, created) VALUES (?, ?, ?, ?, zeroblob(0), ?)').bind(id, adId, userId, m[1], Date.now()).run();
  } else {
    await db.prepare('INSERT INTO media (id, ad_id, user_id, mime, bytes, created) VALUES (?, ?, ?, ?, ?, ?)').bind(id, adId, userId, m[1], bytes.buffer, Date.now()).run();
  }
  return '/api/media/' + id;
}

async function claimVideo(db, userId, adId, url) {
  const m = /^\/api\/videos\/(\w+)$/.exec(url || '');
  if (!m) return null;
  const v = await db.prepare('SELECT * FROM videos WHERE id = ? AND user_id = ?').bind(m[1], userId).first();
  if (!v) return null;
  const c = await db.prepare('SELECT COUNT(*) AS n FROM video_chunks WHERE vid = ?').bind(v.id).first();
  if (!c || c.n !== v.n) return null;
  await db.prepare('UPDATE videos SET ad_id = ? WHERE id = ?').bind(adId, v.id).run();
  return '/api/videos/' + v.id;
}
async function dropVideo(db, url) {
  const m = /^\/api\/videos\/(\w+)$/.exec(url || '');
  if (m) { await db.batch([db.prepare('DELETE FROM video_chunks WHERE vid = ?').bind(m[1]), db.prepare('DELETE FROM videos WHERE id = ?').bind(m[1])]); await r2del(['v/' + m[1]]); }
}
// Quand tous les morceaux d'une vidéo sont arrivés, on la range en un seul fichier dans R2 (n = 0 veut dire « dans R2 »).
async function videoToR2(db, v) {
  if (!R2 || !v.n) return;
  // Par groupes de 4 morceaux (6 Mo) : D1 refuse de renvoyer plus de 50 Mo d'un coup, et R2 exige 5 Mo minimum par partie
  const up = await R2.createMultipartUpload('v/' + v.id, { httpMetadata: { contentType: v.mime } });
  try {
    const parts = [];
    for (let start = 0, p = 1; start < v.n; start += 4, p++) {
      const end = Math.min(v.n - 1, start + 3);
      const { results } = await db.prepare('SELECT idx, bytes FROM video_chunks WHERE vid = ? AND idx BETWEEN ? AND ? ORDER BY idx').bind(v.id, start, end).all();
      if (results.length !== end - start + 1) throw new Error('morceau manquant');
      let len = 0; for (const c of results) len += new Uint8Array(c.bytes).byteLength;
      const out = new Uint8Array(len); let pos = 0;
      for (const c of results) { const b = new Uint8Array(c.bytes); out.set(b, pos); pos += b.length; }
      parts.push(await up.uploadPart(p, out));
    }
    await up.complete(parts);
  } catch (e) {
    try { await up.abort(); } catch (_) { /* déjà annulé */ }
    throw e;
  }
  await db.batch([db.prepare('UPDATE videos SET n = 0 WHERE id = ?').bind(v.id), db.prepare('DELETE FROM video_chunks WHERE vid = ?').bind(v.id)]);
}
// Supprime les envois de vidéo restés inachevés depuis plus d'1 heure (morceaux et ligne), par petits lots
async function dropAbandonedVideos(db) {
  const { results } = await db.prepare('SELECT id, mpu FROM videos WHERE n > 0 AND created < ? LIMIT 20').bind(Date.now() - 3600000).all();
  for (const r of results || []) {
    if (r.mpu && R2) { try { await R2.resumeMultipartUpload('v/' + r.id, r.mpu).abort(); } catch (e) { /* déjà annulé */ } }
    await db.batch([db.prepare('DELETE FROM video_chunks WHERE vid = ?').bind(r.id), db.prepare('DELETE FROM videos WHERE id = ?').bind(r.id)]);
  }
  return (results || []).length;
}
async function readBody(req) { try { return await req.json(); } catch (e) { return {}; } }


// ---------- Boutiques ----------
// La fiche complète est dans users.shop ; les annonces n'en gardent qu'un résumé (nom, marché, badge, lien).
function shopSlug(name) {
  const base = String(name || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9؀-ۿ]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return base || 'boutique';
}
const SHOP_TYPES = ['shop', 'trader', 'traderf', 'agency', 'bourse', 'particulier', 'phone', 'appliance', 'food', 'fashion', 'furniture', 'services'];
async function cleanShop(db, b, prevJson, ownerId) {
  if (!b) return null;
  const prev = prevJson ? JSON.parse(prevJson) : null;
  const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const name = s(b.name, 60);
  if (!name) return null;
  const same = prev && prev.name === name;
  // Type de boutique : shop (محل تجاري), trader (تاجر), agency (وكالة عقارية), bourse (بورصة, véhicules), particulier
  const prevType = prev ? (prev.type || (prev.agency ? 'agency' : 'shop')) : '';
  // Sans type envoyé (ancien site, qui ne connaît que la case « agence ») : on garde le type actuel
  const type = SHOP_TYPES.includes(b.type) ? b.type : (b.agency ? 'agency' : (prevType && prevType !== 'agency' ? prevType : 'shop'));
  const o = { name, city: s(b.city, 40), hood: s(b.hood, 40), market: s(b.market, 100), desc: s(b.desc, 400), addr: s(b.addr, 160), maps: s(b.maps, 300), hours: s(b.hours, 80),
    deliv: !!b.deliv, delivNote: s(b.delivNote, 120), wa: String(b.wa || '').replace(/\D/g, '').slice(-8),
    type, agency: type === 'agency', verified: !!(same && prev.verified && prevType === type), slug: same && prev.slug ? prev.slug : '' };
  if (!o.slug) {
    const base = shopSlug(name);
    for (let i = 1; i < 50; i++) {
      const cand = i === 1 ? base : base + '-' + i;
      // instr() et non LIKE : un nom arabe long dépasse la longueur maximale d'un motif LIKE dans D1
      const hit = await db.prepare('SELECT id FROM users WHERE instr(shop, ?) > 0 AND id != ?').bind('"slug":"' + cand + '"', ownerId).first();
      if (!hit) { o.slug = cand; break; }
    }
  }
  return JSON.stringify(o);
}
function cleanF(f) {
  if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
  const o = {};
  for (const k of Object.keys(f).slice(0, 25)) {
    if (!/^[a-zA-Z]{1,20}$/.test(k)) continue;
    const v = f[k];
    if (typeof v === 'boolean') o[k] = v;
    else if (Array.isArray(v)) o[k] = v.slice(0, 15).map((z) => String(z).slice(0, 40));
    else if (v != null) o[k] = String(v).slice(0, 40);
  }
  return Object.keys(o).length ? o : null;
}
// Le logo de la boutique = la photo du compte (avatar) : il voyage avec la boutique dans chaque annonce
function adShop(shopJson, avatar) {
  if (!shopJson) return null;
  const x = JSON.parse(shopJson);
  return { name: x.name, market: x.market || '', verified: !!x.verified, agency: !!x.agency, type: x.type || (x.agency ? 'agency' : 'shop'), slug: x.slug || '', avatar: avatar || '' };
}
async function syncShopAds(db, userId, name, shopJson) {
  const { results } = await db.prepare('SELECT id, data FROM ads WHERE user_id = ?').bind(userId).all();
  const who = await db.prepare('SELECT avatar FROM users WHERE id = ?').bind(userId).first();
  const sh = adShop(shopJson, who && who.avatar);
  const st = results.map((r) => { const a = JSON.parse(r.data); if (name) a.seller = name; if (sh) a.shop = sh; else delete a.shop; return db.prepare('UPDATE ads SET data = ? WHERE id = ?').bind(JSON.stringify(a), r.id); });
  if (st.length) await db.batch(st);
}

// Création d'une annonce pour « owner ». uploader = celui qui a envoyé la vidéo (l'administrateur quand il publie pour un vendeur).
// ---------- Notifications sur téléphone (application Bi3li, service gratuit d'Expo) ----------
// msg : objet { title, body, data } ou fonction (ligne push_tokens) → objet, pour écrire dans la langue du téléphone.
async function pushTo(db, userIds, msg) {
  const ids = [...new Set((userIds || []).filter(Boolean))];
  if (!ids.length) return;
  const { results } = await db.prepare(`SELECT token, user_id, lang FROM push_tokens WHERE user_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all();
  if (!results || !results.length) return;
  const list = results.map((r) => ({ to: r.token, sound: 'default', channelId: 'default', priority: 'high', ...(typeof msg === 'function' ? msg(r) : msg) }));
  for (let i = 0; i < list.length; i += 100) {
    const part = list.slice(i, i + 100);
    const res = await fetch('https://exp.host/--/api/v2/push/send', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(part) });
    const j = await res.json().catch(() => null);
    // téléphone désinstallé ou notifications refusées : on oublie le jeton
    const dead = ((j && j.data) || []).map((d, k) => (d && d.status === 'error' && d.details && d.details.error === 'DeviceNotRegistered' ? part[k].to : null)).filter(Boolean);
    if (dead.length) await db.batch(dead.map((t) => db.prepare('DELETE FROM push_tokens WHERE token = ?').bind(t)));
  }
}
const normQ = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '');
// Une annonce correspond-elle à une recherche enregistrée (alerte) ? Version simple de la recherche du site (sans les synonymes).
function alertMatch(a, s) {
  if (!s || s.alert === false) return false;
  if (s.cat && !inCat(a.cat, s.cat)) return false; // grande catégorie (ex. 'tech') ou catégorie d'origine
  if (s.city && !String(s.city).startsWith('w:') && a.city !== s.city) return false;
  if (s.hood && !String(s.hood).startsWith('w:') && a.hood !== s.hood) return false;
  if (s.pmin && !(a.price >= +s.pmin)) return false;
  if (s.pmax && !(a.price <= +s.pmax)) return false;
  if (s.f && a.cat === 'immo') {
    const e = a.estate || {};
    if (s.f.mode && (s.f.mode === 'rent') !== (e.deal === 'rent')) return false;
    if (s.f.kind && e.kind !== s.f.kind) return false;
  }
  if (s.q) {
    const v = a.car || a.veh || {};
    const h = normQ([a.title, a.desc, a.city, a.hood, v.brand, v.model].join(' '));
    if (!normQ(s.q).split(/\s+/).filter(Boolean).every((w) => h.includes(w))) return false;
  }
  return true;
}
// Nouvelle annonce : prévenir (une seule fois) les personnes dont une alerte correspond et qui ont l'application
async function alertPush(db, ad) {
  const { results } = await db.prepare("SELECT id, searches FROM users WHERE id IN (SELECT DISTINCT user_id FROM push_tokens) AND searches IS NOT NULL AND searches != '[]'").all();
  const who = [];
  for (const u of results || []) {
    if (u.id === ad.owner) continue;
    let ss = [];
    try { ss = JSON.parse(u.searches) || []; } catch (e) { /* ignore */ }
    if (ss.some((x) => alertMatch(ad, x))) who.push(u.id);
  }
  if (!who.length) return;
  // En arabe : chiffres sans séparateur (3000 أوقية جديدة) ; en français : 3 000 MRU
  const n = (x, ar) => ar ? String(Math.round(x)) : Math.round(x).toLocaleString('fr-FR').replace(/[  ]/g, ' ');
  await pushTo(db, who, (r) => {
    const fr = r.lang === 'fr';
    const price = ad.hidep || !(ad.price > 0) ? '' : ' — ' + (ad.punit === 'old' ? n(ad.priceOld || ad.price * 10, !fr) + (fr ? ' anciennes UM' : ' أوقية قديمة') : n(ad.price, !fr) + (fr ? ' MRU' : ' أوقية جديدة'));
    return { title: fr ? '🔔 Nouvelle annonce pour votre alerte' : '🔔 إعلان جديد يطابق تنبيهك', body: (ad.title + price).slice(0, 150), data: { type: 'ad', ad: ad.id } };
  });
}
// Cloche : notifier les abonnés de ce vendeur qui ont activé la cloche
async function followPush(db, ad) {
  const { results } = await db.prepare('SELECT follower_id FROM follows WHERE target_id = ? AND notify = 1').bind(ad.owner).all();
  const ids = (results || []).map((r) => r.follower_id).filter((id) => id !== ad.owner);
  if (!ids.length) return;
  // Le nom du vendeur dans le titre : on voit tout de suite de qui vient l'annonce
  const who = await db.prepare('SELECT name, shop FROM users WHERE id = ?').bind(ad.owner).first();
  let shopName = ''; try { shopName = who && who.shop ? JSON.parse(who.shop).name || '' : ''; } catch (e) { /* pas de boutique */ }
  const seller = String(shopName || (who && who.name) || ad.seller || '').slice(0, 30);
  await pushTo(db, ids, (r) => ({ title: seller
    ? (r.lang === 'fr' ? `🔔 Nouvelle annonce de ${seller}` : `🔔 إعلان جديد من ${seller}`)
    : (r.lang === 'fr' ? '🔔 Nouvelle annonce d’un vendeur suivi' : '🔔 إعلان جديد من بائع تتابعه'),
  body: String(ad.title || '').slice(0, 150), data: { type: 'ad', ad: ad.id } }));
}
// Nouveau reel : prévenir les abonnés du vendeur qui ont activé la cloche (même règle que followPush)
async function reelPush(db, owner, reelId) {
  const { results } = await db.prepare('SELECT follower_id FROM follows WHERE target_id = ? AND notify = 1').bind(owner).all();
  const ids = (results || []).map((r) => r.follower_id).filter((id) => id !== owner);
  if (!ids.length) return;
  const who = await db.prepare('SELECT name, shop FROM users WHERE id = ?').bind(owner).first();
  let shopName = ''; try { shopName = who && who.shop ? JSON.parse(who.shop).name || '' : ''; } catch (e) { /* pas de boutique */ }
  const seller = String(shopName || (who && who.name) || '').slice(0, 30);
  await pushTo(db, ids, (r) => ({ title: seller
    ? (r.lang === 'fr' ? `🎬 Nouveau reel de ${seller}` : `🎬 ريل جديد من ${seller}`)
    : (r.lang === 'fr' ? '🎬 Nouveau reel d’un vendeur suivi' : '🎬 ريل جديد من بائع تتابعه'),
  body: '', data: { type: 'reel', reel: reelId, seller: owner } }));
}
async function createAd(db, owner, ad, uploaderId, claim) {
  const id = uid('a');
  // Photos traitées en même temps (et non plus une par une), dans l'ordre choisi par le vendeur
  const photos = await Promise.all((Array.isArray(ad.photos) ? ad.photos : []).slice(0, 8).map(async (p) => {
    const m = /^\/api\/media\/(\w+)$/.exec(p || '');
    if (m) {
      // photos déjà envoyées (dès leur ajout, ou découpées par l'agent recruteur) : on les rattache à l'annonce et au vendeur
      if (!claim) return null;
      const ok = Array.isArray(claim) ? claim : [uploaderId];
      const own = await db.prepare("SELECT id, user_id FROM media WHERE id = ? AND (ad_id IS NULL OR ad_id = 'tmp')").bind(m[1]).first();
      if (!own || !ok.includes(own.user_id)) return null;
      await db.prepare('UPDATE media SET ad_id = ?, user_id = ? WHERE id = ?').bind(id, owner.id, m[1]).run();
      return p;
    }
    return storeMedia(db, owner.id, id, p, 1500000);
  }));
  ad.photos = photos.filter(Boolean);
  if (ad.voice) ad.voice = await storeMedia(db, owner.id, id, ad.voice, 1600000);
  if (!ad.voice) delete ad.voice;
  ad.video = await claimVideo(db, uploaderId || owner.id, id, ad.video);
  if (!ad.video) delete ad.video;
  else if (uploaderId && uploaderId !== owner.id) await db.prepare('UPDATE videos SET user_id = ? WHERE id = ?').bind(owner.id, ad.video.split('/').pop()).run();
  delete ad.id; delete ad.owner; delete ad.t; delete ad.status; delete ad.sample; delete ad.photosSaved;
  if (ad._d) delete ad._d._rid;
  ad.seller = owner.name; ad.phone = fmtPhone(owner.phone);
  if (owner.shop) ad.shop = adShop(owner.shop, owner.avatar); else delete ad.shop;
  const created = Date.now();
  await db.prepare('INSERT INTO ads (id, user_id, data, status, created) VALUES (?, ?, ?, ?, ?)').bind(id, owner.id, JSON.stringify(ad), 'online', created).run();
  const out = adOut({ id, user_id: owner.id, data: JSON.stringify(ad), status: 'online', created });
  if (owner.verified) out.sv = 1;
  return out;
}
async function newPin() {
  let pass = '';
  do { pass = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0'); } while (!pinOk(pass));
  return pass;
}
// Liste des parties d'une annonce corrigées par l'équipe (en arabe et en français, pour le message au vendeur)
const MOD_FIELDS = [
  ['title', 'العنوان', 'titre'], ['cat', 'الفئة', 'catégorie'], ['price', 'السعر', 'prix'], ['punit', 'عملة السعر (قديمة / جديدة)', 'unité du prix'],
  ['city', 'المدينة', 'ville'], ['hood', 'الحي', 'quartier'], ['near', 'المعلم القريب', 'repère'], ['desc', 'الوصف', 'description'], ['photos', 'الصور', 'photos'],
];
const MOD_DETAILS = ['car', 'veh', 'estate', 'dev', 'mm', 'home', 'mo', 'fam', 'bty', 'eqp', 'alim', 'job', 'anim', 'trip', 'serv', 'nego', 'hidep', 'deliv', 'delivNote', 'stype', 'splace'];
function modChanges(a, b) {
  const same = (x, y) => JSON.stringify(x === undefined ? null : x) === JSON.stringify(y === undefined ? null : y);
  const out = MOD_FIELDS.filter(([k]) => !same(k === 'punit' ? a[k] || 'new' : a[k], k === 'punit' ? b[k] || 'new' : b[k]));
  if (MOD_DETAILS.some((k) => !same(a[k], b[k]))) out.push(['details', 'التفاصيل', 'détails']);
  return out;
}
async function modNotify(db, me, row, ad, changed, note) {
  let c = await db.prepare('SELECT id FROM convs WHERE ad_id = ? AND buyer_id = ?').bind(row.id, me.id).first();
  const t = Date.now();
  if (!c) {
    c = { id: uid('c') };
    await db.prepare('INSERT INTO convs (id, ad_id, buyer_id, seller_id, title, updated, buyer_read) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(c.id, row.id, me.id, row.user_id, ad.title, t, t).run();
  }
  const ar = changed.map((x) => x[1]).join('، '), fr = changed.map((x) => x[2]).join(', ');
  let txt = '🛠️ فريق بيعلي\nالسلام عليكم، قمنا بتصحيح إعلانك «' + ad.title + '»' + (ar ? ':\n✓ ' + ar : '.') + '\n';
  if (note) txt += '\n' + note + '\n';
  txt += '\nرقمك واسمك لم يتغيّرا. يمكنك مراجعة الإعلان أو تعديله من «إعلاناتي».\n— Bi3li : notre équipe a corrigé votre annonce' + (fr ? ' (' + fr + ')' : '') + '. Votre numéro et votre nom ne changent pas.';
  await db.batch([
    db.prepare('INSERT INTO messages (conv_id, sender_id, txt, t, img) VALUES (?, ?, ?, ?, ?)').bind(c.id, me.id, txt.slice(0, 1200), t, null),
    db.prepare('UPDATE convs SET updated = ?, buyer_read = ? WHERE id = ?').bind(t, t, c.id),
  ]);
}
// L'équipe peut-elle publier pour ce vendeur ? Administrateur : tout le monde ; recruteur : seulement ses vendeurs (agent recruteur).
async function canTeamPost(db, env, me, owner) {
  if (!me || !owner || me.id === owner.id) return false;
  if (isAdmin(env, me)) return true;
  if (me.role !== 'recruiter') return false;
  return !!(await db.prepare('SELECT id FROM prospects WHERE owner_id = ? AND (user_id = ? OR phone = ?)').bind(me.id, owner.id, owner.phone).first());
}
// Message automatique au vendeur (dans sa messagerie Bi3li) quand l'équipe ajoute une annonce dans son compte / sa boutique
async function teamNotify(db, me, owner, ad) {
  const t = Date.now(), c = uid('c');
  let txt = '➕ فريق بيعلي\nالسلام عليكم، أضفنا إعلاناً جديداً في ' + (owner.shop ? 'متجرك' : 'حسابك') + ': «' + ad.title + '».\n';
  txt += '\nرقمك واسمك لم يتغيّرا. يمكنك مراجعة الإعلان أو تعديله أو حذفه من «إعلاناتي». إذا لا تريد أن ينشر الفريق لك، أوقف الخيار في «حسابي».';
  txt += '\n— Bi3li : notre équipe a ajouté l’annonce « ' + ad.title + ' » dans votre ' + (owner.shop ? 'boutique' : 'compte') + '. Vous pouvez la modifier ou la supprimer dans « Mes annonces ».';
  await db.batch([
    db.prepare('INSERT INTO convs (id, ad_id, buyer_id, seller_id, title, updated, buyer_read) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(c, ad.id, me.id, owner.id, ad.title, t, t),
    db.prepare('INSERT INTO messages (conv_id, sender_id, txt, t, img) VALUES (?, ?, ?, ?, ?)').bind(c, me.id, txt.slice(0, 1200), t, null),
    db.prepare('UPDATE ads SET posted_by = ? WHERE id = ?').bind(me.id, ad.id),
  ]);
}
function prospectOut(r) {
  return { id: r.id, phone: r.phone, name: r.name, src: r.src || '', note: r.note || '', item: r.item ? JSON.parse(r.item) : null, txt: r.txt || '', thumb: r.thumb || '',
    photos: JSON.parse(r.photos || '[]'), status: r.status, tries: r.tries || 0, contacted: r.contacted || 0, userId: r.user_id || '', adId: r.ad_id || '', created: r.created, updated: r.updated, registered: !!r.reg, nowa: !!r.nowa, ownerId: r.owner_id || '', ownerName: r.owner_name || '', ownerPhone: r.owner_phone ? fmtPhone(r.owner_phone) : '', ownerGone: !!r.owner_id && !r.owner_phone, verified: !!(r.pverified || r.uver) };
}

// Nettoyage de nuit (tâche planifiée Cloudflare, voir wrangler.jsonc) : photos envoyées à l'avance
// pour une annonce jamais publiée (dépôt abandonné), plus vieilles que 2 jours.
// Les photos de profil, de la messagerie et de l'agent recruteur ne sont jamais concernées.
export async function cleanupTmp(env) {
  const db = env.DB;
  if (!db) return 0;
  R2 = env.MEDIA || null;
  await ensureSchema(db);
  let total = 0;
  for (let round = 0; round < 10; round++) {
    const { results } = await db.prepare("SELECT id FROM media WHERE ad_id = 'tmp' AND created < ? LIMIT 500").bind(Date.now() - 2 * 86400000).all();
    if (!results.length) break;
    const ids = results.map((r) => r.id);
    for (let i = 0; i < ids.length; i += 50) await dropMedia(db, ids.slice(i, i + 50));
    total += ids.length;
  }
  return total;
}

// Supprime un compte et tout ce qui lui appartient (le compte lui-même, ou un administrateur pour nettoyer le site)
async function purgeUser(db, me) {
  const { results: ads } = await db.prepare('SELECT id, data FROM ads WHERE user_id = ?').bind(me.id).all();
  for (const a of ads) { try { const v = JSON.parse(a.data).video; if (v) await dropVideo(db, v); } catch (e) { /* ignore */ } }
  const { results: vids } = await db.prepare('SELECT id FROM videos WHERE user_id = ?').bind(me.id).all();
  for (const v of vids) { try { await dropVideo(db, '/api/videos/' + v.id); } catch (e) { /* ignore */ } }
  await db.batch([db.prepare('DELETE FROM reel_reports WHERE reel_id IN (SELECT id FROM reels WHERE user_id = ?)').bind(me.id), db.prepare('DELETE FROM reels WHERE user_id = ?').bind(me.id)]);
  const { results: med } = await db.prepare('SELECT id FROM media WHERE user_id = ?').bind(me.id).all();
  const { results: cs } = await db.prepare('SELECT id FROM convs WHERE buyer_id = ? OR seller_id = ?').bind(me.id, me.id).all();
  const adIds = ads.map((a) => a.id), convIds = cs.map((c) => c.id);
  const q = [];
  for (const id of adIds) q.push(db.prepare('DELETE FROM reports WHERE ad_id = ?').bind(id), db.prepare('DELETE FROM ad_contacts WHERE ad_id = ?').bind(id));
  for (const id of convIds) q.push(db.prepare('DELETE FROM messages WHERE conv_id = ?').bind(id));
  q.push(
    db.prepare('DELETE FROM convs WHERE buyer_id = ? OR seller_id = ?').bind(me.id, me.id),
    db.prepare('DELETE FROM ads WHERE user_id = ?').bind(me.id),
    db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(me.id),
    db.prepare('DELETE FROM push_tokens WHERE user_id = ?').bind(me.id),
    db.prepare('DELETE FROM follows WHERE follower_id = ? OR target_id = ?').bind(me.id, me.id),
    db.prepare('DELETE FROM reviews WHERE author_id = ? OR target_id = ?').bind(me.id, me.id),
    db.prepare('DELETE FROM blocks WHERE user_id = ? OR target_id = ?').bind(me.id, me.id),
    db.prepare('DELETE FROM ad_contacts WHERE user_id = ?').bind(me.id),
    db.prepare('UPDATE reports SET reporter_id = NULL WHERE reporter_id = ?').bind(me.id),
    db.prepare('UPDATE prospects SET user_id = NULL, ad_id = NULL WHERE user_id = ?').bind(me.id),
    db.prepare('DELETE FROM wa_otp WHERE phone = ?').bind(me.phone),
    db.prepare('DELETE FROM wa_codes WHERE phone = ?').bind(me.phone),
    db.prepare('DELETE FROM users WHERE id = ?').bind(me.id),
  );
  for (let i = 0; i < q.length; i += 50) await db.batch(q.slice(i, i + 50));
  await dropMedia(db, med.map((o) => o.id));
}

export async function onRequest(ctx) {
  const { request: req, env } = ctx;
  const db = env.DB;
  R2 = env.MEDIA || null;
  const later = (p) => { if (ctx.ctx && ctx.ctx.waitUntil) ctx.ctx.waitUntil(p.catch(() => {})); else return p.catch(() => {}); };
  if (!db) return fail('no_database', 500);
  await ensureSchema(db);
  const url = new URL(req.url);
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const method = req.method;
  try {
    if (parts[0] === 'health' && method === 'GET') {
      let wa = null;
      try { wa = { on: waOn(env), otp: otpOn(env), token: !!env.WA_TOKEN, phoneId: !!env.WA_PHONE_ID, secret: !!env.WA_APP_SECRET, log: ((await db.prepare('SELECT t, st FROM wa_log ORDER BY id DESC LIMIT 8').all()).results || []).map((r) => new Date(r.t).toISOString().slice(5, 19).replace('T', ' ') + ' UTC · ' + r.st) }; } catch (e) { /* ignore */ }
      if (wa && url.searchParams.get('check') === '1') wa.check = await waCheck(env);
      return json({ ok: true, storage: R2 ? 'r2' : 'd1', v: '2026-11-23-push', wa });
    }

    // ---------- Médias (photos, vocal) ----------
    if (parts[0] === 'media' && parts[1] && (method === 'GET' || method === 'HEAD')) {
      const id = parts[1];
      const r = await db.prepare('SELECT mime, length(bytes) AS n FROM media WHERE id = ?').bind(id).first();
      if (!r) return new Response('Not found', { status: 404 });
      const hdr = { 'content-type': r.mime, 'cache-control': 'public, max-age=31536000, immutable' };
      // HEAD (Facebook, WhatsApp vérifient l'image de l'aperçu avant de la charger) : en-têtes seulement
      if (method === 'HEAD') return new Response(null, { headers: hdr });
      if (!r.n) {
        const o = R2 ? await R2.get('m/' + id) : null;
        if (!o) return new Response('Not found', { status: 404 });
        return new Response(o.body, { headers: hdr });
      }
      const full = await db.prepare('SELECT bytes FROM media WHERE id = ?').bind(id).first();
      const bytes = new Uint8Array(full.bytes);
      // ancienne photo encore dans la base : on la déplace dans R2 au passage
      if (R2) await later((async () => { await R2.put('m/' + id, bytes, { httpMetadata: { contentType: r.mime } }); await db.prepare('UPDATE media SET bytes = zeroblob(0) WHERE id = ?').bind(id).run(); })());
      return new Response(bytes, { headers: hdr });
    }

    // ---------- Vidéos (lecture publique, par plages pour l'iPhone) ----------
    if (parts[0] === 'videos' && parts[1] && method === 'GET') {
      const v = await db.prepare('SELECT * FROM videos WHERE id = ?').bind(parts[1]).first();
      if (!v) return new Response('Not found', { status: 404 });
      const CH = 1500000, total = v.size;
      let start = 0, end = total - 1, partial = false;
      const rg = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
      if (rg) { partial = true; if (rg[1]) start = +rg[1]; if (rg[2]) end = Math.min(+rg[2], total - 1); if (!rg[1] && rg[2]) { start = Math.max(0, total - +rg[2]); end = total - 1; } }
      if (start > end || start >= total) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + total } });
      if (v.n === 0) {
        const o = R2 ? await R2.get('v/' + v.id, { range: { offset: start, length: end - start + 1 } }) : null;
        if (!o) return new Response('Not found', { status: 404 });
        const h2 = { 'content-type': v.mime, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable', 'content-length': String(end - start + 1) };
        if (partial || end - start + 1 < total) { h2['content-range'] = 'bytes ' + start + '-' + end + '/' + total; return new Response(o.body, { status: 206, headers: h2 }); }
        return new Response(o.body, { status: 200, headers: h2 });
      }
      end = Math.min(end, start + 3 * CH - 1);
      const first = Math.floor(start / CH), last = Math.floor(end / CH);
      const { results } = await db.prepare('SELECT idx, bytes FROM video_chunks WHERE vid = ? AND idx BETWEEN ? AND ? ORDER BY idx').bind(v.id, first, last).all();
      const out = new Uint8Array(end - start + 1); let pos = 0;
      for (const c of results) {
        const b = new Uint8Array(c.bytes), off = c.idx * CH;
        const s0 = Math.max(start, off) - off, s1 = Math.min(end + 1, off + b.length) - off;
        if (s1 > s0) { out.set(b.subarray(s0, s1), pos); pos += s1 - s0; }
      }
      const h = { 'content-type': v.mime, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=31536000, immutable', 'content-length': String(out.length) };
      if (partial || out.length < total) { h['content-range'] = 'bytes ' + start + '-' + end + '/' + total; return new Response(out, { status: 206, headers: h }); }
      return new Response(out, { status: 200, headers: h });
    }

    // ---------- Comptes ----------
    if (parts[0] === 'auth') {
      const b = await readBody(req);
      const phone = String(b.phone || '').replace(/\D/g, '');
      const pass = String(b.password || '');
      if (parts[1] === 'check' && method === 'POST') {
        if (!/^\d{8}$/.test(phone)) return fail('phone');
        const u = await db.prepare('SELECT id, blocked FROM users WHERE phone = ?').bind(phone).first();
        return json({ exists: !!u, blocked: !!(u && u.blocked) });
      }
      if (parts[1] === 'register' && method === 'POST') {
        const name = String(b.name || '').trim().slice(0, 30);
        if (!/^\d{8}$/.test(phone)) return fail('phone');
        if (!/^\d{4}$/.test(pass)) return fail('pin_format');
        if (!pinOk(pass)) return fail('pin_weak');
        if (!name) return fail('name');
        const exists = await db.prepare('SELECT id FROM users WHERE phone = ?').bind(phone).first();
        if (exists) return fail('exists', 409);
        const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
        const id = uid('u');
        // terms_at : date d'acceptation des conditions d'utilisation (case cochée à l'inscription)
        await db.prepare('INSERT INTO users (id, phone, name, pass_hash, salt, created, terms_at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, phone, name, await hashPass(pass, salt), salt, Date.now(), b.terms === true ? Date.now() : 0).run();
        const u = await db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
        return json({ token: await newSession(db, id), user: publicUser(u, env) });
      }
      if (parts[1] === 'login' && method === 'POST') {
        const u = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(phone).first();
        if (!u) return fail('nouser', 404);
        if (u.blocked) return fail('blocked', 403);
        if (u.lock_until > Date.now()) return json({ error: 'locked', min: Math.ceil((u.lock_until - Date.now()) / 60000) }, 429);
        if (!sameStr(await hashPass(pass, u.salt), u.pass_hash)) {
          const fails = (u.fails || 0) + 1, lockn = (u.lockn || 0) + (fails >= 5 ? 1 : 0);
          const wait = Math.min(24 * 3600000, 15 * 60000 * Math.pow(4, Math.max(0, lockn - 1)));
          await db.prepare('UPDATE users SET fails = ?, lock_until = ?, lockn = ? WHERE id = ?').bind(fails >= 5 ? 0 : fails, fails >= 5 ? Date.now() + wait : 0, lockn, u.id).run();
          if (fails >= 5) return json({ error: 'locked', min: Math.ceil(wait / 60000) }, 429);
          return json({ error: 'badpass', left: 5 - fails }, 401);
        }
        await db.prepare('UPDATE users SET fails = 0, lock_until = 0, lockn = 0 WHERE id = ?').bind(u.id).run();
        return json({ token: await newSession(db, u.id), user: publicUser(u, env) });
      }
      if (parts[1] === 'logout' && method === 'POST') {
        const h = req.headers.get('authorization') || '';
        if (h.startsWith('Bearer ')) await db.prepare('DELETE FROM sessions WHERE token = ?').bind(h.slice(7)).run();
        return json({ ok: true });
      }
      return fail('not_found', 404);
    }

    // ---------- WhatsApp : webhook Meta, vérification du numéro, connexion ----------
    if (parts[0] === 'wa' && parts[1] === 'webhook') {
      if (method === 'GET') {
        if (url.searchParams.get('hub.mode') === 'subscribe' && env.WA_VERIFY_TOKEN && url.searchParams.get('hub.verify_token') === env.WA_VERIFY_TOKEN)
          return new Response(url.searchParams.get('hub.challenge') || '', { status: 200 });
        return new Response('forbidden', { status: 403 });
      }
      if (method === 'POST') {
        const raw = await req.text();
        if (!(await waSigOk(env, raw, req.headers.get('x-hub-signature-256')))) { await waLog(db, 'signature refusée (WA_APP_SECRET)'); return new Response('bad signature', { status: 401 }); }
        let body = {}; try { body = JSON.parse(raw); } catch (e) { /* vide */ }
        let nMsg = 0;
        for (const en of body.entry || []) for (const ch of en.changes || []) for (const m of (ch.value && ch.value.messages) || []) {
          nMsg++;
          const from = String(m.from || '').replace(/\D/g, '').slice(-8);
          // chiffres arabes (٠-٩) acceptés aussi
          const txt = String((m.text && m.text.body) || (m.button && m.button.text) || '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x6F0));
          const mm = txt.match(/(?:code|رمز|الرمز)\D{0,3}(\d{6})/i) || txt.match(/(\d{6})/);
          if (!mm) { await waLog(db, 'message sans code (type ' + (m.type || '?') + ')'); await waReply(env, m.from, 'Bonjour 👋 Pour vérifier votre numéro ou vous connecter, utilisez le bouton WhatsApp dans l’application Bi3li.'); continue; }
          const row = await db.prepare('SELECT * FROM wa_codes WHERE code = ? AND done = 0 AND created > ?').bind(mm[1], Date.now() - 15 * 60000).first();
          if (!row) { await waLog(db, 'code inconnu, déjà utilisé ou expiré'); await waReply(env, m.from, '⌛ هذا الرمز انتهت صلاحيته أو استُعمل. أعد المحاولة من تطبيق بيعلي.\n⌛ Ce code a expiré ou a déjà été utilisé. Recommencez depuis Bi3li.'); continue; }
          if (row.phone !== from) {
            await waLog(db, 'numéro différent : envoyé par …' + from.slice(-2) + ', attendu …' + String(row.phone).slice(-2));
            const want = '\u2066' + String(row.phone).replace(/^(\d{2})(\d{2})(\d{2})(\d{2})$/, '•• •• $3 $4') + '\u2069';
            await waReply(env, m.from, '⚠️ هذا الرمز خاص بالرقم ' + want + '، لكنك ترسل من رقم آخر.\nافتح واتساب الخاص بالرقم ' + want + ' (واتساب أو واتساب للأعمال) وأعد إرسال الرسالة.\n\n\u200E⚠️ Ce code est pour le numéro ' + want + ', mais vous écrivez depuis un autre numéro. Ouvrez le WhatsApp de ce numéro (WhatsApp ou WhatsApp Business) et renvoyez le message.');
            continue;
          }
          await waLog(db, 'OK ' + row.purpose);
          await db.prepare('UPDATE wa_codes SET done = 1 WHERE code = ?').bind(row.code).run();
          await db.prepare('UPDATE users SET verified = 1 WHERE phone = ?').bind(from).run();
          await waReply(env, m.from, row.purpose === 'reset' ? '✅ تم! ارجع إلى بيعلي واختر رمزك السري الجديد.\n✅ C’est bon ! Retournez dans Bi3li pour choisir votre nouveau code.' : row.purpose === 'login' ? '✅ تم! ارجع إلى بيعلي، أنت متصل الآن.\n✅ C’est bon ! Retournez dans Bi3li, vous êtes connecté.' : '✅ تم توثيق رقمك في بيعلي. شكراً!\n✅ Votre numéro est vérifié. Merci !');
        }
        if (!nMsg) await waLog(db, 'notification sans message (' + ((((body.entry || [])[0] || {}).changes || [])[0] || {}).field + ')');
        return json({ ok: true });
      }
    }
    if (parts[0] === 'wa' && parts[1] === 'otp' && !parts[2] && method === 'POST') {
      const b = await readBody(req);
      // ch : 'sms' ou 'whatsapp' (les deux envoyés par ChinqIT) ; sinon l'ancien envoi WhatsApp de Meta
      const cq = (b.ch === 'sms' || b.ch === 'whatsapp') && smsOn(env) ? b.ch : '';
      const bySms = !!cq;
      if (!bySms && !otpOn(env)) return fail('otp_off', 503);
      const viewer = await currentUser(db, req);
      const purpose = ['login', 'reset'].includes(b.purpose) ? b.purpose : 'verify';
      let phone = '';
      if (purpose === 'verify') { if (!viewer) return fail('auth', 401); phone = viewer.phone; }
      else {
        phone = String(b.phone || '').replace(/\D/g, '').slice(-8);
        if (!/^\d{8}$/.test(phone)) return fail('phone');
        const u = await db.prepare('SELECT id, blocked FROM users WHERE phone = ?').bind(phone).first();
        if (!u) return fail('nouser', 404);
        if (u.blocked) return fail('blocked', 403);
      }
      const last = await db.prepare('SELECT MAX(created) AS t, COUNT(*) AS n FROM wa_otp WHERE phone = ? AND created > ?').bind(phone, Date.now() - 3600000).first();
      if (last && last.n >= 5) return fail('too_many', 429);
      if (last && last.t && Date.now() - last.t < 45000) return fail('wait', 429);
      if (bySms) {
        // 3 SMS par numéro et par jour au plus, pour protéger le crédit
        const mark = cq === 'sms' ? 'SMS' : 'CWA';
        const day = await db.prepare('SELECT COUNT(*) AS n FROM wa_otp WHERE phone = ? AND code = ? AND created > ?').bind(phone, mark, Date.now() - 86400000).first();
        if (day && day.n >= 3) return fail('too_many', 429);
        const s = await chinqit(env, 'code', { phoneNumber: '+222' + phone, channel: cq, language: b.lang === 'fr' ? 'fr' : 'ar', codeLength: 6, expiresIn: 600, maxAttempts: 5 });
        if (!s.ok) { await waLog(db, cq + ' refusé (' + s.status + ') : ' + String((s.data && (s.data.code || s.data.message)) || '?').slice(0, 120)); return fail(cq === 'sms' ? 'sms_send' : 'wa_send', 502); }
        const nonce = crypto.randomUUID();
        await db.prepare('INSERT INTO wa_otp (nonce, phone, purpose, code, created) VALUES (?, ?, ?, ?, ?)').bind(nonce, phone, purpose, mark, Date.now()).run();
        await waLog(db, cq + ' envoyé (' + purpose + ') à …' + phone.slice(-2));
        return json({ nonce, phone, ch: cq });
      }
      const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
      const sent = await waSendOtp(env, phone, code, b.lang);
      if (!sent.ok) { await waLog(db, 'envoi du code refusé : ' + ((sent.err && (sent.err.error_user_msg || sent.err.message)) || '?')); return fail(sent.err && sent.err.code === 131026 ? 'not_on_wa' : 'wa_send', 502); }
      const nonce = crypto.randomUUID();
      await db.prepare('INSERT INTO wa_otp (nonce, phone, purpose, code, created) VALUES (?, ?, ?, ?, ?)').bind(nonce, phone, purpose, code, Date.now()).run();
      await waLog(db, 'code envoyé (' + purpose + ') à …' + phone.slice(-2));
      return json({ nonce, phone });
    }
    if (parts[0] === 'wa' && parts[1] === 'otp' && parts[2] === 'check' && method === 'POST') {
      const b = await readBody(req);
      const row = await db.prepare('SELECT * FROM wa_otp WHERE nonce = ?').bind(String(b.nonce || '')).first();
      if (!row || row.done) return fail('expired', 410);
      if (row.created < Date.now() - 10 * 60000) return fail('expired', 410);
      if (row.tries >= 5) return fail('too_many', 429);
      const code = String(b.code || '').replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/\D/g, '');
      if (row.code === 'SMS' || row.code === 'CWA') {
        if (!/^\d{4,8}$/.test(code)) return fail('badcode', 400);
        const c = await chinqit(env, 'check', { phoneNumber: '+222' + row.phone, otp: code, channel: row.code === 'SMS' ? 'sms' : 'whatsapp' });
        if (!c.ok || !(c.data && c.data.verified)) {
          await db.prepare('UPDATE wa_otp SET tries = tries + 1 WHERE nonce = ?').bind(row.nonce).run();
          const k = c.data && c.data.code;
          if (k === 'OTP_NOT_FOUND') return fail('expired', 410);
          if (k === 'OTP_ATTEMPTS_EXHAUSTED' || k === 'OTP_VERIFY_LOCKED') return fail('too_many', 429);
          if (k === 'OTP_INVALID' || k === 'VALIDATION_FAILED') return fail('badcode', 400);
          return fail('sms_check', 502);
        }
      } else if (!sameStr(code, row.code)) { await db.prepare('UPDATE wa_otp SET tries = tries + 1 WHERE nonce = ?').bind(row.nonce).run(); return fail('badcode', 400); }
      await db.prepare('UPDATE wa_otp SET done = 1 WHERE nonce = ?').bind(row.nonce).run();
      await db.prepare('UPDATE users SET verified = 1 WHERE phone = ?').bind(row.phone).run();
      const u = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(row.phone).first();
      if (!u) return fail('nouser', 404);
      if (row.purpose === 'verify') {
        const viewer = await currentUser(db, req);
        if (!viewer || viewer.id !== u.id) return fail('auth', 401);
        return json({ done: true, user: publicUser(u, env) });
      }
      await db.prepare('UPDATE users SET fails = 0, lock_until = 0, lockn = 0 WHERE id = ?').bind(u.id).run();
      return json({ done: true, token: await newSession(db, u.id), user: publicUser(u, env) });
    }
    if (parts[0] === 'wa' && parts[1] === 'start' && method === 'POST') {
      if (!waOn(env)) return fail('wa_off', 503);
      const b = await readBody(req);
      const viewer = await currentUser(db, req);
      const purpose = b.purpose === 'login' || b.purpose === 'reset' ? b.purpose : 'verify';
      let phone = '';
      if (purpose === 'verify') { if (!viewer) return fail('auth', 401); phone = viewer.phone; }
      else {
        phone = String(b.phone || '').replace(/\D/g, '').slice(-8);
        if (!/^\d{8}$/.test(phone)) return fail('phone');
        const u = await db.prepare('SELECT id, blocked FROM users WHERE phone = ?').bind(phone).first();
        if (!u) return fail('nouser', 404);
        if (u.blocked) return fail('blocked', 403);
      }
      const recent = await db.prepare('SELECT COUNT(*) AS n FROM wa_codes WHERE phone = ? AND created > ?').bind(phone, Date.now() - 3600000).first();
      if (recent && recent.n >= 8) return fail('too_many', 429);
      let code = '';
      for (let i = 0; i < 5; i++) { code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)); if (!(await db.prepare('SELECT code FROM wa_codes WHERE code = ?').bind(code).first())) break; }
      const nonce = crypto.randomUUID();
      await db.prepare('INSERT INTO wa_codes (code, phone, purpose, nonce, created) VALUES (?, ?, ?, ?, ?)').bind(code, phone, purpose, nonce, Date.now()).run();
      return json({ code, nonce, wa: String(env.WA_NUMBER).replace(/\D/g, '') });
    }
    if (parts[0] === 'wa' && parts[1] === 'status' && method === 'POST') {
      const b = await readBody(req);
      const row = await db.prepare('SELECT * FROM wa_codes WHERE code = ? AND nonce = ?').bind(String(b.code || ''), String(b.nonce || '')).first();
      if (!row) return fail('not_found', 404);
      if (!row.done) return json({ done: false, expired: row.created < Date.now() - 15 * 60000 });
      const u = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(row.phone).first();
      if (!u) return fail('nouser', 404);
      if (row.purpose === 'login' || row.purpose === 'reset') {
        await db.prepare('DELETE FROM wa_codes WHERE code = ?').bind(row.code).run();
        await db.prepare('UPDATE users SET fails = 0, lock_until = 0, lockn = 0 WHERE id = ?').bind(u.id).run();
        return json({ done: true, token: await newSession(db, u.id), user: publicUser(u, env) });
      }
      return json({ done: true, user: publicUser(u, env) });
    }
    if (parts[0] === 'config' && method === 'GET') {
      return json({ support: String(env.SUPPORT_WHATSAPP || '').replace(/\D/g, ''), admins: adminList(env).length, wa: waOn(env) ? String(env.WA_NUMBER).replace(/\D/g, '') : '', otp: otpOn(env), sms: smsOn(env) });
    }

    // ---------- Recherche par photo (ouverte à tous, 10 par jour et par personne) ----------
    if (parts[0] === 'imgsearch' && method === 'POST') {
      const viewer = await currentUser(db, req);
      const who = viewer ? 'u:' + viewer.id : 'ip:' + (req.headers.get('cf-connecting-ip') || 'x');
      const day = Date.now() - 86400000;
      const used = await db.prepare('SELECT COUNT(*) AS n FROM imgsearch WHERE who = ? AND t > ?').bind(who, day).first();
      if (used && used.n >= 10) return fail('img_limit', 429);
      const b = await readBody(req);
      const m = /^data:image\/[\w.+-]+;base64,(.+)$/.exec(String(b.img || ''));
      if (!m) return fail('invalid');
      const bytes = unb64(m[1]);
      if (bytes.length > 400000) return fail('too_big', 413);
      let r;
      try { r = await recognise(env, bytes); } catch (e) { return fail(e && e.message === 'no_ai' ? 'img_off' : 'img_busy', 503); }
      await db.batch([db.prepare('INSERT INTO imgsearch (who, t) VALUES (?, ?)').bind(who, Date.now()), db.prepare('DELETE FROM imgsearch WHERE t < ?').bind(day)]);
      return json(r);
    }

    // ---------- Annonces (lecture publique) ----------
    // Une annonce seule (ex. ouverte depuis une notification, avant que la liste ne soit rechargée)
    if (parts[0] === 'ads' && parts[1] && !parts[2] && parts[1] !== 'search' && method === 'GET') {
      const row = await db.prepare('SELECT a.*, u.avatar AS uavatar FROM ads a JOIN users u ON u.id = a.user_id WHERE a.id = ? AND COALESCE(u.blocked, 0) = 0').bind(parts[1]).first();
      if (!row) return fail('not_found', 404);
      return json({ ad: withLogo(adOut(row), row.uavatar) });
    }
    if (parts[0] === 'ads' && !parts[1] && method === 'GET') {
      const limit = Math.max(1, Math.min(300, +url.searchParams.get('limit') || 300));
      const before = +url.searchParams.get('before') || 9e15;
      const { results } = await db.prepare('SELECT a.*, u.avatar AS uavatar FROM ads a JOIN users u ON u.id = a.user_id WHERE COALESCE(u.blocked, 0) = 0 AND a.created < ? ORDER BY a.created DESC LIMIT ?').bind(before, limit + 1).all();
      const more = results.length > limit;
      const ads = results.slice(0, limit).map((r) => withLogo(adOut(r), r.uavatar));
      try {
        const { results: rv } = await db.prepare('SELECT target_id, AVG(stars) AS avg, COUNT(*) AS n FROM reviews GROUP BY target_id').all();
        const R = {}; for (const r of rv) R[r.target_id] = r;
        for (const a of ads) { const r = R[a.owner]; if (r) { a.sr = Math.round(r.avg * 10) / 10; a.sn = r.n; } }
        const { results: vr } = await db.prepare('SELECT id FROM users WHERE verified = 1').all();
        const VS = new Set(vr.map((x) => x.id)); for (const a of ads) if (VS.has(a.owner)) a.sv = 1;
      } catch (e) { /* pas d'avis */ }
      return json({ ads, more });
    }

    // ---------- Recherche (lecture publique) : même logique que l'appli (src/shared/search.js), sur les annonces les plus récentes ----------
    if (parts[0] === 'ads' && parts[1] === 'search' && method === 'GET') {
      const sp = url.searchParams;
      const limit = Math.max(1, Math.min(300, +sp.get('limit') || 300));
      const before = +sp.get('before') || 9e15;
      const cat = sp.get('cat') || null;
      const f = {
        city: sp.get('city') || '', hood: sp.get('hood') || '', pmin: sp.get('pmin') || '', pmax: sp.get('pmax') || '',
        seller: sp.get('seller') || '', photo: sp.get('photo') === '1', nego: sp.get('nego') === '1', deliv: sp.get('deliv') === '1',
        date: sp.get('date') || '', sort: sp.get('sort') || '', brand: sp.get('brand') || '', yearMin: sp.get('yearMin') || '',
        deal: sp.get('deal') || '', kind: sp.get('kind') || '', sub: sp.get('sub') || '',
        fuel: sp.get('fuel') || '', gear: sp.get('gear') || '', kmMax: sp.get('kmMax') || '', cond: sp.get('cond') || '',
        storageMin: sp.get('storageMin') || '', dcond: sp.get('dcond') || '', surfaceMin: sp.get('surfaceMin') || '', roomsMin: sp.get('roomsMin') || '',
        size: sp.get('size') || '', color: sp.get('color') || '',
      };
      // Pré-filtre SQL (catégorie, date, vendeurs bloqués) ; le reste est filtré par le même code que l'appli
      const CANDIDATES = 2000;
      const where = ['COALESCE(u.blocked, 0) = 0', 'a.created < ?'];
      const args = [before];
      if (cat) { const cs = (groupById(cat) || { cats: [cat] }).cats; where.push("json_extract(a.data, '$.cat') IN (" + cs.map(() => '?').join(',') + ')'); args.push(...cs); }
      const { results } = await db.prepare(`SELECT a.* FROM ads a JOIN users u ON u.id = a.user_id WHERE ${where.join(' AND ')} ORDER BY a.created DESC LIMIT ?`)
        .bind(...args, CANDIDATES).all();
      const hits = searchAds(results.map(adOut), { q: sp.get('q') || '', cat, f });
      // Recherches tapées (1re page seulement) : sert à voir ce que les gens cherchent sans trouver
      const qTxt = (sp.get('q') || '').trim().slice(0, 60).toLowerCase();
      if (qTxt && !sp.get('before')) later(db.prepare('INSERT INTO search_log (q, hits, t) VALUES (?, ?, ?)').bind(qTxt, hits.length, Date.now()).run());
      // Pas de copie _d dans les résultats : la liste est plus légère
      const page = hits.slice(0, limit).map(({ _d, ...ad }) => ad);
      return json({ ads: page, more: hits.length > limit || results.length === CANDIDATES });
    }

    // ---------- Vues et contacts (ouverts à tous, même sans compte) ----------
    if (parts[0] === 'ads' && parts[1] && (parts[2] === 'view' || parts[2] === 'contact') && method === 'POST') {
      const row = await db.prepare('SELECT id, user_id FROM ads WHERE id = ?').bind(parts[1]).first();
      if (!row) return fail('not_found', 404);
      const viewer = await currentUser(db, req);
      if (viewer && viewer.id === row.user_id) return json({ ok: true });
      if (parts[2] === 'view') { await db.prepare('UPDATE ads SET views = COALESCE(views, 0) + 1 WHERE id = ?').bind(row.id).run(); return json({ ok: true }); }
      const b = await readBody(req);
      const kind = ['wa', 'call', 'msg'].includes(b.kind) ? b.kind : 'call';
      await db.prepare('UPDATE ads SET contacts = COALESCE(contacts, 0) + 1 WHERE id = ?').bind(row.id).run();
      if (viewer) await db.prepare('INSERT OR REPLACE INTO ad_contacts (ad_id, user_id, kind, t) VALUES (?, ?, ?, ?)').bind(row.id, viewer.id, kind, Date.now()).run();
      return json({ ok: true });
    }

    // ---------- Profil public ----------
    if (parts[0] === 'shops' && parts[1] && method === 'GET') {
      const slug = decodeURIComponent(parts[1]).slice(0, 60);
      const u = await db.prepare('SELECT id FROM users WHERE instr(shop, ?) > 0 AND COALESCE(blocked, 0) = 0').bind('"slug":"' + slug.replace(/["%_]/g, '') + '"').first();
      return u ? json({ id: u.id }) : fail('notfound', 404);
    }
    // Recherche d'utilisateurs et de boutiques (onglets Utilisateurs / Boutiques des résultats de recherche)
    if (parts[0] === 'users' && parts[1] === 'search' && method === 'GET') {
      const qs = String(url.searchParams.get('q') || '').trim().slice(0, 60).replace(/[%_]/g, '');
      if (!qs) return json({ users: [] });
      const like = '%' + qs + '%';
      const { results } = await db.prepare("SELECT id, name, city, avatar, shop, verified FROM users WHERE COALESCE(blocked, 0) = 0 AND (name LIKE ? OR (shop IS NOT NULL AND shop LIKE ?)) ORDER BY id DESC LIMIT 40").bind(like, like).all();
      return json({ users: results.map((u) => {
        let sh = null;
        try { sh = u.shop ? JSON.parse(u.shop) : null; } catch (e) { sh = null; }
        return { id: u.id, name: u.name || '', city: u.city || '', avatar: u.avatar || '', verified: !!u.verified, shop: sh ? { name: sh.name || '', verified: !!sh.verified } : null };
      }) });
    }
    if (parts[0] === 'users' && parts[1] && method === 'GET') {
      const viewer = await currentUser(db, req);
      const u = await db.prepare('SELECT * FROM users WHERE id = ? AND COALESCE(blocked, 0) = 0').bind(parts[1]).first();
      if (!u) return fail('not_found', 404);
      if (parts[2] === 'reviews') {
        const { results } = await db.prepare('SELECT r.stars, r.txt, r.t, a.name FROM reviews r JOIN users a ON a.id = r.author_id WHERE r.target_id = ? ORDER BY r.t DESC LIMIT 200').bind(u.id).all();
        return json({ reviews: results.map((r) => ({ stars: r.stars, txt: r.txt || '', t: r.t, name: r.name })) });
      }
      const agg = await db.prepare(`SELECT (SELECT COUNT(*) FROM follows WHERE target_id = ?) AS followers,
          (SELECT COUNT(*) FROM reviews WHERE target_id = ?) AS nrev, (SELECT AVG(stars) FROM reviews WHERE target_id = ?) AS avg,
          (SELECT COUNT(*) FROM convs c WHERE c.seller_id = ? AND EXISTS (SELECT 1 FROM messages m WHERE m.conv_id = c.id AND m.sender_id = c.buyer_id)) AS asked,
          (SELECT COUNT(*) FROM convs c WHERE c.seller_id = ? AND EXISTS (SELECT 1 FROM messages m WHERE m.conv_id = c.id AND m.sender_id = c.seller_id)) AS answered`)
        .bind(u.id, u.id, u.id, u.id, u.id).first();
      const out = { id: u.id, name: u.name, city: u.city || '', since: u.created, lastSeen: u.last_seen || 0, avatar: u.avatar || '', cover: u.cover || '',
        shop: u.shop ? Object.assign(JSON.parse(u.shop), { wa: JSON.parse(u.shop).wa || u.phone }) : null, followers: agg.followers || 0, rating: { n: agg.nrev || 0, avg: agg.avg ? Math.round(agg.avg * 10) / 10 : 0 },
        reactive: (agg.asked || 0) >= 3 && (agg.answered || 0) / agg.asked >= 0.8, verified: !!u.verified, following: false, canReview: false, myReview: null };
      if (viewer && viewer.id !== u.id) {
        const fl = await db.prepare('SELECT notify FROM follows WHERE follower_id = ? AND target_id = ?').bind(viewer.id, u.id).first();
        out.following = !!fl;
        out.followNotify = !!(fl && fl.notify);
        out.canReview = !!(await db.prepare(`SELECT 1 AS x FROM convs c WHERE ((c.buyer_id = ? AND c.seller_id = ?) OR (c.buyer_id = ? AND c.seller_id = ?))
          AND EXISTS (SELECT 1 FROM messages m WHERE m.conv_id = c.id AND m.sender_id = ?)`).bind(viewer.id, u.id, u.id, viewer.id, u.id).first());
        const mr = await db.prepare('SELECT stars, txt FROM reviews WHERE target_id = ? AND author_id = ?').bind(u.id, viewer.id).first();
        if (mr) out.myReview = { stars: mr.stars, txt: mr.txt || '' };
        out.teamok = u.teamok !== 0;
        if (await canTeamPost(db, env, viewer, u)) { out.teamPost = true; out.phone = u.phone; }
        // admin ou recruteur : numéro seulement pour un compte SANS boutique, pour lui en créer une
        else if (!u.shop && viewer && u.id !== viewer.id && isRecruiter(env, viewer)) { out.shopOk = true; out.phone = u.phone; }
      }
      return json({ user: out });
    }

    // ---------- Tout le reste demande d'être connecté ----------
    const me = await currentUser(db, req);
    // Le fil des reels est visible sans compte (lecture seule) ; publier, aimer, commenter demandent un compte
    if (!me && !(method === 'GET' && parts[0] === 'reels' && !parts[1])) return fail('auth', 401);

    // ---------- IA : import d'annonces (texte collé ou capture d'écran) ----------
    // Quota par jour : 20 lectures pour un particulier, 60 pour une boutique, sans limite pour l'admin.
    const aiMax = () => (isAdmin(env, me) ? 9999 : me.role === 'recruiter' ? 80 : me.shop ? 60 : 20);
    const aiUsed = async () => { const r = await db.prepare('SELECT COUNT(*) AS n FROM imgsearch WHERE who = ? AND t > ?').bind('ai:' + me.id, Date.now() - 86400000).first(); return (r && r.n) || 0; };
    const aiTake = () => db.prepare('INSERT INTO imgsearch (who, t) VALUES (?, ?)').bind('ai:' + me.id, Date.now()).run();
    const aiJson = (out) => { if (out && typeof out === 'object' && !Array.isArray(out)) return out; out = String(out || ''); const a = out.indexOf('{'), z = out.lastIndexOf('}'); if (a < 0 || z < a) return null; try { return JSON.parse(out.slice(a, z + 1)); } catch (e) { return null; } };
    const aiPick = (r) => { if (!r) return ''; if (typeof r === 'string') return r; if (r.response !== undefined) return r.response;
      if (r.choices && r.choices[0] && r.choices[0].message) return r.choices[0].message.content || ''; return r.description || ''; };
    const FORMAT = '{"text":"…","items":[{"title":"short clear title, max 60 characters, SAME language as the ad","cat":"category id","type":"type id or empty","deal":"sale or rent (real estate only)","price":number in MRU or 0,"desc":"description, SAME language as the ad","city":"city","hood":"neighbourhood or empty","phone":"8 digits or empty"}]}';
    if (parts[0] === 'ai' && parts[1] === 'quota' && method === 'GET') {
      const mx = aiMax(); return json({ max: mx, left: Math.max(0, mx - await aiUsed()) });
    }
    if (parts[0] === 'ai' && parts[1] === 'read' && method === 'POST') {
      const b = await readBody(req);
      const img = String(b.img || '');
      const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(img);
      if (!m) return fail('invalid');
      if (m[2].length > 1600000) return fail('too_big', 413);
      const mx = aiMax(), n = await aiUsed();
      if (n >= mx) return json({ text: '', limit: true, left: 0 });
      await aiTake();
      if (!env.AI) return json({ text: '' });
      const ar = b.lang === 'ar', schema = String(b.schema || '').slice(0, 3000);
      // Un seul appel : l'IA lit l'image ET remplit les champs (moitié moins cher que deux appels).
      const ask = 'This is a screenshot of a classified ad from Mauritania (Facebook, WhatsApp, TikTok or Instagram), usually in Arabic (Hassaniya) or French.\n' +
        '1) In "text", copy the ad text exactly as written: keep the original language and script. Arabic stays in Arabic letters. Never translate, never transliterate. Ignore the app interface (Like, Comment, Share, time, battery, views, commenter names).\n' +
        '2) In "items", create ONE item from this ad. Title and description in the SAME language as the ad text, without translation. If there is almost no text, describe the visible item ' + (ar ? 'in Arabic' : 'in French') + '.\n' +
        '3) Who posted the ad: in a Facebook GROUP post, the group name is written in big letters at the top, and the name of the PERSON or SHOP who posted is the small name just under it, next to the time (e.g. "4 h", "2 min", "hier"). Put that small name in "seller" (exactly as written, same script) and the group name in "group". If it is not a group post, "seller" is the name at the top and "group" is empty. On WhatsApp, "seller" is the contact name at the top if visible. Never put the group name in "seller". Empty string if unknown.\n' +
        'Allowed categories and types (cat: types):\n' + schema + '\nAnswer ONLY with valid JSON, nothing else:\n' + FORMAT.replace('"phone":"8 digits or empty"}', '"phone":"8 digits or empty","seller":"poster name or empty","group":"group name or empty"}');
      const tries = [
        ['gemma', '@cf/google/gemma-3-12b-it', { messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: img } }] }], max_tokens: 2000, temperature: 0.1 }],
        ['gemma-b', '@cf/google/gemma-3-12b-it', { messages: [{ role: 'user', content: ask }], image: img, max_tokens: 2000, temperature: 0.1 }],
        ['mistral', '@cf/mistralai/mistral-small-3.1-24b-instruct', { messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: img } }] }], max_tokens: 2000, temperature: 0.1 }],
      ];
      const errs = [];
      for (const [tag, model, input] of tries) {
        try {
          const raw = aiPick(await env.AI.run(model, input));
          const j = aiJson(raw);
          const text = j && typeof j.text === 'string' ? j.text.trim() : String(raw || '').trim();
          // JSON illisible (coupé, mal fermé) : on essaie le modèle suivant au lieu d'afficher le JSON brut au recruteur
          if (!j && /^\s*(```|\{)/.test(text) || (!j && /"items"\s*:/.test(text))) { errs.push(tag + ': json'); continue; }
          if (!text && !(j && j.items && j.items.length)) { errs.push(tag + ': vide'); continue; }
          const res = { text: text.slice(0, 4000), items: j && Array.isArray(j.items) ? j.items.slice(0, 1) : [], model: tag, left: Math.max(0, mx - n - 1) };
          if (isAdmin(env, me)) res.dbg = errs;
          return json(res);
        } catch (e) { errs.push(tag + ': ' + String(e && e.message || e).slice(0, 160)); }
      }
      return json({ text: '', err: 'busy', dbg: isAdmin(env, me) ? errs : undefined });
    }
    // Agent recruteur : recopier les lignes du haut d'une publication (nom du groupe, nom de la personne) — réservé à l'administrateur
    if (parts[0] === 'ai' && parts[1] === 'who' && method === 'POST') {
      if (!isRecruiter(env, me)) return fail('forbidden', 403);
      const b = await readBody(req), img = String(b.img || '');
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > 900000) return fail('invalid');
      if (!env.AI) return json({ lines: [] });
      const ask = 'This image is the TOP of a social media post (Facebook, WhatsApp or TikTok), cut from a phone screenshot. ' +
        'Copy every line of text you see, from top to bottom, exactly as written (Arabic stays in Arabic letters, Latin stays Latin, never translate). ' +
        'Ignore icons, the phone status bar (clock, battery, signal) and buttons. Answer ONLY with JSON: {"lines":["line 1","line 2", ...]}';
      const tries = [
        ['mistral', '@cf/mistralai/mistral-small-3.1-24b-instruct', { messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: img } }] }], max_tokens: 400, temperature: 0 }],
        ['gemma', '@cf/google/gemma-3-12b-it', { messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: img } }] }], max_tokens: 400, temperature: 0 }],
      ];
      for (const [tag, model, input] of tries) {
        try {
          const j = aiJson(aiPick(await env.AI.run(model, input)));
          if (j && Array.isArray(j.lines) && j.lines.length) return json({ lines: j.lines.slice(0, 8).map((x) => String(x).slice(0, 120)), model: tag });
        } catch (e) { /* modèle suivant */ }
      }
      return json({ lines: [] });
    }
    // Catégorie proposée à partir du titre ou de la description (dépôt d'annonce). Petit modèle rapide :
    // ≈ 3 « neurones » par demande (≈ 0,00004 $). 40 demandes par jour et par compte.
    // Photo d'annonce : catégorie, type, marque et modèle proposés. Rien n'est enregistré : l'appli propose, l'utilisateur valide.
    if (parts[0] === 'ai' && parts[1] === 'photo' && method === 'POST') {
      const b = await readBody(req);
      const img = String(b.img || '');
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(img) || img.length > 400000) return fail('invalid');
      if (!env.AI) return json({});
      const r = await db.prepare('SELECT COUNT(*) AS n FROM imgsearch WHERE who = ? AND t > ?').bind('photo:' + me.id, Date.now() - 86400000).first();
      if (((r && r.n) || 0) >= 60) return json({ limit: true });
      await db.prepare('INSERT INTO imgsearch (who, t) VALUES (?, ?)').bind('photo:' + me.id, Date.now()).run();
      const ask = 'This is the main photo of a classified ad from Mauritania. Identify the item shown. Answer ONLY with JSON, nothing else:\n' +
        '{"cat":"auto|phone|multi|other","type":"","brand":"","model":"","conf":0.0}\n' +
        'cat: auto = vehicle, phone = mobile phone, multi = laptop, TV, game console or other electronics, other = anything else.\n' +
        'type: for auto use car, moto, bus, truck or bike; for phone use smart (touch smartphone) or basic (keypad phone); for multi use laptop, tv or console; empty otherwise.\n' +
        'brand: maker name as printed or clearly recognisable (Toyota, Samsung, Apple...), otherwise empty. Never guess.\n' +
        'model: only if clearly identifiable (Corolla, Galaxy S26, iPhone 15...), otherwise empty.\n' +
        'conf: your confidence from 0 to 1 that cat, type and brand are right.';
      const tries = [
        ['mistral', '@cf/mistralai/mistral-small-3.1-24b-instruct', { messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: img } }] }], max_tokens: 150, temperature: 0 }],
        ['gemma', '@cf/google/gemma-3-12b-it', { messages: [{ role: 'user', content: [{ type: 'text', text: ask }, { type: 'image_url', image_url: { url: img } }] }], max_tokens: 150, temperature: 0 }],
      ];
      for (const [tag, model, input] of tries) {
        try {
          const j = aiJson(aiPick(await env.AI.run(model, input)));
          if (j && typeof j === 'object') {
            return json({ cat: String(j.cat || '').slice(0, 10), type: String(j.type || '').slice(0, 10), brand: String(j.brand || '').slice(0, 40), model: String(j.model || '').slice(0, 60), conf: Math.max(0, Math.min(1, +j.conf || 0)), m: tag });
          }
        } catch (e) { /* modèle suivant */ }
      }
      return json({});
    }
    if (parts[0] === 'ai' && parts[1] === 'cat' && method === 'POST') {
      const b = await readBody(req);
      const text = String(b.text || '').replace(/\s+/g, ' ').slice(0, 300).trim();
      if (text.length < 3 || !env.AI) return json({});
      const r = await db.prepare('SELECT COUNT(*) AS n FROM imgsearch WHERE who = ? AND t > ?').bind('cat:' + me.id, Date.now() - 86400000).first();
      if (((r && r.n) || 0) >= 40) return json({ limit: true });
      await db.prepare('INSERT INTO imgsearch (who, t) VALUES (?, ?)').bind('cat:' + me.id, Date.now()).run();
      const ask = 'Classify this classified ad from Mauritania (French, Arabic or Hassaniya) into ONE category and ONE type from this list (format "category: typeId=label; ..."):\n' + CAT_LIST +
        '\nAnswer ONLY with JSON like {"cat":"phone","sub":"smart"} (for immo add "deal":"sale" or "rent" and use "kind" instead of "sub"). If unsure use {"cat":"autre"}.\nAd: ' + text;
      for (const mdl of ['@cf/meta/llama-3.1-8b-instruct-fp8-fast', '@cf/google/gemma-3-12b-it']) {
        try {
          const j = aiJson(aiPick(await env.AI.run(mdl, { messages: [{ role: 'user', content: ask }], max_tokens: 60, temperature: 0 })));
          if (j && CAT_OK[j.cat]) {
            const out = { cat: j.cat };
            if (j.cat === 'immo') { if (j.deal === 'rent' || j.deal === 'sale') out.deal = j.deal; if (CAT_OK.immo.includes(j.kind || j.sub)) out.kind = j.kind || j.sub; }
            else if (CAT_OK[j.cat].includes(j.sub)) out.sub = j.sub;
            return json(out);
          }
        } catch (e) { /* modèle suivant */ }
      }
      return json({});
    }
    if (parts[0] === 'ai' && parts[1] === 'parse' && method === 'POST') {
      const b = await readBody(req);
      const text = String(b.text || '').slice(0, 4000).trim();
      if (!text) return json({ items: [] });
      const mx = aiMax(), n = await aiUsed();
      if (n >= mx) return json({ items: [], limit: true, left: 0 });
      await aiTake();
      if (!env.AI) return json({ items: [] });
      const schema = String(b.schema || '').slice(0, 3000);
      const isAr = (text.match(/[؀-ۿ]/g) || []).length > (text.match(/[A-Za-z]/g) || []).length;
      const ask = 'You read classified ads from Mauritania (French, Arabic, Hassaniya). Never translate: titles and descriptions stay in the language of the text (' + (isAr ? 'ARABIC, in Arabic letters' : 'FRENCH') + ').\n' +
        (b.multi ? 'The text is a list of products from a shop. Create one item per product.' : 'The text is ONE ad. Create one item.') +
        '\nAllowed categories and types (cat: types):\n' + schema + '\nAnswer ONLY with valid JSON:\n' + FORMAT.replace('"text":"…",', '') + '\nText:\n' + text;
      // Gemma 3 d'abord (multilingue et moins cher), Llama en secours.
      const models = ['@cf/google/gemma-3-12b-it', '@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct'];
      for (const mdl of models) {
        try {
          const j = aiJson(aiPick(await env.AI.run(mdl, { messages: [{ role: 'user', content: ask }], max_tokens: 2000, temperature: 0.1 })));
          if (j && Array.isArray(j.items) && j.items.length) return json({ items: j.items.slice(0, 40), left: Math.max(0, mx - n - 1) });
        } catch (e) { /* modèle suivant */ }
      }
      return json({ items: [] });
    }
    // ---------- Changer de numéro : code secret actuel + code reçu sur le nouveau numéro ----------
    // Annonces, messages, favoris et boutique restent sur le compte ; une fois tous les 30 jours ; jamais pour/vers un numéro administrateur
    if (parts[0] === 'me' && parts[1] === 'phone' && !parts[2] && method === 'POST') {
      const b = await readBody(req);
      if (isAdmin(env, me)) return fail('admin', 403);
      const u = await db.prepare('SELECT * FROM users WHERE id = ?').bind(me.id).first();
      if ((u.phone_changed || 0) > Date.now() - 30 * 86400000) return json({ error: 'recent', days: Math.ceil(((u.phone_changed || 0) + 30 * 86400000 - Date.now()) / 86400000) }, 429);
      if (u.lock_until > Date.now()) return json({ error: 'locked', min: Math.ceil((u.lock_until - Date.now()) / 60000) }, 429);
      if (!sameStr(await hashPass(String(b.pin || ''), u.salt), u.pass_hash)) {
        const fails = (u.fails || 0) + 1, lockn = (u.lockn || 0) + (fails >= 5 ? 1 : 0);
        const wait = Math.min(24 * 3600000, 15 * 60000 * Math.pow(4, Math.max(0, lockn - 1)));
        await db.prepare('UPDATE users SET fails = ?, lock_until = ?, lockn = ? WHERE id = ?').bind(fails >= 5 ? 0 : fails, fails >= 5 ? Date.now() + wait : 0, lockn, u.id).run();
        if (fails >= 5) return json({ error: 'locked', min: Math.ceil(wait / 60000) }, 429);
        return json({ error: 'badpass', left: 5 - fails }, 401);
      }
      await db.prepare('UPDATE users SET fails = 0 WHERE id = ?').bind(u.id).run();
      const phone = String(b.phone || '').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/\D/g, '').slice(-8);
      if (!/^[234]\d{7}$/.test(phone)) return fail('phone');
      if (phone === u.phone) return fail('same');
      if (adminList(env).includes(phone)) return fail('admin', 403);
      if (await db.prepare('SELECT id FROM users WHERE phone = ?').bind(phone).first()) return fail('taken', 409);
      const purpose = 'chg:' + u.id;
      const last = await db.prepare('SELECT MAX(created) AS t, COUNT(*) AS n FROM wa_otp WHERE phone = ? AND created > ?').bind(phone, Date.now() - 3600000).first();
      if (last && last.n >= 5) return fail('too_many', 429);
      if (last && last.t && Date.now() - last.t < 45000) return fail('wait', 429);
      const cq = (b.ch === 'sms' || b.ch === 'whatsapp') && smsOn(env) ? b.ch : '';
      const nonce = crypto.randomUUID();
      if (cq) {
        const mark = cq === 'sms' ? 'SMS' : 'CWA';
        const day = await db.prepare('SELECT COUNT(*) AS n FROM wa_otp WHERE phone = ? AND code = ? AND created > ?').bind(phone, mark, Date.now() - 86400000).first();
        if (day && day.n >= 3) return fail('too_many', 429);
        const sres = await chinqit(env, 'code', { phoneNumber: '+222' + phone, channel: cq, language: b.lang === 'fr' ? 'fr' : 'ar', codeLength: 6, expiresIn: 600, maxAttempts: 5 });
        if (!sres.ok) { await waLog(db, cq + ' refusé (changement de numéro) : ' + String((sres.data && (sres.data.code || sres.data.message)) || '?').slice(0, 120)); return fail(cq === 'sms' ? 'sms_send' : 'wa_send', 502); }
        await db.prepare('INSERT INTO wa_otp (nonce, phone, purpose, code, created) VALUES (?, ?, ?, ?, ?)').bind(nonce, phone, purpose, mark, Date.now()).run();
      } else {
        if (!otpOn(env)) return fail('otp_off', 503);
        const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
        const sent = await waSendOtp(env, phone, code, b.lang);
        if (!sent.ok) return fail(sent.err && sent.err.code === 131026 ? 'not_on_wa' : 'wa_send', 502);
        await db.prepare('INSERT INTO wa_otp (nonce, phone, purpose, code, created) VALUES (?, ?, ?, ?, ?)').bind(nonce, phone, purpose, code, Date.now()).run();
      }
      await waLog(db, 'code de changement de numéro envoyé à …' + phone.slice(-2));
      return json({ nonce, phone: fmtPhone(phone), ch: cq });
    }
    if (parts[0] === 'me' && parts[1] === 'phone' && parts[2] === 'check' && method === 'POST') {
      const b = await readBody(req);
      const row = await db.prepare('SELECT * FROM wa_otp WHERE nonce = ?').bind(String(b.nonce || '')).first();
      if (!row || row.done || row.purpose !== 'chg:' + me.id || row.created < Date.now() - 10 * 60000) return fail('expired', 410);
      if (row.tries >= 5) return fail('too_many', 429);
      const code = String(b.code || '').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/\D/g, '');
      if (row.code === 'SMS' || row.code === 'CWA') {
        if (!/^\d{4,8}$/.test(code)) return fail('badcode', 400);
        const c = await chinqit(env, 'check', { phoneNumber: '+222' + row.phone, otp: code, channel: row.code === 'SMS' ? 'sms' : 'whatsapp' });
        if (!c.ok || !(c.data && c.data.verified)) {
          await db.prepare('UPDATE wa_otp SET tries = tries + 1 WHERE nonce = ?').bind(row.nonce).run();
          const k = c.data && c.data.code;
          if (k === 'OTP_NOT_FOUND') return fail('expired', 410);
          if (k === 'OTP_ATTEMPTS_EXHAUSTED' || k === 'OTP_VERIFY_LOCKED') return fail('too_many', 429);
          return fail('badcode', 400);
        }
      } else if (!sameStr(code, row.code)) { await db.prepare('UPDATE wa_otp SET tries = tries + 1 WHERE nonce = ?').bind(row.nonce).run(); return fail('badcode', 400); }
      await db.prepare('UPDATE wa_otp SET done = 1 WHERE nonce = ?').bind(row.nonce).run();
      if (await db.prepare('SELECT id FROM users WHERE phone = ?').bind(row.phone).first()) return fail('taken', 409);
      const old = me.phone;
      await db.prepare('UPDATE users SET phone = ?, verified = 1, phone_changed = ? WHERE id = ?').bind(row.phone, Date.now(), me.id).run();
      // le numéro affiché dans les annonces suit le compte
      await db.prepare("UPDATE ads SET data = json_set(data, '$.phone', ?) WHERE user_id = ?").bind(fmtPhone(row.phone), me.id).run();
      await waLog(db, 'numéro changé : …' + String(old).slice(-2) + ' → …' + row.phone.slice(-2));
      const u = await db.prepare('SELECT * FROM users WHERE id = ?').bind(me.id).first();
      return json({ done: true, user: publicUser(u, env) });
    }
    if (parts[0] === 'me' && parts[1] === 'pin' && method === 'POST') {
      const b = await readBody(req);
      const pin = String(b.pin || '');
      if (!/^\d{4}$/.test(pin)) return fail('pin_format');
      if (!pinOk(pin)) return fail('pin_weak');
      const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
      await db.prepare('UPDATE users SET pass_hash = ?, salt = ?, fails = 0, lock_until = 0, lockn = 0 WHERE id = ?').bind(await hashPass(pin, salt), salt, me.id).run();
      return json({ ok: true });
    }
    if (parts[0] === 'me' && parts[1] === 'adstats' && method === 'GET') {
      const { results } = await db.prepare('SELECT id, COALESCE(views, 0) AS views, COALESCE(contacts, 0) AS contacts FROM ads WHERE user_id = ?').bind(me.id).all();
      const out = {}; for (const r of results) out[r.id] = { views: r.views, contacts: r.contacts };
      return json({ stats: out });
    }
    if (parts[0] === 'ads' && parts[1] && parts[2] === 'stats' && method === 'GET') {
      const row = await db.prepare('SELECT id, user_id, COALESCE(views, 0) AS views, COALESCE(contacts, 0) AS contacts FROM ads WHERE id = ?').bind(parts[1]).first();
      if (!row || row.user_id !== me.id) return fail('forbidden', 403);
      const { results } = await db.prepare('SELECT c.kind, c.t, u.id AS uid, u.name, u.avatar FROM ad_contacts c JOIN users u ON u.id = c.user_id WHERE c.ad_id = ? ORDER BY c.t DESC LIMIT 100').bind(row.id).all();
      return json({ views: row.views, contacts: row.contacts, people: results.map((r) => ({ kind: r.kind, t: r.t, id: r.uid, name: r.name, avatar: r.avatar || '' })) });
    }
    if (parts[0] === 'me' && parts[1] === 'following' && method === 'GET') {
      const { results } = await db.prepare(`SELECT u.id, u.name, u.city, u.avatar, u.shop, (SELECT COUNT(*) FROM ads a WHERE a.user_id = u.id AND a.status = 'online') AS ads
        FROM follows f JOIN users u ON u.id = f.target_id WHERE f.follower_id = ? AND COALESCE(u.blocked, 0) = 0 ORDER BY f.t DESC LIMIT 200`).bind(me.id).all();
      return json({ users: results.map((u) => ({ id: u.id, name: u.name, city: u.city || '', avatar: u.avatar || '', shop: u.shop ? JSON.parse(u.shop).name : '', ads: u.ads })) });
    }
    // ---------- Application mobile : enregistrer / oublier le téléphone pour les notifications ----------
    if (parts[0] === 'push' && (method === 'POST' || method === 'DELETE')) {
      const b = await readBody(req);
      const token = String(b.token || '').slice(0, 200);
      if (!/^Expo(nent)?PushToken\[[^\]]+\]$/.test(token)) return fail('invalid');
      if (method === 'POST') {
        await db.prepare('INSERT INTO push_tokens (token, user_id, platform, lang, t) VALUES (?, ?, ?, ?, ?) ON CONFLICT(token) DO UPDATE SET user_id = excluded.user_id, platform = excluded.platform, lang = excluded.lang, t = excluded.t')
          .bind(token, me.id, String(b.platform || '').slice(0, 10), b.lang === 'fr' ? 'fr' : 'ar', Date.now()).run();
      } else {
        await db.prepare('DELETE FROM push_tokens WHERE token = ? AND user_id = ?').bind(token, me.id).run();
      }
      return json({ ok: true });
    }
    // Liste des personnes bloquées / bloquer / débloquer
    if (parts[0] === 'blocks') {
      if (method === 'GET') {
        const { results } = await db.prepare('SELECT b.target_id AS id, u.name, u.avatar, b.t FROM blocks b JOIN users u ON u.id = b.target_id WHERE b.user_id = ? ORDER BY b.t DESC').bind(me.id).all();
        return json({ blocks: results.map((r) => ({ id: r.id, name: r.name, avatar: r.avatar || '', t: r.t })) });
      }
      if (method === 'POST') {
        const b = await readBody(req);
        const id = String(b.id || '');
        if (!id || id === me.id) return fail('bad');
        if (b.blocked === false) await db.prepare('DELETE FROM blocks WHERE user_id = ? AND target_id = ?').bind(me.id, id).run();
        else {
          const u = await db.prepare('SELECT id FROM users WHERE id = ?').bind(id).first();
          if (!u) return fail('not_found', 404);
          await db.prepare('INSERT OR IGNORE INTO blocks (user_id, target_id, t) VALUES (?, ?, ?)').bind(me.id, id, Date.now()).run();
        }
        return json({ ok: true, blocked: b.blocked !== false });
      }
    }
    // Suppression définitive du compte depuis l'application (exigé par Apple) : on confirme avec le code secret
    // Acceptation des conditions d'utilisation (comptes créés avant, ou par l'équipe)
    if (parts[0] === 'me' && parts[1] === 'terms' && method === 'POST') {
      await db.prepare('UPDATE users SET terms_at = ? WHERE id = ?').bind(Date.now(), me.id).run();
      return json({ ok: true });
    }
    if (parts[0] === 'me' && !parts[1] && method === 'DELETE') {
      const b = await readBody(req);
      if (!sameStr(await hashPass(String(b.password || ''), me.salt), me.pass_hash)) return json({ error: 'badpass' }, 401);
      await purgeUser(db, me);
      return json({ ok: true });
    }
    if (parts[0] === 'me') {
      if (method === 'GET') return json({ user: publicUser(me, env) });
      if (method === 'PUT') {
        const b = await readBody(req);
        const name = b.name !== undefined ? String(b.name).trim().slice(0, 30) : me.name;
        if (!name) return fail('name');
        const city = b.city !== undefined ? String(b.city).slice(0, 60) : me.city;
        const shop = b.shop !== undefined ? await cleanShop(db, b.shop, me.shop, me.id) : me.shop;
        const favs = Array.isArray(b.favs) ? JSON.stringify(b.favs.map(String).slice(0, 500)) : me.favs;
        if (Array.isArray(b.searches)) {
          const clean = b.searches.slice(0, 50).map((x) => ({ q: String(x.q || '').slice(0, 80), cat: String(x.cat || '').slice(0, 20), city: String(x.city || '').slice(0, 60), hood: String(x.hood || '').slice(0, 60),
            pmin: String(x.pmin || '').replace(/\D/g, '').slice(0, 12), pmax: String(x.pmax || '').replace(/\D/g, '').slice(0, 12), seller: x.seller === 'part' || x.seller === 'pro' ? x.seller : '', tonly: !!x.tonly,
            name: String(x.name || '').slice(0, 60), t: +x.t || Date.now(), seen: +x.seen || Date.now(), alert: x.alert !== false, ...(cleanF(x.f) ? { f: cleanF(x.f) } : {}) }));
          await db.prepare('UPDATE users SET searches = ? WHERE id = ?').bind(JSON.stringify(clean), me.id).run();
        }
        if (b.avatar !== undefined) {
          let av = '';
          if (b.avatar) av = (await storeMedia(db, me.id, null, b.avatar, 600000)) || '';
          const old = /^\/api\/media\/(\w+)$/.exec(me.avatar || '');
          if (old) await dropMedia(db, [old[1]]);
          await db.prepare('UPDATE users SET avatar = ? WHERE id = ?').bind(av, me.id).run();
        }
        // Couverture de la boutique (facultative) : vide = supprimée, sinon image envoyée en data URL
        if (b.cover !== undefined) {
          let cv = '';
          if (b.cover) cv = (await storeMedia(db, me.id, null, b.cover, 900000)) || '';
          const oldCv = /^\/api\/media\/(\w+)$/.exec(me.cover || '');
          if (oldCv) await dropMedia(db, [oldCv[1]]);
          await db.prepare('UPDATE users SET cover = ? WHERE id = ?').bind(cv, me.id).run();
        }
        if (b.teamok !== undefined) await db.prepare('UPDATE users SET teamok = ? WHERE id = ?').bind(b.teamok ? 1 : 0, me.id).run();
        await db.prepare('UPDATE users SET name = ?, city = ?, shop = ?, favs = ? WHERE id = ?').bind(name, city, shop, favs, me.id).run();
        // Une sauvegarde de boutique (ou une nouvelle photo) recopie aussi le logo dans les annonces
        if (name !== me.name || shop !== me.shop || b.avatar !== undefined || b.shop !== undefined) {
          await syncShopAds(db, me.id, name, shop);
        }
        const u = await db.prepare('SELECT * FROM users WHERE id = ?').bind(me.id).first();
        return json({ user: publicUser(u, env) });
      }
    }

    if (parts[0] === 'ads') {
      if (!parts[1] && method === 'POST') {
        const b = await readBody(req);
        const ad = b.ad || {};
        if (!ad.title || !ad.cat || typeof ad.price !== 'number') return fail('invalid');
        if (subMissing(ad)) return fail('sub_required');
        const n = await db.prepare('SELECT COUNT(*) AS n FROM ads WHERE user_id = ? AND created > ?').bind(me.id, Date.now() - 86400000).first();
        if (n && n.n >= 60) return fail('too_many', 429);
        // Numéro non vérifié : 3 annonces en ligne au maximum (l'équipe et toute boutique ne sont pas limitées ; la vérification de la boutique reste optionnelle, elle donne le badge)
        let shopOk = false; try { shopOk = !!(me.shop && JSON.parse(me.shop)); } catch (e) { /* ignore */ }
        if (!me.verified && !shopOk && !isRecruiter(env, me)) {
          const on = await db.prepare("SELECT COUNT(*) AS n FROM ads WHERE user_id = ? AND status = 'online'").bind(me.id).first();
          if (on && on.n >= UNVERIFIED_MAX) return json({ error: 'verify_needed', limit: UNVERIFIED_MAX }, 403);
        }
        const created = await createAd(db, me, ad, me.id, [me.id]);
        later(alertPush(db, created)); // notifications des alertes, après la réponse
        later(followPush(db, created)); // abonnés qui ont activé la cloche
        return json({ ad: created });
      }
      const row = parts[1] ? await db.prepare('SELECT * FROM ads WHERE id = ?').bind(parts[1]).first() : null;
      if (!row) return fail('not_found', 404);
      if (parts[2] === 'report' && method === 'POST') {
        const b = await readBody(req);
        const dup = await db.prepare('SELECT id FROM reports WHERE ad_id = ? AND reporter_id = ?').bind(row.id, me.id).first();
        if (!dup) {
          await db.prepare('INSERT INTO reports (ad_id, reporter_id, reason, t) VALUES (?, ?, ?, ?)').bind(row.id, me.id, String(b.reason || '').slice(0, 300), Date.now()).run();
          // Notification discrète aux administrateurs : au 1er signalement, puis au 3e (sans son, pas de bruit pour chaque signalement)
          const cnt = (await db.prepare('SELECT COUNT(DISTINCT reporter_id) AS n FROM reports WHERE ad_id = ?').bind(row.id).first())?.n || 0;
          const suffixes = adminList(env);
          if ((cnt === 1 || cnt === 3) && suffixes.length) {
            const title = (JSON.parse(row.data).title || '').slice(0, 60);
            later((async () => {
              const { results: adm } = await db.prepare(`SELECT id FROM users WHERE ${suffixes.map(() => 'phone LIKE ?').join(' OR ')}`).bind(...suffixes.map((x) => '%' + x)).all();
              await pushTo(db, adm.map((u) => u.id), (r) => ({
                title: r.lang === 'ar' ? 'بلاغ جديد' : 'Nouveau signalement',
                body: (r.lang === 'ar' ? `إعلان «${title}» : ${cnt} بلاغ` : `Annonce « ${title} » : ${cnt} signalement${cnt > 1 ? 's' : ''}`).slice(0, 150),
                sound: null, priority: 'normal',
                data: { type: 'report', ad: row.id },
              }));
            })());
          }
        }
        return json({ ok: true });
      }
      const admin = isAdmin(env, me);
      // Correction par l'équipe : l'administrateur (toutes les annonces) ou un recruteur (annonces de ses vendeurs) peut modifier une annonce.
      let mod = false;
      if (row.user_id !== me.id && !parts[2] && method === 'PUT') {
        mod = admin || (me.role === 'recruiter' && !!(await db.prepare('SELECT id FROM prospects WHERE owner_id = ? AND user_id = ?').bind(me.id, row.user_id).first()));
      }
      if (row.user_id !== me.id && !mod && !(admin && !parts[2] && method === 'DELETE')) return fail('forbidden', 403);
      if (!parts[2] && method === 'PUT') {
        const b = await readBody(req);
        const owner = mod ? await db.prepare('SELECT * FROM users WHERE id = ?').bind(row.user_id).first() : me;
        if (!owner) return fail('not_found', 404);
        const before = JSON.parse(row.data);
        const ad = b.ad || {};
        if (!ad.title || !ad.cat || typeof ad.price !== 'number') return fail('invalid');
        const keep = [];
        const photos = (await Promise.all((Array.isArray(ad.photos) ? ad.photos : []).slice(0, 8).map(async (p) => {
          const m = /^\/api\/media\/(\w+)$/.exec(p || '');
          if (!m) return storeMedia(db, owner.id, row.id, p, 1500000);
          const own = await db.prepare('SELECT id, ad_id, user_id FROM media WHERE id = ?').bind(m[1]).first();
          if (!own) return null;
          if (own.ad_id === row.id) return p;
          // photo envoyée à l'avance par celui qui modifie (vendeur, admin ou recruteur)
          if ((own.ad_id == null || own.ad_id === 'tmp') && own.user_id === me.id) { await db.prepare('UPDATE media SET ad_id = ?, user_id = ? WHERE id = ?').bind(row.id, owner.id, own.id).run(); return p; }
          return null;
        }))).filter(Boolean);
        photos.forEach((u) => keep.push(u.split('/').pop()));
        ad.photos = photos;
        const vm = /^\/api\/media\/(\w+)$/.exec(ad.voice || '');
        if (vm) keep.push(vm[1]);
        else if (ad.voice) { ad.voice = await storeMedia(db, owner.id, row.id, ad.voice, 1600000); if (ad.voice) keep.push(ad.voice.split('/').pop()); }
        if (!ad.voice) delete ad.voice;
        const oldVid = before.video;
        ad.video = ad.video === oldVid ? oldVid : await claimVideo(db, me.id, row.id, ad.video);
        if (!ad.video) delete ad.video;
        else if (mod && ad.video !== oldVid) await db.prepare('UPDATE videos SET user_id = ? WHERE id = ?').bind(owner.id, ad.video.split('/').pop()).run();
        if (oldVid && oldVid !== ad.video) await dropVideo(db, oldVid);
        const { results: old } = await db.prepare('SELECT id FROM media WHERE ad_id = ?').bind(row.id).all();
        await dropMedia(db, old.filter((o) => !keep.includes(o.id)).map((o) => o.id));
        delete ad.id; delete ad.owner; delete ad.t; delete ad.status; delete ad.sample;
        const note = mod ? String(b.note || '').trim().slice(0, 300) : '';
        delete ad.modNote;
        // le nom, le numéro et la boutique restent toujours ceux du vendeur
        ad.seller = owner.name; ad.phone = fmtPhone(owner.phone);
        if (owner.shop) ad.shop = adShop(owner.shop, owner.avatar); else delete ad.shop;
        if (mod && before.contacts) ad.contacts = before.contacts;
        ad.edited = Date.now();
        if (mod) ad.modAt = ad.edited;
        await db.prepare('UPDATE ads SET data = ? WHERE id = ?').bind(JSON.stringify(ad), row.id).run();
        if (mod) {
          const changed = modChanges(before, ad);
          if (changed.length || note) await modNotify(db, me, row, ad, changed, note);
        }
        const outAd = adOut({ ...row, data: JSON.stringify(ad) });
        if (owner.verified) outAd.sv = 1;
        return json({ ad: outAd, notified: mod });
      }
      if (parts[2] === 'bump' && method === 'POST' && row.user_id === me.id) {
        const a = JSON.parse(row.data), last = a.bumpedAt || row.created, wait = 7 * 86400000;
        if (row.status === 'sold') return fail('sold');
        if (Date.now() - last < wait) return json({ error: 'too_soon', next: last + wait }, 429);
        const now = Date.now();
        a.bumpedAt = now; if (!a.firstAt) a.firstAt = row.created;
        await db.prepare('UPDATE ads SET created = ?, data = ? WHERE id = ?').bind(now, JSON.stringify(a), row.id).run();
        return json({ ad: adOut({ ...row, created: now, data: JSON.stringify(a) }) });
      }
      if (parts[2] === 'sold' && method === 'POST') {
        await db.prepare("UPDATE ads SET status = 'sold', data = json_set(data, '$.soldAt', ?) WHERE id = ?").bind(Date.now(), row.id).run(); // date de vente : délai moyen
        return json({ ok: true });
      }
      if (!parts[2] && method === 'DELETE') {
        const vd = JSON.parse(row.data).video;
        if (vd) await dropVideo(db, vd);
        const { results: med } = await db.prepare('SELECT id FROM media WHERE ad_id = ?').bind(row.id).all();
        await db.batch([db.prepare('DELETE FROM ads WHERE id = ?').bind(row.id), db.prepare('DELETE FROM reports WHERE ad_id = ?').bind(row.id)]);
        await dropMedia(db, med.map((o) => o.id));
        return json({ ok: true });
      }
    }

    if (parts[0] === 'users' && parts[1] && method === 'POST') {
      const u = await db.prepare('SELECT id FROM users WHERE id = ?').bind(parts[1]).first();
      if (!u) return fail('not_found', 404);
      if (u.id === me.id) return fail('self');
      const b = await readBody(req);
      // Administrateur, ou recruteur pour son prospect : corriger le nom du compte (saisi par l'agent recruteur)
      if (parts[2] === 'team-name') {
        const owner = await db.prepare('SELECT * FROM users WHERE id = ?').bind(u.id).first();
        if (!isAdmin(env, me) && !(await canTeamPost(db, env, me, owner))) return fail('forbidden', 403);
        const name = String(b.name || '').trim().slice(0, 30);
        if (name.length < 2) return fail('name');
        await db.prepare('UPDATE users SET name = ? WHERE id = ?').bind(name, u.id).run();
        // le nom du vendeur est recopié sur ses annonces, comme à la modification de son compte
        await db.prepare('UPDATE ads SET data = json_set(data, \'$.seller\', ?) WHERE user_id = ?').bind(name, u.id).run();
        return json({ ok: true, name });
      }
      // Administrateur ou équipe de recrutement : vérifier (coche verte) ou retirer la vérification de la boutique
      if (parts[2] === 'shop-verify') {
        if (!isAdmin(env, me) && !isRecruiter(env, me)) return fail('forbidden', 403);
        const row = await db.prepare('SELECT shop FROM users WHERE id = ?').bind(u.id).first();
        const sh = row && row.shop ? JSON.parse(row.shop) : null;
        if (!sh) return fail('no_shop', 404);
        sh.verified = !!b.on;
        await db.prepare('UPDATE users SET shop = ? WHERE id = ?').bind(JSON.stringify(sh), u.id).run();
        return json({ ok: true, verified: sh.verified });
      }
      if (parts[2] === 'notify') {
        await db.prepare('UPDATE follows SET notify = ? WHERE follower_id = ? AND target_id = ?').bind(b.on ? 1 : 0, me.id, u.id).run();
        return json({ ok: true });
      }
      if (parts[2] === 'follow') {
        if (b.on) await db.prepare('INSERT OR IGNORE INTO follows (follower_id, target_id, t) VALUES (?, ?, ?)').bind(me.id, u.id, Date.now()).run();
        else await db.prepare('DELETE FROM follows WHERE follower_id = ? AND target_id = ?').bind(me.id, u.id).run();
        return json({ ok: true });
      }
      if (parts[2] === 'reviews') {
        const stars = Math.round(+b.stars);
        if (!(stars >= 1 && stars <= 5)) return fail('stars');
        const ok = await db.prepare(`SELECT 1 AS x FROM convs c WHERE ((c.buyer_id = ? AND c.seller_id = ?) OR (c.buyer_id = ? AND c.seller_id = ?))
          AND EXISTS (SELECT 1 FROM messages m WHERE m.conv_id = c.id AND m.sender_id = ?)`).bind(me.id, u.id, u.id, me.id, u.id).first();
        if (!ok) return fail('no_contact', 403);
        await db.prepare('INSERT OR REPLACE INTO reviews (target_id, author_id, stars, txt, t) VALUES (?, ?, ?, ?, ?)').bind(u.id, me.id, stars, String(b.txt || '').trim().slice(0, 500), Date.now()).run();
        return json({ ok: true });
      }
    }

    // ---------- Administration ----------
    if (parts[0] === 'admin') {
      const boss = isAdmin(env, me);
      if (!boss && !((parts[1] === 'prospects' || parts[1] === 'publish' || parts[1] === 'lookup' || parts[1] === 'shop') && isRecruiter(env, me))) return fail('forbidden', 403);
      if (parts[1] === 'users' && !parts[2] && method === 'POST') {
        const b = await readBody(req);
        const phone = String(b.phone || '').replace(/\D/g, '').slice(-8);
        const name = String(b.name || '').trim().slice(0, 30);
        if (!/^\d{8}$/.test(phone)) return fail('phone');
        if (!name) return fail('name');
        if (await db.prepare('SELECT id FROM users WHERE phone = ?').bind(phone).first()) return fail('exists', 409);
        let pass = '';
        do { pass = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, '0'); } while (!pinOk(pass));
        const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
        await db.prepare('INSERT INTO users (id, phone, name, pass_hash, salt, created) VALUES (?, ?, ?, ?, ?, ?)').bind(uid('u'), phone, name, await hashPass(pass, salt), salt, Date.now()).run();
        return json({ phone, name, pass });
      }
      // ---------- Administrateur : publier une annonce dans le compte de n'importe quel numéro ----------
      if (parts[1] === 'lookup' && method === 'GET') {
        const phone = String(url.searchParams.get('phone') || '').replace(/\D/g, '').slice(-8);
        if (!/^[234]\d{7}$/.test(phone)) return fail('phone');
        // shop, avatar et city sont nécessaires pour pré-remplir le formulaire de modification
        const u = await db.prepare("SELECT id, name, phone, verified, blocked, created, shop, avatar, city, (SELECT COUNT(*) FROM ads a WHERE a.user_id = users.id) AS ads FROM users WHERE phone = ?").bind(phone).first();
        const sh = u && u.shop ? (() => { try { return JSON.parse(u.shop); } catch (e) { return null; } })() : null;
        return json({ phone, user: u ? { id: u.id, name: u.name, phone: u.phone, verified: !!u.verified, blocked: !!u.blocked, ads: u.ads || 0, since: u.created, shop: sh, avatar: u.avatar || '', city: u.city || '' } : null });
      }
      // ---------- Équipe : créer ou modifier la boutique d'un commerçant (admin et recruteurs ; le recruteur seulement pour ses propres prospects) ----------
      if (parts[1] === 'shop' && method === 'POST') {
        const b = await readBody(req);
        const phone = String(b.phone || '').replace(/\D/g, '').slice(-8), name = String(b.name || '').trim().slice(0, 30);
        if (!/^[234]\d{7}$/.test(phone)) return fail('phone');
        let owner = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(phone).first(), pass = '';
        if (owner && owner.blocked) return fail('blocked', 403);
        if (owner && owner.id === me.id) return fail('self');
        if (!boss && owner && isAdmin(env, owner)) return fail('not_yours', 403);
        if (owner && owner.teamok === 0) return fail('team_off', 403);
        if (!boss && owner && owner.shop && !(await canTeamPost(db, env, me, owner))) return fail('shop_exists', 409);
        if (!owner) {
          if (!name) return fail('name');
          pass = await newPin();
          const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
          await db.prepare('INSERT INTO users (id, phone, name, city, pass_hash, salt, created) VALUES (?, ?, ?, ?, ?, ?, ?)')
            .bind(uid('u'), phone, name, String((b.shop && b.shop.city) || '').slice(0, 60), await hashPass(pass, salt), salt, Date.now()).run();
          owner = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(phone).first();
        }
        const shop = await cleanShop(db, b.shop, owner.shop, owner.id);
        if (!shop) return fail('shop_name');
        if (b.avatar) {
          const av = (await storeMedia(db, owner.id, null, b.avatar, 600000)) || '';
          if (av) {
            const old = /^\/api\/media\/(\w+)$/.exec(owner.avatar || '');
            if (old) await dropMedia(db, [old[1]]);
            await db.prepare('UPDATE users SET avatar = ? WHERE id = ?').bind(av, owner.id).run();
          }
        }
        await db.prepare('UPDATE users SET shop = ? WHERE id = ?').bind(shop, owner.id).run();
        await syncShopAds(db, owner.id, null, shop);
        // le recruteur garde ce commerçant dans sa liste (pour lui ajouter des annonces ensuite)
        if (!boss && !(await db.prepare('SELECT id FROM prospects WHERE owner_id = ? AND (user_id = ? OR phone = ?)').bind(me.id, owner.id, phone).first())) {
          try { await db.prepare("INSERT INTO prospects (id, owner_id, phone, name, src, status, note, user_id, created, updated) VALUES (?, ?, ?, ?, 'other', 'new', ?, ?, ?, ?)").bind(uid('p'), me.id, phone, owner.name, 'boutique', owner.id, Date.now(), Date.now()).run(); } catch (e) { /* liste non mise à jour */ }
        }
        await waLog(db, 'boutique ' + (pass ? 'créée avec compte' : 'enregistrée') + ' par l’équipe : …' + phone.slice(-2));
        return json({ ok: true, id: owner.id, phone, name: owner.name, pass, slug: JSON.parse(shop).slug });
      }
      if (parts[1] === 'publish' && method === 'POST') {
        const b = await readBody(req), ad = b.ad || {};
        const phone = String(b.phone || '').replace(/\D/g, '').slice(-8), name = String(b.name || '').trim().slice(0, 30);
        if (!/^[234]\d{7}$/.test(phone)) return fail('phone');
        if (!ad.title || !ad.cat || typeof ad.price !== 'number') return fail('invalid');
        let owner = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(phone).first(), pass = '';
        if (owner && owner.blocked) return fail('blocked', 403);
        // un جالب بائعين peut publier pour n'importe quel numéro (compte créé si besoin), sauf pour un compte administrateur
        // et jamais si le vendeur a refusé que l'équipe publie pour lui
        if (!boss && owner && isAdmin(env, owner)) return fail('not_yours', 403);
        if (owner && owner.id !== me.id && owner.teamok === 0) return fail('team_off', 403);
        if (!boss) b.verify = false;
        if (!owner) {
          if (!name) return fail('name');
          pass = await newPin();
          const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
          await db.prepare('INSERT INTO users (id, phone, name, city, pass_hash, salt, created, verified, verified_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(uid('u'), phone, name, String(ad.city || '').slice(0, 60), await hashPass(pass, salt), salt, Date.now(), b.verify ? 1 : 0, b.verify ? 'admin:' + me.id : null).run();
          owner = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(phone).first();
        } else if (b.verify && !owner.verified) {
          await db.prepare('UPDATE users SET verified = 1, verified_by = ? WHERE id = ?').bind('admin:' + me.id, owner.id).run();
          owner.verified = 1;
        }
        if (subMissing(ad)) return fail('sub_required');
        delete ad.shop;
        const out = await createAd(db, owner, ad, me.id, [me.id]);
        later(alertPush(db, out));
        if (owner.verified) out.sv = 1;
        if (owner.id !== me.id) {
          if (!pass) await teamNotify(db, me, owner, out);
          await db.prepare('UPDATE ads SET posted_by = ? WHERE id = ?').bind(me.id, out.id).run();
          // le vendeur apparaît dans la liste « جلب البائعين » de celui qui a publié (s'il n'y est pas déjà)
          if (!(await db.prepare('SELECT id FROM prospects WHERE phone = ?').bind(phone).first())) {
            const now = Date.now();
            await db.prepare('INSERT INTO prospects (id, phone, name, src, note, item, txt, thumb, status, created, updated, photos, owner_id, user_id, ad_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(uid('p'), phone, owner.name, 'other', '', null, '', '', 'published', now, now, '[]', me.id, owner.id, out.id).run();
          }
        }
        return json({ ad: out, pass, existed: !pass, phone, name: owner.name, verified: !!owner.verified });
      }
      // ---------- Agent marketing : brouillons de publications (administrateur seulement) ----------
      // Les chiffres viennent de la base ; l'IA rédige, un humain valide et publie. Rien n'est publié automatiquement.
      if (parts[1] === 'marketing') {
        if (!boss) return fail('forbidden', 403);
        const MK_CHANNELS = ['facebook', 'tiktok', 'whatsapp', 'groupe', 'video'];
        const MK_STATUS = ['draft', 'approved', 'published', 'rejected'];
        const mkOut = (r) => ({ id: r.id, t: r.t, week: r.week, channel: r.channel, lang: r.lang, body: r.body, hint: r.hint || '', status: r.status, adIds: JSON.parse(r.ad_ids || '[]') });
        const adSummary = (r) => { let a = {}; try { a = JSON.parse(r.data); } catch (e) { /* ignore */ }
          return { id: r.id, title: String(a.title || '').slice(0, 80), cat: a.cat || '', price: a.price || 0, city: a.city || '', hood: a.hood || '', views: r.views || 0, contacts: r.contacts || 0, t: r.created }; };
        if (!parts[2] && method === 'GET') {
          const day7 = Date.now() - 7 * 86400000;
          const c = await db.prepare(`SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM ads WHERE status = 'online') AS online,
            (SELECT COUNT(*) FROM ads WHERE status = 'online' AND created > ?) AS ads7, (SELECT COUNT(*) FROM messages WHERE t > ?) AS msgs7,
            (SELECT COALESCE(SUM(views), 0) FROM ads WHERE status = 'online') AS views, (SELECT COALESCE(SUM(contacts), 0) FROM ads WHERE status = 'online') AS contacts`).bind(day7, day7).first();
          const { results: drafts } = await db.prepare('SELECT * FROM mkt ORDER BY t DESC LIMIT 80').all();
          const { results: ads } = await db.prepare("SELECT id, data, created, views, contacts FROM ads WHERE status = 'online' ORDER BY created DESC LIMIT 30").all();
          return json({ stats: c, drafts: drafts.map(mkOut), ads: ads.map(adSummary) });
        }
        if (parts[2] === 'generate' && method === 'POST') {
          if (!env.AI) return fail('ai_off', 503);
          const b = await readBody(req);
          const note = String(b.note || '').trim().slice(0, 500);
          const ids = Array.isArray(b.ads) ? b.ads.slice(0, 8).map(String) : [];
          // Seulement les champs utiles à la rédaction : jamais le numéro de téléphone du vendeur
          const picks = [];
          for (const id of ids) {
            const r = await db.prepare("SELECT id, data FROM ads WHERE id = ? AND status = 'online'").bind(id).first();
            if (!r) continue;
            let a = {}; try { a = JSON.parse(r.data); } catch (e) { /* ignore */ }
            picks.push({ id: r.id, title: String(a.title || '').slice(0, 80), cat: a.cat || '', price: a.price || 0, city: a.city || '', hood: a.hood || '' });
          }
          const s = await db.prepare(`SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM ads WHERE status = 'online') AS online, (SELECT COUNT(*) FROM ads WHERE status = 'online' AND created > ?) AS ads7`).bind(Date.now() - 7 * 86400000).first();
          const facts = `Faits réels (ne rien inventer d'autre) : ${s.online} annonces en ligne, ${s.ads7} nouvelles cette semaine, ${s.users} comptes. ` +
            `Application gratuite, iPhone disponible sur l'App Store (https://apps.apple.com/app/id6841390327). Site : https://bi3li.net. Android : PAS encore disponible, ne pas le promettre. Contact : bi3li.app@gmail.com.`;
          const ask = `Tu es l'agent marketing de Bi3li (بيعلي), application gratuite de petites annonces pour la Mauritanie (Nouakchott, Nouadhibou, toutes les villes).\n` +
            `${facts}\n` +
            `Annonces à mettre en avant cette semaine : ${picks.length ? JSON.stringify(picks) : 'aucune choisie : fais des publications générales'}.\n` +
            `Consignes de l'équipe : ${note || 'aucune'}.\n` +
            `Écris : 3 publications Facebook, 3 textes TikTok (légende + 5 hashtags max), 2 statuts WhatsApp, 1 message pour groupe WhatsApp.\n` +
            `Chaque publication en FRANÇAIS (lang "fr") ET en ARABE simple/hassaniya (lang "ar"), version adaptée et non traduction mot à mot. Ton simple, chaleureux, direct.\n` +
            `Messages clés : gratuit ; une annonce en une minute ; numéros vérifiés, signalement et blocage. Ne promets ni revente, ni gains, ni délais. Pas de numéro de téléphone, pas de nom de vendeur, pas de code.\n` +
            `Réponds UNIQUEMENT en JSON valide : {"posts":[{"channel":"facebook|tiktok|whatsapp|groupe","lang":"fr|ar","body":"texte prêt à publier","hint":"jour ou ville conseillés, et ce qu'il faut vérifier"}]}`;
          const models = ['@cf/google/gemma-3-12b-it', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
          let posts = [];
          for (const mdl of models) {
            try {
              const j = aiJson(aiPick(await env.AI.run(mdl, { messages: [{ role: 'user', content: ask }], max_tokens: 2500, temperature: 0.6 })));
              if (j && Array.isArray(j.posts) && j.posts.length) { posts = j.posts; break; }
            } catch (e) { /* modèle suivant */ }
          }
          if (!posts.length) return fail('ai_failed', 502);
          const week = new Date().toISOString().slice(0, 10), adIds = JSON.stringify(picks.map((p) => p.id));
          const rows = [];
          for (const p of posts.slice(0, 16)) {
            const channel = MK_CHANNELS.includes(p.channel) ? p.channel : 'facebook';
            const lang = p.lang === 'ar' ? 'ar' : 'fr';
            const body = String(p.body || '').trim().slice(0, 2000);
            if (!body) continue;
            const row = { id: uid('m'), t: Date.now(), week, channel, lang, body, hint: String(p.hint || '').slice(0, 300), status: 'draft', ad_ids: adIds };
            await db.prepare('INSERT INTO mkt (id, t, week, channel, lang, body, hint, status, ad_ids) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(row.id, row.t, row.week, row.channel, row.lang, row.body, row.hint, row.status, row.ad_ids).run();
            rows.push(mkOut(row));
          }
          return json({ drafts: rows });
        }
        if (parts[2] && method === 'PUT') {
          const r = await db.prepare('SELECT * FROM mkt WHERE id = ?').bind(parts[2]).first();
          if (!r) return fail('not_found', 404);
          const b = await readBody(req);
          const body = b.body !== undefined ? String(b.body).trim().slice(0, 2000) : r.body;
          const status = b.status !== undefined ? String(b.status) : r.status;
          if (!body) return fail('invalid');
          if (!MK_STATUS.includes(status)) return fail('invalid');
          await db.prepare('UPDATE mkt SET body = ?, status = ? WHERE id = ?').bind(body, status, r.id).run();
          return json({ draft: mkOut({ ...r, body, status }) });
        }
        if (parts[2] && method === 'DELETE') {
          await db.prepare('DELETE FROM mkt WHERE id = ?').bind(parts[2]).run();
          return json({ ok: true });
        }
        return fail('not_found', 404);
      }
      // ---------- Agent recruteur : vendeurs trouvés sur les réseaux sociaux ----------
      if (parts[1] === 'prospects') {
        const clean = (b) => ({
          phone: String(b.phone || '').replace(/\D/g, '').slice(-8), name: String(b.name || '').trim().slice(0, 30),
          src: String(b.src || '').slice(0, 20), note: String(b.note || '').trim().slice(0, 300),
          item: b.item && typeof b.item === 'object' ? JSON.stringify(b.item).slice(0, 6000) : null,
          txt: String(b.txt || '').slice(0, 3000), thumb: /^data:image\/(jpeg|png|webp);base64,/.test(String(b.thumb || '')) && String(b.thumb).length < 40000 ? String(b.thumb) : '',
        });
        const SEL = 'SELECT p.*, (SELECT COUNT(*) FROM users u WHERE u.phone = p.phone) AS reg, (SELECT MAX(COALESCE(u.verified, 0)) FROM users u WHERE u.phone = p.phone) AS uver, (SELECT name FROM users o WHERE o.id = p.owner_id) AS owner_name, (SELECT phone FROM users o WHERE o.id = p.owner_id) AS owner_phone FROM prospects p';
        // un recruteur ne voit que ses vendeurs ; l'administrateur voit tout le monde
        const one = async (id) => { const r = await db.prepare(SEL + ' WHERE p.id = ?').bind(id).first(); return r && (boss || r.owner_id === me.id) ? r : null; };
        if (!parts[2] && method === 'GET') {
          const { results } = boss ? await db.prepare(SEL + ' ORDER BY p.updated DESC LIMIT 2000').all() : await db.prepare(SEL + ' WHERE p.owner_id = ? ORDER BY p.updated DESC LIMIT 1000').bind(me.id).all();
          let posted = {};
          if (boss) {
            const d0 = new Date(); d0.setUTCHours(0, 0, 0, 0);
            const { results: pr2 } = await db.prepare('SELECT posted_by, COUNT(*) AS n, SUM(CASE WHEN created >= ? THEN 1 ELSE 0 END) AS today FROM ads WHERE posted_by IS NOT NULL GROUP BY posted_by').bind(d0.getTime()).all();
            for (const r of pr2) posted[r.posted_by] = { n: r.n, today: r.today || 0 };
          }
          return json({ prospects: results.map(prospectOut), posted });
        }
        if (!parts[2] && method === 'POST') {
          const b = await readBody(req), c = clean(b);
          if (!/^[234]\d{7}$/.test(c.phone)) return fail('phone');
          if (!c.name) return fail('name');
          const dup = await db.prepare('SELECT id, status, owner_id FROM prospects WHERE phone = ?').bind(c.phone).first();
          if (dup) return json({ error: 'dup', status: dup.status, other: !!dup.owner_id && dup.owner_id !== me.id && !boss }, 409);
          const id = uid('p'), now = Date.now(), photos = [];
          for (const ph of (Array.isArray(b.photos) ? b.photos : []).slice(0, 8)) {
            try { const u = await storeMedia(db, me.id, null, ph, 1500000); if (u) photos.push(u); } catch (e) { /* photo trop lourde : ignorée */ }
          }
          await db.prepare('INSERT INTO prospects (id, phone, name, src, note, item, txt, thumb, status, created, updated, photos, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(id, c.phone, c.name, c.src, c.note, c.item, c.txt, c.thumb, 'new', now, now, JSON.stringify(photos), me.id).run();
          return json({ prospect: prospectOut(await one(id)) });
        }
        const pr = parts[2] ? await one(parts[2]) : null;
        if (!pr) return fail('not_found', 404);
        if (!parts[3] && method === 'PUT') {
          const b = await readBody(req), now = Date.now();
          const f = { name: pr.name, phone: pr.phone, src: pr.src, note: pr.note, item: pr.item, status: pr.status, tries: pr.tries || 0, contacted: pr.contacted || 0 };
          const c = clean({ ...prospectOut(pr), ...b, item: b.item !== undefined ? b.item : (pr.item ? JSON.parse(pr.item) : null) });
          if (b.name !== undefined) { if (!c.name) return fail('name'); f.name = c.name; }
          if (b.phone !== undefined) { if (!/^[234]\d{7}$/.test(c.phone)) return fail('phone'); if (c.phone !== pr.phone && await db.prepare('SELECT id FROM prospects WHERE phone = ? AND id != ?').bind(c.phone, pr.id).first()) return fail('dup', 409); f.phone = c.phone; }
          if (b.src !== undefined) f.src = c.src;
          if (b.note !== undefined) f.note = c.note;
          if (b.item !== undefined) f.item = c.item;
          f.nowa = b.nowa !== undefined ? (b.nowa ? 1 : 0) : (pr.nowa || 0);
          if (b.contacted) { f.tries += 1; f.contacted = now; if (f.status === 'new') f.status = 'contacted'; }
          if (b.status !== undefined && ['new', 'contacted', 'accepted', 'refused', 'published'].includes(b.status) && pr.status !== 'published') f.status = b.status;
          await db.prepare('UPDATE prospects SET name = ?, phone = ?, src = ?, note = ?, item = ?, status = ?, tries = ?, contacted = ?, nowa = ?, updated = ? WHERE id = ?')
            .bind(f.name, f.phone, f.src, f.note, f.item, f.status, f.tries, f.contacted, f.nowa, now, pr.id).run();
          return json({ prospect: prospectOut(await one(pr.id)) });
        }
        if (!parts[3] && method === 'DELETE') {
          const ids = JSON.parse(pr.photos || '[]').map((u) => u.split('/').pop());
          const orphans = [];
          for (const mid of ids) { if (await db.prepare('SELECT id FROM media WHERE id = ? AND ad_id IS NULL').bind(mid).first()) orphans.push(mid); }
          await dropMedia(db, orphans);
          await db.prepare('DELETE FROM prospects WHERE id = ?').bind(pr.id).run();
          return json({ ok: true });
        }
        // Publication à la place du vendeur (avec son accord) : on crée son compte s'il n'existe pas, puis l'annonce.
        // Validation manuelle du numéro par l'équipe (on a parlé au vendeur sur ce numéro)
        if (parts[3] === 'verify' && method === 'POST') {
          await db.prepare('UPDATE prospects SET pverified = 1, updated = ? WHERE id = ?').bind(Date.now(), pr.id).run();
          await db.prepare("UPDATE users SET verified = 1, verified_by = ? WHERE phone = ? AND COALESCE(verified, 0) = 0").bind('team:' + me.id, pr.phone).run();
          return json({ prospect: prospectOut(await one(pr.id)) });
        }
        if (parts[3] === 'publish' && method === 'POST') {
          if (pr.status === 'refused') return fail('refused');
          const b = await readBody(req), ad = b.ad || {};
          if (!ad.title || !ad.cat || typeof ad.price !== 'number') return fail('invalid');
          if (subMissing(ad)) return fail('sub_required');
          let owner = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(pr.phone).first(), pass = '';
          if (owner && owner.blocked) return fail('blocked', 403);
          if (!owner) {
            pass = await newPin();
            const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
            await db.prepare('INSERT INTO users (id, phone, name, city, pass_hash, salt, created, verified, verified_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(uid('u'), pr.phone, pr.name, String(ad.city || '').slice(0, 60), await hashPass(pass, salt), salt, Date.now(), pr.pverified ? 1 : 0, pr.pverified ? 'team:' + me.id : null).run();
            owner = await db.prepare('SELECT * FROM users WHERE phone = ?').bind(pr.phone).first();
          } else if (owner.id !== me.id && owner.teamok === 0) return fail('team_off', 403);
          const out = await createAd(db, owner, ad, me.id, [me.id, pr.owner_id].filter(Boolean));
          later(alertPush(db, out));
          if (owner.id !== me.id) {
            // compte déjà existant : on prévient le vendeur ; nouveau compte : ses accès partent par WhatsApp, on garde juste qui a publié
            if (!pass) await teamNotify(db, me, owner, out);
            else await db.prepare('UPDATE ads SET posted_by = ? WHERE id = ?').bind(me.id, out.id).run();
          }
          await db.prepare("UPDATE prospects SET status = 'published', user_id = ?, ad_id = ?, updated = ? WHERE id = ?").bind(owner.id, out.id, Date.now(), pr.id).run();
          return json({ ad: out, pass, existed: !pass, phone: pr.phone, name: owner.name, prospect: prospectOut(await one(pr.id)) });
        }
        return fail('not_found', 404);
      }
      if (parts[1] === 'owners' && method === 'GET') {
        const { results } = await db.prepare(`SELECT u.id, u.name, u.phone, COUNT(a.id) AS n FROM ads a JOIN users u ON u.id = a.user_id GROUP BY u.id ORDER BY n DESC LIMIT 500`).all();
        return json({ owners: results.map((u) => ({ id: u.id, name: u.name, phone: fmtPhone(u.phone), n: u.n })) });
      }
      if (parts[1] === 'purge' && method === 'POST') {
        const b = await readBody(req);
        const keep = (Array.isArray(b.keep) ? b.keep : []).map(String).slice(0, 500);
        if (b.confirm !== 'SUPPRIMER') return fail('confirm');
        const { results } = await db.prepare('SELECT id, user_id, data FROM ads').all();
        const gone = results.filter((r) => !keep.includes(r.user_id));
        for (const r of gone) {
          let vd = null; try { vd = JSON.parse(r.data).video; } catch (e) { /* ignore */ }
          if (vd) await dropVideo(db, vd);
          const { results: med } = await db.prepare('SELECT id FROM media WHERE ad_id = ?').bind(r.id).all();
          await db.batch([db.prepare('DELETE FROM ads WHERE id = ?').bind(r.id), db.prepare('DELETE FROM reports WHERE ad_id = ?').bind(r.id)]);
          await dropMedia(db, med.map((o) => o.id));
        }
        return json({ ok: true, deleted: gone.length, kept: results.length - gone.length });
      }
      if (parts[1] === 'shops' && method === 'GET') {
        const { results } = await db.prepare(`SELECT u.id, u.phone, u.name, u.shop, (SELECT COUNT(*) FROM ads a WHERE a.user_id = u.id AND a.status = 'online') AS ads
          FROM users u WHERE u.shop IS NOT NULL AND u.shop != '' ORDER BY u.created DESC LIMIT 200`).all();
        return json({ shops: results.map((u) => ({ id: u.id, phone: fmtPhone(u.phone), name: u.name, ads: u.ads, shop: JSON.parse(u.shop) })) });
      }
      // Statistiques : 14 derniers jours, totaux, contacts (7 jours), catégories et villes
      if (parts[1] === 'stats' && method === 'GET') {
        const DAY = 86400000;
        const since = Math.floor(Date.now() / DAY) * DAY - 13 * DAY; // début du 1er des 14 jours (UTC)
        const week = Date.now() - 7 * DAY;
        const perDay = async (sql, bindArr) => {
          const { results } = await db.prepare(sql).bind(...bindArr).all();
          const m = new Map(results.map((r) => [r.d, r.n]));
          return Array.from({ length: 14 }, (_, i) => ({ t: since + i * DAY, n: m.get(Math.floor((since + i * DAY) / DAY)) || 0 }));
        };
        const [adsDay, usersDay, msgsDay] = await Promise.all([
          perDay('SELECT CAST(created / 86400000 AS INTEGER) AS d, COUNT(*) AS n FROM ads WHERE created >= ? GROUP BY d', [since]),
          perDay('SELECT CAST(created / 86400000 AS INTEGER) AS d, COUNT(*) AS n FROM users WHERE created >= ? GROUP BY d', [since]),
          perDay('SELECT CAST(t / 86400000 AS INTEGER) AS d, COUNT(*) AS n FROM messages WHERE t >= ? GROUP BY d', [since]),
        ]);
        const totals = await db.prepare(`SELECT
          (SELECT COUNT(*) FROM users) AS users,
          (SELECT COUNT(*) FROM ads WHERE status = 'online') AS online,
          (SELECT COUNT(*) FROM ads WHERE status = 'sold') AS sold,
          (SELECT COUNT(*) FROM users WHERE shop IS NOT NULL AND shop != '') AS shops,
          (SELECT COUNT(DISTINCT ad_id) FROM reports) AS reported,
          (SELECT COUNT(DISTINCT user_id) FROM ads WHERE created > ?) AS sellers7,
          (SELECT COUNT(DISTINCT sender_id) FROM messages WHERE t > ?) AS talkers7`).bind(week, week).first();
        const { results: kinds } = await db.prepare('SELECT kind, COUNT(*) AS n FROM ad_contacts WHERE t > ? GROUP BY kind').bind(week).all();
        const { results: cats } = await db.prepare("SELECT json_extract(data, '$.cat') AS cat, COUNT(*) AS n FROM ads WHERE status = 'online' GROUP BY cat ORDER BY n DESC LIMIT 10").all();
        const { results: cities } = await db.prepare("SELECT city, COUNT(*) AS n FROM users WHERE city IS NOT NULL AND city != '' GROUP BY city ORDER BY n DESC LIMIT 8").all();
        const d30 = Date.now() - 30 * DAY;
        const funnel = await db.prepare(`SELECT (SELECT COUNT(*) FROM users) AS registered,
          (SELECT COUNT(DISTINCT user_id) FROM ads) AS posted,
          (SELECT COUNT(DISTINCT seller_id) FROM convs) AS contacted,
          (SELECT COUNT(DISTINCT user_id) FROM ads WHERE status = 'sold') AS sold`).first();
        const conv = await db.prepare("SELECT COALESCE(SUM(views), 0) AS views, COALESCE(SUM(contacts), 0) AS contacts FROM ads WHERE status = 'online'").first();
        const { results: topRate } = await db.prepare(`SELECT json_extract(data, '$.title') AS title, views, contacts FROM ads
          WHERE status = 'online' AND COALESCE(views, 0) >= 10 ORDER BY CAST(COALESCE(contacts, 0) AS REAL) / views DESC LIMIT 5`).all();
        const { results: searches } = await db.prepare('SELECT q, COUNT(*) AS n FROM search_log WHERE t > ? AND hits = 0 GROUP BY q ORDER BY n DESC LIMIT 12').bind(d30).all();
        const sales = await db.prepare(`SELECT (SELECT COUNT(*) FROM ads) AS published, (SELECT COUNT(*) FROM ads WHERE status = 'sold') AS sold,
          (SELECT AVG((CAST(json_extract(data, '$.soldAt') AS REAL) - created) / 86400000.0) FROM ads WHERE status = 'sold' AND json_extract(data, '$.soldAt') IS NOT NULL) AS avgDays`).first();
        const retention = await db.prepare(`SELECT COUNT(*) AS base, SUM(CASE WHEN last_seen > created + 7 * 86400000 THEN 1 ELSE 0 END) AS back FROM users WHERE created < ?`).bind(Date.now() - 7 * DAY).first();
        // Délai entre le 1er message de l'acheteur et la 1re réponse du vendeur (30 jours)
        const response = await db.prepare(`SELECT AVG(r.rt - q.qt) AS ms, COUNT(*) AS n FROM
          (SELECT m.conv_id, MIN(m.t) AS qt FROM messages m JOIN convs c ON c.id = m.conv_id WHERE m.sender_id = c.buyer_id AND m.t > ? GROUP BY m.conv_id) q
          JOIN (SELECT m.conv_id, MIN(m.t) AS rt FROM messages m JOIN convs c ON c.id = m.conv_id WHERE m.sender_id = c.seller_id GROUP BY m.conv_id) r
          ON r.conv_id = q.conv_id WHERE r.rt > q.qt`).bind(d30).first();
        return json({
          funnel, conv, topRate, searches, sales, retention, response,
          totals,
          days: adsDay.map((x, i) => ({ t: x.t, ads: x.n, users: usersDay[i].n, msgs: msgsDay[i].n })),
          contacts: Object.fromEntries(kinds.map((k) => [k.kind, k.n])),
          cats, cities,
        });
      }
      if (parts[1] === 'overview' && method === 'GET') {
        const day = Date.now() - 86400000;
        const c = await db.prepare(`SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM users WHERE created > ?) AS users24,
          (SELECT COUNT(*) FROM ads WHERE status = 'online') AS online, (SELECT COUNT(*) FROM ads WHERE created > ?) AS ads24,
          (SELECT COUNT(*) FROM messages WHERE t > ?) AS msgs24`).bind(day, day, day).first();
        const { results: reps } = await db.prepare(`SELECT r.ad_id, COUNT(*) AS n, MAX(r.t) AS last, GROUP_CONCAT(r.reason, ' | ') AS reasons, a.data, a.status, a.user_id, u.name, u.phone
          FROM reports r JOIN ads a ON a.id = r.ad_id JOIN users u ON u.id = a.user_id GROUP BY r.ad_id ORDER BY n DESC, last DESC LIMIT 100`).all();
        return json({ counts: c, reports: reps.map((r) => {
          const d = JSON.parse(r.data); // photo : première photo de l'annonce (vignette) ; status : online / sold
          return { adId: r.ad_id, n: r.n, last: r.last, reasons: (r.reasons || '').replace(/^[ |]+|[ |]+$/g, ''), title: d.title, photo: (d.photos || [])[0] || '', status: r.status || 'online', ownerId: r.user_id, ownerName: r.name, ownerPhone: fmtPhone(r.phone) };
        }) });
      }
      if (parts[1] === 'users' && !parts[2] && method === 'GET') {
        const q = (url.searchParams.get('q') || '').replace(/\D/g, '');
        // tri et filtre : valeurs connues seulement (rien n'est recopié tel quel dans la requête)
        const SORTS = { new: 'u.created DESC', ads: 'ads DESC, u.created DESC', name: 'u.name COLLATE NOCASE ASC' };
        const FILTERS = {
          noads: '(SELECT COUNT(*) FROM ads a WHERE a.user_id = u.id) = 0',
          shop: "COALESCE(u.shop, '') != ''",
          verified: 'COALESCE(u.verified, 0) = 1',
          unverified: 'COALESCE(u.verified, 0) = 0',
          blocked: 'COALESCE(u.blocked, 0) = 1',
          team: "COALESCE(u.role, '') != ''",
        };
        const sort = SORTS[url.searchParams.get('sort')] ? url.searchParams.get('sort') : 'new';
        const f = FILTERS[url.searchParams.get('f')] ? url.searchParams.get('f') : '';
        const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10) || 0);
        // période de création : 1, 7 ou 30 jours (sinon pas de limite)
        const days = ['1', '7', '30'].includes(url.searchParams.get('days')) ? parseInt(url.searchParams.get('days'), 10) : 0;
        const since = days ? Date.now() - days * 86400000 : 0;
        const where = ['u.phone LIKE ?'].concat(f ? [FILTERS[f]] : [], days ? ['u.created >= ?'] : []).join(' AND ');
        const { results } = await db.prepare(`SELECT u.id, u.phone, u.name, u.created, COALESCE(u.blocked, 0) AS blocked, COALESCE(u.role, '') AS role, COALESCE(u.verified, 0) AS verified, (SELECT COUNT(*) FROM ads a WHERE a.user_id = u.id) AS ads
          FROM users u WHERE ${where} ORDER BY ${SORTS[sort]} LIMIT 51 OFFSET ?`).bind(...['%' + q + '%'].concat(days ? [since] : []), offset).all();
        const more = results.length > 50;
        // nombre de comptes pour chaque filtre et chaque période (sur la recherche en cours)
        const cSql = ['COUNT(*) AS n'].concat(Object.keys(FILTERS).map((k) => `SUM(CASE WHEN ${FILTERS[k]} THEN 1 ELSE 0 END) AS ${k}`)).concat([1, 7, 30].map((d) => `SUM(CASE WHEN u.created >= ? THEN 1 ELSE 0 END) AS d${d}`)).join(', ');
        const cr = await db.prepare(`SELECT ${cSql} FROM users u WHERE u.phone LIKE ?`).bind(...[1, 7, 30].map((d) => Date.now() - d * 86400000), '%' + q + '%').first();
        const counts = { '': Number(cr.n || 0) };
        for (const k of Object.keys(FILTERS)) counts[k] = Number(cr[k] || 0);
        for (const d of [1, 7, 30]) counts['d' + d] = Number(cr['d' + d] || 0);
        return json({ more, counts, users: results.slice(0, 50).map((u) => ({ id: u.id, phone: fmtPhone(u.phone), name: u.name, since: u.created, blocked: !!u.blocked, ads: u.ads, role: u.role || '', verified: !!u.verified })) });
      }
      const target = parts[1] === 'users' && parts[2] ? await db.prepare('SELECT * FROM users WHERE id = ?').bind(parts[2]).first() : null;
      // L'administrateur supprime un compte (nettoyage) : jamais le sien ni un autre administrateur
      // L'administrateur supprime la boutique d'un commerçant (le compte et les annonces restent)
      if (target && parts[3] === 'shop' && method === 'DELETE') {
        await db.prepare('UPDATE users SET shop = NULL WHERE id = ?').bind(target.id).run();
        await syncShopAds(db, target.id, null, null);
        return json({ ok: true });
      }
      if (target && method === 'DELETE' && !parts[3]) {
        if (target.id === me.id || isAdmin(env, target)) return fail('forbidden', 403);
        await purgeUser(db, target);
        await waLog(db, 'compte supprimé par l’administrateur : …' + String(target.phone).slice(-2));
        return json({ ok: true });
      }
      if (target && method === 'POST') {
        const b = await readBody(req);
        if (parts[3] === 'shopverify') {
          if (!target.shop) return fail('noshop');
          const sh = JSON.parse(target.shop); sh.verified = !!b.verified;
          const js = JSON.stringify(sh);
          await db.prepare('UPDATE users SET shop = ? WHERE id = ?').bind(js, target.id).run();
          await syncShopAds(db, target.id, null, js);
          return json({ ok: true, verified: sh.verified });
        }
        if (parts[3] === 'verify') {
          const v = b.verified ? 1 : 0;
          await db.prepare('UPDATE users SET verified = ?, verified_by = ? WHERE id = ?').bind(v, v ? 'admin:' + me.id : null, target.id).run();
          return json({ ok: true, verified: !!v });
        }
        if (parts[3] === 'password') {
          const pass = String(b.password || '');
          if (!/^\d{4}$/.test(pass)) return fail('pin_format');
          const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
          await db.batch([
            db.prepare('UPDATE users SET pass_hash = ?, salt = ?, fails = 0, lock_until = 0 WHERE id = ?').bind(await hashPass(pass, salt), salt, target.id),
            db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(target.id),
          ]);
          return json({ ok: true });
        }
        if (parts[3] === 'role') {
          const role = b.role === 'recruiter' ? 'recruiter' : '';
          await db.prepare('UPDATE users SET role = ? WHERE id = ?').bind(role, target.id).run();
          return json({ ok: true, role });
        }
        if (parts[3] === 'block') {
          if (target.id === me.id) return fail('self');
          const v = b.blocked ? 1 : 0;
          const st = [db.prepare('UPDATE users SET blocked = ? WHERE id = ?').bind(v, target.id)];
          if (v) st.push(db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(target.id));
          await db.batch(st);
          return json({ ok: true });
        }
      }
      if (parts[1] === 'reports' && parts[2] && method === 'DELETE') {
        await db.prepare('DELETE FROM reports WHERE ad_id = ?').bind(parts[2]).run();
        return json({ ok: true });
      }
      return fail('not_found', 404);
    }

    // ---------- Envoi d'une vidéo (morceaux de 1,5 Mo, 20 Mo max = 2 minutes allégées) ----------
    if (parts[0] === 'videos') {
      if (!parts[1] && method === 'POST') {
        const b = await readBody(req);
        const size = +b.size || 0, CH = R2 ? 5242880 : 1500000, n = Math.ceil(size / CH);
        if (!size || size > 20000000) return fail('too_big', 413);
        if (!/^video\/(mp4|webm|quicktime)/.test(String(b.mime || ''))) return fail('invalid');
        await dropAbandonedVideos(db).catch(() => {}); // on libère la place des envois abandonnés avant d'en commencer un
        const day = await db.prepare('SELECT COUNT(*) AS n FROM videos WHERE user_id = ? AND created > ?').bind(me.id, Date.now() - 86400000).first();
        if (day && day.n >= 500) return fail('too_many', 429); // 500 envois / 24 h sur le test (les essais ratés comptent aussi)
        const id = uid('v');
        await db.prepare('INSERT INTO videos (id, user_id, mime, size, n, created) VALUES (?, ?, ?, ?, ?, ?)').bind(id, me.id, String(b.mime).split(';')[0], size, n, Date.now()).run();
        if (R2) {
          const up = await R2.createMultipartUpload('v/' + id, { httpMetadata: { contentType: String(b.mime).split(';')[0] } });
          await db.prepare("UPDATE videos SET mpu = ? WHERE id = ?").bind(up.uploadId, id).run();
        }
        return json({ id, chunk: CH, n });
      }
      const v = parts[1] ? await db.prepare('SELECT * FROM videos WHERE id = ?').bind(parts[1]).first() : null;
      if (!v || v.user_id !== me.id) return fail('not_found', 404);
      if (parts[2] !== undefined && method === 'PUT') {
        const idx = +parts[2];
        if (!(idx >= 0 && idx < v.n)) return fail('invalid');
        if (v.mpu && R2) {
          const bytes = new Uint8Array(await req.arrayBuffer());
          if (!bytes.length || bytes.length > 5242880) return fail('invalid');
          const up = R2.resumeMultipartUpload('v/' + v.id, v.mpu);
          const got = await up.uploadPart(idx + 1, bytes);
          const done = JSON.parse(v.parts || '[]').filter((x) => x.partNumber !== idx + 1);
          done.push({ partNumber: idx + 1, etag: got.etag });
          done.sort((a, c) => a.partNumber - c.partNumber);
          if (done.length === v.n) {
            await up.complete(done);
            await db.prepare("UPDATE videos SET n = 0, mpu = '', parts = '[]' WHERE id = ?").bind(v.id).run();
          } else {
            await db.prepare('UPDATE videos SET parts = ? WHERE id = ?').bind(JSON.stringify(done), v.id).run();
          }
          return json({ ok: true });
        }
        const bytes = new Uint8Array(await req.arrayBuffer());
        if (!bytes.length || bytes.length > 1500000) return fail('invalid');
        await db.prepare('INSERT OR REPLACE INTO video_chunks (vid, idx, bytes) VALUES (?, ?, ?)').bind(v.id, idx, bytes.buffer).run();
        // Comptage des morceaux seulement au dernier (évite une requête à chaque morceau : limite de calcul du Worker)
        if (R2 && idx === v.n - 1) { const cnt = await db.prepare('SELECT COUNT(*) AS n FROM video_chunks WHERE vid = ?').bind(v.id).first(); if (cnt && cnt.n === v.n) await videoToR2(db, v); }
        return json({ ok: true });
      }
    }

    // ---------- Reels (vidéos courtes) ----------
    // ---------- Bibliothèque de musique (ajoutée par l'administrateur, écoutée et utilisée par tous) ----------
    if (parts[0] === 'music') {
      if (!parts[1] && method === 'GET') {
        const { results } = await db.prepare("SELECT id, title, artist, licence, audio FROM music_tracks WHERE active = 1 ORDER BY created DESC LIMIT 200").all();
        return json({ tracks: results.map((t) => ({ id: t.id, title: t.title, artist: t.artist, licence: t.licence, url: t.audio })) });
      }
      if (!parts[1] && method === 'POST') {
        if (!isAdmin(env, me)) return fail('forbidden', 403);
        const b = await readBody(req);
        const title = String(b.title || '').trim().slice(0, 80) || 'Sans titre', artist = String(b.artist || '').trim().slice(0, 80);
        const licence = String(b.licence || '').trim().slice(0, 120), proof = String(b.proof || '').trim().slice(0, 300);
        if (!String(b.audio || '').startsWith('data:audio/')) return fail('invalid');
        let audio = '';
        try { audio = (await storeMedia(db, me.id, 'music', b.audio, 2200000)) || ''; } catch { return fail('too_big', 413); }
        if (!audio) return fail('invalid');
        const id = uid('m');
        await db.prepare('INSERT INTO music_tracks (id, title, artist, licence, proof, audio, created, active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)').bind(id, title, artist, licence, proof, audio, Date.now()).run();
        return json({ id });
      }
      if (parts[1] && method === 'DELETE') {
        if (!isAdmin(env, me)) return fail('forbidden', 403);
        await db.prepare('UPDATE music_tracks SET active = 0 WHERE id = ?').bind(parts[1]).run();
        return json({ ok: true });
      }
      return fail('not_found', 404);
    }
    if (parts[0] === 'reels') {
      if (!parts[1] && method === 'GET') {
        const vid = me ? me.id : '';
        const onlyFollow = url.searchParams.get('only') === 'follow' ? 1 : 0;
        const onlySaved = url.searchParams.get('only') === 'saved' ? 1 : 0;
        const before = Math.max(0, Number(url.searchParams.get('before')) || 0);
        const seller = String(url.searchParams.get('seller') || '');
        const qs = String(url.searchParams.get('q') || '').trim().slice(0, 60);
        const like = '%' + qs + '%';
        const { results } = await db.prepare(
          `SELECT r.id, r.user_id, r.poster, r.video_id, r.ad_id, r.caption, r.overlay, r.overlay_size, r.overlay_color, r.overlay_pos, r.draw, r.rotate, r.kind, r.photos, r.overlays, r.durations, r.photo_draw, r.photo_tstyles, r.photo_stickers, r.start_sec, r.dur_sec, r.created, r.views, r.muted, r.speed, r.repeat_on, r.stickers, r.music, r.music_start, r.music_end, r.music_vol, r.music_title, u.name AS seller_name, u.avatar AS seller_avatar, u.verified AS seller_verified,
             (SELECT COUNT(*) FROM reel_likes WHERE reel_id = r.id) AS likes, EXISTS(SELECT 1 FROM reel_likes WHERE reel_id = r.id AND user_id = ?) AS liked,
             (SELECT COUNT(*) FROM reel_comments WHERE reel_id = r.id) AS comments,
             (SELECT COUNT(*) FROM reel_saves WHERE reel_id = r.id) AS saves, EXISTS(SELECT 1 FROM reel_saves WHERE reel_id = r.id AND user_id = ?) AS saved,
             EXISTS(SELECT 1 FROM follows WHERE follower_id = ? AND target_id = r.user_id) AS followed
           FROM reels r LEFT JOIN videos v ON v.id = r.video_id JOIN users u ON u.id = r.user_id
           WHERE r.status = 'live' AND (r.visible_until IS NULL OR r.visible_until > ?) AND (r.kind = 'photos' OR v.id IS NOT NULL)
             AND r.user_id NOT IN (SELECT target_id FROM blocks WHERE user_id = ?)
             AND r.user_id NOT IN (SELECT user_id FROM blocks WHERE target_id = ?)
             AND (r.audience IS NULL OR r.audience <> 'followers' OR r.user_id = ? OR EXISTS(SELECT 1 FROM follows WHERE follower_id = ? AND target_id = r.user_id))
             AND (? = 0 OR r.user_id IN (SELECT target_id FROM follows WHERE follower_id = ?))
             AND (? = 0 OR EXISTS(SELECT 1 FROM reel_saves WHERE reel_id = r.id AND user_id = ?))
             AND (? = '' OR r.user_id = ?)
             AND (? = '' OR r.caption LIKE ? OR u.name LIKE ?)
             AND (? = 0 OR r.created < ?)
           ORDER BY r.created DESC LIMIT 30`).bind(vid, vid, vid, Date.now(), vid, vid, vid, vid, onlyFollow, vid, onlySaved, vid, seller, seller, qs, like, like, before, before).all();
        return json({ reels: results.map((r) => ({
          id: r.id, created: r.created, views: r.views || 0, poster: r.poster || '', kind: r.kind || 'video', video: r.kind === 'photos' ? null : '/api/videos/' + r.video_id, photos: JSON.parse(r.photos || '[]'), overlays: JSON.parse(r.overlays || '[]'), durations: JSON.parse(r.durations || '[]'), photoDraw: JSON.parse(r.photo_draw || '[]'), photoTstyles: JSON.parse(r.photo_tstyles || '[]'), photoStickers: JSON.parse(r.photo_stickers || '[]'), muted: !!r.muted, speed: r.speed || 1, repeat: r.repeat_on !== 0, stickers: JSON.parse(r.stickers || '[]'), music: r.music || '', musicStart: r.music_start || 0,
          musicEnd: r.music_end || 0, musicVol: r.music_vol == null ? 1 : r.music_vol, musicTitle: r.music_title || '', overlayPos: r.overlay_pos ? JSON.parse(r.overlay_pos) : null, draw: r.draw ? JSON.parse(r.draw) : null, caption: r.caption, overlay: r.overlay || '', overlaySize: r.overlay_size || 1, overlayColor: r.overlay_color || '#ffffff', rotate: r.rotate || 0, start: r.start_sec, likes: r.likes, comments: r.comments, liked: !!r.liked, saves: r.saves, saved: !!r.saved, followed: !!r.followed, dur: r.dur_sec,
          adId: r.ad_id, mine: r.user_id === vid, seller: { id: r.user_id, name: r.seller_name, avatar: r.seller_avatar, verified: !!r.seller_verified },
        })) });
      }
      if (!parts[1] && method === 'POST') {
        const b = await readBody(req);
        const isPhotos = b.kind === 'photos';
        let videoId = '', dur = Math.round(+b.dur_sec || 0), start = Math.max(0, Math.round(+b.start_sec || 0));
        let photos = [], overlays = [];
        let durs = [], pDraw = [], pStk = [];
        if (isPhotos) {
          // 1 à 10 photos (déjà envoyées par /api/media), 6 secondes chacune
          photos = Array.isArray(b.photos) ? b.photos.map(String).filter((u) => /^\/api\/media\/\w+$/.test(u)).slice(0, 10) : [];
          if (!photos.length) return fail('invalid');
          const ids = photos.map((u) => u.split('/').pop());
          const mine = await db.prepare(`SELECT COUNT(*) AS n FROM media WHERE user_id = ? AND id IN (${ids.map(() => '?').join(',')})`).bind(me.id, ...ids).first();
          if (!mine || mine.n !== ids.length) return fail('invalid');
          await db.prepare(`UPDATE media SET ad_id = 'reel' WHERE user_id = ? AND id IN (${ids.map(() => '?').join(',')})`).bind(me.id, ...ids).run();
          overlays = (Array.isArray(b.overlays) ? b.overlays : []).slice(0, photos.length).map((t) => String(t || '').trim().slice(0, 120));
          // Diaporama : durée par photo (2, 3, 4 ou 6 s), tracés et autocollants par photo
          const cl = (v) => Math.min(1, Math.max(0, +v || 0));
          durs = photos.map((_, i) => { const d = +(Array.isArray(b.durations) ? b.durations[i] : 0); return [2, 3, 4, 6].includes(d) ? d : 3; });
          pDraw = photos.map((_, i) => {
            const l = Array.isArray(b.photo_draw) && Array.isArray(b.photo_draw[i]) ? b.photo_draw[i] : [];
            return l.slice(0, 40).map((st) => ({
              c: String((st && st.c) || '#ffffff').slice(0, 9),
              w: Math.min(0.03, Math.max(0.003, +(st && st.w) || 0.012)),
              p: (Array.isArray(st && st.p) ? st.p.slice(0, 600) : []).map((q) => [cl(q[0]), cl(q[1])]),
            })).filter((st) => st.p.length > 1);
          });
          if (JSON.stringify(pDraw).length > 200000) pDraw = photos.map(() => []);
          pStk = photos.map((_, i) => {
            const l = Array.isArray(b.photo_stickers) && Array.isArray(b.photo_stickers[i]) ? b.photo_stickers[i] : [];
            return l.slice(0, 5).map((t) => {
              const k = String((t && t.u) || '').indexOf('/api/media/');
              if (k < 0) return null;
              return { u: String(t.u).slice(k, k + 80), x: cl(t.x), y: cl(t.y), s: Math.min(0.8, Math.max(0.1, +(t && t.s) || 0.35)) };
            }).filter(Boolean);
          });
          const stkIds = pStk.flat().map((t) => t.u.split('/').pop());
          if (stkIds.length) await db.prepare(`UPDATE media SET ad_id = 'reel' WHERE user_id = ? AND id IN (${stkIds.map(() => '?').join(',')})`).bind(me.id, ...stkIds).run();
          dur = durs.reduce((a, d) => a + d, 0); start = 0;
        } else {
          const v = await db.prepare('SELECT id, user_id, ad_id FROM videos WHERE id = ?').bind(String(b.video_id || '')).first();
          if (!v || v.user_id !== me.id || v.ad_id) return fail('invalid');
          const used = await db.prepare('SELECT 1 FROM reels WHERE video_id = ?').bind(v.id).first();
          if (used) return fail('invalid');
          videoId = v.id;
        }
        if (dur < 1 || dur > 60) return fail('invalid_duration');
        const caption = String(b.caption || '').trim().slice(0, 200);
        const overlay = String(b.overlay || '').trim().slice(0, 120);
        const op = b.overlay_pos;
        const opos = op && Number.isFinite(+op.x) && Number.isFinite(+op.y) ? JSON.stringify({ x: Math.min(1, Math.max(0, +op.x)), y: Math.min(1, Math.max(0, +op.y)) }) : '';
        const clamp01 = (v) => Math.min(1, Math.max(0, +v || 0));
        let drw = '';
        if (Array.isArray(b.draw) && b.draw.length) {
          const strokes = b.draw.slice(0, 80).map((st) => ({
            c: String(st.c || '#ffffff').slice(0, 9),
            w: Math.min(0.03, Math.max(0.003, +st.w || 0.012)),
            p: (Array.isArray(st.p) ? st.p.slice(0, 600) : []).map((q) => [clamp01(q[0]), clamp01(q[1])]),
          })).filter((st) => st.p.length > 1);
          const txt = JSON.stringify(strokes);
          if (txt.length <= 60000) drw = txt;
        }
        const rotate = [0, 90, 180, 270].includes(+b.rotate) ? +b.rotate : 0;
        const osize = Math.min(2.2, Math.max(0.6, +b.overlay_size || 1)); // taille du texte (× 28 px dans l'éditeur)
        const ocol = /^#[0-9a-fA-F]{6}$/.test(String(b.overlay_color || '')) ? String(b.overlay_color) : '#ffffff'; // couleur du texte
        const muted = b.muted ? 1 : 0;
        const speed = [0.5, 1, 2].includes(+b.speed) ? +b.speed : 1;
        const repeatOn = b.repeat === false || b.repeat === 0 || b.repeat === '0' ? 0 : 1;
        const stickers = (Array.isArray(b.stickers) ? b.stickers : []).slice(0, 5).map((t) => {
          const i = String((t && t.u) || '').indexOf('/api/media/');
          if (i < 0) return null;
          return { u: String(t.u).slice(i, i + 80), x: clamp01(t.x), y: clamp01(t.y), s: Math.min(0.8, Math.max(0.1, +t.s || 0.35)) };
        }).filter(Boolean);
        const stk = JSON.stringify(stickers);
        let music = '';
        if (String(b.music || '').startsWith('data:audio/')) {
          try { music = await storeMedia(db, me.id, 'reel', b.music, 2200000) || ''; } catch { return fail('too_big', 413); }
          if (!music) return fail('invalid');
        }
        let musicTitle = '';
        if (b.music_id) {
          const mt = await db.prepare('SELECT audio, title FROM music_tracks WHERE id = ? AND active = 1').bind(String(b.music_id)).first();
          if (!mt) return fail('invalid');
          music = mt.audio; musicTitle = mt.title;
        }
        const mStart = Math.max(0, Math.round(+b.music_start || 0));
        const mEnd = Math.max(0, Math.round(+b.music_end || 0));
        const mVol = b.music_vol === undefined ? 1 : Math.min(1, Math.max(0, +b.music_vol || 0));
        const adId = b.ad_id ? String(b.ad_id) : null;
        if (adId) { const ad = await db.prepare('SELECT user_id FROM ads WHERE id = ?').bind(adId).first(); if (!ad || ad.user_id !== me.id) return fail('invalid'); }
        const dursTxt = JSON.stringify(durs), pDrawTxt = JSON.stringify(pDraw), pStkTxt = JSON.stringify(pStk);
        const span = { '24h': 86400000, '7j': 7 * 86400000 }[b.visible];
        const audience = b.audience === 'followers' ? 'followers' : 'all';
        const id = uid('r');
        await db.prepare('INSERT INTO reels (durations, photo_draw, photo_stickers, id, user_id, video_id, ad_id, caption, overlay, overlay_pos, draw, rotate, kind, photos, overlays, start_sec, dur_sec, visible_until, status, views, created, overlay_size, overlay_color, muted, speed, repeat_on, stickers, music, music_start, music_end, music_vol, music_title, audience) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(dursTxt, pDrawTxt, pStkTxt, id, me.id, videoId, adId, caption, overlay, opos, drw, rotate, isPhotos ? 'photos' : 'video', JSON.stringify(photos), JSON.stringify(overlays), start, dur, span ? Date.now() + span : null, 'live', Date.now(), osize, ocol, muted, speed, repeatOn, stk, music, mStart, mEnd, mVol, musicTitle, audience).run();
        if (isPhotos) {
          // Réglages du texte de chaque photo (position, police, couleur, alignement, fond), comme dans l'éditeur
          const tst = photos.map((_, i) => {
            const t = Array.isArray(b.photo_tstyles) && b.photo_tstyles[i] ? b.photo_tstyles[i] : {};
            const tp = t.tpos || {};
            return {
              tpos: { x: Math.min(1, Math.max(0, +tp.x || 0)), y: Math.min(1, Math.max(0, +tp.y || 0)), s: Math.min(2, Math.max(0.5, +tp.s || 1)) },
              tfont: String(t.tfont || '').slice(0, 30),
              tcolor: /^#[0-9a-fA-F]{6}$/.test(String(t.tcolor || '')) ? String(t.tcolor) : '#ffffff',
              talign: ['left', 'center', 'right'].includes(t.talign) ? t.talign : 'center',
              tbg: !!t.tbg,
            };
          });
          await db.prepare('UPDATE reels SET photo_tstyles = ? WHERE id = ?').bind(JSON.stringify(tst), id).run();
        }
        const poster = String(b.poster || '');
        if (/^\/api\/media\/[\w-]+$/.test(poster)) { await db.prepare('UPDATE reels SET poster = ? WHERE id = ?').bind(poster, id).run(); await keepPoster(db, poster, me.id); }
        later(reelPush(db, me.id, id)); // cloche : prévenir les abonnés qui ont activé la cloche, après la réponse
        return json({ id });
      }
      if (parts[1] && parts[2] === 'comments' && !parts[3] && method === 'GET') {
        const r = await db.prepare('SELECT id FROM reels WHERE id = ?').bind(parts[1]).first();
        if (!r) return fail('not_found', 404);
        const { results: cs } = await db.prepare(
          `SELECT c.id, c.user_id, c.text, c.created, u.name AS name, u.avatar AS avatar FROM reel_comments c JOIN users u ON u.id = c.user_id
           WHERE c.reel_id = ? AND c.user_id NOT IN (SELECT target_id FROM blocks WHERE user_id = ?) AND c.user_id NOT IN (SELECT user_id FROM blocks WHERE target_id = ?)
           ORDER BY c.created DESC LIMIT 100`).bind(r.id, me.id, me.id).all();
        return json({ comments: cs.map((c) => ({ id: c.id, text: c.text, created: c.created, mine: c.user_id === me.id, user: { id: c.user_id, name: c.name, avatar: c.avatar } })) });
      }
      if (parts[1] && parts[2] === 'comments' && !parts[3] && method === 'POST') {
        const r = await db.prepare('SELECT id FROM reels WHERE id = ?').bind(parts[1]).first();
        if (!r) return fail('not_found', 404);
        const b = await readBody(req);
        const text = String(b.text || '').trim().slice(0, 300);
        if (!text) return fail('invalid');
        const id = uid('c');
        await db.prepare('INSERT INTO reel_comments (id, reel_id, user_id, text, created) VALUES (?, ?, ?, ?, ?)').bind(id, r.id, me.id, text, Date.now()).run();
        return json({ id });
      }
      if (parts[1] && parts[2] === 'comments' && parts[3] && method === 'DELETE') {
        // supprimé par son auteur ou par le vendeur du reel
        const c = await db.prepare('SELECT c.id, c.user_id, r.user_id AS owner FROM reel_comments c JOIN reels r ON r.id = c.reel_id WHERE c.id = ? AND c.reel_id = ?').bind(parts[3], parts[1]).first();
        if (!c || (c.user_id !== me.id && c.owner !== me.id)) return fail('not_found', 404);
        await db.prepare('DELETE FROM reel_comments WHERE id = ?').bind(c.id).run();
        return json({ ok: true });
      }
      if (parts[1] && parts[2] === 'view' && method === 'POST') {
        // une vue par personne, par reel et par jour : les relectures ne comptent pas en plus
        if (!me) return fail('auth', 401);
        const r = await db.prepare("SELECT id FROM reels WHERE id = ? AND status = 'live'").bind(parts[1]).first();
        if (!r) return fail('not_found', 404);
        const day = new Date().toISOString().slice(0, 10);
        const ins = await db.prepare('INSERT OR IGNORE INTO reel_views (reel_id, user_id, day) VALUES (?, ?, ?)').bind(r.id, me.id, day).run();
        if (ins.meta && ins.meta.changes) await db.prepare('UPDATE reels SET views = COALESCE(views, 0) + 1 WHERE id = ?').bind(r.id).run();
        return json({ ok: true });
      }
      if (parts[1] && (parts[2] === 'like' || parts[2] === 'save') && method === 'POST') {
        const r = await db.prepare('SELECT id FROM reels WHERE id = ?').bind(parts[1]).first();
        if (!r) return fail('not_found', 404);
        const b = await readBody(req);
        const table = parts[2] === 'like' ? 'reel_likes' : 'reel_saves';
        if (b.on) await db.prepare(`INSERT OR IGNORE INTO ${table} (reel_id, user_id) VALUES (?, ?)`).bind(r.id, me.id).run();
        else await db.prepare(`DELETE FROM ${table} WHERE reel_id = ? AND user_id = ?`).bind(r.id, me.id).run();
        return json({ ok: true });
      }
      if (parts[1] && parts[2] === 'poster' && method === 'POST') {
        const r = await db.prepare('SELECT id, user_id FROM reels WHERE id = ?').bind(parts[1]).first();
        if (!r) return fail('not_found', 404);
        if (r.user_id !== me.id) return fail('forbidden', 403);
        const b = await readBody(req);
        const poster = String(b.poster || '');
        if (!/^\/api\/media\/[\w-]+$/.test(poster)) return fail('bad_image');
        await db.prepare('UPDATE reels SET poster = ? WHERE id = ?').bind(poster, r.id).run();
        await keepPoster(db, poster, me.id);
        return json({ ok: true });
      }
      if (parts[1] && parts[2] === 'report' && method === 'POST') {
        const r = await db.prepare('SELECT id FROM reels WHERE id = ?').bind(parts[1]).first();
        if (!r) return fail('not_found', 404);
        const b = await readBody(req);
        await db.prepare('INSERT OR IGNORE INTO reel_reports (reel_id, reporter_id, reason, t) VALUES (?, ?, ?, ?)').bind(r.id, me.id, String(b.reason || '').slice(0, 200), Date.now()).run();
        const c = await db.prepare('SELECT COUNT(*) AS n FROM reel_reports WHERE reel_id = ?').bind(r.id).first();
        if (c && c.n >= 3) await db.prepare("UPDATE reels SET status = 'hidden' WHERE id = ?").bind(r.id).run();
        return json({ ok: true });
      }
      // Modification après publication : description, annonce liée, durée (seulement pour le propriétaire)
      if (parts[1] && !parts[2] && method === 'PUT') {
        const r = await db.prepare('SELECT id, user_id, created FROM reels WHERE id = ?').bind(parts[1]).first();
        if (!r || r.user_id !== me.id) return fail('not_found', 404);
        const b = await readBody(req);
        const caption = String(b.caption || '').trim().slice(0, 200);
        const adId = b.ad_id ? String(b.ad_id) : null;
        if (adId) { const ad = await db.prepare('SELECT user_id FROM ads WHERE id = ?').bind(adId).first(); if (!ad || ad.user_id !== me.id) return fail('invalid'); }
        // Durée : sans choix, on garde la durée d'origine ; '24h' / '7j' se comptent depuis la publication ; 'toujours' enlève la limite
        const span = { '24h': 86400000, '7j': 7 * 86400000 }[b.visible];
        let until;
        if (b.visible === 'toujours') until = null;
        else if (span) until = r.created + span;
        if (until === undefined) await db.prepare('UPDATE reels SET caption = ?, ad_id = ? WHERE id = ?').bind(caption, adId, r.id).run();
        else await db.prepare('UPDATE reels SET caption = ?, ad_id = ?, visible_until = ? WHERE id = ?').bind(caption, adId, until, r.id).run();
        return json({ ok: true, caption, adId });
      }
      if (parts[1] && !parts[2] && method === 'DELETE') {
        const r = await db.prepare('SELECT id, video_id, user_id FROM reels WHERE id = ?').bind(parts[1]).first();
        if (!r || r.user_id !== me.id) return fail('not_found', 404);
        const full = await db.prepare('SELECT kind, photos FROM reels WHERE id = ?').bind(r.id).first();
        await db.batch([db.prepare('DELETE FROM reel_reports WHERE reel_id = ?').bind(r.id), db.prepare('DELETE FROM reel_likes WHERE reel_id = ?').bind(r.id), db.prepare('DELETE FROM reel_saves WHERE reel_id = ?').bind(r.id), db.prepare('DELETE FROM reel_comments WHERE reel_id = ?').bind(r.id), db.prepare('DELETE FROM reels WHERE id = ?').bind(r.id)]);
        if (full && full.kind === 'photos') await dropMedia(db, JSON.parse(full.photos || '[]').map((u) => u.split('/').pop()));
        else await dropVideo(db, '/api/videos/' + r.video_id);
        return json({ ok: true });
      }
      return fail('not_found', 404);
    }

    // ---------- Messagerie ----------
    // Envoi d'une photo dès qu'elle est ajoutée au formulaire (la publication est ensuite presque instantanée)
    if (parts[0] === 'media' && !parts[1] && method === 'POST') {
      const n = await db.prepare("SELECT COUNT(*) AS n FROM media WHERE user_id = ? AND ad_id = 'tmp' AND created > ?").bind(me.id, Date.now() - 86400000).first();
      if (n && n.n >= 300) return fail('limit', 429);
      const b = await readBody(req);
      if (!/^data:image\//.test(String(b.img || ''))) return fail('bad_image');
      // ad_id = 'tmp' : photo en attente de publication (supprimée par le nettoyage de nuit si l'annonce n'est jamais publiée)
      const url = await storeMedia(db, me.id, 'tmp', b.img, 1500000);
      if (!url) return fail('bad_image');
      return json({ url });
    }
    if (parts[0] === 'convs') {
      if (!parts[1] && method === 'GET') {
        const { results: cs } = await db.prepare(
          `SELECT c.*, ub.name AS buyer_name, us.name AS seller_name, ub.created AS buyer_created, us.created AS seller_created, ub.city AS buyer_city, us.city AS seller_city, ub.avatar AS buyer_avatar, us.avatar AS seller_avatar, ub.id AS bid, us.id AS sid, json_extract(a.data, '$.photos[0]') AS ad_photo, json_extract(a.data, '$.title') AS ad_title, json_extract(a.data, '$.desc') AS ad_desc FROM convs c JOIN users ub ON ub.id = c.buyer_id JOIN users us ON us.id = c.seller_id LEFT JOIN ads a ON a.id = c.ad_id
           WHERE c.buyer_id = ? OR c.seller_id = ? ORDER BY c.updated DESC LIMIT 200`).bind(me.id, me.id).all();
        if (!cs.length) return json({ convs: [] });
        const ids = cs.map((c) => c.id);
        const { results: ms } = await db.prepare(`SELECT * FROM messages WHERE conv_id IN (${ids.map(() => '?').join(',')}) ORDER BY t`).bind(...ids).all();
        const withMsg = new Set(ms.map((m) => m.conv_id));
        const { results: bl } = await db.prepare('SELECT target_id FROM blocks WHERE user_id = ?').bind(me.id).all();
        const myBlocks = new Set(bl.map((x) => x.target_id));
        // une conversation n'existe pour le vendeur (et dans la liste) qu'après le 1er message envoyé
        return json({ convs: cs.filter((c) => withMsg.has(c.id)).map((c) => {
          const buyer = c.buyer_id === me.id, read = buyer ? c.buyer_read : c.seller_read;
          const msgs = ms.filter((m) => m.conv_id === c.id).map((m) => ({ id: m.id, me: m.sender_id === me.id, txt: m.txt, t: m.t, img: m.img || '', voice: m.voice || '' }));
          return { id: c.id, adId: c.ad_id, adPhoto: c.ad_photo || '', adTitle: c.ad_title || '', adDesc: c.ad_desc || '', title: c.title, seller: buyer ? c.seller_name : c.buyer_name, otherSince: buyer ? c.seller_created : c.buyer_created, otherCity: (buyer ? c.seller_city : c.buyer_city) || '', otherRead: buyer ? c.seller_read : c.buyer_read, otherId: buyer ? c.seller_id : c.buyer_id, otherAvatar: (buyer ? c.seller_avatar : c.buyer_avatar) || '', buyer, updated: c.updated, iBlocked: myBlocks.has(buyer ? c.seller_id : c.buyer_id), msgs, unread: msgs.filter((m) => !m.me && m.t > read).length };
        }) });
      }
      if (!parts[1] && method === 'POST') {
        const b = await readBody(req);
        const ad = await db.prepare('SELECT * FROM ads WHERE id = ?').bind(String(b.adId || '')).first();
        if (!ad) return fail('not_found', 404);
        if (ad.user_id === me.id) return fail('own_ad');
        if (await isBlocked(db, me.id, ad.user_id)) return fail('blocked_user', 403);
        let c = await db.prepare('SELECT id FROM convs WHERE ad_id = ? AND buyer_id = ?').bind(ad.id, me.id).first();
        if (!c) {
          c = { id: uid('c') };
          await db.prepare('INSERT INTO convs (id, ad_id, buyer_id, seller_id, title, updated, buyer_read) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(c.id, ad.id, me.id, ad.user_id, JSON.parse(ad.data).title, Date.now(), Date.now()).run();
        }
        return json({ id: c.id });
      }
      const c = parts[1] ? await db.prepare('SELECT * FROM convs WHERE id = ?').bind(parts[1]).first() : null;
      if (!c || (c.buyer_id !== me.id && c.seller_id !== me.id)) return fail('not_found', 404);
      const col = c.buyer_id === me.id ? 'buyer_read' : 'seller_read';
      if (parts[2] === 'messages' && method === 'POST') {
        if (await isBlocked(db, c.buyer_id, c.seller_id)) return fail('blocked_user', 403);
        const b = await readBody(req);
        const txt = String(b.txt || '').trim().slice(0, 500);
        let img = null, voice = null;
        if (b.img) img = await storeMedia(db, me.id, null, b.img, 1500000);
        // message vocal : audio enregistré sur le téléphone (1 minute max, environ 1,5 Mo)
        if (b.voice) {
          if (!/^data:audio\//.test(String(b.voice))) return fail('bad_voice');
          voice = await storeMedia(db, me.id, null, b.voice, 1500000);
        }
        if (!txt && !img && !voice) return fail('empty');
        const t = Date.now();
        const [ins] = await db.batch([
          db.prepare('INSERT INTO messages (conv_id, sender_id, txt, t, img, voice) VALUES (?, ?, ?, ?, ?, ?)').bind(c.id, me.id, txt, t, img, voice),
          db.prepare(`UPDATE convs SET updated = ?, ${col} = ? WHERE id = ?`).bind(t, t, c.id),
        ]);
        const mid = ins?.meta?.last_row_id ?? null;
        if (c.buyer_id === me.id) {
          try { await db.prepare('INSERT OR IGNORE INTO ad_contacts (ad_id, user_id, kind, t) VALUES (?, ?, ?, ?)').bind(c.ad_id, me.id, 'msg', t).run(); } catch (e) { /* ignore */ }
        }
        // notification sur le téléphone de l'autre personne (si elle a l'application)
        later(pushTo(db, [c.buyer_id === me.id ? c.seller_id : c.buyer_id], (r) => ({
          title: (me.name + ' · ' + (c.title || '')).slice(0, 80),
          body: (txt || (voice ? (r.lang === 'fr' ? '🎤 Message vocal' : '🎤 رسالة صوتية') : (r.lang === 'fr' ? '📷 Photo' : '📷 صورة'))).slice(0, 150),
          data: { type: 'msg', conv: c.id },
        })));
        return json({ ok: true, id: mid, t, img, voice });
      }
      // Supprimer un message que l'on a envoyé, texte, photo ou vocal (disparaît aussi chez l'autre personne)
      if (parts[2] === 'messages' && parts[3] && method === 'DELETE') {
        const m = await db.prepare('SELECT * FROM messages WHERE id = ? AND conv_id = ?').bind(Number(parts[3]), c.id).first();
        if (!m) return fail('not_found', 404);
        if (m.sender_id !== me.id) return fail('forbidden', 403);
        await db.prepare('DELETE FROM messages WHERE id = ?').bind(m.id).run();
        return json({ ok: true });
      }
      // Signaler la personne de cette conversation (arrive dans les signalements de l'administrateur)
      if (parts[2] === 'report' && method === 'POST') {
        const b = await readBody(req);
        const other = c.buyer_id === me.id ? c.seller_id : c.buyer_id;
        await db.prepare('INSERT INTO reports (ad_id, reporter_id, reason, t) VALUES (?, ?, ?, ?)').bind(c.ad_id, me.id, ('[messagerie] utilisateur ' + other + ' : ' + String(b.reason || '')).slice(0, 300), Date.now()).run();
        return json({ ok: true });
      }
      if (parts[2] === 'read' && method === 'POST') {
        await db.prepare(`UPDATE convs SET ${col} = ? WHERE id = ?`).bind(Date.now(), c.id).run();
        return json({ ok: true });
      }
    }

    return fail('not_found', 404);
  } catch (e) {
    if (e && e.message === 'too_big') return fail('too_big', 413);
    console.error('ERREUR SERVEUR', e && (e.stack || e.message || e)); // diagnostic : visible dans wrangler tail
    return fail('server', 500);
  }
}
