/* ============================================================
   لعبة: ٢٠٤٨ — حركة سطر/عمود مستقلة مع مراحل وأهداف بلا مؤقت
   ------------------------------------------------------------
   الآلية الجديدة:
   - 4×4 مربعات متساوية تمامًا. السحب الأفقي يحرك الصف الذي تلمسه،
     والسحب الرأسي يحرك العمود الذي تلمسه — حركة كل سطر مستقلة
     عن غيره، لا تتحرك كل الأعمدة/الصفوف مرة واحدة
   - الرقم الجديد (2 أو 4) يظهر في السطر/العمود الذي حركته فقط
   - الرقمان المتشابهان يندمجان عند التصاقهما — مع حركة انسيابية
     لبلاطات السطر المحرك وحده
   - شريط هدف تفاعلي أعلى الشاشة: يمتلئ كلما اقتربت من الرقم
     المطلوب ويبدأ بالنبض والتوهج عند الاقتراب — يعرف اللاعب
     كم بقي نظريًا من نظرة واحدة
   - الفوز بالمرحلة: بلوغ الرقم المطلوب — بلا أي مؤقت زمني إطلاقًا:
     المرحلة 1 عند 64، المرحلة 2 عند 1024، ثم 2048 و4096 وهكذا
   - الجدران تظهر من المرحلة الثالثة (تضييق تدريجي للمساحة)
   - الجولة تخسر فقط عند انسداد اللوح بلا حركات متبقية
   ============================================================ */
import { fitBox } from "./engine.js";
import { t } from "../i18n.js";

const SIZE = 4;
const WALL = -1;
const MOVE_ANIM_MS = 130;   // مدة انزلاق البلاطة
const SPAWN_P4 = 0.1;       // 10% بلاطات جديدة بقيمة 4

/** هدف المرحلة: 1: 64، 2: 1024، ثم مضاعفة (2048، 4096…) */
function stageTarget(stage) {
  if (stage <= 1) return 64;
  return 1024 * Math.pow(2, stage - 2);
}
/** الجدران: تظهر من المرحلة الثالثة وتتزايد (بحد أقصى 4) */
function wallsForStage(stage) {
  return stage >= 3 ? Math.min(4, stage - 2) : 0;
}

