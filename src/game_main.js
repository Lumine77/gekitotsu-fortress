// FORT05_fla:MainTimeline — 100% faithful port of 激突要塞！ v1.3 main controller
// Includes all 16 official stage passwords, 30 units/blocks, 45 sound effects,
// base-61 password encoder/decoder, localStorage SharedObject save system,
// and all 13 game states across all 4 modes.

import {
  Sprite,
  ColorTransform,
  SoundWrapper,
  Event,
  MouseEvent,
  KeyboardEvent,
  Keyboard,
  StageQuality,
} from './swf_runtime.js';

import {
  GRP01_BG,
  GRP02_TITLE,
  GRP03_DESIGN,
  GRP04_ALLOW,
  GRP05_TAB,
  GRP07_HEART,
  GRP08_GAMEOVER,
  GRP_HELP,
  GRP_HEAL,
  GRP_LASER,
  GRP_PASS_BG,
  GRP_PRIZE,
  GRP_REPAIR,
  GRP_STAGE,
  SYSTEM_BG,
  SYSTEM_MINIDOT_1,
  SYSTEM_MINIDOT_2,
  SYSTEM_MINIMAP,
  SYSTEM_MINIMAP_BG,
  SYSTEM_SLIDE,
  MC,
  ETC01_HITS,
  ETC04_DOKKAN,
  ETC05_FORT,
  ETC06_BLOCK,
  ETC08_CORE,
  ETC09_HP_BAR,
  ETC10_BRAST,
  ETC12_HITS_TATE,
  ETC13_KAISI,
  EDIT01_UNIT,
  EDIT02_CORE,
  WALL00_CORE,
  WALL01_BASE,
} from './entities_etc.js';

import { ATK24_KAI, WALL02_BOSS } from './entities_atk.js';

import {
  UNIT01_YUMI,
  UNIT02_GUN,
  UNIT03_KEN,
  UNIT04_TATE,
  UNIT05_BOMB,
  UNIT06_MAGIC,
  UNIT07_DOKYU,
  UNIT08_YARI,
  UNIT09_CANNON,
  UNIT10_NAGI,
  UNIT11_HANE,
  UNIT12_RETSU,
  UNIT13_SHOTGUN,
  UNIT14_SNIPER,
  UNIT15_UKI,
  UNIT16_MISSILE,
  UNIT17_REPAIR,
  UNIT18_HEAL,
  UNIT19_KABE,
  UNIT20_TOBI,
  UNIT21_SEN,
  UNIT22_MINIGUN,
  UNIT23_HEN,
  UNIT24_KAI,
  UNIT25_WOOD,
  UNIT26_STONE,
  UNIT27_PAPER,
  UNIT28_IRON,
  UNIT29_JET,
  UNIT30_TURBO,
} from './entities_unit.js';

import {
  BTN01_DESIGN,
  BTN02_START,
  BTN03_PAUSE,
  BTN04_VISUAL,
  BTN05_SOUND,
  BTN06_TAB,
  BTN07_SUBMIT,
  BTN09_PASSWORD,
  BTN10_BACK_DESGIN,
  BTN11_SAVE,
  BTN12_SLOT,
  BTN13_LOAD,
  BTN14_INIT,
  BTN15_VIEWMODE,
  BTN16_TITLE,
  BTN17_RETRY,
  BTN18_GIVEUP,
  BTN19_PASS_SUBMIT,
  BTN20_VS,
  BTN21_KANSEN,
  BTN22_ASOBIKATA,
  BTN23_NEXT,
  BTN24_HAYAOKURI,
  BTN25_STAGE_NEXT,
  BTN26_STAGE_BACK,
} from './entities_btn.js';

const SAVE_STORAGE_KEY = 'gekitotu_sharedobject_v1';

// Official 16-stage AI fortress passwords from FORT05.swf
export const AI_STAGE_PASSWORDS = {
  '1': '000P6Rp01coQp01cpvp01cq9p01codp011Dtp00PSJp00F908pWcd17mfGeg7mxDCV9mT138',
  '2': '000fl7p00zKdp00Imjp00QH2p0102Lp00IU8p00Aj1p00QYtanl2bYanc4OzanbW1DamTbancpVtBEcl61K9cmOSH6p018nuanl9Iw',
  '3': '000fFip00Iq5p00xEyp00l1up005GJp00Qelp005nRp00ewfp00nECb09bRzb1e8beb1vB1CbpVmoebpUWnhbpDQWkb00yscbpUIES800p03bpvdpz',
  '4': '000f40r00zupr00IDP200zdt2pQWB9r00TpH2pR7irq01mjlq01mk1q01mkFq01mBIq01mCnq01mD2r00fCFr00Sio9n3hV3b10VA7r015FHcnH91l',
  '5': '000plrt005cut005skt005rKq00KjHq00Kj9q00KiA4pWcJN8pWbVCq01zyB401xVH8pWbE05mYy855nunvL2p8C1B2oPQHD',
  '6': '000fmyq00AjBq00Akaq00AkIq00Algq00Aj3q01A4D4pNnVxp00gsMdoUn6Rd0RhNkf04QcSp00pkLq00AlPq00Aivf0hSHpfpLSxHf0quOgp007kqfpUJe0d01yYw',
  '7': '000g8Eq00P4aq00P4Iq00P5iq00P5Qq00FX2q00wOEq00npSq00ehvq004RJq00P6pekzQ7TemsyuTengjqJekzGrJemSHLn4oHA0Kp00ejUp00nbTp005bxp00wkhp00FsEp00OkDekdXx441rN7J',
  '8': '000f8tq014F34oqcwGq00VAIq00ORnq00H4r4oHHvH4pIzvS4oHzYb4pDJoMgpVxXzgmGc0dgjvcSxggkdLR',
  '9': '000phct004iEt004jet004Act004Raq010Pqq00Reiq00ICc4011Ts4pR7MX4pVlMaipHExohddOSTh3Kv0pt004RJ',
  '10': '001h1zs01A73s01A6us01A5Vs01zNYs01qpds01hgPs017R5hoDbwHho3YwuggoqadejDXq6icVPq3ejzpNF',
  '11': '000ruBu00Y1Lu00PpCu00H4S405ois4pVKRs400QK34pMxCIhph7GWicQXIGio7WoAdmKC5C',
  '12': '000P6RjjzLfpj05qFNj3kjmhs01grGepVuoLggbGbA4pVTGes017R542xjV2s017P94mTJjSh0zCUpipMdrFq00QXpq00OQLq00p2Y',
  '13': '000eQclpUK3XlpV0nolpQR1W4pIfTas00zgts00qnWs00fDds004C4s00HRBs00Qdms00Qui4np9etkgT0Xhq005nQq00eMCq00nV140zMhN4oyNn44molgIq00xkNkgTaDrkgk55G',
  '14': '000PG0npVLFD401AUg4pirjq4oDDst4nCNSpioD69PhpDDvQq004jqq00drNq004Srq00du2s00m5Cs00mAbnpUPBLn0uTvYn005pGnpQrHJnp9slKq019Kqq01jaGq01s3g4pV0yk404L5U',
  '15': '000foQonhcbqs005nJonowxM4juCjS4pRNNxq00dsMq00pPRq00CKPq00QKkioufvNihU1jHhf6G9BkfNTHWm0056NlcVEVHm013QRn00Cdvm00CdvejuVXPm00pyVgfSslCm00dIDejvnBTm00QJM',
  '16': '000P6Rs018obs018nBs018n4s018mus018oIs00Ygls00OQzs00FYAs00x7Bs00x73s00x6ts00x5Vs00xlLs00Gu9s00PCws00Yuvs01A31s01AjXs01Akws01ABus01AC3s01rdhs01hNvs01hLgs01qTDs01hvYs01qUKs00nW0s00exes0058ss00592s004Scs004SKs005aGs00ezss00nYes00ehXs00nGJnpW46QnpW3Okn0JkaOnozbImnpV1oun00nHinpyP07n0v4fes018Cls018BMs018Bgs00xlds00xkGs00xk8s00Gsws00PRis0100Fs00PBXn0ITkfs0101Js00GtBn1atESn00Gt4s00x8as00x8Is00x9gs018FFs018WDs018Xbs00GhDs00PGps00YONs00Ggys00P8xs00Yxjnpvc3Tnp907InpVjI0',
};

