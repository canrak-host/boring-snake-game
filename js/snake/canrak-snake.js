/* CanRak Games — standalone browser edition of Boring Snake. */
(() => {
  "use strict";
  if (customElements.get("canrak-snake")) return;
  const MIN_SPEED_INTERVAL = 130 / 1000 * 1.85;
  const SPEED_RATE_PER_TIER = 0.05;
  const SPEED_TIER_COUNT = 10;
  const MAX_WEB_SPEED_TIER = Math.min(6, SPEED_TIER_COUNT - 1);
  const THEME_COLORS = [
    { name: "Red", hue: 0 }, { name: "Orange", hue: 10 }, { name: "Gold", hue: 15 },
    { name: "Lime", hue: 26, rgb: [185, 239, 96] }, { name: "Green", hue: 35 }, { name: "Cyan", hue: 50 },
    { name: "Blue", hue: 60 }, { name: "Purple", hue: 75 }, { name: "Pink", hue: 90 }
  ];

  const styles = `
    :host{display:block;color:#f2f5ed;font:500 15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;--accent:#bcff6f;--muted:#a6b2ac}
    *{box-sizing:border-box}.game{max-width:690px;margin:auto;padding:18px;color:#f2f5ed}
    .head,.head-brand,.stats,.actions,.pad{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .head{justify-content:space-between;margin:0 0 12px}.head-brand{flex-wrap:nowrap}.title{font-size:20px;font-weight:800;letter-spacing:.02em;color:var(--accent)}
    .menu-toggle{display:grid;place-content:center;gap:5px;width:46px;height:46px;padding:8px;border-radius:10px;background:#141f20;border-color:#293a3b;flex:none}
    .menu-toggle span{width:20px;height:2px;background:var(--accent);border-radius:2px}
    .stats{flex:1;justify-content:flex-end;gap:8px}.stat{min-width:112px;background:#141f20;border:1px solid #293a3b;border-radius:12px;padding:8px 12px;color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.08em}
    .stat b{display:block;margin-top:2px;color:#fff;font-size:21px;letter-spacing:0;font-variant-numeric:tabular-nums}.stat:first-child b{color:var(--accent)}
    .board{position:relative;overflow:hidden;border:2px solid #709f84;border-radius:3px;background:#0e1b1b;touch-action:none}
    canvas{display:block;width:100%;aspect-ratio:1;outline:none}
    .overlay{position:absolute;inset:0;display:grid;place-content:center;gap:8px;text-align:center;background:#061010ed;padding:20px}
    .overlay[hidden],.overlay [hidden]{display:none}.overlay strong{font-size:clamp(20px,5vw,32px);letter-spacing:-.03em}.overlay span{color:#bdc8c1;font-size:12px;letter-spacing:.08em}
    button,select{font:inherit;border:1px solid #344849;border-radius:10px;color:#f2f5ed;background:#152223;padding:10px 14px;cursor:pointer}
    button:hover,select:hover{border-color:var(--accent)}button:focus-visible,select:focus-visible,input:focus-visible,canvas:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
    .primary{background:var(--accent);color:#172018;border-color:transparent;font-weight:800}
    .actions{margin-top:12px;justify-content:center}.actions button{min-width:92px}
    .pad{justify-content:center;margin:12px auto 0;display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(3,48px);gap:6px}
    .pad button{padding:6px;font-size:18px;touch-action:manipulation}.up{grid-column:2;grid-row:1}.left{grid-column:1;grid-row:2}.down{grid-column:2;grid-row:3}.right{grid-column:3;grid-row:2}
    .pad .center{grid-column:2;grid-row:2;display:grid;place-items:center;background:#1a2b25;border-color:#405a4d}
    .pad .center[hidden]{display:none}.pad-play-icon{width:0;height:0;margin-left:3px;border-top:10px solid transparent;border-bottom:10px solid transparent;border-left:16px solid var(--accent)}
    .pad .center[data-state="playing"] .pad-play-icon{width:16px;height:20px;margin-left:0;border:0;background:linear-gradient(to right,var(--accent) 0 5px,transparent 5px 11px,var(--accent) 11px 16px)}
    .drawer-backdrop{position:fixed;inset:0;z-index:40;width:100%;height:100%;padding:0;border:0;border-radius:0;background:#050b0bd1;cursor:default}
    .drawer-backdrop[hidden]{display:none}
    .settings{position:fixed;z-index:41;inset:0 auto 0 0;width:min(340px,88vw);height:100vh;height:100dvh;overflow-y:auto;display:block;padding:24px 18px;background:#0d1718;border:0;border-right:1px solid #304344;border-radius:0;box-shadow:12px 0 32px #0008;transform:translateX(-102%);visibility:hidden;pointer-events:none;transition:transform .24s ease,visibility .24s}
    .settings[aria-hidden="false"]{transform:translateX(0);visibility:visible;pointer-events:auto}
    .settings-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:26px}
    .settings-heading h2{margin:0;color:#fff;font-size:22px;line-height:1.2;letter-spacing:-.03em}
    .settings-heading p{margin:6px 0 0;color:var(--muted);font-size:12px}
    .settings-close{width:40px;height:40px;padding:0;font-size:24px;line-height:1;flex:none}
    .settings label{display:grid;gap:6px;margin:0 0 22px;font-size:11px;font-weight:700;letter-spacing:.06em;color:#c3cec7;text-transform:uppercase}
    .settings select{width:100%;text-transform:none;letter-spacing:normal}.settings input[type=range]{width:100%;accent-color:var(--accent)}
    .range-control{display:flex;align-items:center;gap:10px}.range-control input{flex:1;min-width:0}.range-control output{min-width:56px;color:var(--accent);font-size:12px;letter-spacing:normal;text-align:right}
    .setting-toggles{display:flex;gap:8px;margin-top:4px}.setting-toggles button{flex:1;padding:12px 8px;font-size:12px}
    .setting-toggles button[aria-pressed="true"]{border-color:var(--accent);background:#192920}
    input{accent-color:var(--accent)}.hint{font-size:12px;color:var(--muted);text-align:center;margin:12px 0 0}
    .status{min-height:20px;text-align:center;color:var(--accent);font-size:13px;margin-top:8px}
    @media(max-width:440px){.game{padding:10px}.head{gap:6px}.head-brand{gap:6px}.title{display:none}.menu-toggle{width:42px;height:42px}.stats{gap:5px}.stat{min-width:82px;padding:6px 7px}.actions{gap:6px}.actions button{min-width:76px;padding:9px 8px}.pad{grid-template-columns:repeat(3,52px)}}
  `;

  class CanrakSnake extends HTMLElement {
    connectedCallback() {
      if (this.ready) {
        document.addEventListener("visibilitychange", this.onVisibility);
        this.lastTime = 0;
        this.raf = requestAnimationFrame(this.frame);
        return;
      }
      this.ready = true;
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${styles}</style>
        <section class="game" aria-label="Boring Snake game">
          <div class="head"><div class="head-brand"><button class="menu-toggle" id="settingsButton" aria-label="Open settings" aria-expanded="false" aria-controls="settingsPanel"><span></span><span></span><span></span></button><span class="title">▟ BORING SNAKE</span></div><div class="stats">
            <div class="stat">YOUR SCORE<b id="score">0000</b></div><div class="stat">PERSONAL BEST<b id="best">0000</b></div>
          </div></div>
          <div class="board"><canvas tabindex="0" aria-label="Boring Snake game board"></canvas>
            <div class="overlay"><strong id="message">YOUR NEXT HIGH SCORE AWAITS</strong><span id="submessage">TAP OR SWIPE TO START</span><button class="primary" id="begin">Start game</button><button id="revive" hidden>Revive (0/5)</button></div>
          </div>
          <div class="actions"><button class="primary" id="pause">Start</button><button id="restart">Reset game</button><button id="exit">Exit game</button></div>
          <button class="drawer-backdrop" id="drawerBackdrop" aria-label="Close settings" hidden></button>
          <aside class="settings" id="settingsPanel" aria-label="Game settings" aria-hidden="true">
            <div class="settings-heading"><div><h2>Your Game. Your Rules.</h2><p>Customize your snake, speed, and style.</p></div><button class="settings-close" id="closeSettings" aria-label="Close settings">×</button></div>
            <label>Snake speed <div class="range-control"><input id="speed" type="range" min="2" max="10" step="1" value="2"><output id="speedValue" for="speed">Level 2</output></div></label>
            <label>Snake shape <select id="shape"><option>Square</option><option>Circle</option><option>Triangle</option><option>Diamond</option><option>Cross</option></select></label>
            <label>Theme color <select id="color"></select></label>
            <label>Shape size <input id="shapeSize" type="range" min="10" max="24" value="14"></label>
            <label>Grid size <input id="grid" type="range" min="15" max="60" value="25"></label>
            <div class="setting-toggles"><button id="soundButton" aria-pressed="true">Sound on</button><button id="vibrationButton" aria-pressed="true">Vibration on</button></div>
          </aside>
          <div class="pad" aria-label="Direction and game controls">
            <button class="up" data-dir="up" aria-label="Up">▲</button>
            <button class="left" data-dir="left" aria-label="Left">◀</button>
            <button class="center" id="padPause" aria-label="Start game"><span class="pad-play-icon" aria-hidden="true"></span></button>
            <button class="right" data-dir="right" aria-label="Right">▶</button>
            <button class="down" data-dir="down" aria-label="Down">▼</button>
          </div>
          <div class="status" role="status" aria-live="polite"></div>
          <p class="hint">Use arrow keys or WASD, tap the arrows, or swipe on the board.</p>
        </section>`;
      const $ = s => root.querySelector(s);
      this.ui = { root, canvas: $("canvas"), overlay: $(".overlay"), message: $("#message"), submessage: $("#submessage"), begin: $("#begin"), revive: $("#revive"),
        score: $("#score"), best: $("#best"), pause: $("#pause"), padPause: $("#padPause"), settings: $("#settingsPanel"), backdrop: $("#drawerBackdrop"), closeSettings: $("#closeSettings"),
        settingsButton: $("#settingsButton"), sound: $("#soundButton"), vibration: $("#vibrationButton"), speed: $("#speed"),
        grid: $("#grid"), shape: $("#shape"), shapeSize: $("#shapeSize"), color: $("#color"), speedValue: $("#speedValue"), status: $(".status") };
      this.options = { speed: 0, speedLevel: 2, grid: 25, shape: "Square", shapeSize: 1.4, hue: 35, sound: true, vibration: true, best: 0 };
      try {
        const saved = JSON.parse(localStorage.getItem("canrak-snake-v1") || "{}");
        if (Number.isInteger(saved.speedLevel) && saved.speedLevel >= 2 && saved.speedLevel <= 10) {
          this.options.speedLevel = saved.speedLevel;
          this.options.speed = this.speedTierForLevel(saved.speedLevel);
        } else if (Number.isInteger(saved.speed) && saved.speed >= 0 && saved.speed < SPEED_TIER_COUNT) {
          this.options.speed = Math.min(saved.speed, MAX_WEB_SPEED_TIER);
          this.options.speedLevel = Math.min(saved.speed + 2, 10);
        }
        if (Number.isFinite(saved.grid) && saved.grid >= 15 && saved.grid <= 60) {
          const legacyGrid = !Number.isFinite(saved.hue) && typeof saved.color === "string" && [16,20,24].includes(saved.grid);
          this.options.grid = legacyGrid ? Math.round(600 / saved.grid) : saved.grid;
        }
        if (["Square","Circle","Triangle","Diamond","Cross"].includes(saved.shape)) this.options.shape = saved.shape;
        if (Number.isFinite(saved.shapeSize) && saved.shapeSize >= 1 && saved.shapeSize <= 2.4) this.options.shapeSize = saved.shapeSize;
        if (Number.isFinite(saved.hue) && saved.hue >= 0 && saved.hue <= 100) this.options.hue = saved.hue;
        else if (typeof saved.color === "string") this.options.hue = ({lime:26,blue:54,pink:92,gold:13})[saved.color] ?? this.options.hue;
        if (typeof saved.sound === "boolean") this.options.sound = saved.sound;
        if (typeof saved.vibration === "boolean") this.options.vibration = saved.vibration;
        if (Number.isFinite(saved.best) && saved.best >= 0) this.options.best = saved.best;
      } catch (_) { /* Storage may be unavailable in private browsing. */ }
      this.options.hue = this.closestThemeHue(this.options.hue);
      for (const theme of THEME_COLORS) {
        const opt = document.createElement("option");
        opt.value = theme.hue; opt.textContent = theme.name;
        this.ui.color.append(opt);
      }
      this.ui.speed.value = this.options.speedLevel;
      this.ui.speedValue.textContent = `Level ${this.options.speedLevel}`;
      this.ui.grid.value = this.options.grid;
      this.ui.shape.value = this.options.shape;
      this.ui.shapeSize.value = Math.round(this.options.shapeSize * 10);
      this.ui.color.value = this.options.hue;
      this.updateTheme();
      this.state = "ready";
      this.audio = null;
      this.lastTime = 0;
      this.elapsed = 0;
      this.globalTime = 0;
      this.resetBoard();
      this.updateUI();
      this.ui.begin.onclick = () => this.start();
      this.ui.pause.onclick = () => this.toggle();
      this.ui.padPause.onclick = () => this.toggle();
      this.ui.settingsButton.onclick = () => {
        if (this.ui.settings.getAttribute("aria-hidden") === "true") this.openSettings();
        else this.closeSettings();
      };
      this.ui.closeSettings.onclick = () => this.closeSettings();
      this.ui.backdrop.onclick = () => this.closeSettings();
      this.ui.sound.onclick = () => {
        this.options.sound = !this.options.sound;
        if (this.options.sound) this.play("click");
        this.save(); this.updateUI();
      };
      this.ui.vibration.onclick = () => {
        this.options.vibration = !this.options.vibration;
        this.save(); this.updateUI();
      };
      this.ui.speed.oninput = () => {
        this.options.speedLevel = Number(this.ui.speed.value);
        this.options.speed = this.speedTierForLevel(this.options.speedLevel);
        this.ui.speedValue.textContent = `Level ${this.options.speedLevel}`;
        this.save();
      };
      this.ui.grid.onchange = () => {
        this.options.grid = Number(this.ui.grid.value);
        const newCount = this.gridCount();
        const clamp = p => [Math.min(newCount - 1, p[0]), Math.min(newCount - 1, p[1])];
        this.snake = this.snake.map(clamp);
        if (this.food) this.food = clamp(this.food);
        if (this.coin) this.coin = clamp(this.coin);
        this.previousSnake = this.snake.map(p => p.slice());
        this.save(); this.draw();
      };
      this.ui.shape.onchange = () => { this.options.shape = this.ui.shape.value; this.save(); this.draw(); };
      this.ui.shapeSize.oninput = () => { this.options.shapeSize = Number(this.ui.shapeSize.value) / 10; this.save(); this.draw(); };
      this.ui.color.onchange = () => { this.options.hue = Number(this.ui.color.value); this.updateTheme(); this.save(); this.draw(); };
      $("#restart").onclick = () => { this.state = "ready"; this.resetBoard(); this.updateUI(); this.draw(); };
      $("#exit").onclick = () => { window.location.href = "snake.html"; };
      this.ui.revive.onclick = () => this.revive();
      root.querySelectorAll("[data-dir]").forEach(b => b.onclick = () => this.turn(b.dataset.dir));
      root.addEventListener("keydown", e => {
        if (e.key === "Escape" && this.ui.settings.getAttribute("aria-hidden") === "false") {
          e.preventDefault(); this.closeSettings(); return;
        }
        if (["SELECT","BUTTON","INPUT"].includes(e.target.tagName)) return;
        const dir = {ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",s:"down",a:"left",d:"right"}[e.key] ||
          {W:"up",S:"down",A:"left",D:"right"}[e.key];
        if (dir) { e.preventDefault(); this.turn(dir); }
        else if (e.code === "Space") { e.preventDefault(); this.toggle(); }
      });
      let touch = null;
      this.ui.canvas.addEventListener("pointerdown", e => {
        touch = [e.clientX,e.clientY]; this.ui.canvas.setPointerCapture(e.pointerId); this.ui.canvas.focus();
      });
      this.ui.canvas.addEventListener("pointerup", e => {
        if (!touch) return;
        const dx = e.clientX-touch[0], dy = e.clientY-touch[1]; touch = null;
        if (Math.max(Math.abs(dx),Math.abs(dy)) > 15)
          this.turn(Math.abs(dx)>Math.abs(dy) ? (dx>0?"right":"left") : (dy>0?"down":"up"));
        else if (this.state === "ready") this.start();
      });
      this.ui.canvas.addEventListener("pointercancel", () => { touch = null; });
      this.onVisibility = () => { if (document.hidden && this.state === "playing") this.setPaused(); };
      document.addEventListener("visibilitychange", this.onVisibility);
      this.frame = t => {
        if (!this.isConnected) return;
        const dt = this.lastTime ? Math.min(0.25,(t-this.lastTime)/1000) : 0;
        this.lastTime = t;
        this.globalTime += dt;
        if (this.state === "playing") {
          if (this.coin) {
            this.coinTimer -= dt;
            if (this.coinTimer <= 0) this.coin = null;
            else if (this.coinTimer <= 3 && !this.warned) { this.warned = true; this.play("warn"); }
          }
          if (this.reviveTimer > 0) { this.reviveTimer = Math.max(0, this.reviveTimer - dt); this.elapsed = 0; }
          else {
            this.elapsed += dt;
            const interval = MIN_SPEED_INTERVAL * Math.max(1, this.tileSize() / 25) /
              (1 + this.options.speed * SPEED_RATE_PER_TIER);
            while (this.elapsed >= interval && this.state === "playing") {
              this.elapsed = 0; this.step();
            }
          }
        }
        this.draw();
        this.raf = requestAnimationFrame(this.frame);
      };
      this.raf = requestAnimationFrame(this.frame);
    }
    disconnectedCallback() {
      cancelAnimationFrame(this.raf);
      if (this.onVisibility) document.removeEventListener("visibilitychange", this.onVisibility);
      if (this.audio) { this.audio.close().catch(() => {}); this.audio = null; }
    }
    save() { try { localStorage.setItem("canrak-snake-v1", JSON.stringify(this.options)); } catch (_) {} }
    speedTierForLevel(level) { return Math.min(Math.max(0, Number(level) - 2), MAX_WEB_SPEED_TIER); }
    closestThemeHue(hue) {
      return THEME_COLORS.reduce((closest, theme) => {
        const distance = Math.min(Math.abs(hue - theme.hue), 100 - Math.abs(hue - theme.hue));
        const closestDistance = Math.min(Math.abs(hue - closest), 100 - Math.abs(hue - closest));
        return distance < closestDistance ? theme.hue : closest;
      }, THEME_COLORS[0].hue);
    }
    openSettings() {
      if (this.state === "playing") this.setPaused();
      this.ui.settings.setAttribute("aria-hidden", "false");
      this.ui.backdrop.hidden = false;
      this.ui.settingsButton.setAttribute("aria-expanded", "true");
      this.ui.settingsButton.setAttribute("aria-label", "Close settings");
      this.ui.closeSettings.focus();
    }
    closeSettings() {
      this.ui.settings.setAttribute("aria-hidden", "true");
      this.ui.backdrop.hidden = true;
      this.ui.settingsButton.setAttribute("aria-expanded", "false");
      this.ui.settingsButton.setAttribute("aria-label", "Open settings");
      this.ui.settingsButton.focus();
    }
    resetBoard() {
      this.snake = [[5,5],[4,5]];
      this.previousSnake = this.snake.map(p => p.slice());
      this.direction = "right"; this.next = null; this.score = 0; this.elapsed = 0;
      this.coin = null; this.coinTimer = 0; this.warned = false; this.revives = 0; this.reviveTimer = 0;
      this.food = this.freeCell();
    }
    gridCount() { return Math.max(4, Math.floor(600 / this.options.grid)); }
    tileSize() { return 600 / this.gridCount(); }
    freeCell() {
      const n = this.gridCount(), occupied = new Set(this.snake.map(p => p.join(",")));
      if (this.coin) occupied.add(this.coin.join(","));
      const free = [];
      for (let y=0;y<n;y++) for (let x=0;x<n;x++) if (!occupied.has(x+","+y)) free.push([x,y]);
      return free.length ? free[Math.floor(Math.random()*free.length)] : null;
    }
    start() {
      this.play("start"); this.resetBoard(); this.state = "playing"; this.lastTime = 0;
      if (this.ui.settings.getAttribute("aria-hidden") === "false") this.closeSettings();
      this.updateUI(); this.ui.canvas.focus();
    }
    setPaused() { this.state = "paused"; this.play("stop"); this.updateUI(); }
    toggle() {
      if (this.state === "playing") this.setPaused();
      else if (this.state === "paused") { this.state = "playing"; this.lastTime = 0; this.play("start"); this.updateUI(); this.ui.canvas.focus(); }
      else this.start();
    }
    turn(dir) {
      if (this.state === "ready") this.start();
      if (this.state !== "playing" || this.next) return;
      const opposite = {up:"down",down:"up",left:"right",right:"left"};
      if (dir !== opposite[this.direction]) this.next = dir;
    }
    revive() {
      if (this.state !== "over" || this.revives >= 5) return;
      const distinct = this.snake.filter((p,i) => i === 0 || p[0] !== this.snake[i-1][0] || p[1] !== this.snake[i-1][1]);
      this.snake = distinct.reverse();
      if (this.snake.length > 1) {
        let dx = this.snake[0][0] - this.snake[1][0], dy = this.snake[0][1] - this.snake[1][1];
        if (dx > 1) dx = -1; else if (dx < -1) dx = 1;
        if (dy > 1) dy = -1; else if (dy < -1) dy = 1;
        this.direction = dx ? (dx > 0 ? "right" : "left") : dy ? (dy > 0 ? "down" : "up") : "right";
      } else this.direction = "right";
      this.previousSnake = this.snake.map(p => p.slice());
      this.next = null; this.state = "playing"; this.revives++; this.reviveTimer = 1.5;
      this.elapsed = 0; this.lastTime = 0; this.play("start"); this.vibrate(10); this.updateUI();
    }
    step() {
      const delta = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
      if (this.next) { this.direction = this.next; this.next = null; }
      const [dx,dy] = delta[this.direction], [hx,hy] = this.snake[0];
      const n = this.gridCount();
      const head = [(hx+dx+n)%n,(hy+dy+n)%n];
      const same = (a,b) => a && b && a[0]===b[0] && a[1]===b[1];
      const eating = same(head,this.food), golden = same(head,this.coin);
      if (this.snake.some(p=>same(p,head))) {
        this.state = "over"; this.play("over"); this.vibrate(30);
        this.options.best = Math.max(this.options.best, this.score); this.save(); this.updateUI(); return;
      }
      this.previousSnake = this.snake.map(p => p.slice());
      this.snake.unshift(head);
      if (eating) {
        this.score += Math.floor(this.options.speed * 10 / (SPEED_TIER_COUNT - 1)) + 2;
        this.play("eat"); this.vibrate(10); this.food = this.freeCell();
        if (!this.food) {
          this.state = "won"; this.play("start");
          this.options.best = Math.max(this.options.best, this.score); this.save();
        }
        else if (!this.coin && Math.random() < 0.3) {
          this.coin = this.freeCell(); this.coinValue = 1 + Math.floor(Math.random() * 9);
          this.coinTimer = (12 - this.coinValue * 0.8) * (1 + (1 - this.options.speed / (SPEED_TIER_COUNT - 1)) * 2);
          this.warned = false;
        }
      } else this.snake.pop();
      if (golden) { this.score += this.coinValue * 50; this.coin = null; this.play("coin"); this.vibrate(10); }
      this.updateUI();
    }
    updateUI() {
      const u = this.ui;
      u.score.textContent = String(this.score).padStart(4,"0"); u.best.textContent = String(this.options.best).padStart(4,"0");
      u.sound.textContent = this.options.sound ? "Sound on" : "Sound off";
      u.sound.setAttribute("aria-pressed", String(this.options.sound));
      u.vibration.textContent = this.options.vibration ? "Vibration on" : "Vibration off";
      u.vibration.setAttribute("aria-pressed", String(this.options.vibration));
      u.pause.textContent = this.state === "playing" ? "Pause" : this.state === "paused" ? "Resume" : "Start";
      u.padPause.dataset.state = this.state;
      u.padPause.hidden = this.state === "over" || this.state === "won";
      u.padPause.setAttribute("aria-label", this.state === "playing" ? "Pause game" : this.state === "paused" ? "Resume game" : "Start game");
      u.padPause.setAttribute("aria-pressed", String(this.state === "playing"));
      u.overlay.hidden = this.state === "playing";
      u.message.textContent = {ready:"YOUR NEXT HIGH SCORE AWAITS",paused:"PAUSED",over:"GAME OVER",won:"BOARD CLEARED!"}[this.state] || "";
      u.submessage.textContent = this.state === "ready" ? "TAP OR SWIPE TO START" : this.state === "over" ? "FINAL SCORE: " + this.score : "";
      u.begin.textContent = this.state === "paused" ? "Resume" : this.state === "over" || this.state === "won" ? "Play again" : "Start game";
      u.revive.hidden = this.state !== "over" || this.revives >= 5;
      u.revive.textContent = `Revive (${this.revives}/5)`;
      u.begin.onclick = () => this.state === "paused" ? this.toggle() : this.start();
      u.status.textContent = this.state === "over" ? "Final score: " + this.score : "";
    }
    themeRgb() {
      const selectedTheme = THEME_COLORS.find(theme => theme.hue === this.options.hue);
      if (selectedTheme && selectedTheme.rgb) return selectedTheme.rgb.map(channel => channel / 255);
      const h = this.options.hue / 100 * 6, x = 1 - Math.abs((h % 2) - 1);
      if (h < 1) return [1,x,0];
      if (h < 2) return [x,1,0];
      if (h < 3) return [0,1,x];
      if (h < 4) return [0,x,1];
      if (h < 5) return [x,0,1];
      return [1,0,x];
    }
    updateTheme() {
      const rgb = this.themeRgb().map(channel => Math.round(channel * 255));
      this.style.setProperty("--accent", `rgb(${rgb.join(",")})`);
    }
    vibrate(duration) { if (this.options.vibration && navigator.vibrate) navigator.vibrate(duration); }
    play(kind) {
      if (!this.options.sound) return;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        this.audio ||= new Audio();
        const ctx = this.audio;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const notes = {
          click:[[950,750,.04]], start:[[420,580,.08],[600,850,.1]],
          stop:[[650,400,.11]], eat:[[660,1180,.12]], coin:[[1318,1318,.09],[1760,1760,.18]],
          warn:[[850,700,.07],[850,700,.07]], over:[[440,300,.14],[290,140,.23]]
        }[kind] || [];
        let time = ctx.currentTime + .01;
        for (const [from,to,duration] of notes) {
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.type = "sine"; osc.frequency.setValueAtTime(from,time);
          osc.frequency.exponentialRampToValueAtTime(to,time+duration);
          gain.gain.setValueAtTime(.001,time);
          gain.gain.exponentialRampToValueAtTime(.16,time+.008);
          gain.gain.exponentialRampToValueAtTime(.001,time+duration);
          osc.connect(gain); gain.connect(ctx.destination); osc.start(time); osc.stop(time+duration+.01);
          osc.onended = () => { osc.disconnect(); gain.disconnect(); };
          time += duration + .025;
        }
      } catch (_) { /* Audio is optional on browsers without Web Audio. */ }
    }
    draw() {
      const canvas = this.ui.canvas, size = 600;
      if (canvas.width !== size) { canvas.width = size; canvas.height = size; }
      const ctx = canvas.getContext("2d"), n = this.gridCount(), tile = size/n;
      if (!ctx) return;
      const theme = this.themeRgb();
      const mix = (from,to,amount) => from.map((channel,i) => Math.round((channel * (1-amount) + to[i] * amount) * 255));
      const bodyColor = `rgb(${mix(theme,[122/255,174/255,79/255],.58).join(",")})`;
      const headColor = `rgb(${mix(theme,[190/255,255/255,117/255],.48).join(",")})`;
      ctx.fillStyle = "#0e1b1b"; ctx.fillRect(0,0,size,size);
      ctx.strokeStyle = "rgba(87,111,96,.12)"; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i=1;i<n;i++) { ctx.moveTo(i*tile,0);ctx.lineTo(i*tile,size);ctx.moveTo(0,i*tile);ctx.lineTo(size,i*tile); }
      ctx.stroke();
      const shapeRatio = .75 + .13 * ((this.options.shapeSize - 1) / 1.4);
      const interval = MIN_SPEED_INTERVAL * Math.max(1, tile / 25) /
        (1 + this.options.speed * SPEED_RATE_PER_TIER);
      const lerp = Math.min(1, this.elapsed / interval);
      const block = (p,fill,margin,shape="Square") => {
        if (!p) return;
        const x=p[0]*tile+margin,y=p[1]*tile+margin,w=tile-2*margin;
        ctx.fillStyle=fill; ctx.beginPath();
        if (shape === "Circle") ctx.ellipse(x+w/2,y+w/2,w/2,w/2,0,0,Math.PI*2);
        else if (shape === "Triangle") {
          const [dx,dy] = ({right:[1,0],left:[-1,0],down:[0,1],up:[0,-1]})[this.direction];
          ctx.moveTo(x+w/2+dx*w/2,y+w/2+dy*w/2);
          ctx.lineTo(x+w/2-dx*w/2-dy*w/2,y+w/2-dy*w/2+dx*w/2);
          ctx.lineTo(x+w/2-dx*w/2+dy*w/2,y+w/2-dy*w/2-dx*w/2); ctx.closePath();
        } else if (shape === "Diamond") { ctx.moveTo(x+w/2,y);ctx.lineTo(x+w,y+w/2);ctx.lineTo(x+w/2,y+w);ctx.lineTo(x,y+w/2);ctx.closePath(); }
        else if (shape === "Cross") { const t=w/3;ctx.rect(x+w/2-t/2,y,t,w);ctx.rect(x,y+w/2-t/2,w,t); }
        else ctx.rect(x,y,w,w);
        ctx.fill();
      };
      if (this.food) {
        const [x,y]=this.food, cx=(x+.5)*tile, cy=(y+.53)*tile, r=tile*.24*(1+Math.sin(this.globalTime*8)*.035);
        ctx.fillStyle="#841924";ctx.beginPath();ctx.ellipse(cx,cy+tile*.04,r*1.2,r,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#ee3443";ctx.beginPath();ctx.arc(cx-r*.38,cy-r*.12,r*.68,0,Math.PI*2);ctx.arc(cx+r*.38,cy-r*.12,r*.68,0,Math.PI*2);ctx.ellipse(cx,cy+tile*.05,r,r*.83,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#ff5b5d";ctx.beginPath();ctx.arc(cx-r*.32,cy-r*.16,r*.2,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle="#5b361f";ctx.lineWidth=Math.max(2,tile*.035);ctx.beginPath();ctx.moveTo(cx,cy-r*.74);ctx.lineTo(cx+tile*.02,cy-r*1.1);ctx.stroke();
        ctx.fillStyle="#5ecf53";ctx.beginPath();ctx.ellipse(cx+tile*.1,cy-r*.95,tile*.1,tile*.045,-.25,0,Math.PI*2);ctx.fill();
      }
      if (this.coin) {
        const [x,y]=this.coin, cx=(x+.5)*tile, cy=(y+.5)*tile;
        const speedMultiplier=1+(1-this.options.speed/(SPEED_TIER_COUNT-1))*2;
        const blinkRate=this.coinTimer<speedMultiplier ? .1 : .25;
        const blinking=this.coinTimer<2.5*speedMultiplier && this.coinTimer%(blinkRate*2)<blinkRate;
        const radius=tile*.34*(1+Math.sin(this.globalTime*12)*.035);
        ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.arc(cx+2,cy+3,radius,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=blinking?"#fff2a3":"#9b630e";ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=blinking?"#fff2a3":"#ffc226";ctx.beginPath();ctx.arc(cx,cy,radius*.82,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#7e4e0a";ctx.font=`bold ${Math.max(9,tile*.42)}px system-ui`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("$",cx,cy+1);
      }
      for (let i=this.snake.length-1;i>=0;i--) {
        const p=this.snake[i], previous=this.previousSnake[Math.min(i,this.previousSnake.length-1)];
        let drawX=p[0], drawY=p[1];
        if (previous && Math.abs(previous[0]-p[0])+Math.abs(previous[1]-p[1])<2) {
          drawX=previous[0]+(p[0]-previous[0])*lerp;drawY=previous[1]+(p[1]-previous[1])*lerp;
        }
        const margin=tile*(1-shapeRatio)/2+Math.max(1,tile*.015);
        const head=i===0, segmentColor=head?headColor:bodyColor;
        ctx.globalAlpha=1;block([drawX,drawY],segmentColor,margin,this.options.shape);
      }
      if (this.snake.length) {
        const [x,y]=this.snake[0], previous=this.previousSnake[0];
        const drawX=previous && Math.abs(previous[0]-x)+Math.abs(previous[1]-y)<2 ? previous[0]+(x-previous[0])*lerp : x;
        const drawY=previous && Math.abs(previous[0]-x)+Math.abs(previous[1]-y)<2 ? previous[1]+(y-previous[1])*lerp : y;
        const cx=(drawX+.5)*tile, cy=(drawY+.5)*tile, eye=Math.max(2,tile*.12), edge=tile*shapeRatio/2;
        const eyes=this.direction==="right"?[[cx+edge-eye*1.5,cy-edge+eye*2.5],[cx+edge-eye*1.5,cy+edge-eye*2.5]]:
          this.direction==="left"?[[cx-edge+eye*.5,cy-edge+eye*2.5],[cx-edge+eye*.5,cy+edge-eye*2.5]]:
          this.direction==="down"?[[cx-edge+eye*2.5,cy+edge-eye*1.5],[cx+edge-eye*2.5,cy+edge-eye*1.5]]:
            [[cx-edge+eye*2.5,cy-edge+eye*.5],[cx+edge-eye*2.5,cy-edge+eye*.5]];
        ctx.fillStyle="#0e1b1b";for(const [ex,ey] of eyes){ctx.fillRect(ex-eye/2,ey-eye/2,eye,eye);}
      }
    }
  }
  customElements.define("canrak-snake", CanrakSnake);
})();
