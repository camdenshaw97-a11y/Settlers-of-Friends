# Changes

## 1.8.0 — January 1, 2027

- The launcher's "Manage running games" panel can now watch this game: with the admin PIN it opens the TV's
  view of a room, without sound and without any controls. A watcher doesn't count as a TV or a player.

## 1.7.0 — January 1, 2027

- Game Night's launcher can now end a game that was left running. With the admin PIN, its "Manage running
  games" panel lists the rooms open here and ends any of them. Every TV and phone in an ended room shows
  "This game was ended" and forgets it, so the room can't come back by itself. Saved games are kept.
- The same panel shows who is connected right now, by name.

## 1.6.0 — December 26, 2026

**The look and controls of the newer games**
- **New TV lobby**: six seats in everyone's colors, the game in four steps, and the settings as tiles. Click one to change it. The small print during the game is bigger.
- **New phone lobby**: a top bar with the room code, How to play and the menu, the QR code ready to scan, and the same settings tiles. Leaving the game is in the menu.
- **Admin panel**: menu, Admin controls, then the PIN. Pause, make a move for someone who's stuck, add a minute, give or take a point, hand over the captaincy, rename, kick or block, finish the game.
- **Pause**, from the captain's phone, an admin's or the TV. Clocks, bots and moves all stop. A paused game stays paused through a server restart.
- **How the points went**: when the game ends, a chart of everyone's points turn by turn, secret cards included, and when the winner got in front for good.
- When the game ends, the phone shows the result first, with the finished island under it.
- With the turn clock on, "YOUR TURN" is no longer cut short at the top of the phone.
- Fixed: a phone that was kicked could rejoin with its old key.
- The admin panel needs `ADMIN_PIN` set on the server. Without it the panel stays locked and the game plays as before.

## 1.5.0 — December 26, 2026

**A walkthrough for first-time hosts**
- The TV now walks people through the start, one step at a time: whoever is in charge scans in first, then everyone else joins,
  and it says who has to tap start. It leaves by itself when the game starts.
- On the phone in charge, a card says what to do next, with a start button when the game is ready.
- "Skip the walkthrough" (TV) and "Hide" (phone) are remembered. A small button brings it back.
- Opening the TV page on a phone now offers to set that phone up as the TV, full screen, from Game Night.
- It is the same file, guide.js, in every game. It only reads the lobby and presses its buttons.

## 1.4.0 — December 17, 2026

- **Player profiles.** A phone with a Game Night profile now shows a "Play as" switch on the join screen: Guest (the default) or the player's own profile. Phones without a profile get a small "Track your stats" link to the hub.
- When a game ends, the results of everyone who played as their profile are saved to their stats on the Game Night hub (win or loss, score, and a few numbers from this game). Guests and bots are never saved, and nothing is sent when nobody played as a profile.
- Saving needs `RESULTS_KEY` on Render (the `game-night-profiles` env group). Without it the game plays exactly as before.
- Shared code: `profiles.js` (the server side) and the "Game Night profiles" block at the end of `common.js`. Master copies live in the Game-Night repo under `profiles/`.

## 1.3.0 — December 17, 2026

**Back to Game Night**
- Every phone and TV page now has a way back to the Game Night page (friendgamenight.onrender.com) to switch games. It is the same in every game on Game Night.
- Phone: a small house button in the top bar, next to the menu button while you're in a game, and in the top-left corner on the join screen.
- TV: a "Game Night" tab at the top. It fades away after a few seconds so it stays off the screen, and comes back when you move the mouse.
- If the page is in a room it asks first ("Switch games?"), since leaving takes this phone out of the game, or takes the big screen away. On the join screen it goes straight back.
- On narrow phones the turn tag in the top bar is a little narrower, so your name still fits next to the new button.

## 1.2.0 — December 14, 2026

**Bot difficulty, bot by bot**
- Every bot in the lobby's player list now has its own difficulty slider: Rookie, Easy, Normal, Hard or Expert. The slider is on the TV and on the captain's phone; everyone else sees each bot's level. New bots start at Normal, which plays exactly like bots did before. Slide it and let go; it takes effect straight away.
- Rookie: settles and builds roads almost at random, places the robber carelessly, often forgets to trade with the bank or a port, never plays Year of Plenty or Monopoly (and only plays a Knight to move the robber off itself), never puts up offers of its own, and will happily trade with someone about to win. Easy is a milder version.
- Hard and Expert: pick the best spots and robber hexes with very little randomness. Expert makes an extra trade offer each turn and stops trading with anyone within 3 points of winning (instead of 2).
- A seat that a bot fills in for after a player leaves still plays at Normal.
- The player list on the TV is a touch smaller so a long bot name fits next to its slider.
- The setting is kept if the server restarts mid-game.


## 1.1.1 — December 11, 2026

**Phones**
- A new screen now always opens at its top. Before, the scroll from the join page (or from the phone's keyboard) carried over after joining, so the top of the lobby or the game (your name, the room code) could open cut off.

**Join a game list**
- The Game Night page's "Join a game" list no longer offers a room that everyone has left. The `/rooms` list now counts only the phones connected right now, and leaves off a room with no phone and no TV open. Before, a finished or abandoned game stayed on the list, with its old player count, for up to 45 minutes.

## 1.1.0 — December 11, 2026

**Join from the Game Night page**
- Every room code now starts with this game's own letter, **S** (for example SKMT). The other
  three letters are still random. That first letter is how the Game Night page
  (friendgamenight.onrender.com) knows which game a code belongs to, so a friend can tap
  "Join a game" there, type the code, and land in this room without being sent this game's link.
- New `/rooms` address: lists the rooms open right now (code, how many people are in, and whether
  the game has started; no names) for that "Join a game" button. Only the Game Night page may read
  it from another site. Rooms quiet for 45 minutes are left off the list.
- Nothing else changed: same rules, same screens.

## 1.0.0 — November 9, 2026

First version.

- The full game for 2 to 6 players: the classic island for up to 4, the big island for 5 or 6.
- Every phone carries the whole island (zoom and pan, tap-to-place with only legal spots
  glowing) and your secret hand. A TV is optional: a phone can start a room, and a big screen
  can show any game from its code.
- Trading: offers to the table with live Accept / Counter / Pass, asking "who has…?", counters
  in the same thread, private offers to one player, and the bank and ports with your best rate
  worked out. Hints when a trade would let you afford something.
- All five development cards, Longest Road, Largest Army, the robber and discards on a 7, and
  the extra build phase for 5 or 6 players.
- Settings: points to win (8, 10, 12), island (starter, balanced, random), official or
  open-table trading, turn clock, friendly robber, balanced dice.
- Bots that settle, build, play cards and trade, on the table or filling in for someone who
  left.
- Carried over from the other games: QR or code join, reconnect, surviving a server restart
  (every phone holds a sealed copy of the game), save and resume, private chat, emoji or photo
  faces with your own color, awards at the end.
- `npm test` plays scripted games and whole bot games (133 checks).
