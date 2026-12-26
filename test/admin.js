'use strict';
/* The admin panel, pausing and the recap, over real connections. Part of `npm test`. */
process.env.ADMIN_PIN = '2468';
const assert = require('assert');
const WebSocket = require('ws');
const { server, rooms, packRoom, restoreRoom, loadRoom, pushAll, _t: { R, startTurn } } = require('../server');
let checks = 0;
const ok = (v, what) => { checks++; assert.ok(v, what); };
const wait = ms => new Promise(r => setTimeout(r, ms));
function client(port, first) {
  return new Promise(res => {
    const ws = new WebSocket('ws://localhost:' + port + '/ws'), c = { ws, all: [], s: null, last: t => c.all.filter(m => m.t === t).pop() };
    c.send = async m => { ws.send(JSON.stringify(m)); await wait(40); };
    ws.on('message', d => { const m = JSON.parse(d); c.all.push(m); if (m.t === 'state') c.s = m.s; });
    ws.on('open', async () => { await c.send(first); res(c); });
  });
}
(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const get = f => fetch('http://localhost:' + port + '/' + f).then(r => r.status);
  ok(await get('party.js') === 200 && await get('admin.js') !== 200, 'the menu is served, the PIN check is not');

  // no TV: a phone starts the room and is the captain
  const a = await client(port, { t: 'host', name: 'ANN' }), code = a.last('joined').code, room = rooms.get(code);
  const b = await client(port, { t: 'join', code, name: 'BOB' }), c = await client(port, { t: 'join', code, name: 'CAT' }), tv = await client(port, { t: 'watch', code });
  const id = x => x.s.me.id, todo = () => c.s.adm.controls.map(x => x.a), act = x => c.send({ t: 'a_do', a: x });
  await b.send({ t: 'h', a: 'settings', settings: { target: 8 } }); ok(room.settings.target === 10, 'only the captain sets the game up');
  await a.send({ t: 'h', a: 'settings', settings: { turn: 120 } }); ok(tv.s.settings.turn === 120, 'the captain can');

  // locked until the PIN is right
  await b.send({ t: 'a_kick', id: id(a) }); ok(room.players.has(id(a)) && !b.s.adm.on, 'no PIN, no powers');
  await c.send({ t: 'adminPin', pin: '1111' }); ok(c.last('adminNo') && !c.s.adm.on, 'wrong PIN');
  await c.send({ t: 'adminPin', pin: '2468' }); ok(c.last('adminOk') && c.s.adm.on, 'the right PIN unlocks');
  ok(!JSON.stringify(tv.s).includes('2468') && !('adm' in tv.s) && !b.s.adm.on, 'and nobody else');
  await act('addBot'); const bot = c.s.players.find(p => p.bot); ok(bot && c.s.adm.players.some(p => p.id === bot.id), 'add a bot');
  await c.send({ t: 'a_kick', id: bot.id }); ok(!c.s.players.some(p => p.bot), 'and take it out');
  await c.send({ t: 'a_host', id: id(b) }); ok(b.s.me.isCaptain && !a.s.me.isCaptain, 'hand the captaincy over');

  // the roll-off, paused
  await act('start'); const g = room.game; ok(g && g.phase === 'rolloff' && todo().includes('skipIntro') && !c.s.adm.scores, 'start');
  await a.send({ t: 'pause', on: true }); ok(!a.s.paused, 'players can’t pause');
  await b.send({ t: 'pause', on: true }); const left = g.clock.at - room.paused.at, time = a.s.game.elapsed;
  ok(a.s.paused && tv.s.paused && !room.timer, 'the captain can');
  await wait(250); await a.send({ t: 'chat', to: id(b), text: 'brb' }); ok(Math.abs(a.s.game.elapsed - time) < 2, 'time holds');
  { // a paused game comes back paused
    const blob = packRoom(room), token = room.adminToken; rooms.delete(code);
    const back = restoreRoom(blob, code, token, 0); ok(back && back.paused && !back.timer && back.players.get(id(c)).admin && back.leader === id(b), 'a restart keeps it paused');
    ok(Math.abs(back.game.clock.at - back.paused.at - left) < 5, 'with the same time left');
    clearTimeout(back.tidyTimer); rooms.set(code, room);
  }
  await b.send({ t: 'pause', on: false }); ok(!a.s.paused && room.timer && Math.abs(g.clock.at - Date.now() - left) < 200 && a.s.game.elapsed < time + 200, 'and it picks up where it was');
  await act('skipIntro'); ok(g.phase === 'setup' && g.clock, 'skip the roll-off');

  // the opening: nobody can place while it's paused, and an admin can move a stuck table along
  const who = () => [a, b, c].find(x => id(x) === c.s.game.waiting[0]);
  const first = who(), v = R.legalSettles(g, id(first), true)[0];
  await b.send({ t: 'pause', on: true }); await first.send({ t: 'place', v }); ok(!Object.keys(g.b).length, 'the island waits too');
  await b.send({ t: 'pause', on: false }); await first.send({ t: 'place', v }); ok(g.b[v], 'until it’s back on');
  const len = g.clock.len; await act('addTime'); ok(g.clock.len === len + 60000, 'add a minute');
  await b.send({ t: 'pause', on: true }); await act('nudge'); ok(!room.paused && Object.keys(g.r).length === 1, 'making a move for someone ends the break');
  for (let i = 0; i < 20 && g.phase === 'setup'; i++) await act('nudge');
  ok(g.phase === 'roll' && Object.keys(g.b).length === 6 && Object.keys(g.r).length === 6, 'the opening can be finished for everyone');
  const t0 = g.turnCount;
  for (let i = 0; i < 12 && g.turnCount === t0; i++) await act('nudge');
  ok(g.turnCount === t0 + 1 && g.log.some(l => l.text.includes('The admin rolls for')), 'and so can a turn, and the log says so');

  // a game saved while paused opens running
  await b.send({ t: 'pause', on: true }); await b.send({ t: 'h', a: 'save' });
  { const again = loadRoom(b.last('saved').blob); ok(again && !again.paused && again.timer && ![...again.players.values()].some(p => p.admin), 'a saved game opens running, with the panel locked');
    clearTimeout(again.timer); clearTimeout(again.botTimer); rooms.delete(again.code); }
  await b.send({ t: 'pause', on: false });

  // points
  ok(c.s.adm.scores.length === 3 && c.s.adm.scores.every(s => s.value === 2 && s.color), 'everyone starts on 2');
  const pts = () => tv.s.game.players[id(a)].pts;
  await c.send({ t: 'a_score', id: id(a), d: 1 }); await c.send({ t: 'a_score', id: id(a), d: 5 }); ok(pts() === 3 && a.s.me.score >= 3, 'fix a score');
  for (let i = 0; i < 5; i++) await c.send({ t: 'a_score', id: id(a), d: -1 }); ok(pts() === 0, 'but never below nothing');
  await c.send({ t: 'a_score', id: id(a), d: 1 }); await c.send({ t: 'a_score', id: id(a), d: 1 }); ok(pts() === 2, 'and back');
  ok(tv.s.game.trail === null, 'the recap waits for the end: it would give away secret cards');

  // names, kicking, blocking
  await c.send({ t: 'a_rename', id: id(b), name: 'ann' }); ok(c.last('adminSay'), 'no two alike');
  await c.send({ t: 'a_rename', id: id(b), name: 'bobby' }); ok(b.s.me.name === 'BOBBY', 'rename');
  const key = b.last('joined').token, bid = id(b);
  await c.send({ t: 'a_kick', id: bid, block: true }); ok(b.last('left').kicked && g.players[bid].auto && !c.s.adm.players.some(p => p.id === bid), 'kick: a bot keeps the seat');
  const b2 = await client(port, { t: 'rejoin', code, token: key }); ok(b2.last('error') && !b2.s, 'the old key is dead');
  await b2.send({ t: 'join', code, name: 'Bobby' }); ok(b2.last('error').msg.includes('can’t join') && !b2.s, 'and the name is blocked');
  await c.send({ t: 'a_unblock', name: 'bobby' }); await b2.send({ t: 'join', code, name: 'Bobby' }); ok(b2.s && b2.s.me.playing && id(b2) === bid, 'until it isn’t');

  // winning on a fixed score, on your own turn
  startTurn(room, id(a)); pushAll(room); await wait(40);
  g.players[id(a)].adj = g.target - 1 - (R.points(g, id(a)) - (g.players[id(a)].adj || 0)); g.players[id(a)].dev = [];
  await c.send({ t: 'a_score', id: id(a), d: 1 }); ok(g.phase === 'gameOver' && g.winner === id(a), 'the point that wins it, wins it');
  const t = tv.s.game.trail; ok(t[0].n === 0 && t[t.length - 1].n === g.turnCount && t[t.length - 1].s[g.order.indexOf(id(a))] === g.target && t[0].s.join() === '2,2,2', 'the recap runs from the first turn to the last');
  await b2.send({ t: 'a_do', a: 'lobby' }); ok(room.game, 'still no PIN, no powers');
  await act('again'); ok(room.game && room.game !== g && room.game.phase === 'rolloff', 'play again');
  await act('pause'); await act('lobby'); ok(!room.game && !room.paused && c.s.phase === 'lobby', 'back to the lobby, and nothing left paused');
  await c.send({ t: 'adminOff' }); ok(!c.s.adm.on, 'lock it again');
  console.log(checks + ' admin checks passed');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
