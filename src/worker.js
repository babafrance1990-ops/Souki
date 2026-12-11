// Point d'entrée Cloudflare Worker : /api/* → serveur Bi3li, le reste → fichiers du dossier public/.
// Pour un lien d'annonce (/?annonce=ID), on ajoute l'aperçu (photo, titre, prix) affiché par WhatsApp.
import { onRequest, cleanupTmp } from './api.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Taille d'une photo (JPEG, PNG, WebP) lue dans ses premiers octets : Facebook n'affiche la photo
// de l'aperçu dès le 1er partage que si og:image:width / og:image:height sont donnés
function imgSize(b) {
  try {
    if (b[0] === 0x89 && b[1] === 0x50) return { w: (b[16] << 24 | b[17] << 16 | b[18] << 8 | b[19]) >>> 0, h: (b[20] << 24 | b[21] << 16 | b[22] << 8 | b[23]) >>> 0 };
    if (b[0] === 0x52 && b[8] === 0x57) { // WebP
      const f = String.fromCharCode(b[12], b[13], b[14], b[15]);
      if (f === 'VP8 ') return { w: (b[26] | b[27] << 8) & 0x3fff, h: (b[28] | b[29] << 8) & 0x3fff };
      if (f === 'VP8L') { const v = b[21] | b[22] << 8 | b[23] << 16 | b[24] << 24; return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
      if (f === 'VP8X') return { w: 1 + (b[24] | b[25] << 8 | b[26] << 16), h: 1 + (b[27] | b[28] << 8 | b[29] << 16) };
    }
    if (b[0] === 0xff && b[1] === 0xd8) { // JPEG : on cherche le bloc SOF
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: b[i + 5] << 8 | b[i + 6], w: b[i + 7] << 8 | b[i + 8] };
        i += 2 + (b[i + 2] << 8 | b[i + 3]);
      }
    }
  } catch (e) { /* ignore */ }
  return null;
}

async function mediaInfo(env, path) {
  const id = (/^\/api\/media\/([\w-]+)/.exec(path || '') || [])[1];
  if (!id || !env.MEDIA) return null;
  try {
    const row = await env.DB.prepare('SELECT mime FROM media WHERE id = ?').bind(id).first();
    const o = await env.MEDIA.get('m/' + id, { range: { offset: 0, length: 65536 } });
    if (!o) return row ? { mime: row.mime } : null;
    const b = new Uint8Array(await o.arrayBuffer());
    return { mime: (row && row.mime) || '', ...(imgSize(b) || {}) };
  } catch (e) { return null; }
}

