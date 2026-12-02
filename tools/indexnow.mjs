// Tell Bing, Yandex and other IndexNow engines the pages changed. Run after a production deploy.
const host = 'www.shashwatkashyap.com', key = 'e4bc6910eb3219b1e012e8f6d7972e22';
const urlList = ['/', '/profile.html'].map((p) => `https://${host}${p}`);
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key, urlList }) });
console.log('IndexNow:', r.status, r.statusText);