const SOUND_FLAG_PAIRS = [
  ['se_yumi_flg', 'se_yumi', 'WAV_YUMI'],
  ['se_poko_flg', 'se_poko', 'WAV_POKO'],
  ['se_dokan_flg', 'se_dokan', 'WAV_DOKAN'],
  ['se_goro_flg', 'se_goro', 'WAV_GORO'],
  ['se_kudake_flg', 'se_kudake', 'WAV_KUDAKE'],
  ['se_click_flg', 'se_click', 'WAV_CLICK'],
  ['se_gun_flg', 'se_gun', 'WAV_GUN'],
  ['se_buy_flg', 'se_buy', 'WAV_BUY'],
  ['se_poi_flg', 'se_poi', 'WAV_POI'],
  ['se_swing_flg', 'se_swing', 'WAV_SWING'],
  ['se_save_flg', 'se_save', 'WAV_SAVE'],
  ['se_fort_dmg_flg', 'se_fort_dmg', 'WAV_FORT_DMG'],
  ['se_dora_flg', 'se_dora', 'WAV_DORA'],
  ['se_dokadokan_flg', 'se_dokadokan', 'WAV_DOKADOKAN'],
  ['se_heal_flg', 'se_heal', 'WAV_HEAL'],
  ['se_repair_flg', 'se_repair', 'WAV_REPAIR'],
  ['se_engine_bomb_flg', 'se_engine_bomb', 'WAV_ENGINE_BOMB'],
  ['se_metal_flg', 'se_metal', 'WAV_METAL'],
  ['se_bomb_flg', 'se_bomb', 'WAV_BOMB'],
  ['se_beam_flg', 'se_beam', 'WAV_BEAM'],
  ['se_yari_flg', 'se_yari', 'WAV_YARI'],
  ['se_cannon_flg', 'se_cannon', 'WAV_CANNON'],
  ['se_nagi_flg', 'se_nagi', 'WAV_NAGI'],
  ['se_bound_flg', 'se_bound', 'WAV_BOUND'],
  ['se_retsu_flg', 'se_retsu', 'WAV_RETSU'],
  ['se_shotgun_flg', 'se_shotgun', 'WAV_SHOTGUN'],
  ['se_sniper_flg', 'se_sniper', 'WAV_SNIPER'],
  ['se_sniper2_flg', 'se_sniper2', 'WAV_SNIPER2'],
  ['se_uki_flg', 'se_uki', 'WAV_UKI'],
  ['se_missile_flg', 'se_missile', 'WAV_MISSILE'],
  ['se_tate_flg', 'se_tate', 'WAV_TATE'],
  ['se_tobi_flg', 'se_tobi', 'WAV_TOBI'],
  ['se_tobi_bomb_flg', 'se_tobi_bomb', 'WAV_TOBI_BOMB'],
  ['se_tank_flg', 'se_tank', 'WAV_TANK'],
  ['se_poi2_flg', 'se_poi2', 'WAV_POI2'],
  ['se_minigun_flg', 'se_minigun', 'WAV_MINIGUN'],
  ['se_ministart_flg', 'se_ministart', 'WAV_MINISTART'],
  ['se_ikimono_flg', 'se_ikimono', 'WAV_IKIMONO'],
  ['se_win_flg', 'se_win', 'WAV_WIN'],
  ['se_lose_flg', 'se_lose', 'WAV_LOSE'],
  ['se_ending_flg', 'se_ending', 'WAV_ENDING'],
  ['se_boss_flg', 'se_boss', 'WAV_BOSS'],
];

export class MainTimeline extends Sprite {
  constructor(rt) {
    super();
    this.rt = rt;
    rt.root = this;

    // Optional observer callback for external shell UI
    this.onStateChange = null;
    this._sandboxBackup = null;

    // Bound listeners for clean add/remove
    this._onMouseMoveCursor = this._handleMouseMoveCursor.bind(this);
    this._onMainEnterFrame = this._mainEnterFrame.bind(this);
    this._onMouseLDown = this.MouseLDownFunc.bind(this);
    this._onMouseLUp = this.MouseLUpFunc.bind(this);
    this._onMouseLDownMM = this.MouseLDownFuncMM.bind(this);
    this._onMouseLDownSB = this.MouseLDownFuncSB.bind(this);
    this._onKeyDownD = this.KeyDownD.bind(this);
    this._onKeyUpD = this.KeyUpD.bind(this);
    this._onKeyDownBattle = this.KeyDown.bind(this);
  }

