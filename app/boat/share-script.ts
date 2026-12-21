/**
 * Runs next to the game and never touches its code. It asks the server for a start code when a game begins and for a
 * signed score when it ends, then points "Share on X" and "Copy link" at that page. If the server says no or cannot be
 * reached, the link goes to the game without a score picture. The game's test mode (?cap) never gets a signed score.
 */
export const shareScript = `addEventListener('DOMContentLoaded', () => {
  const home = 'https://www.yrevash.com/boat', $ = id => document.getElementById(id), tweet = $('tweet'), share = $('share');
  const test = new URLSearchParams(location.search).has('cap');
  const ask = body => test ? Promise.resolve(null) : fetch('/boat/run', { method: 'POST', body }).then(r => r.ok ? r.json() : null).catch(() => null);
  const point = url => { const u = new URL(tweet.href); u.searchParams.set('url', url); tweet.href = u.href.replace(/\\+/g, '%20'); };
  let start = Promise.resolve(null), game = 0;
  new MutationObserver(async () => {
    const mode = document.body.dataset.mode;
    if (mode === 'play') { game++; start = ask(); }
    if (mode !== 'end') return;
    const mine = game, score = +$('score').textContent;
    point(home);
    const s = await start, done = s && await ask(JSON.stringify({ start: s.start, score }));
    if (done && mine === game) point(home + '/' + done.score);
  }).observe(document.body, { attributeFilter: ['data-mode'] });
  addEventListener('click', async e => {
    if (!share.contains(e.target)) return;
    e.stopPropagation();
    const q = new URL(tweet.href).searchParams;
    try { await navigator.clipboard.writeText(q.get('text') + ' ' + q.get('url')); share.textContent = 'Copied'; setTimeout(() => { share.textContent = 'Copy link'; }, 1600); } catch { /* not allowed */ }
  }, true);
});`
