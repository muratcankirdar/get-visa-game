# Schengen Quest: Amsterdam or Bust

A small, silly browser game about getting a Schengen visa for the Netherlands from Turkey.
Built with Vite, vanilla JavaScript and Three.js. No framework, no backend.

Two ways to play:

- **3D** (default, `/`): walk around a low-poly Istanbul neighbourhood. Go to VFS Global, home, the Dutch consulate and PTT. Each building opens one of the minigames below. Pet the cats. Buy simit. Avoid the taxis (you cannot).
- **Classic 2D** (`/classic.html`): the minigames one after another, no walking.

Controls in 3D: `WASD` or arrows to walk, `Shift` to run, `E` (or Space / Enter) to interact. On phones a touch joystick appears; tap the orange prompt to interact.

## Stages

1. **Appointment Hunt** – click a green slot on the VFS calendar before the bots do. Avoid the yellow "premium" trap.
2. **Document Hell** – include required documents, skip the weird ones. Keyboard: `←` skip, `→` include.
3. **The Interview** – answer Officer van der Berg. Do not mention your cousin.
4. **The Wait** – refresh, call, doom-scroll, sleep. Keep anxiety under 100.

Then the envelope arrives. Approval is a dice roll weighted by your visa points and the officer's mood. It is never 100 %. That is realism.

Attempts, fees and approvals are kept in `localStorage`.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints (default http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Code map

- `src/main.js` – 3D entry: renderer, lights, game loop.
- `src/game.js` – quest flow, HUD, minigame overlay, movement, camera, interactions.
- `src/world/city.js` – procedural city (blocks, special buildings, plaza, Bosphorus).
- `src/world/actors.js` – cars, cats, seagulls, the ferry.
- `src/world/player.js`, `src/world/input.js` – the player model and keyboard/joystick input.
- `src/scenes/*.js` – the four minigames and the result screen (shared by 2D and 3D).
- `src/classic.js` – the 2D scene manager.
- `src/data.js` – all documents, questions, status lines and refusal reasons. Edit the jokes here.

In the browser console, `__sq.game.teleport('ptt')` jumps the player to a building (`vfs`, `home`, `consulate`, `ptt`, `cay`, `simit`).