  init() {
    // Load SharedObject('gekitotu') from localStorage
    this.save_txt = new Array(5);
    this.save_date = new Array(5);
    this.save_money = new Array(5);
    this.gold = 300;
    this.tech = 0;

    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved.gold === 'number') this.gold = saved.gold;
        if (typeof saved.tech === 'number') this.tech = saved.tech;
        if (Array.isArray(saved.save_txt)) this.save_txt = saved.save_txt;
        if (Array.isArray(saved.save_date)) this.save_date = saved.save_date;
        if (Array.isArray(saved.save_money)) this.save_money = saved.save_money;
      }
    } catch (_e) {
      // Ignore storage read error
    }

    this.game_mode = 'title_setup';
    this.game_mode2 = '';
    this.game_mode3 = '';
    this.game_mode4 = 0;
    this.cost = 0;
    this.cost_txt = '0000';
    this.fort_hp = [];
    this.pass_txt_1p = '';
    this.pass_txt_2p = '';
    this.wave = 1;
    this.kekkai_dict = {};
    this.kekkai_idx = 0;
    this.kekkai_cnt = [];
    this.mouse_up_flg = false;
    this.haya_flg = false;
    this.sound_flg = true;
    this.pause_flg = false;
    this.visual_flg = 0;
    this.edit_flg = 0;
    this.stage_click_flg = false;
    this.dokkan_flg = [];
    this.hp0_flg = [];
    this.shift_flg = false;
    this.dict = {};
    this.id = 0;
    this.wrk_obj = {};
    this.i = 0;
    this.j = 0;
    this.k = 0;
    this.wrk = 0;
    this.pskey = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    this.wrk_str = '';
    this.wrk_int = 0;
    this.pass_code = '';
    this.chr1 = '';
    this.chr2 = '';
    this.chr3 = '';
    this.chr4 = '';
    this.chr5 = '';
    this.chr6 = '';

    this.ai_dict = { ...AI_STAGE_PASSWORDS };

    // Audio wrappers + flags
    this.trans = { volume: 0.3 };
    this.se_yarare_flg = [false, false, false];
    this.se_yarare = [
      new SoundWrapper('WAV_YARARE1'),
      new SoundWrapper('WAV_YARARE2'),
      new SoundWrapper('WAV_YARARE3'),
    ];
    for (const [flgKey, sndKey, wavName] of SOUND_FLAG_PAIRS) {
      this[sndKey] = new SoundWrapper(wavName);
      this[flgKey] = false;
    }

    // Camera / View state
    this.view_mode = 1;
    this.wrk_dis = 0.333333;
    this.win_x = 0;
    this.win_y = 0;
    this.wrk_wheel = 0;
    this.win_xs = 0;
    this.win_ys = 0;
    this.minimode = false;
    this.old_x = 0;
    this.old_y = 0;
    this.old_cx = 0;
    this.old_cy = 0;
    this.slidemode = false;
    this.slide_y = 0;

    // Locked unit silhouette ColorTransform
    this.color = new ColorTransform(0, 0, 0, 1, 0, 0, 0, 0);

    // Core Display Hierarchy
    this.dict['root'] = new Sprite();
    this.addChild(this.dict['root']);
    this.dict['btn_visual'] = new BTN04_VISUAL(15, 465);
    this.addChild(this.dict['btn_visual']);
    this.dict['btn_sound'] = new BTN05_SOUND(40, 465);
    this.addChild(this.dict['btn_sound']);

    // Custom Flash mouse cursor (always topmost, never intercepts clicks)
    this.rt.mouseHidden = true;
    this.dict['MOUSE'] = new MC();
    this.dict['MOUSE'].mouseEnabled = false;
    this.dict['MOUSE'].cacheAsBitmap = true;
    this.dict['MOUSE'].x = 320;
    this.dict['MOUSE'].y = 240;
    this.addChild(this.dict['MOUSE']);

    this.stage.addEventListener(MouseEvent.MOUSE_MOVE, this._onMouseMoveCursor);

    // Fortress designs & 30 unit/block definitions
    this.unit_design = [];
    this.unit_design2P = [];
    this.unit_data = [];
    this.unit_data[1] = { TAB: 1, COST: 30, TECH: 0, NM: '弓玉' };
    this.unit_data[2] = { TAB: 1, COST: 70, TECH: 0, NM: '銃玉' };
    this.unit_data[3] = { TAB: 1, COST: 20, TECH: 0, NM: '剣玉' };
    this.unit_data[4] = { TAB: 1, COST: 80, TECH: 0, NM: '盾玉' };
    this.unit_data[5] = { TAB: 1, COST: 50, TECH: 0, NM: '爆玉' };
    this.unit_data[6] = { TAB: 1, COST: 200, TECH: 0, NM: '魔玉' };
    this.unit_data[7] = { TAB: 2, COST: 30, TECH: 1, NM: '弩玉' };
    this.unit_data[8] = { TAB: 2, COST: 30, TECH: 1, NM: '槍玉' };
    this.unit_data[9] = { TAB: 2, COST: 70, TECH: 1, NM: '砲玉' };
    this.unit_data[10] = { TAB: 2, COST: 30, TECH: 3, NM: '薙玉' };
    this.unit_data[11] = { TAB: 2, COST: 70, TECH: 3, NM: '跳玉' };
    this.unit_data[12] = { TAB: 2, COST: 70, TECH: 3, NM: '裂玉' };
    this.unit_data[13] = { TAB: 3, COST: 50, TECH: 7, NM: '散玉' };
    this.unit_data[14] = { TAB: 3, COST: 70, TECH: 7, NM: '狙玉' };
    this.unit_data[15] = { TAB: 3, COST: 70, TECH: 7, NM: '浮玉' };
    this.unit_data[16] = { TAB: 3, COST: 150, TECH: 9, NM: '導玉' };
    this.unit_data[17] = { TAB: 3, COST: 100, TECH: 9, NM: '繕玉' };
    this.unit_data[18] = { TAB: 3, COST: 100, TECH: 9, NM: '癒玉' };
    this.unit_data[19] = { TAB: 4, COST: 150, TECH: 13, NM: '壁玉' };
    this.unit_data[20] = { TAB: 4, COST: 150, TECH: 13, NM: '飛玉' };
    this.unit_data[21] = { TAB: 4, COST: 150, TECH: 13, NM: '戦玉' };
    this.unit_data[22] = { TAB: 4, COST: 200, TECH: 15, NM: '機玉' };
    this.unit_data[23] = { TAB: 4, COST: 150, TECH: 15, NM: '変玉' };
    this.unit_data[24] = { TAB: 4, COST: 150, TECH: 15, NM: '界玉' };
    this.unit_data[25] = { TAB: 5, COST: 15, TECH: 0, NM: '木の要塞壁' };
    this.unit_data[26] = { TAB: 5, COST: 40, TECH: 0, NM: '石の要塞壁' };
    this.unit_data[27] = { TAB: 5, COST: 5, TECH: 5, NM: '紙の要塞壁' };
    this.unit_data[28] = { TAB: 5, COST: 100, TECH: 11, NM: '鉄の要塞壁' };
    this.unit_data[29] = { TAB: 5, COST: 100, TECH: 5, NM: 'ジェットエンジン' };
    this.unit_data[30] = { TAB: 5, COST: 250, TECH: 11, NM: 'ロケットエンジン' };

    this.stage.addEventListener(Event.ENTER_FRAME, this._onMainEnterFrame);
    this.stage.addEventListener(MouseEvent.MOUSE_DOWN, this._onMouseLDown);
    this.stage.addEventListener(MouseEvent.MOUSE_UP, this._onMouseLUp);
  }

  _bringCursorToTop() {
    if (this.dict['MOUSE']) {
      this.addChild(this.dict['MOUSE']);
    }
  }

  clearAllSoundFlags() {
    this.se_yarare_flg[0] = false;
    this.se_yarare_flg[1] = false;
    this.se_yarare_flg[2] = false;
    for (const [flgKey] of SOUND_FLAG_PAIRS) {
      this[flgKey] = false;
    }
  }

  // ==================== Input Handlers ====================
  _handleMouseMoveCursor() {
    if (this.dict['MOUSE']) {
      this.dict['MOUSE'].x = this.stage.mouseX;
      this.dict['MOUSE'].y = this.stage.mouseY;
    }
  }

  MouseLDownFunc() {
    this.stage_click_flg = true;
    this.mouse_up_flg = false;
  }

  MouseLUpFunc() {
    this.stage_click_flg = false;
    this.minimode = false;
    this.slidemode = false;
    this.mouse_up_flg = true;
  }

  MouseLDownFuncMM() {
    this.minimode = true;
    this.old_x = this.stage.mouseX;
    this.old_y = this.stage.mouseY;
  }

  MouseLDownFuncSB() {
    this.slidemode = true;
  }

  KeyDownD(evt) {
    if (evt.keyCode === Keyboard.SHIFT) {
      this.shift_flg = true;
    }
  }

  KeyUpD(evt) {
    if (evt.keyCode === Keyboard.SHIFT) {
      this.shift_flg = false;
    }
  }

  KeyDown(evt) {
    const kc = evt.keyCode;
    if (kc === 65 || kc === 38 || kc === 104) {
      this.wrk_wheel = 3;
    }
    if (kc === 90 || kc === 40 || kc === 98) {
      this.wrk_wheel = -3;
    }
  }

  ChangeQuality(q) {
    if (q === 'H') this.stage.quality = StageQuality.HIGH;
    else if (q === 'M') this.stage.quality = StageQuality.MEDIUM;
    else if (q === 'L') this.stage.quality = StageQuality.LOW;
  }

  yarare_set() {
    const idx = Math.floor(Math.random() * 3);
    this.se_yarare_flg[idx] = true;
  }

  // ==================== Save / Persistence ====================
  auto_save() {
    if (this._sandboxBackup) return; // Don't overwrite authentic save while sandbox preview is active
    try {
      const payload = {
        tech: this.tech,
        gold: this.gold,
        save_txt: this.save_txt,
        save_date: this.save_date,
        save_money: this.save_money,
      };
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    } catch (_e) {
      // Ignore storage write errors
    }
    this._notifyState();
  }

  // ==================== Design UI Helpers ====================
  tab_change(tabIdx) {
    this.dict['edit_tab'].gotoAndStop(tabIdx);
    for (let idx = 0; idx <= 4; idx++) {
      const vis = idx + 1 === tabIdx;
      for (let slot = 1; slot <= 6; slot++) {
        this.dict['btn' + (6 * idx + slot)].visible = vis;
      }
    }
  }

  design_change(mode) {
    this.dict['edit_tab'].visible = false;
    for (let idx = 1; idx <= 5; idx++) this.dict['tab' + idx].visible = false;
    for (let idx = 1; idx <= 30; idx++) this.dict['btn' + idx].visible = false;
    for (let idx = 1; idx <= 4; idx++) this.dict['btn_slot' + idx].visible = false;
    this.dict['btn_submit'].visible = false;
    this.dict['btn_init'].visible = false;
    this.dict['btn_back'].visible = false;
    this.dict['f_bg'].unit_help.visible = false;
    this.dict['f_bg'].passwin.visible = false;

    if (mode === 'design') {
      this.dict['edit_tab'].visible = true;
      for (let idx = 1; idx <= 5; idx++) this.dict['tab' + idx].visible = true;
      this.dict['btn_init'].visible = true;
      this.dict['btn_submit'].visible = true;
      this.dict['f_bg'].unit_help.visible = true;
      this.tab_change(1);
    } else if (mode === 'save') {
      for (let idx = 1; idx <= 4; idx++) {
        this.dict['btn_slot' + idx].slot_mode = 0;
        this.dict['btn_slot' + idx].visible = true;
      }
      this.dict['btn_back'].visible = true;
    } else if (mode === 'load') {
      for (let idx = 1; idx <= 4; idx++) {
        this.dict['btn_slot' + idx].slot_mode = 1;
        this.dict['btn_slot' + idx].visible = true;
      }
      this.dict['btn_back'].visible = true;
    } else if (mode === 'password') {
      this.pass_write();
      this.dict['f_bg'].passwin.passtxt.text = this.pass_code;
      this.dict['f_bg'].passwin.visible = true;
      this.dict['btn_back'].visible = true;
    }
  }

  design_reset() {
    this.dict['edit_core'].unit_x = 190;
    this.dict['edit_core'].unit_y = 190;
    for (let idx = 1; idx <= this.id; idx++) {
      if (this.dict['edit' + idx]) {
        this.dict['edit' + idx].kill();
      }
    }
    this.id = 0;
    this.cost = 0;
  }

  // ==================== Base-61 Password System ====================
  _encodeEntry(typeIdx, rotVal, ux, uy) {
    const rStr = ('000' + Math.round(rotVal)).slice(-3);
    const xStr = ('000' + Math.round(ux)).slice(-3);
    const yStr = ('000' + Math.round(uy)).slice(-3);
    const num = Number(rStr + xStr + yStr);
    const pk = this.pskey;
    return (
      pk.charAt(typeIdx) +
      pk.charAt(Math.floor(num / 13845841)) +
      pk.charAt(Math.floor((num % 13845841) / 226981)) +
      pk.charAt(Math.floor((num % 226981) / 3721)) +
      pk.charAt(Math.floor((num % 3721) / 61)) +
      pk.charAt(Math.floor(num % 61))
    );
  }

  _decode5(str, offset) {
    const pk = this.pskey;
    const c1 = pk.indexOf(str.charAt(offset));
    const c2 = pk.indexOf(str.charAt(offset + 1));
    const c3 = pk.indexOf(str.charAt(offset + 2));
    const c4 = pk.indexOf(str.charAt(offset + 3));
    const c5 = pk.indexOf(str.charAt(offset + 4));
    if (c1 < 0 || c2 < 0 || c3 < 0 || c4 < 0 || c5 < 0) return null;
    const val = c1 * 13845841 + c2 * 226981 + c3 * 3721 + c4 * 61 + c5;
    const s = ('000000000' + val).slice(-9);
    return {
      rot: Math.trunc(Number(s.substr(0, 3))),
      x: Math.trunc(Number(s.substr(3, 3))),
      y: Math.trunc(Number(s.substr(6, 3))),
    };
  }

  pass_write() {
    let code = this._encodeEntry(0, 0, this.dict['edit_core'].unit_x, this.dict['edit_core'].unit_y);
    for (let idx = 1; idx <= this.id; idx++) {
      const ed = this.dict['edit' + idx];
      if (ed) {
        code += this._encodeEntry(ed.type, ed.rot, ed.unit_x, ed.unit_y);
      }
    }
    this.pass_code = code;
    return code;
  }

  pass_check(str) {
    if (!str || typeof str !== 'string' || str.length < 6 || str.length % 6 !== 0) {
      return false;
    }
    const count = Math.trunc(Math.floor(str.length) / 6);
    const coreDec = this._decode5(str, 1);
    if (!coreDec) return false;
    if (coreDec.x < 16 || coreDec.x > 364 || coreDec.y < 20 || coreDec.y > 370) {
      return false;
    }
    let totalCost = 0;
    for (let idx = 1; idx < count; idx++) {
      const type = this.pskey.indexOf(str.charAt(6 * idx));
      const dec = this._decode5(str, 6 * idx + 1);
      if (!dec) return false;
      if (
        type < 1 || type > 30 ||
        dec.x < 16 || dec.x > 364 ||
        dec.y < 20 || dec.y > 370 ||
        dec.rot < 0 || dec.rot > 360
      ) {
        return false;
      }
      totalCost += this.unit_data[type].COST;
    }
    if (totalCost > 1500) return false;
    return true;
  }

  pass_to_design(str) {
    for (let idx = 1; idx <= this.id; idx++) {
      if (this.dict['edit' + idx]) {
        this.dict['edit' + idx].kill();
      }
    }
    this.id = 0;
    this.cost = 0;
    const count = Math.trunc(Math.floor(str.length) / 6);
    const coreDec = this._decode5(str, 1);
    if (coreDec) {
      this.dict['edit_core'].unit_x = coreDec.x;
      this.dict['edit_core'].unit_y = coreDec.y;
    }
    for (let idx = 1; idx < count; idx++) {
      this.id++;
      const type = this.pskey.indexOf(str.charAt(6 * idx));
      const dec = this._decode5(str, 6 * idx + 1);
      if (!dec || type < 1 || type > 30) continue;
      const ed = new EDIT01_UNIT(this.id, dec.x, dec.y, dec.rot, type);
      ed.alpha = 1;
      ed.mode = 2;
      this.dict['edit' + this.id] = ed;
      if (type < 25) {
        this.dict['root'].addChild(ed);
      } else {
        this.dict['edit_wall'].addChild(ed);
      }
      if (type === 17) {
        const h = new GRP_REPAIR();
        h.visible = false;
        this.dict['heal' + this.id] = h;
        this.dict['edit_check'].addChild(h);
      }
      if (type === 18) {
        const h = new GRP_HEAL();
        h.visible = false;
        this.dict['heal' + this.id] = h;
        this.dict['edit_check'].addChild(h);
      }
      this.cost += this.unit_data[type].COST;
    }
  }

  pass_to_ary(str) {
    this.unit_design2P = [];
    for (let idx = 1; idx <= this.id; idx++) {
      if (this.dict['edit' + idx]) {
        this.dict['edit' + idx].kill();
      }
    }
    const count = Math.trunc(Math.floor(str.length) / 6);
    const coreDec = this._decode5(str, 1) || { x: 190, y: 190 };
    this.unit_design2P[0] = {
      TYPE: 0,
      ROT: 0,
      UNIT_X: coreDec.x,
      UNIT_Y: coreDec.y,
    };
    for (let idx = 1; idx < count; idx++) {
      const type = this.pskey.indexOf(str.charAt(6 * idx));
      const dec = this._decode5(str, 6 * idx + 1);
      if (!dec) continue;
      this.unit_design2P[idx] = {
        TYPE: type,
        ROT: dec.rot,
        UNIT_X: dec.x,
        UNIT_Y: dec.y,
      };
    }
  }

  // ==================== Spawn Battle Unit Helper ====================
  _spawnBattleUnit(id, obj, side) {
    const ux = obj.UNIT_X;
    const uy = obj.UNIT_Y;
    const rot = obj.ROT;
    let unit = null;
    let hit = null;

    switch (obj.TYPE) {
      case 1: unit = new UNIT01_YUMI(id, ux, uy, rot, side); break;
      case 2: unit = new UNIT02_GUN(id, ux, uy, rot, side); break;
      case 3: unit = new UNIT03_KEN(id, ux, uy, rot, side); break;
      case 4:
        unit = new UNIT04_TATE(id, ux, uy, rot, side);
        hit = new ETC12_HITS_TATE(id, unit.x, unit.y, rot, side);
        break;
      case 5: unit = new UNIT05_BOMB(id, ux, uy, rot, side); break;
      case 6: unit = new UNIT06_MAGIC(id, ux, uy, rot, side); break;
      case 7: unit = new UNIT07_DOKYU(id, ux, uy, rot, side); break;
      case 8: unit = new UNIT08_YARI(id, ux, uy, rot, side); break;
      case 9: unit = new UNIT09_CANNON(id, ux, uy, rot, side); break;
      case 10: unit = new UNIT10_NAGI(id, ux, uy, rot, side); break;
      case 11: unit = new UNIT11_HANE(id, ux, uy, rot, side); break;
      case 12: unit = new UNIT12_RETSU(id, ux, uy, rot, side); break;
      case 13: unit = new UNIT13_SHOTGUN(id, ux, uy, rot, side); break;
      case 14: unit = new UNIT14_SNIPER(id, ux, uy, rot, side); break;
      case 15: unit = new UNIT15_UKI(id, ux, uy, rot, side); break;
      case 16: unit = new UNIT16_MISSILE(id, ux, uy, rot, side); break;
      case 17: unit = new UNIT17_REPAIR(id, ux, uy, rot, side); break;
      case 18: unit = new UNIT18_HEAL(id, ux, uy, rot, side); break;
      case 19: unit = new UNIT19_KABE(id, ux, uy, rot, side); break;
      case 20: unit = new UNIT20_TOBI(id, ux, uy, rot, side); break;
      case 21: unit = new UNIT21_SEN(id, ux, uy, rot, side); break;
      case 22: unit = new UNIT22_MINIGUN(id, ux, uy, rot, side); break;
      case 23: unit = new UNIT23_HEN(id, ux, uy, rot, side); break;
      case 24:
        unit = new UNIT24_KAI(id, ux, uy, rot, side);
        this.kekkai_dict[side + '_' + this.kekkai_idx] = id;
        this.kekkai_idx++;
        this.kekkai_cnt[side] = this.kekkai_idx;
        break;
      case 25: unit = new UNIT25_WOOD(id, ux, uy, side); hit = new ETC06_BLOCK(id); break;
      case 26: unit = new UNIT26_STONE(id, ux, uy, side); hit = new ETC06_BLOCK(id); break;
      case 27: unit = new UNIT27_PAPER(id, ux, uy, side); hit = new ETC06_BLOCK(id); break;
      case 28: unit = new UNIT28_IRON(id, ux, uy, side); hit = new ETC06_BLOCK(id); break;
      case 29:
        this.dict['base' + side].axl += 1;
        unit = new UNIT29_JET(id, ux, uy, side);
        hit = new ETC06_BLOCK(id);
        break;
      case 30:
        this.dict['base' + side].axl += 2;
        unit = new UNIT30_TURBO(id, ux, uy, side);
        hit = new ETC06_BLOCK(id);
        break;
      default:
        break;
    }

    if (unit) {
      if (!hit && obj.TYPE < 25) {
        hit = new ETC01_HITS(id);
        hit.scaleX = 1.5;
        hit.scaleY = 1.5;
      }
      this.dict[id] = unit;
      this.dict['hit' + id] = hit;
      if (obj.TYPE < 25) {
        this.dict['f_unit' + side].addChild(unit);
        this.dict['h_unit' + side].addChild(hit);
      } else {
        this.dict['f_wall' + side].addChild(unit);
        this.dict['h_wall' + side].addChild(hit);
      }
    }
  }

  // ==================== Main 13-State Loop (closure_932) ====================
  _mainEnterFrame() {
    const prevMode = this.game_mode;

    switch (this.game_mode) {
      case 'event_wait': {
        if (this.dict['f_bg'] && this.dict['f_bg'].g1) {
          const rem = Math.max(0, this.gold - this.cost);
          this.cost_txt = ('0000' + rem).slice(-4);
          this.dict['f_bg'].g1.gotoAndStop(Number(this.cost_txt.charAt(0)) + 1);
          this.dict['f_bg'].g2.gotoAndStop(Number(this.cost_txt.charAt(1)) + 1);
          this.dict['f_bg'].g3.gotoAndStop(Number(this.cost_txt.charAt(2)) + 1);
          this.dict['f_bg'].g4.gotoAndStop(Number(this.cost_txt.charAt(3)) + 1);
        }
        break;
      }

      case 'title_setup': {
        this.dict['title'] = new GRP02_TITLE();
        this.dict['root'].addChild(this.dict['title']);
        this.dict['stage_select_bg'] = new GRP_STAGE();
        this.dict['stage_select_bg'].x = 320;
        this.dict['stage_select_bg'].y = 85;
        this.dict['stage_select_bg'].stage_disp.gotoAndStop(this.wave);
        this.dict['stage_select_bg'].visible = false;
        this.dict['root'].addChild(this.dict['stage_select_bg']);
        this.dict['btn_start'] = new BTN02_START(320, 230);
        this.dict['root'].addChild(this.dict['btn_start']);
        this.dict['btn_vs'] = new BTN20_VS(320, 300);
        this.dict['root'].addChild(this.dict['btn_vs']);
        this.dict['btn_kansen'] = new BTN21_KANSEN(320, 370);
        this.dict['root'].addChild(this.dict['btn_kansen']);
        this.dict['btn_help'] = new BTN22_ASOBIKATA(320, 440);
        this.dict['root'].addChild(this.dict['btn_help']);
        this.dict['btn_stage_next'] = new BTN25_STAGE_NEXT(570, 205);
        this.dict['btn_stage_next'].visible = false;
        this.dict['root'].addChild(this.dict['btn_stage_next']);
        this.dict['btn_stage_back'] = new BTN26_STAGE_BACK(70, 205);
        this.dict['btn_stage_back'].visible = false;
        this.dict['root'].addChild(this.dict['btn_stage_back']);
        this.pass_txt_1p = '';
        this.pass_txt_2p = '';
        this.game_mode = 'event_wait';
        break;
      }

      case 'title_close': {
        this.dict['root'].removeChild(this.dict['title']);
        delete this.dict['title'];
        this.dict['btn_start'].kill();
        this.dict['btn_vs'].kill();
        this.dict['btn_kansen'].kill();
        this.dict['btn_help'].kill();
        this.dict['root'].removeChild(this.dict['stage_select_bg']);
        delete this.dict['stage_select_bg'];
        this.dict['btn_stage_next'].kill();
        this.dict['btn_stage_back'].kill();
        this.game_mode = this.game_mode2;
        break;
      }

      case 'asobikata': {
        this.dict['help'] = new GRP_HELP();
        this.dict['root'].addChild(this.dict['help']);
        this.dict['btn_next'] = new BTN23_NEXT(580, 450, 1);
        this.dict['root'].addChild(this.dict['btn_next']);
        this.game_mode = 'event_wait';
        break;
      }

      case 'asobikata_close': {
        this.dict['root'].removeChild(this.dict['help']);
        delete this.dict['help'];
        this.dict['btn_next'].kill();
        this.game_mode = 'title_setup';
        break;
      }

      case 'design_setup': {
        this.edit_flg = 0;
        this.shift_flg = false;
        this.dict['edit_wall'] = new Sprite();
        this.dict['root'].addChild(this.dict['edit_wall']);
        this.dict['edit_check'] = new Sprite();
        this.dict['root'].addChild(this.dict['edit_check']);
        this.dict['f_bg'] = new GRP03_DESIGN();
        this.dict['root'].addChild(this.dict['f_bg']);
        this.dict['f_bg'].passwin.visible = false;
        this.dict['edit_tab'] = new GRP05_TAB();
        this.dict['root'].addChild(this.dict['edit_tab']);
        this.dict['edit_tab'].x = 530;
        this.dict['edit_tab'].y = 221;

        for (let idx = 1; idx <= 5; idx++) {
          this.dict['tab' + idx] = new BTN06_TAB(410 + 40 * idx, 116, idx);
          this.dict['root'].addChild(this.dict['tab' + idx]);
        }

        for (let idx = 0; idx <= 4; idx++) {
          const coords = [
            [480, 165], [580, 165],
            [480, 233], [580, 233],
            [480, 301], [580, 301],
          ];
          for (let slot = 1; slot <= 6; slot++) {
            const uid = 6 * idx + slot;
            const [bx, by] = coords[slot - 1];
            const btn = new BTN01_DESIGN(bx, by, uid);
            this.dict['btn' + uid] = btn;
            this.dict['root'].addChild(btn);
            btn.visible = false;
          }
        }

        for (let idx = 1; idx <= 30; idx++) {
          if (this.unit_data[idx].TECH > this.tech) {
            const btn = this.dict['btn' + idx];
            btn.unit_disp.transform.colorTransform = this.color;
            btn.locked_flg = true;
            btn.price_flg = false;
            btn.status_disp.gotoAndStop(2);
          }
        }

        for (let idx = 1; idx <= 4; idx++) {
          const sl = new BTN12_SLOT(530, 66 + 85 * idx, idx, 0);
          this.dict['btn_slot' + idx] = sl;
          this.dict['root'].addChild(sl);
          sl.visible = false;
        }

        this.dict['btn_save'] = new BTN11_SAVE(460, 56);
        this.dict['root'].addChild(this.dict['btn_save']);
        this.dict['btn_load'] = new BTN13_LOAD(531, 56);
        this.dict['root'].addChild(this.dict['btn_load']);
        this.dict['btn_password'] = new BTN09_PASSWORD(602, 56);
        this.dict['root'].addChild(this.dict['btn_password']);
        this.dict['btn_submit'] = new BTN07_SUBMIT(585, 465);
        this.dict['root'].addChild(this.dict['btn_submit']);
        this.dict['btn_init'] = new BTN14_INIT(475, 465);
        this.dict['root'].addChild(this.dict['btn_init']);
        this.dict['btn_back'] = new BTN10_BACK_DESGIN(530, 465, 0);
        this.dict['root'].addChild(this.dict['btn_back']);
        this.dict['btn_back'].visible = false;

        this.stage.addEventListener(KeyboardEvent.KEY_DOWN, this._onKeyDownD);
        this.stage.addEventListener(KeyboardEvent.KEY_UP, this._onKeyUpD);
        this.tab_change(1);

        this.dict['base0'] = new WALL01_BASE(210, 416, 0);
        this.dict['edit_wall'].addChild(this.dict['base0']);
        this.dict['allow'] = new GRP04_ALLOW();
        this.dict['allow'].mouseEnabled = false;
        this.dict['allow'].alpha = 0.5;
        this.dict['allow'].visible = false;
        this.addChild(this.dict['allow']);
        this._bringCursorToTop();

        this.id = 0;
        this.cost = 0;

        if (this.unit_design.length > 0) {
          const coreObj = this.unit_design[0];
          this.dict['edit_core'] = new EDIT02_CORE(coreObj.UNIT_X, coreObj.UNIT_Y);
          this.dict['edit_wall'].addChild(this.dict['edit_core']);

          for (let idx = 1; idx < this.unit_design.length; idx++) {
            this.id++;
            const uObj = this.unit_design[idx];
            const ed = new EDIT01_UNIT(this.id, uObj.UNIT_X, uObj.UNIT_Y, uObj.ROT, uObj.TYPE);
            ed.alpha = 1;
            ed.mode = 2;
            this.dict['edit' + this.id] = ed;
            if (uObj.TYPE < 25) {
              this.dict['root'].addChild(ed);
            } else {
              this.dict['edit_wall'].addChild(ed);
            }
            if (uObj.TYPE === 17) {
              const h = new GRP_REPAIR();
              h.visible = false;
              this.dict['heal' + this.id] = h;
              this.dict['edit_check'].addChild(h);
            }
            if (uObj.TYPE === 18) {
              const h = new GRP_HEAL();
              h.visible = false;
              this.dict['heal' + this.id] = h;
              this.dict['edit_check'].addChild(h);
            }
            this.cost += this.unit_data[uObj.TYPE].COST;
          }
        } else {
          this.dict['edit_core'] = new EDIT02_CORE(190, 190);
          this.dict['edit_wall'].addChild(this.dict['edit_core']);
        }

        this.game_mode = 'event_wait';
        break;
      }

      case 'design_close': {
        this.unit_design = [];
        this.unit_design[0] = {
          TYPE: 0,
          ROT: 0,
          UNIT_X: this.dict['edit_core'].unit_x,
          UNIT_Y: this.dict['edit_core'].unit_y,
        };
        this.dict['edit_core'].kill();

        let outIdx = 0;
        for (let idx = 1; idx <= this.id; idx++) {
          const ed = this.dict['edit' + idx];
          if (ed) {
            outIdx++;
            this.unit_design[outIdx] = {
              TYPE: ed.type,
              ROT: ed.rot,
              UNIT_X: ed.unit_x,
              UNIT_Y: ed.unit_y,
            };
            ed.kill();
          }
        }

        this.dict['root'].removeChild(this.dict['f_bg']);
        delete this.dict['f_bg'];
        this.dict['root'].removeChild(this.dict['edit_tab']);
        delete this.dict['edit_tab'];
        for (let idx = 1; idx <= 5; idx++) this.dict['tab' + idx].kill();
        for (let idx = 1; idx <= 30; idx++) this.dict['btn' + idx].kill();
        for (let idx = 1; idx <= 4; idx++) this.dict['btn_slot' + idx].kill();
        this.dict['btn_save'].kill();
        this.dict['btn_load'].kill();
        this.dict['btn_password'].kill();
        this.dict['btn_submit'].kill();
        this.dict['btn_init'].kill();
        this.dict['btn_back'].kill();

        this.stage.removeEventListener(KeyboardEvent.KEY_DOWN, this._onKeyDownD);
        this.stage.removeEventListener(KeyboardEvent.KEY_UP, this._onKeyUpD);
        this.shift_flg = false;
        this.edit_flg = 0;

        this.dict['base0'].kill();
        this.dict['root'].removeChild(this.dict['edit_wall']);
        delete this.dict['edit_wall'];
        this.dict['root'].removeChild(this.dict['edit_check']);
        delete this.dict['edit_check'];
        this.removeChild(this.dict['allow']);
        delete this.dict['allow'];

        if (this.game_mode3 === '1P') {
          this.pass_txt_2p = this.ai_dict[String(this.wave)];
          this.game_mode = 'main_setup';
        } else {
          this.game_mode = 'pass_input';
        }
        break;
      }

      case 'pass_input': {
        this.dict['f_pass_bg'] = new GRP_PASS_BG();
        if (this.game_mode3 === 'com' && this.game_mode4 === 1) {
          this.dict['f_pass_bg'].pass_title.gotoAndStop(1);
          this.dict['f_pass_bg'].passwin.passtxt.text = this.pass_txt_1p;
        } else {
          this.dict['f_pass_bg'].pass_title.gotoAndStop(2);
          this.dict['f_pass_bg'].passwin.passtxt.text = this.pass_txt_2p;
        }
        this.dict['root'].addChild(this.dict['f_pass_bg']);

        this.dict['btn_pass_ok'] = new BTN19_PASS_SUBMIT(380, 455);
        this.dict['root'].addChild(this.dict['btn_pass_ok']);
        if (this.game_mode3 === 'com' && this.game_mode4 === 1) {
          this.dict['btn_back'] = new BTN10_BACK_DESGIN(260, 455, 2);
        } else {
          this.dict['btn_back'] = new BTN10_BACK_DESGIN(260, 455, 1);
        }
        this.dict['root'].addChild(this.dict['btn_back']);
        this.game_mode = 'event_wait';
        break;
      }

      case 'pass_close': {
        if (this.dict['pass_error']) this.dict['pass_error'].kill();
        this.dict['root'].removeChild(this.dict['f_pass_bg']);
        delete this.dict['f_pass_bg'];
        this.dict['btn_back'].kill();
        this.dict['btn_pass_ok'].kill();
        this.game_mode = this.game_mode2;
        break;
      }

      case 'main_setup': {
        this.id = 0;
        this.fort_hp[0] = 100;
        this.fort_hp[1] = 100;
        this.hp0_flg[0] = 0;
        this.hp0_flg[1] = 0;
        this.kekkai_dict = {};
        this.kekkai_cnt = [0, 0];

        this.dict['f_main'] = new Sprite();
        this.dict['root'].addChild(this.dict['f_main']);
        this.wrk_dis = 0.333;
        this.dict['f_main'].x = 0;
        this.dict['f_main'].y = 200;
        this.dict['f_main'].scaleX = this.wrk_dis;
        this.dict['f_main'].scaleY = this.wrk_dis;

        this.dict['f_bg'] = new GRP01_BG();
        this.dict['f_main'].addChild(this.dict['f_bg']);

        for (let s = 0; s <= 1; s++) {
          this.dict['f_team' + s] = new Sprite();
          this.dict['f_fort' + s] = new Sprite();
          this.dict['f_wall' + s] = new Sprite();
          this.dict['f_unit' + s] = new Sprite();
          this.dict['f_atk' + s] = new Sprite();
          this.dict['f_atk_sub' + s] = new Sprite();
          this.dict['f_main'].addChild(this.dict['f_team' + s]);
          this.dict['f_team' + s].addChild(this.dict['f_fort' + s]);
          this.dict['f_fort' + s].addChild(this.dict['f_wall' + s]);
          this.dict['f_fort' + s].addChild(this.dict['f_unit' + s]);
          this.dict['f_team' + s].addChild(this.dict['f_atk' + s]);
          this.dict['f_atk' + s].addChild(this.dict['f_atk_sub' + s]);
        }

        // Hidden world-space hitbox layer (scale = 1, origin = 0,0)
        this.dict['h_main'] = new Sprite();
        this.addChild(this.dict['h_main']);
        for (let s = 0; s <= 1; s++) {
          this.dict['h_team' + s] = new Sprite();
          this.dict['h_fort' + s] = new Sprite();
          this.dict['h_wall' + s] = new Sprite();
          this.dict['h_unit' + s] = new Sprite();
          this.dict['h_atk' + s] = new Sprite();
          this.dict['h_heal' + s] = new Sprite();
          this.dict['h_repair' + s] = new Sprite();
          this.dict['h_main'].addChild(this.dict['h_team' + s]);
          this.dict['h_team' + s].addChild(this.dict['h_fort' + s]);
          this.dict['h_fort' + s].addChild(this.dict['h_unit' + s]);
          this.dict['h_fort' + s].addChild(this.dict['h_wall' + s]);
          this.dict['h_team' + s].addChild(this.dict['h_atk' + s]);
          this.dict['h_main'].addChild(this.dict['h_heal' + s]);
          this.dict['h_main'].addChild(this.dict['h_repair' + s]);
        }

        this.dict['base0'] = new WALL01_BASE(240, 532, 0);
        this.dict['f_wall0'].addChild(this.dict['base0']);
        this.dict['base_hit0'] = new ETC05_FORT(240, 532, 0);
        this.dict['h_wall0'].addChild(this.dict['base_hit0']);

        this.dict['base1'] = new WALL01_BASE(1680, 532, 1);
        this.dict['f_wall1'].addChild(this.dict['base1']);
        this.dict['base_hit1'] = new ETC05_FORT(240, 532, 1);
        this.dict['h_wall1'].addChild(this.dict['base_hit1']);

        if (this.game_mode3 !== 'com') {
          this.pass_to_ary(this.pass_txt_2p);
        }

        for (let s = 0; s <= 1; s++) {
          if (this.game_mode3 === 'com') {
            if (s === 0) this.pass_to_ary(this.pass_txt_1p);
            else this.pass_to_ary(this.pass_txt_2p);
          }

          const srcArr = (s === 0 && this.game_mode3 !== 'com') ? this.unit_design : this.unit_design2P;
          const coreObj = srcArr[0] || { UNIT_X: 190, UNIT_Y: 190 };
          const maxIdx = srcArr.length - 1;

          if (this.game_mode3 === '1P' && this.wave === 16 && s === 1) {
            this.dict['core' + s] = new WALL02_BOSS(coreObj.UNIT_X, coreObj.UNIT_Y, s);
          } else {
            this.dict['core' + s] = new WALL00_CORE(coreObj.UNIT_X, coreObj.UNIT_Y, s);
          }
          this.dict['f_wall' + s].addChild(this.dict['core' + s]);
          this.dict['hit_core' + s] = new ETC08_CORE(s);
          this.dict['h_wall' + s].addChild(this.dict['hit_core' + s]);

          this.kekkai_idx = 0;
          for (let idx = 1; idx <= maxIdx; idx++) {
            this.id++;
            this._spawnBattleUnit(this.id, srcArr[idx], s);
          }

          // Spawn Kekkai barrier controller for each side
          this.id++;
          this.dict[this.id] = new ATK24_KAI(this.id, s);
          this.dict['f_main'].addChild(this.dict[this.id]);
          this.dict['hit' + this.id] = new GRP_LASER();
          this.dict['hit' + this.id].scaleY = 1.5;
          this.dict['h_unit' + s].addChild(this.dict['hit' + this.id]);
        }

        this.dict['h_main'].x = 0;
        this.dict['h_main'].y = 0;
        this.dict['h_main'].visible = false;

        // Bottom HUD & Minimap
        this.dict['f_sys'] = new SYSTEM_BG();
        this.dict['root'].addChild(this.dict['f_sys']);
        this.dict['f_sys'].x = 0;
        this.dict['f_sys'].y = 400;

        this.dict['mini_bg'] = new SYSTEM_MINIMAP_BG();
        this.dict['root'].addChild(this.dict['mini_bg']);
        this.dict['mini_bg'].x = 200;
        this.dict['mini_bg'].y = 402;

        this.dict['mini_dot_0'] = new SYSTEM_MINIDOT_1();
        this.dict['mini_dot_1'] = new SYSTEM_MINIDOT_2();
        for (let s = 0; s <= 1; s++) {
          this.dict['root'].addChild(this.dict['mini_dot_' + s]);
          this.dict['mini_dot_' + s].x = 200 + this.dict['base' + s].x / 8;
          this.dict['mini_dot_' + s].y = 402 + this.dict['base' + s].y / 8 - 20;
        }

        this.dict['mini_box'] = new SYSTEM_MINIMAP();
        this.dict['root'].addChild(this.dict['mini_box']);
        this.dict['mini_box'].x = 200;
        this.dict['mini_box'].y = 402;

        this.dict['slide_bar'] = new SYSTEM_SLIDE();
        this.dict['root'].addChild(this.dict['slide_bar']);
        this.dict['slide_bar'].x = 465;
        this.dict['slide_bar'].y = 465;

        this.dict['btn_speed'] = new BTN24_HAYAOKURI(90, 465);
        this.dict['root'].addChild(this.dict['btn_speed']);
        this.dict['btn_pause'] = new BTN03_PAUSE(65, 465);
        this.dict['root'].addChild(this.dict['btn_pause']);
        this.dict['btn_giveup'] = new BTN18_GIVEUP(150, 465);
        this.dict['root'].addChild(this.dict['btn_giveup']);
        this.dict['btn_viewmode'] = new BTN15_VIEWMODE(555, 445);
        this.dict['root'].addChild(this.dict['btn_viewmode']);
        this.dict['btn_viewmode'].mark.gotoAndStop(this.view_mode === 0 ? 1 : 2);

        this.dict['heart'] = new GRP07_HEART();
        this.dict['root'].addChild(this.dict['heart']);
        this.dict['heart'].x = 320;
        this.dict['heart'].y = 25;
        this.dict['hp_bar0'] = new ETC09_HP_BAR(0, 150, 25);
        this.dict['root'].addChild(this.dict['hp_bar0']);
        this.dict['hp_bar1'] = new ETC09_HP_BAR(1, 490, 25);
        this.dict['root'].addChild(this.dict['hp_bar1']);

        this.stage.addEventListener(KeyboardEvent.KEY_DOWN, this._onKeyDownBattle);
        this.dict['mini_box'].addEventListener(MouseEvent.MOUSE_DOWN, this._onMouseLDownMM);
        this.dict['slide_bar'].addEventListener(MouseEvent.MOUSE_DOWN, this._onMouseLDownSB);

        this.dokkan_flg[0] = false;
        this.dokkan_flg[1] = false;
        this.wrk = 0;
        this.game_mode = 'main';

        if (this.game_mode3 === '1P') {
          this.dict['dora'] = new ETC13_KAISI(this.wave + 1);
        } else {
          this.dict['dora'] = new ETC13_KAISI(1);
        }
        this.dict['root'].addChild(this.dict['dora']);
        this.se_dora_flg = true;
        this._bringCursorToTop();
        break;
      }

      case 'main': {
        // Camera update (0 = manual, 1 = auto)
        if (this.view_mode === 0) {
          if (this.wrk_wheel !== 0) {
            this.old_cx = this.wrk_dis;
            this.wrk_dis += this.wrk_wheel / 100;
            if (this.wrk_dis > 1) this.wrk_dis = 1;
            else if (this.wrk_dis < 0.333) this.wrk_dis = 0.333;
            this.wrk_wheel = 0;
            this.dict['f_main'].x += 960 * (this.old_cx - this.wrk_dis);
            this.dict['f_main'].y = -600;
          }
          if (this.slidemode) {
            this.old_cx = this.wrk_dis;
            this.dict['slide_bar'].y = this.stage.mouseY;
            if (this.dict['slide_bar'].y < 412) this.dict['slide_bar'].y = 412;
            else if (this.dict['slide_bar'].y > 465) this.dict['slide_bar'].y = 465;
            this.wrk_dis = 0.3333 + (0.7 * (465 - this.dict['slide_bar'].y)) / 53;
            if (this.wrk_dis > 1) this.wrk_dis = 1;
            else if (this.wrk_dis < 0.333) this.wrk_dis = 0.333;
            this.dict['f_main'].x += 960 * (this.old_cx - this.wrk_dis);
            this.dict['f_main'].y = -600;
          }
          if (this.minimode) {
            this.dict['f_main'].x -= 8 * (this.stage.mouseX - this.old_x);
            this.dict['f_main'].y -= 8 * (this.stage.mouseY - this.old_y);
            this.old_x = this.stage.mouseX;
            this.old_y = this.stage.mouseY;
          }
        } else if (this.view_mode === 1) {
          if (this.hp0_flg[0] === 0 && this.hp0_flg[1] === 0) {
            this.win_x = -(this.dict['base0'].x - 240);
            this.win_y = -600;
            this.wrk_dis = 640 / (this.dict['base1'].x - this.dict['base0'].x + 480);
            this.dict['f_main'].x = this.win_x * this.wrk_dis;
            this.dict['f_main'].y = this.win_y * this.wrk_dis;
          }
        }

        // Camera clamping
        this.dict['f_main'].scaleX = this.wrk_dis;
        this.dict['f_main'].scaleY = this.wrk_dis;
        if (this.dict['f_main'].x > 0) this.dict['f_main'].x = 0;
        if (this.dict['f_main'].x < -1920 * this.wrk_dis + 640) {
          this.win_x += this.win_xs;
          this.dict['f_main'].x = -1920 * this.wrk_dis + 640;
        }
        if (this.dict['f_main'].y > 0) this.dict['f_main'].y = 0;
        if (this.dict['f_main'].y < -600 * this.wrk_dis + 400) {
          this.dict['f_main'].y = -600 * this.wrk_dis + 400;
        }

        // Sync minimap box and zoom slider
        this.dict['mini_box'].x = 201 - this.dict['f_main'].x / 8 / this.wrk_dis;
        this.dict['mini_box'].y = 404 - this.dict['f_main'].y / 8 / this.wrk_dis;
        this.dict['mini_box'].scaleX = 1 / this.wrk_dis;
        this.dict['mini_box'].scaleY = 1 / this.wrk_dis;
        if (this.dict['mini_box'].height > 73) {
          this.dict['mini_box'].height = 73;
        }
        if (this.dict['mini_box'].y < 404) {
          this.dict['mini_box'].y = 404;
        } else if (this.dict['mini_box'].y + this.dict['mini_box'].height > 477) {
          this.dict['mini_box'].y = 477 - this.dict['mini_box'].height;
        }
        this.dict['slide_bar'].y = 465 - Math.floor((53 * (this.wrk_dis - 0.33333)) / 0.66666);

        if (!this.pause_flg) {
          this.dokkan_flg[0] = false;
          this.dokkan_flg[1] = false;

          // Fortress-to-fortress ramming collision
          if (
            this.hp0_flg[0] === 0 &&
            this.hp0_flg[1] === 0 &&
            (this.dict['base1'].x - this.dict['base1'].xs) - (this.dict['base0'].x + this.dict['base0'].xs) <= 380
          ) {
            let dmg0 = Math.floor(this.dict['base1'].xs * 5) + 1;
            if (dmg0 < 0) dmg0 = 0;
            this.fort_hp[0] -= dmg0;

            let dmg1 = Math.floor(this.dict['base0'].xs * 5) + 1;
            if (dmg1 < 0) dmg1 = 0;
            this.fort_hp[1] -= dmg1;

            this.dict['core0'].dmg_flg = true;
            this.dict['core1'].dmg_flg = true;

            const oldXs0 = this.dict['base0'].xs;
            this.dict['base0'].xs = -this.dict['base1'].xs;
            if (this.dict['base0'].xs > -1) this.dict['base0'].xs = -1;
            this.dict['base1'].xs = -oldXs0;
            if (this.dict['base1'].xs > -1) this.dict['base1'].xs = -1;

            this.dict['base0'].ys = -this.dict['base0'].xs * 2;
            this.dict['base1'].ys = -this.dict['base1'].xs * 2;

            this.id++;
            const flash = new ETC04_DOKKAN(this.id, 0, 0);
            flash.mouseEnabled = false;
            this.dict[this.id] = flash;
            this.addChild(flash);
            this._bringCursorToTop();

            this.dokkan_flg[0] = true;
            this.dokkan_flg[1] = true;
            this.se_dokan_flg = true;
          }

          // Fortress defeat check & explosion sequence
          for (let s = 0; s <= 1; s++) {
            if (this.hp0_flg[s] === 0 && this.fort_hp[s] < 1) {
              this.hp0_flg[s] = 1;
              this.dokkan_flg[s] = true;
              this.id++;
              const blast = new ETC10_BRAST(this.id, this.dict['base' + s].x, this.dict['base' + s].y);
              blast.scaleX = 2;
              blast.scaleY = 2;
              this.dict[this.id] = blast;
              this.dict['f_main'].addChild(blast);
              this.se_dokadokan_flg = true;
            }
            if (this.hp0_flg[s] > 0) {
              this.hp0_flg[s]++;
              this.dokkan_flg[s] = true;
              if (this.hp0_flg[s] === 3) {
                this.dict['core' + s].visible = false;
                this.dict['base' + s].visible = false;
                this.dict['mini_dot_' + s].visible = false;
                if (this.dict['base_hit' + s]) this.dict['base_hit' + s].kill();
                if (this.dict['hit_core' + s]) this.dict['hit_core' + s].kill();
              }
              if (this.hp0_flg[s] % 15 === 0 && this.hp0_flg[s] <= 60) {
                this.id++;
                const blast = new ETC10_BRAST(
                  this.id,
                  this.dict['base' + s].x + Math.random() * 100 - 50,
                  this.dict['base' + s].y - Math.random() * 100
                );
                blast.scaleX = 2;
                blast.scaleY = 2;
                this.dict[this.id] = blast;
                this.dict['f_main'].addChild(blast);
                this.se_dokadokan_flg = true;
              }
              if (this.hp0_flg[s] > 120) {
                this.dict['f_main'].x = 0;
                this.dict['f_main'].y = 200;
                this.dict['f_main'].scaleX = 0.333;
                this.dict['f_main'].scaleY = 0.333;
                this.wrk = 0;
                this.game_mode = 'game_set';
              }
            }
          }
        }
        break;
      }

      case 'game_set': {
        this.stage.frameRate = 30;
        this.haya_flg = false;
        if (this.wrk === 0) {
          this.dict['gameover'] = new GRP08_GAMEOVER();
          this.dict['root'].addChild(this.dict['gameover']);
          this.dict['gameover'].x = 320;
          this.dict['gameover'].y = 130;

          this.dict['prize'] = new GRP_PRIZE();
          this.dict['root'].addChild(this.dict['prize']);
          this.dict['prize'].visible = false;
          this.dict['prize'].x = 320;
          this.dict['prize'].y = 240;

          if (this.hp0_flg[0] > 0 && this.hp0_flg[1] > 0) {
            this.se_lose_flg = true;
            this.wrk = 1;
            this.dict['gameover'].gotoAndStop(3);
            this.dict['btn_retry'] = new BTN17_RETRY(320, 330, 1);
            this.dict['root'].addChild(this.dict['btn_retry']);
            this.dict['btn_title'] = new BTN16_TITLE(320, 410);
            this.dict['root'].addChild(this.dict['btn_title']);
          } else if (this.hp0_flg[0] > 0) {
            this.se_lose_flg = true;
            this.wrk = 1;
            this.dict['gameover'].gotoAndStop(2);
            this.dict['btn_retry'] = new BTN17_RETRY(320, 330, 1);
            this.dict['root'].addChild(this.dict['btn_retry']);
            this.dict['btn_title'] = new BTN16_TITLE(320, 410);
            this.dict['root'].addChild(this.dict['btn_title']);
          } else {
            this.wrk = 2;
            this.dict['gameover'].gotoAndStop(1);
            this.dict['btn_title'] = new BTN16_TITLE(320, 410);
            this.dict['root'].addChild(this.dict['btn_title']);

            if (this.game_mode3 === '1P') {
              if (this.wave > this.tech) {
                this.tech++;
                if (this.tech % 2 === 0) {
                  this.dict['prize'].gotoAndStop(2);
                  this.gold += 150;
                } else {
                  this.dict['prize'].gotoAndStop(1);
                }
                this.dict['prize'].visible = true;
                this.auto_save();
              }
              if (this.wave < 16) {
                this.wave++;
                this.se_win_flg = true;
                this.dict['btn_retry'] = new BTN17_RETRY(320, 330, 2);
                this.dict['root'].addChild(this.dict['btn_retry']);
              } else {
                this.se_ending_flg = true;
                this.dict['btn_retry'] = new BTN17_RETRY(320, 330, 2);
                this.dict['btn_retry'].visible = false;
                this.dict['root'].addChild(this.dict['btn_retry']);
                this.dict['btn_title'].y = 320;
                this.dict['gameover'].gotoAndStop(4);
              }
            } else {
              this.se_win_flg = true;
              this.dict['btn_retry'] = new BTN17_RETRY(320, 330, 1);
              this.dict['root'].addChild(this.dict['btn_retry']);
            }
          }
        }
        break;
      }

      case 'main_close': {
        if (this.dict['dora']) this.dict['dora'].kill();
        if (this.dict['gameover']) {
          this.dict['root'].removeChild(this.dict['gameover']);
          delete this.dict['gameover'];
        }
        if (this.dict['prize']) {
          this.dict['root'].removeChild(this.dict['prize']);
          delete this.dict['prize'];
        }
        if (this.dict['btn_retry']) this.dict['btn_retry'].kill();
        if (this.dict['btn_title']) this.dict['btn_title'].kill();

        for (let s = 0; s <= 1; s++) {
          if (this.dict['base' + s]) this.dict['base' + s].kill();
          if (this.dict['core' + s]) this.dict['core' + s].kill();
          if (this.dict['base_hit' + s]) this.dict['base_hit' + s].kill();
          if (this.dict['hit_core' + s]) this.dict['hit_core' + s].kill();
        }

        for (let idx = 1; idx <= this.id; idx++) {
          if (this.dict[idx]) {
            if (typeof this.dict[idx].kill === 'function') {
              this.dict[idx].kill();
            } else if (this.dict[idx].parent) {
              this.dict[idx].parent.removeChild(this.dict[idx]);
              delete this.dict[idx];
            }
          }
          if (this.dict['hit' + idx]) {
            if (typeof this.dict['hit' + idx].kill === 'function') {
              this.dict['hit' + idx].kill();
            } else if (this.dict['hit' + idx].parent) {
              this.dict['hit' + idx].parent.removeChild(this.dict['hit' + idx]);
              delete this.dict['hit' + idx];
            }
          }
        }

        this.dict['btn_viewmode'].kill();
        this.dict['btn_speed'].kill();
        this.dict['btn_pause'].kill();
        this.pause_flg = false;
        this.minimode = false;
        this.slidemode = false;
        this.dict['btn_giveup'].kill();

        this.dict['root'].removeChild(this.dict['heart']);
        delete this.dict['heart'];
        this.dict['hp_bar0'].kill();
        this.dict['hp_bar1'].kill();

        this.dict['root'].removeChild(this.dict['f_main']);
        delete this.dict['f_main'];
        delete this.dict['f_bg'];
        for (let s = 0; s <= 1; s++) {
          delete this.dict['f_team' + s];
          delete this.dict['f_atk' + s];
          delete this.dict['f_atk_sub' + s];
          delete this.dict['f_fort' + s];
          delete this.dict['f_unit' + s];
          delete this.dict['f_wall' + s];
        }

        this.removeChild(this.dict['h_main']);
        delete this.dict['h_main'];
        for (let s = 0; s <= 1; s++) {
          delete this.dict['h_team' + s];
          delete this.dict['h_atk' + s];
          delete this.dict['h_fort' + s];
          delete this.dict['h_unit' + s];
          delete this.dict['h_wall' + s];
          delete this.dict['h_heal' + s];
          delete this.dict['h_repair' + s];
        }

        this.dict['root'].removeChild(this.dict['f_sys']);
        delete this.dict['f_sys'];
        this.dict['root'].removeChild(this.dict['mini_bg']);
        delete this.dict['mini_bg'];
        this.dict['root'].removeChild(this.dict['mini_dot_0']);
        this.dict['root'].removeChild(this.dict['mini_dot_1']);
        delete this.dict['mini_dot_0'];
        delete this.dict['mini_dot_1'];

        this.dict['root'].removeChild(this.dict['mini_box']);
        this.dict['mini_box'].removeEventListener(MouseEvent.MOUSE_DOWN, this._onMouseLDownMM);
        delete this.dict['mini_box'];

        this.dict['root'].removeChild(this.dict['slide_bar']);
        this.dict['slide_bar'].removeEventListener(MouseEvent.MOUSE_DOWN, this._onMouseLDownSB);
        delete this.dict['slide_bar'];

        this.stage.removeEventListener(KeyboardEvent.KEY_DOWN, this._onKeyDownBattle);
        this.game_mode = this.game_mode2;
        break;
      }

      default:
        break;
    }

    // Per-frame sound effect playback
    if (this.sound_flg) {
      for (let idx = 0; idx < 3; idx++) {
        if (this.se_yarare_flg[idx]) {
          this.se_yarare[idx].play(0, 0, this.trans);
          this.se_yarare_flg[idx] = false;
        }
      }
      for (let idx = 0; idx < SOUND_FLAG_PAIRS.length; idx++) {
        const [flgKey, sndKey] = SOUND_FLAG_PAIRS[idx];
        if (this[flgKey]) {
          this[sndKey].play(0, 0, this.trans);
          this[flgKey] = false;
        }
      }
    }

    if (prevMode !== this.game_mode) {
      this._notifyState();
    }
  }

  _notifyState() {
    if (typeof this.onStateChange === 'function') {
      this.onStateChange({
        mode: this.game_mode,
        mode3: this.game_mode3,
        wave: this.wave,
        tech: this.tech,
        gold: this.gold,
        sandbox: !!this._sandboxBackup,
      });
    }
  }

  // ==================== Optional External Shell Helpers ====================
  // These only act when the user explicitly clicks a utility control outside the game stage.
  toggleSandboxMode() {
    if (!this._sandboxBackup) {
      this._sandboxBackup = { gold: this.gold, tech: this.tech, wave: this.wave };
      this.gold = 1500;
      this.tech = 16;
      // Live-unlock design buttons if currently in editor
      if (this.dict['btn1']) {
        for (let idx = 1; idx <= 30; idx++) {
          const btn = this.dict['btn' + idx];
          if (btn) {
            btn.unit_disp.transform.colorTransform = null;
            btn.locked_flg = false;
            btn.price_flg = true;
            btn.status_disp.gotoAndStop(1);
          }
        }
      }
    } else {
      const b = this._sandboxBackup;
      this._sandboxBackup = null;
      this.gold = b.gold;
      this.tech = b.tech;
      this.wave = Math.min(this.wave, Math.max(1, this.tech + 1));
      if (this.dict['stage_select_bg']) {
        this.dict['stage_select_bg'].stage_disp.gotoAndStop(this.wave);
      }
      if (this.dict['btn1']) {
        for (let idx = 1; idx <= 30; idx++) {
          const btn = this.dict['btn' + idx];
          if (btn) {
            if (this.unit_data[idx].TECH > this.tech) {
              btn.unit_disp.transform.colorTransform = this.color;
              btn.locked_flg = true;
              btn.price_flg = false;
              btn.status_disp.gotoAndStop(2);
            }
          }
        }
      }
    }
    this._notifyState();
    return !!this._sandboxBackup;
  }

  resetSaveData() {
    this._sandboxBackup = null;
    this.gold = 300;
    this.tech = 0;
    this.wave = 1;
    this.save_txt = new Array(5);
    this.save_date = new Array(5);
    this.save_money = new Array(5);
    this.unit_design = [];
    try {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch (_e) {}
    if (this.dict['stage_select_bg']) {
      this.dict['stage_select_bg'].stage_disp.gotoAndStop(1);
    }
    this._notifyState();
  }
}