async function withAdPreview(request, env, url, id) {
  const res = await env.ASSETS.fetch(new Request(url.origin + '/', request));
  try {
    const row = await env.DB.prepare('SELECT data FROM ads WHERE id = ?').bind(id).first();
    if (!row) return res;
    const a = JSON.parse(row.data);
    const old = a.punit === 'old';
    const price = new Intl.NumberFormat('fr-FR').format(old ? (a.priceOld || (a.price || 0) * 10) : (a.price || 0)).replace(/\u202f|\u00a0/g, '\u00a0') + (old ? '\u00a0UM (anciennes ouguiyas)' : '\u00a0MRU');
    // Titre arabe + prix : isolat gauche-droite (⁦…⁩) + marques LRM, sinon WhatsApp affiche « MRU 000 300 »
    const priceLtr = '\u2066\u200e' + price + '\u200e\u2069';
    const img = a.photos && a.photos[0] ? url.origin + a.photos[0] : url.origin + '/icon-512.png';
    const mi = a.photos && a.photos[0] ? await mediaInfo(env, a.photos[0]) : null;
    const place = [a.hood, a.city].filter(Boolean).join(', ');
    // Nom de Bi3li en tête de l'aperçu (Facebook, WhatsApp) : chaque partage fait connaître le site
    const desc = ['بيعلي – موقع الإعلانات في موريتانيا', place, String(a.desc || '').trim().slice(0, 120)].filter(Boolean).join(' · ');
    const tags = '<meta property="og:type" content="website"><meta property="og:site_name" content="Bi3li">' +
      '<meta property="og:title" content="' + esc((a.trip && /[\u0600-\u06FF]/.test(a.title || '') ? String(a.title).replace(/→/g, '←') : a.title) + ' – ' + priceLtr) + '">' +
      '<meta property="og:description" content="' + esc(desc) + '">' +
      '<meta property="og:image" content="' + esc(img) + '">' +
      (mi && mi.mime ? '<meta property="og:image:type" content="' + esc(mi.mime) + '">' : '') +
      (mi && mi.w && mi.h ? '<meta property="og:image:width" content="' + mi.w + '"><meta property="og:image:height" content="' + mi.h + '">' : '') +
      '<meta property="og:url" content="' + esc(url.href) + '">' +
      '<meta name="twitter:card" content="summary_large_image">';
    const html = (await res.text()).replace(/<!--og-->[\s\S]*?<!--\/og-->/, tags);
    return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (e) {
    return res;
  }
}

async function withShopPreview(request, env, url, slug) {
  const res = await env.ASSETS.fetch(new Request(url.origin + '/', request));
  try {
    const u = await env.DB.prepare('SELECT shop, avatar, (SELECT COUNT(*) FROM ads a WHERE a.user_id = users.id AND a.status = \'online\') AS n FROM users WHERE instr(shop, ?) > 0')
      .bind('"slug":"' + String(slug).replace(/["%_]/g, '').slice(0, 60) + '"').first(); // instr : noms arabes longs
    if (!u) return res;
    const sh = JSON.parse(u.shop);
    const img = u.avatar ? url.origin + u.avatar : url.origin + '/icon-512.png';
    const desc = [sh.market, sh.desc, u.n + ' produits sur Bi3li'].filter(Boolean).join(' · ').slice(0, 200);
    const tags = '<meta property="og:type" content="website"><meta property="og:site_name" content="Bi3li">' +
      '<meta property="og:title" content="' + esc(sh.name + (sh.verified ? ' ✓' : '') + ' – Boutique Bi3li') + '">' +
      '<meta property="og:description" content="' + esc(desc) + '">' +
      '<meta property="og:image" content="' + esc(img) + '">' +
      '<meta property="og:url" content="' + esc(url.href) + '">';
    const html = (await res.text()).replace(/<!--og-->[\s\S]*?<!--\/og-->/, tags);
    return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (e) {
    return res;
  }
}

// lien entre le site et l'application Android (Google Play) : enlève la barre d'adresse dans l'appli
const ASSETLINKS = [{
  relation: ['delegate_permission/common.handle_all_urls'],
  target: {
    namespace: 'android_app',
    package_name: 'net.bi3li.twa',
    sha256_cert_fingerprints: ['79:7F:E6:FB:0D:8B:C5:78:B9:BD:2C:DE:12:10:A7:EB:B1:E8:F6:F6:0F:B1:C1:9A:96:DF:F6:E9:EF:F5:35:53'],
  },
}];

export default {
  // chaque nuit : suppression des photos de dépôts abandonnés (voir cleanupTmp)
  async scheduled(event, env, ctx) {
    ctx.waitUntil(cleanupTmp(env).catch(() => 0));
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return onRequest({ request, env, ctx });
    if (url.pathname === '/.well-known/assetlinks.json')
      return new Response(JSON.stringify(ASSETLINKS, null, 2), { headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=3600' } });
    // Liens courts à partager : bi3li.net/app (bonne boutique selon le téléphone) et bi3li.net/ios (App Store)
    // (le lien App Store complet contient le nom arabe codé en %D8%A8…, illisible quand on le partage)
    if (url.pathname === '/ios' || url.pathname === '/iphone') return Response.redirect('https://apps.apple.com/app/id6841390327', 302);
    if (url.pathname === '/app' || url.pathname === '/telecharger') {
      const ua = request.headers.get('user-agent') || '';
      if (/iPhone|iPad|iPod|Macintosh/i.test(ua)) return Response.redirect('https://apps.apple.com/app/id6841390327', 302);
      // Android : Play Store quand l'appli sera publiée (accès production attendu vers le 19/12/2026) ; en attendant, le site
      if (/Android/i.test(ua) && env.PLAY_LIVE === '1') return Response.redirect('https://play.google.com/store/apps/details?id=' + (env.ANDROID_PKG || 'net.bi3li.twa'), 302);
      return Response.redirect('https://bi3li.net/', 302);
    }
    const id = url.searchParams.get('annonce');
    if (url.pathname === '/' && id) return withAdPreview(request, env, url, id);
    const b = url.searchParams.get('b');
    if (url.pathname === '/' && b) return withShopPreview(request, env, url, b);
    return env.ASSETS.fetch(request);
  },
};
