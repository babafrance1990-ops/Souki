-- Reels fictifs pour la base de TEST (souki-test) : copies d'un reel de test existant.
-- Ils réutilisent la même vidéo : utile pour tester le nombre et la fluidité, pas le poids réel des vidéos.
-- Ne jamais lancer sur la base de production (souki-db).
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 200),
base AS (SELECT * FROM reels WHERE status = 'live' ORDER BY created DESC LIMIT 1)
INSERT INTO reels (id, user_id, video_id, ad_id, caption, start_sec, dur_sec, visible_until, status, views, created, poster)
SELECT 'seedreel' || n.i, base.user_id, base.video_id, base.ad_id, 'Reel test #' || n.i, base.start_sec, base.dur_sec, base.visible_until, 'live', 0, base.created - n.i * 1000, base.poster
FROM base, n;