export default {
  id: "2048",
  hudLabelKey: "play.stages",
  economy: { milestoneStart: 1, milestoneEvery: 1, milestoneReward: 3 },

  mount(host, ctx) {
    const board = document.createElement("div");
    board.className = "board2048";
    host.appendChild(board);
    const bg = document.createElement("div");
    bg.className = "bg2048";
    board.appendChild(bg);
    const unfit = fitBox(host, board, 1);

    let stage = 1;          // المرحلة الحالية (هدفها)
    let stages = 0;         // المراحل المكتملة (وحدات التقدم)
    let target = stageTarget(1);
    let grid = [];          // grid[r][c] = بلاطة | WALL | null
    let tiles = [];         // {id, r, c, v, el, face}
    let state = "idle";    // idle | play | stageclear | over
    let paused = false;     // إيقاف مؤقت خلف نوافذ المنصة
    let pending = 0;
    let idSeq = 1;
    let touch = null;       // {x, y, r, c}
    let cellPx = 80;
    const GAP = 8;
    const PAD = 8;

    /* ---- الأبعاد: مربعات متساوية تملأ اللوح ---- */
    function layout() {
      const w = board.clientWidth;
      if (w < 20) return;
      cellPx = (w - 2 * PAD - (SIZE - 1) * GAP) / SIZE;
      for (const tl of tiles) applyPos(tl);
    }
    const ro = new ResizeObserver(layout);
    ro.observe(board);

    const posOf = (r, c) => ({ x: PAD + c * (cellPx + GAP), y: PAD + r * (cellPx + GAP) });
    function applyPos(tl) {
      const { x, y } = posOf(tl.r, tl.c);
      tl.el.style.width = cellPx + "px";
      tl.el.style.height = cellPx + "px";
      tl.el.style.transform = `translate(${x}px, ${y}px)`;
    }

    /* ---- HUD البصري: المرحلة + شريط الهدف التفاعلي (نسبة القرب من
       الرقم المطلوب — ينبض عند الاقتراب) + أعلى بلاطة ---- بلا مؤقت */
    function hud() {
      const top = topTile();
      /* نسبة التقدم نحو الهدف على مقياس لوغاريتمي: كل دمج يرفع الشريط
         فيعرف اللاعب كم بقي نظريًا من نظرة واحدة */
      const base = top >= 2 ? Math.log2(top / 2) : 0;
      const span = Math.log2(target / 2) || 1;
      const progress = Math.max(0, Math.min(1, base / span));
      ctx.onHud({
        units: stages,
        chips: [
          { label: t("2048.stage"), value: String(stage), icon: "flag" },
          { label: t("2048.goal"), value: String(target), icon: "target", tone: "gold", ratio: progress, near: progress >= 0.7 },
          { label: t("play.tiles"), value: String(top), icon: "star" },
        ],
      });
    }

    /* ---- البلاطات ---- */
    function createTile(r, c, v, fresh) {
      const el = document.createElement("div");
      el.className = "tile2048";
      const face = document.createElement("div");
      face.className = "tile-face cell2048";
      face.dataset.v = String(v);
      face.textContent = String(v);
      el.appendChild(face);
      board.appendChild(el);
      const tl = { id: idSeq++, r, c, v, el, face };
      grid[r][c] = tl;
      tiles.push(tl);
      applyPos(tl);
      if (fresh) face.classList.add("new");
      return tl;
    }

    function dropTile(tl) {
      if (grid[tl.r][tl.c] === tl) grid[tl.r][tl.c] = null;
      tiles = tiles.filter((o) => o !== tl);
      tl.el.remove();
    }

    function setTileValue(tl, v) {
      tl.v = v;
      tl.face.dataset.v = String(v);
      tl.face.textContent = String(v);
      tl.face.classList.remove("new", "pop");
      void tl.face.offsetWidth; // إعادة تشغيل حركة النبض
      tl.face.classList.add("pop");
    }

    function moveTo(tl, r, c) {
      grid[tl.r][tl.c] = grid[tl.r][tl.c] === tl ? null : grid[tl.r][tl.c];
      tl.r = r;
      tl.c = c;
      grid[r][c] = tl;
      applyPos(tl); // انزلاق سلس — بلاطة السطر المحرك وحدها تتحرك
    }

    /* ---- الخلفية: 16 خانة متساوية + الجدران ---- */
    function renderBg() {
      bg.replaceChildren();
      for (let r = 0; r < SIZE; r += 1) {
        for (let c = 0; c < SIZE; c += 1) {
          const cell = document.createElement("div");
          cell.className = "cell2048";
          if (grid[r][c] === WALL) cell.classList.add("wall");
          bg.appendChild(cell);
        }
      }
    }

    /* ---- حركة سطر واحد (صف أو عمود) باتجاه محدد ---- */
    function lineCells(axis, index, reversed) {
      const cells = [];
      for (let i = 0; i < SIZE; i += 1) {
        cells.push(axis === "row" ? { r: index, c: i } : { r: i, c: index });
      }
      return reversed ? cells.reverse() : cells;
    }

    /** يحرك سطرًا واحدًا: يعيد true إذا حدثت أي حركة أو دمج */
    function slideLine(axis, index, toward) {
      const cells = lineCells(axis, index, toward === 1);
      let moved = false;
      /* مقاطع السطر بين الجدران: كل مقطع ينزلق باستقلال */
      let seg = [];
      const flush = () => {
        if (!seg.length) return;
        slideSegment(seg);
        seg = [];
      };
      for (const pos of cells) {
        if (grid[pos.r][pos.c] === WALL) { flush(); continue; }
        seg.push(pos);
      }
      flush();
      return moved;

      /* انزلاق مقطع واحد: البلاطات تتراص نحو جهة الحركة مع الدمج */
      function slideSegment(segment) {
        const segTiles = segment
          .map((p) => grid[p.r][p.c])
          .filter((o) => o && o !== WALL);
        let write = 0;
        for (let i = 0; i < segTiles.length; i += 1) {
          const a = segTiles[i];
          const spot = segment[write];
          if (i + 1 < segTiles.length && segTiles[i + 1].v === a.v) {
            /* دمج: البلاطتان تنزلقان إلى الخانة نفسها ثم تندمجان */
            const b = segTiles[i + 1];
            moveTo(a, spot.r, spot.c);
            moveTo(b, spot.r, spot.c);
            grid[spot.r][spot.c] = a;
            const nv = a.v * 2;
            setTimeout(() => {
              dropTile(b);
              setTileValue(a, nv);
              ctx.sfx.merge();
            }, MOVE_ANIM_MS);
            /* القيم المنطقية تتحدث فورًا حتى يبقى اللوح صالحًا للفحص */
            a.v = nv;
            b.v = -1;
            i += 1; // الزوج استُهلك
            moved = true;
          } else {
            if (a.r !== spot.r || a.c !== spot.c) moved = true;
            moveTo(a, spot.r, spot.c);
          }
          write += 1;
        }
      }
    }

    /* ---- هل تبقى حركة ممكنة؟ (خانة فارغة أو جاران متشابهان) ---- */
    function hasMoves() {
      for (let r = 0; r < SIZE; r += 1) {
        for (let c = 0; c < SIZE; c += 1) {
          const v = grid[r][c];
          if (v === null) return true;
          if (v === WALL) continue;
          if (c + 1 < SIZE && grid[r][c + 1] === v) return true;
          if (r + 1 < SIZE && grid[r + 1][c] === v) return true;
        }
      }
      return false;
    }

    /** بلاطة جديدة (2 أو 4) داخل السطر/العمود الذي حركه اللاعب فقط */
    function spawnInLine(axis, index) {
      const empties = [];
      for (let i = 0; i < SIZE; i += 1) {
        const r = axis === "row" ? index : i;
        const c = axis === "row" ? i : index;
        if (grid[r][c] === null) empties.push([r, c]);
      }
      if (!empties.length) return;
      const [r, c] = empties[Math.floor(Math.random() * empties.length)];
      createTile(r, c, Math.random() < SPAWN_P4 ? 4 : 2, true);
      ctx.sfx.pop();
    }

    function topTile() {
      return tiles.reduce((m, tl) => Math.max(m, tl.v), 0);
    }

    /* ---- تنفيذ الحركة ---- */
    function move(axis, index, toward) {
      if (state !== "play" || paused) return;
      const moved = slideLine(axis, index, toward);
      if (!moved) return;
      ctx.sfx.tap();
      spawnInLine(axis, index); // الرقم الجديد يظهر في السطر المحرّك
      hud();
      checkStage();
      if (state === "play" && !hasMoves()) {
        state = "over";
        ctx.sfx.miss();
        finish();
      }
    }

    /* بلوغ الهدف = إتمام المرحلة (قد تُجتاز مرحلتان دفعة واحدة) */
    function checkStage() {
      let cleared = false;
      while (topTile() >= target && state !== "over") {
        stages += 1;
        stage = stages + 1;
        target = stageTarget(stage);
        cleared = true;
      }
      if (cleared && state === "play") {
        state = "stageclear";
        ctx.sfx.win();
        hud(); // شاشة الفاصل بين المراحل تفتح من الواجهة الموحدة
      }
    }

    function finish() {
      clearTimeout(pending);
      pending = setTimeout(() => {
        pending = 0;
        ctx.onLose({
          units: stages,
          canRevive: true,
          reviveNote: t("2048.revive"),
        });
      }, 500);
    }

    /* ---- تهيئة اللوح ---- */
    function newBoard() {
      grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
      tiles.forEach((tl) => tl.el.remove());
      tiles = [];
      for (let i = 0; i < 2; i += 1) {
        const r = Math.floor(Math.random() * SIZE);
        const c = Math.floor(Math.random() * SIZE);
        if (grid[r][c]) { i -= 1; continue; }
        createTile(r, c, Math.random() < SPAWN_P4 ? 4 : 2, true);
      }
      renderBg();
    }

    function startRound() {
      stage = 1;
      stages = 0;
      target = stageTarget(1);
      newBoard();
      state = "play";
      hud();
    }

    /** المرحلة التالية: هدف جديد + جدار إضافي من المرحلة الثالثة */
    function nextStage() {
      const wantWalls = wallsForStage(stage);
      const haveWalls = grid.flat().filter((v) => v === WALL).length;
      if (wantWalls > haveWalls) {
        const empties = [];
        grid.forEach((row, r) => row.forEach((v, c) => { if (v === null) empties.push([r, c]); }));
        if (empties.length) {
          const [r, c] = empties[Math.floor(Math.random() * empties.length)];
          grid[r][c] = WALL;
          renderBg();
        }
      }
      state = "play";
      hud();
    }

    /* ---- الإدخال: سحب على سطر بعينه (صف أو عمود) ---- */
    function cellFromPoint(e) {
      const rect = board.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const c = Math.max(0, Math.min(SIZE - 1, Math.floor((x - PAD) / (cellPx + GAP))));
      const r = Math.max(0, Math.min(SIZE - 1, Math.floor((y - PAD) / (cellPx + GAP))));
      return { r, c };
    }
    function onDown(e) {
      touch = { x: e.clientX, y: e.clientY, ...cellFromPoint(e) };
    }
    function onUp(e) {
      if (!touch || state !== "play" || paused) { touch = null; return; }
      const dx = e.clientX - touch.x;
      const dy = e.clientY - touch.y;
      const tRow = touch.r;
      const tCol = touch.c;
      touch = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        /* أفقي: يتحرك الصف الذي لمسته اللاعب */
        move("row", tRow, dx > 0 ? 1 : -1);
      } else {
        /* رأسي: يتحرك العمود الذي لمسته اللاعب */
        move("col", tCol, dy > 0 ? 1 : -1);
      }
    }
    board.addEventListener("pointerdown", onDown);
    board.addEventListener("pointerup", onUp);
    board.addEventListener("pointercancel", () => { touch = null; });

    return {
      start() { startRound(); layout(); },
      stop() {
        ro.disconnect();
        unfit();
        clearTimeout(pending);
        board.removeEventListener("pointerdown", onDown);
        board.removeEventListener("pointerup", onUp);
        board.remove();
      },
      /* إيقاف مؤقت خلف نوافذ المنصة (لا مؤقت يُجمّد — اللوح ساكن أصلًا) */
      pause() { paused = true; },
      /* استئناف: بعد شاشة الفاصل تبدأ المرحلة التالية بهدفها الجديد */
      resume() {
        paused = false;
        if (state === "stageclear") nextStage();
      },
      /* متابعة اللعب بعد الإعلان: يفتح اللوح إن كان مسدودًا (لا مؤقت بعد اليوم) */
      revive() {
        if (state !== "over") return;
        clearTimeout(pending);
        pending = 0;
        if (!hasMoves()) {
          /* فتح اللوح: إزالة أصغر 4 بلاطات */
          const byV = [...tiles].sort((a, b) => a.v - b.v).slice(0, 4);
          byV.forEach((tl) => dropTile(tl));
          spawnInLine("row", Math.floor(Math.random() * SIZE));
        }
        state = "play";
        hud();
      },
    };
  },
};
