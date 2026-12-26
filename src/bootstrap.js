// Bootstrapper for Gekitotsu Fortress (激突要塞！ v1.3)
import { SWFRuntime, StageQuality } from './swf_runtime.js';
import { MainTimeline, AI_STAGE_PASSWORDS } from './game_main.js';

async function boot() {
  const canvas = document.getElementById('game-canvas');
  const overlayEl = document.getElementById('text-overlay');
  const loaderEl = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderLabel = document.getElementById('loader-label');
  const stageFrame = document.getElementById('stage-frame');

  const pillGold = document.getElementById('pill-gold');
  const pillTech = document.getElementById('pill-tech');
  const btnScale = document.getElementById('btn-scale');
  const btnSandbox = document.getElementById('btn-sandbox');
  const btnResetSave = document.getElementById('btn-reset-save');
  const selectPass = document.getElementById('stage-pass-select');
  const btnCopyPass = document.getElementById('btn-copy-pass');

  // Populate official stage password helper (Stages 1-11 are <= ¥1500 valid for VS/Spectator)
  for (let s = 1; s <= 11; s++) {
    const opt = document.createElement('option');
    opt.value = AI_STAGE_PASSWORDS[String(s)];
    opt.textContent = `Stage ${s} 官方要塞 (可对战/观战)`;
    selectPass.appendChild(opt);
  }

  const rt = new SWFRuntime(canvas, overlayEl);
  rt._applyQuality(StageQuality.HIGH);

  try {
    loaderBar.style.width = '30%';
    loaderLabel.textContent = 'LOADING SWF VECTORS, BITMAPS & 45 SOUNDS...';
    const [assetsResp, soundsResp] = await Promise.all([
      fetch('assets/swf_assets.json'),
      fetch('assets/sounds_bundle.json'),
    ]);
    const [assetsJson, soundsJson] = await Promise.all([
      assetsResp.json(),
      soundsResp.ok ? soundsResp.json() : Promise.resolve(null),
    ]);
    loaderBar.style.width = '65%';
    await rt.loadAssets(assetsJson, 'assets/sounds/', soundsJson);

    loaderBar.style.width = '85%';
    loaderLabel.textContent = 'INITIALIZING GAME ENGINE...';

    const game = new MainTimeline(rt);
    window.__GAME__ = game;
    window.__RT__ = rt;

    const updateHud = (st) => {
      const g = ('0000' + st.gold).slice(-4);
      pillGold.textContent = st.sandbox ? `¥${g} (沙盒)` : `¥${g}`;
      pillTech.textContent = `突破 ${Math.min(16, st.tech)}/16`;
      pillGold.classList.toggle('sandbox', st.sandbox);
      btnSandbox.classList.toggle('active', st.sandbox);
      btnSandbox.textContent = st.sandbox ? '沙盒全解锁：开' : '沙盒全解锁：关';
    };

    game.onStateChange = updateHud;
    game.init();
    rt.setupInputListeners();

    updateHud({
      mode: game.game_mode,
      mode3: game.game_mode3,
      wave: game.wave,
      tech: game.tech,
      gold: game.gold,
      sandbox: false,
    });

    loaderBar.style.width = '100%';
    rt.startLoop();

    setTimeout(() => {
      loaderEl.classList.add('hidden');
    }, 120);

    // UI Helper buttons (outside the 640x480 game stage)
    let isNative1x = false;
    btnScale.addEventListener('click', () => {
      isNative1x = !isNative1x;
      stageFrame.classList.toggle('native-1x', isNative1x);
      btnScale.textContent = isNative1x ? '缩放：原尺寸 640×480' : '缩放：自适应';
    });

    btnSandbox.addEventListener('click', () => {
      game.toggleSandboxMode();
    });

    let resetArmed = false;
    let resetTimer = null;
    btnResetSave.addEventListener('click', () => {
      if (!resetArmed) {
        resetArmed = true;
        btnResetSave.classList.add('armed');
        btnResetSave.textContent = '再次点击确认清空';
        resetTimer = setTimeout(() => {
          resetArmed = false;
          btnResetSave.classList.remove('armed');
          btnResetSave.textContent = '重置存档';
        }, 3000);
      } else {
        clearTimeout(resetTimer);
        resetArmed = false;
        btnResetSave.classList.remove('armed');
        btnResetSave.textContent = '重置存档';
        game.resetSaveData();
      }
    });

    btnCopyPass.addEventListener('click', async () => {
      const code = selectPass.value;
      try {
        await navigator.clipboard.writeText(code);
        btnCopyPass.textContent = '已复制 ✓';
      } catch (_e) {
        // Fallback: if currently on password input screen, fill directly
        if (game.dict['f_pass_bg']?.passwin?.passtxt) {
          game.dict['f_pass_bg'].passwin.passtxt.text = code;
          btnCopyPass.textContent = '已填入 ✓';
        } else {
          btnCopyPass.textContent = '复制失败';
        }
      }
      setTimeout(() => {
        btnCopyPass.textContent = '复制密码';
      }, 1400);
    });
  } catch (err) {
    console.error('Boot failed:', err);
    loaderLabel.textContent = 'LOAD ERROR: ' + err.message;
  }
}

boot();
