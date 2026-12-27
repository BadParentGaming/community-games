# Bad Parent Gaming Community Games

- Players: https://badparentgaming.github.io/community-games/
- Host: https://badparentgaming.github.io/community-games/host.html
- Stream (OBS browser source, 1920 x 1080): https://badparentgaming.github.io/community-games/stream.html

Add `?demo` to any of the three to try it offline between tabs in one browser.

## One dock for every show

- Dock (OBS: Docks > Custom Browser Docks): https://badparentgaming.github.io/community-games/dock.html
- Stream (OBS browser source, 1920 x 1080): https://badparentgaming.github.io/community-games/show.html

Pick Community Games, Bad Parent Party, Screwvivor or Least Games at the top of the dock. The controls open below it and the stream page switches too. Put the webcams under the stream source at 26,846 and 1514,846 (380 x 212). The Least Games between-games screen (big cams) stays its own scene.

## Who's the Mole?

`cg-mole-rules.js` is the referee (roles, team games, quiz, eliminations, practice players). `cg-mole.js` is what phones and the stream show. The Mole's identity is only ever kept in the host page, in `hostonly`, and in that one player's own private spot.

### Who's the Mole? with real Cult Coins

- 62 team games. Tap a chip in the dock to switch one off (at least six stay on). Games from last night come up last.
- The money on the line is set in the dock (default 60 million) and split evenly over the night's games. What the team wins goes to the last detective. Everything else goes to the Mole.
- Players type `!join CODE` in YouTube chat once; the code is on their phone in the lobby.
- Nothing is paid until the host presses **Send coins**. It uses the Streamer.bot action **Least Games - Pay**, so chat says "LEAST GAMES".
- Set "real" to "no, just for fun" to play without coins.
- Games with a big job (guesser, drivers, storytellers, secret agents, runners, detectives, Corolla Cross drivers) start with a blind vote: a vague question, everybody taps a name, then the game says what the job is. Questions are `BLIND` in `cg-mole-rules.js`.
