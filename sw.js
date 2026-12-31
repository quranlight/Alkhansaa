// يجعل الموقع قابلًا للتثبيت ويفتح بسرعة. غيّري رقم الإصدار عند تعديل الملفات الثابتة.
const C = "sabboura-v36";
const SHELL = ["./", "index.html", "board.html", "admin.html", "education.html", "firebase-config.js", "manifest.webmanifest", "sounds/bell.mp3",
  "icons/icon-192.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())) });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k != C && !k.startsWith("quran-")).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method != "GET") return;
  // صفحات الموقع وملفاته: الشبكة أولًا (حتى تظهر التحديثات فورًا) ثم النسخة المحفوظة عند انقطاع الاتصال
  if (u.origin == location.origin) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)) } return res })
      .catch(() => caches.match(r, { ignoreSearch: true })));
    return;
  }
  // مكتبات Firebase والخطوط: ثابتة لكل إصدار، فتُحفظ بعد أول تحميل
  // المصحف والتلاوات تخزّنها صفحة المصحف في quran-v1 و quran-audio
  if (u.pathname.includes("quran-qcf4") || u.hostname == "everyayah.com") return;
  if (/^(www\.gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type == "opaque") { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)) } return res })));
  }
});
