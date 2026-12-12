// Vercel Serverless Function: api/notifikasi.js
// Mengelola siaran notifikasi dari admin dan sistem untuk siswa

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'mading-cf676';
const WEB_API_KEY = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyDpUWUIzPXIZN6rrNtsIqcL6VfOE2RLVl0';
const ALLOWED_ROLES = ['admin', 'teacher', 'guru'];
const ALLOWED_CATS = ['pengumuman', 'latihan', 'sistem', 'motivasi'];

async function verifyAdminOrTeacher(req) {
    const auth = String(req.headers.authorization || '');
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token) return { ok: false, status: 401, message: 'Token autentikasi diperlukan.' };
    const l = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${WEB_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: token })
    });
    const lj = await l.json().catch(() => ({}));
    const uid = lj.users && lj.users[0] && lj.users[0].localId;
    if (!l.ok || !uid) return { ok: false, status: 401, message: 'Sesi login tidak valid.' };

    const d = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}`, {
        headers: { Authorization: 'Bearer ' + token }
    });
    const dj = await d.json().catch(() => ({}));
    const role = String((dj.fields && dj.fields.role && dj.fields.role.stringValue) || '').toLowerCase();
    if (!ALLOWED_ROLES.includes(role)) return { ok: false, status: 403, message: 'Hanya admin atau guru yang dapat menyiarkan notifikasi.' };
    return { ok: true, uid, role };
}

function sanitizeSafeUrl(raw) {
    const s = String(raw || 'index.html').trim();
    if (/^(javascript|vbscript|data):/i.test(s)) return 'index.html';
    if (/^https?:\/\//i.test(s) || /^[a-zA-Z0-9_./?=&%-]+$/.test(s)) return s.slice(0, 200);
    return 'index.html';
}

// Penyimpanan in-memory global untuk deployment serverless
let globalBroadcasts = [
    {
        id: 'sys_update_v25',
        title: '🚀 Pembaruan Sistem Argumentasi Digital',
        body: 'Kartu Pelajar Digital kini telah aktif! Lengkapi identitas Anda di menu profil untuk mendapatkan kartu resmi.',
        category: 'sistem',
        url: 'profil.html',
        target: 'all',
        createdAt: new Date().toISOString(),
        createdBy: 'Admin Sistem'
    },
    {
        id: 'latihan_daily_default',
        title: '🎯 Tantangan Latihan 24 Jam Siap!',
        body: 'Soal penalaran kritis baru hari ini telah dibuka. Asah kemampuanmu dan kumpulkan poin XP!',
        category: 'latihan',
        url: 'latihan.html',
        target: 'all',
        createdAt: new Date().toISOString(),
        createdBy: 'Sistem Otomatis'
    }
];

export default async function handler(req, res) {
    // CORS Headers aman
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,DELETE,POST');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, Authorization'
    );

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    try {
        if (req.method === 'GET') {
            const { category, limit = 20 } = req.query;
            const lim = Math.max(1, Math.min(50, parseInt(limit, 10) || 20));
            let results = [...globalBroadcasts];
            if (category && category !== 'all') {
                results = results.filter(n => n.category === category);
            }
            results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            return res.status(200).json({
                success: true,
                count: results.length,
                data: results.slice(0, lim)
            });
        }

        if (req.method === 'POST') {
            const authCheck = await verifyAdminOrTeacher(req);
            if (!authCheck.ok) {
                return res.status(authCheck.status).json({ success: false, message: authCheck.message });
            }

            const { title, body, category = 'pengumuman', url = 'index.html', target = 'all', createdBy = 'Admin' } = req.body || {};

            if (!title || !body) {
                return res.status(400).json({
                    success: false,
                    message: 'Judul dan isi pesan notifikasi wajib diisi'
                });
            }

            const cleanCat = ALLOWED_CATS.includes(String(category).toLowerCase()) ? String(category).toLowerCase() : 'pengumuman';
            const newNotif = {
                id: 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
                title: String(title).trim().slice(0, 140),
                body: String(body).trim().slice(0, 500),
                category: cleanCat,
                url: sanitizeSafeUrl(url),
                target: ['all', 'siswa', 'guru'].includes(String(target)) ? String(target) : 'all',
                createdAt: new Date().toISOString(),
                createdBy: String(createdBy || 'Admin').trim().slice(0, 80)
            };

            globalBroadcasts.unshift(newNotif);
            if (globalBroadcasts.length > 50) globalBroadcasts.pop();

            return res.status(201).json({
                success: true,
                message: 'Notifikasi berhasil diposting dan disiarkan ke semua pengguna',
                data: newNotif
            });
        }

        if (req.method === 'DELETE') {
            const authCheck = await verifyAdminOrTeacher(req);
            if (!authCheck.ok) {
                return res.status(authCheck.status).json({ success: false, message: authCheck.message });
            }
            const { id } = req.query;
            if (id) {
                globalBroadcasts = globalBroadcasts.filter(n => n.id !== String(id));
                return res.status(200).json({ success: true, message: 'Notifikasi berhasil dihapus' });
            }
            return res.status(400).json({ success: false, message: 'ID notifikasi diperlukan' });
        }

        return res.status(405).json({ success: false, message: 'Method tidak diizinkan' });
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
    }
}
