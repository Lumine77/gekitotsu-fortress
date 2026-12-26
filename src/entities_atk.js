// All 23 ATK projectile/creature/barrier/laser classes + WALL02_BOSS (Stage 16 Final Boss Core)
// 100% faithful port from FORT05.swf AS3 logic

import { MovieClip, Event } from './swf_runtime.js';
import {
  ETC01_HITS,
  ETC03_KUDAKE,
  ETC07_HITS_DROP,
  ETC17_REPAIR_ICON,
  ETC20_BOMB_BOMB,
  ETC23_HITS_DROP2,
  ETC23_KATAI_D,
  ETC23_TOGATTA_D,
  ETC23_YOWAI_D,
  ETC24_MISSILE,
  ETC26_BOSS_START,
  GRP_BOSS_LASER,
} from './entities_etc.js';

// ==================== ATK00_BOSS_MAGIC ====================
export class ATK00_BOSS_MAGIC extends MovieClip {
  constructor(id, x, y, side) {
    super('ATK00_BOSS_MAGIC');
    this.id = id;
    this.cnt = 0;
    this.rotation = 90;
    this.side = side;
    this.x = x;
    this.y = y;
    this.ux = 0;
    this.uy = 0;
    this.xs = 0;
    this.ys = 0;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.rotation += 0.1;
      this.nextFrame();
      this.cnt++;
      if (this.cnt === 6) {
        this.cnt = 0;
        root.se_boss_flg = true;
      }
      if (this.rotation > 360) this.rotation = 0;
      const rad = (this.rotation * Math.PI) / 180;
      this.ux = root.dict['core' + this.side].x + Math.cos(rad) * 38;
      this.uy = root.dict['core' + this.side].y + Math.sin(rad) * 38;
      this.xs = Math.cos(rad) * 10;
      this.ys = Math.sin(rad) * 10;
      this.x = this.ux;
      this.y = this.uy;
      const enemyFort = root.dict['h_fort' + (1 - this.side)];
      for (let i = 0; i < 1000; i++) {
        this.x += this.xs;
        this.y += this.ys;
        if (this.y > 570 || this.y < -600 || this.x > 1920 || this.x < 0) break;
        if (enemyFort.hitTestPoint(this.x, this.y, true)) break;
      }
      if (root.hp0_flg[this.side] > 0) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
      const lenScale = Math.sqrt((this.x - this.ux) ** 2 + (this.y - this.uy) ** 2) / 100;
      const ang = (Math.atan2(this.y - this.uy, this.x - this.ux) * 180) / Math.PI;
      const beam = root.dict[this.id + 1];
      beam.x = this.ux;
      beam.y = this.uy;
      beam.scaleX = lenScale;
      beam.rotation = ang;
      const hitBeam = root.dict['hit' + (this.id + 1)];
      hitBeam.x = this.ux;
      hitBeam.y = this.uy;
      hitBeam.scaleX = lenScale;
      hitBeam.rotation = ang;
      const startFx = root.dict[this.id + 2];
      startFx.x = this.ux;
      startFx.y = this.uy;
    }
  }
  kill() {
    const root = this.root;
    if (root.dict[this.id + 2]) root.dict[this.id + 2].kill();
    if (root.dict[this.id + 1]) {
      if (root.dict[this.id + 1].parent) root.dict[this.id + 1].parent.removeChild(root.dict[this.id + 1]);
      delete root.dict[this.id + 1];
    }
    if (root.dict['hit' + (this.id + 1)]) {
      if (root.dict['hit' + (this.id + 1)].parent) root.dict['hit' + (this.id + 1)].parent.removeChild(root.dict['hit' + (this.id + 1)]);
      delete root.dict['hit' + (this.id + 1)];
    }
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    root.dict[this.id] = null;
    delete root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== WALL02_BOSS (Stage 16 Final Boss Core) ====================
export class WALL02_BOSS extends MovieClip {
  constructor(unitX, unitY, side) {
    super('WALL02_BOSS');
    this.unit_x = unitX;
    this.unit_y = unitY;
    this.side = side;
    this.dmg_flg = false;
    this.cnt = 0;
    this.x = -100;
    if (side === 1) this.unit_x = 380 - this.unit_x;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.x = root.dict['base' + this.side].x - 190 + this.unit_x;
      this.y = root.dict['base' + this.side].y - 400 + this.unit_y;
      if (root.dict['hit_core' + this.side]) {
        root.dict['hit_core' + this.side].x = this.x;
        root.dict['hit_core' + this.side].y = this.y;
      }
      const enemyAtk = root.dict['h_atk' + (1 - this.side)];
      if (
        enemyAtk.hitTestPoint(this.x - 40, this.y - 40, true) ||
        enemyAtk.hitTestPoint(this.x + 40, this.y - 40, true) ||
        enemyAtk.hitTestPoint(this.x - 40, this.y + 40, true) ||
        enemyAtk.hitTestPoint(this.x + 40, this.y + 40, true) ||
        enemyAtk.hitTestPoint(this.x - 20, this.y - 20, true) ||
        enemyAtk.hitTestPoint(this.x, this.y - 20, true) ||
        enemyAtk.hitTestPoint(this.x + 20, this.y - 20, true) ||
        enemyAtk.hitTestPoint(this.x - 20, this.y + 20, true) ||
        enemyAtk.hitTestPoint(this.x, this.y + 20, true) ||
        enemyAtk.hitTestPoint(this.x + 20, this.y + 20, true) ||
        enemyAtk.hitTestPoint(this.x - 20, this.y, true) ||
        enemyAtk.hitTestPoint(this.x + 20, this.y, true) ||
        enemyAtk.hitTestPoint(this.x, this.y, true)
      ) {
        this.dmg_flg = true;
        root.fort_hp[this.side]--;
      }
      if (root.fort_hp[this.side] < 100 && root.dict['h_repair' + this.side].hitTestPoint(this.x, this.y, true)) {
        root.fort_hp[this.side]++;
        root.id++;
        root.dict[root.id] = new ETC17_REPAIR_ICON(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
      }
      if (this.dmg_flg && root.hp0_flg[this.side] === 0) {
        this.dmg_flg = false;
        this.gotoAndStop(2);
        root.se_fort_dmg_flg = true;
      } else {
        this.gotoAndStop(1);
      }
      this.cnt++;
      if (this.cnt === 60 || this.cnt === 960 || this.cnt === 1860 || this.cnt === 2760) {
        const bx = this.x + Math.cos(Math.PI / 2) * 38;
        const by = this.y + Math.sin(Math.PI / 2) * 38;
        root.id++;
        root.dict[root.id] = new ATK00_BOSS_MAGIC(root.id, bx, by, this.side);
        root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + root.id] = new ETC01_HITS(root.id);
        root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);

        root.id++;
        root.dict[root.id] = new GRP_BOSS_LASER();
        root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
        root.dict[root.id].x = root.dict[root.id - 1].x;
        root.dict[root.id].y = root.dict[root.id - 1].y;
        root.dict[root.id].scaleX = 0;

        root.dict['hit' + root.id] = new GRP_BOSS_LASER();
        root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
        root.dict['hit' + root.id].x = root.dict[root.id - 1].x;
        root.dict['hit' + root.id].y = root.dict[root.id - 1].y;
        root.dict['hit' + root.id].scaleX = 0;

        root.id++;
        root.dict[root.id] = new ETC26_BOSS_START(root.id, bx, by);
        root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict['core' + this.side] = null;
    delete this.root.dict['core' + this.side];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK01_YUMI & ATK07_YUMI2 ====================
function makeArrowClass(symName) {
  return class extends MovieClip {
    constructor(id, x, y, rot, power, side) {
      super(symName);
      this.id = id;
      this.x = x;
      this.y = y;
      this.rotation = rot;
      this.power = power;
      this.side = side;
      this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.power;
      this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.power;
      this._onEnterFrame = this.onEnterFrame.bind(this);
      this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    }
    onEnterFrame() {
      const root = this.root;
      if (!root.pause_flg && root.game_mode === 'main') {
        if (this.y > 570) {
          root.dict['hit' + this.id].kill();
          this.kill();
          return;
        }
        if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
          root.id++;
          root.dict[root.id] = new ETC03_KUDAKE(root.id, this.x, this.y);
          root.dict['f_main'].addChild(root.dict[root.id]);
          root.id++;
          root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
          root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
          root.dict['hit' + this.id].kill();
          this.kill();
          return;
        }
        this.rotation = (Math.atan2(this.ys, this.xs) * 180) / Math.PI;
        this.x += this.xs;
        this.y += this.ys;
        this.ys += 0.32;
        root.dict['hit' + this.id].x = this.x;
        root.dict['hit' + this.id].y = this.y;
      }
    }
    kill() {
      this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
      this.root.dict[this.id] = null;
      delete this.root.dict[this.id];
      if (this.parent) this.parent.removeChild(this);
    }
  };
}
export const ATK01_YUMI = makeArrowClass('ATK01_YUMI');
export const ATK07_YUMI2 = makeArrowClass('ATK07_YUMI2');

// ==================== ATK02_GUN ====================
export class ATK02_GUN extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK02_GUN');
    this.id = id;
    this.rotation = rot;
    this.side = side;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 20;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 20;
    this.x = x + this.xs;
    this.y = y + this.ys;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      if (this.y > 570 || this.y < -600 || this.x > 1920 || this.x < 0) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        root.id++;
        root.dict[root.id] = new ETC03_KUDAKE(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      this.x += this.xs;
      this.y += this.ys;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK03_BOMB ====================
export class ATK03_BOMB extends MovieClip {
  constructor(id, x, y, rot, power, side) {
    super('ATK03_BOMB');
    this.id = id;
    this.x = x;
    this.y = y;
    this.power = power;
    this.side = side;
    this.xs = Math.cos((rot * Math.PI) / 180) * this.power;
    this.ys = Math.sin((rot * Math.PI) / 180) * this.power;
    this.rotation = rot + 180;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      this.rotation += this.xs;
      if (this.y > 570 || root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        root.se_bomb_flg = true;
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      this.x += this.xs;
      this.y += this.ys;
      this.ys += 0.32;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK04_MAGIC ====================
export class ATK04_MAGIC extends MovieClip {
  constructor(id, x, y, rot, side, userId) {
    super('ATK04_MAGIC');
    this.id = id;
    this.user_id = userId;
    this.rotation = rot;
    this.side = side;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 10;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 10;
    this.x = x;
    this.y = y;
    this.visible = false;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      const user = root.dict[this.user_id];
      if (!user) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      const rad = (this.rotation * Math.PI) / 180;
      this.ux = user.x + Math.cos(rad) * 38;
      this.uy = user.y + Math.sin(rad) * 38;
      this.x = this.ux;
      this.y = this.uy;
      this.nextFrame();
      const enemyFort = root.dict['h_fort' + (1 - this.side)];
      for (let i = 0; i < 1000; i++) {
        this.x += this.xs;
        this.y += this.ys;
        if (this.y > 570 || this.y < -600 || this.x > 1920 || this.x < 0) break;
        if (enemyFort.hitTestPoint(this.x, this.y, true)) break;
      }
      this.visible = true;
      if (user.currentFrame < 4 || user.currentFrame > 8) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
      const lenScale = Math.sqrt((this.x - this.ux) ** 2 + (this.y - this.uy) ** 2) / 100;
      const ang = (Math.atan2(this.y - this.uy, this.x - this.ux) * 180) / Math.PI;
      const beam = root.dict[this.id + 1];
      beam.x = this.ux;
      beam.y = this.uy;
      beam.scaleX = lenScale;
      beam.rotation = ang;
      const hitBeam = root.dict['hit' + (this.id + 1)];
      hitBeam.x = this.ux;
      hitBeam.y = this.uy;
      hitBeam.scaleX = lenScale;
      hitBeam.rotation = ang;
    }
  }
  kill() {
    const root = this.root;
    if (root.dict[this.id + 1]) {
      if (root.dict[this.id + 1].parent) root.dict[this.id + 1].parent.removeChild(root.dict[this.id + 1]);
      delete root.dict[this.id + 1];
    }
    if (root.dict['hit' + (this.id + 1)]) {
      if (root.dict['hit' + (this.id + 1)].parent) root.dict['hit' + (this.id + 1)].parent.removeChild(root.dict['hit' + (this.id + 1)]);
      delete root.dict['hit' + (this.id + 1)];
    }
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    root.dict[this.id] = null;
    delete root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK09_CANNON ====================
export class ATK09_CANNON extends MovieClip {
  constructor(id, x, y, rot, power, side) {
    super('ATK09_CANNON');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rotation = rot;
    this.power = power;
    this.side = side;
    this.hp = 3;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.power;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.power;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      if (this.y > 570) {
        this.hp = 0;
      } else if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        if (root.dict['h_fort' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
          this.hp = 0;
        } else {
          this.hp--;
        }
      }
      this.rotation = (Math.atan2(this.ys, this.xs) * 180) / Math.PI;
      this.x += this.xs;
      this.y += this.ys;
      this.ys += 0.08;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
    if (this.hp <= 0) {
      root.se_bomb_flg = true;
      root.id++;
      root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
      root.dict[root.id].scaleX = 1.2;
      root.dict[root.id].scaleY = 1.2;
      root.dict['f_main'].addChild(root.dict[root.id]);
      root.id++;
      root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
      root.dict[root.id].scaleX = 1.2;
      root.dict[root.id].scaleY = 1.2;
      root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + this.id].kill();
      this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK11_HANE ====================
export class ATK11_HANE extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK11_HANE');
    this.id = id;
    this.bcnt = 0;
    this.rotation = rot;
    this.side = side;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 18;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 18;
    this.x = x + this.xs;
    this.y = y + this.ys;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      if (this.y > 570 || this.y < -600) {
        this.ys = -this.ys;
        this.bcnt++;
      }
      if (this.x > 1920 || this.x < 0) {
        this.xs = -this.xs;
        this.bcnt++;
      }
      if (this.bcnt > 2) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        root.id++;
        root.dict[root.id] = new ETC03_KUDAKE(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      this.x += this.xs;
      this.y += this.ys;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK12_RETSU ====================
export class ATK12_RETSU extends MovieClip {
  constructor(id, x, y, rot, power, side) {
    super('ATK12_RETSU');
    this.id = id;
    this.x = x;
    this.y = y;
    this.power = power;
    this.side = side;
    this.xs = Math.cos((rot * Math.PI) / 180) * this.power;
    this.ys = Math.sin((rot * Math.PI) / 180) * this.power;
    this.rotation = rot + 180;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      this.rotation += this.xs * 4;
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true) || this.ys > 7) {
        root.se_retsu_flg = true;
        this.rot = (Math.atan2(this.ys, this.xs) * 180) / Math.PI;
        for (let i = 0; i < 5; i++) {
          root.id++;
          root.dict[root.id] = new ATK02_GUN(root.id, this.x, this.y, this.rot - 20 + 10 * i, this.side);
          root.dict[root.id].gotoAndPlay(2);
          root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
          root.dict['hit' + root.id] = new ETC01_HITS(root.id);
          root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
        }
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      } else if (this.y > 570) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      this.x += this.xs;
      this.y += this.ys;
      this.ys += 0.32;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK13_SHOTGUN ====================
export class ATK13_SHOTGUN extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK13_SHOTGUN');
    this.id = id;
    this.cnt = 0;
    this.rotation = rot;
    this.side = side;
    this.power = 30 + Math.random() * 7 - 3;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.power;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.power;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.cnt++;
      if (this.y > 570 || this.y < -600 || this.x > 1920 || this.x < 0 || this.cnt > 7) {
        root.id++;
        root.dict[root.id] = new ETC03_KUDAKE(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        root.id++;
        root.dict[root.id] = new ETC03_KUDAKE(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      this.x += this.xs;
      this.y += this.ys;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK14_SNIPER ====================
export class ATK14_SNIPER extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK14_SNIPER');
    this.id = id;
    this.hit_flg = false;
    this.rotation = rot;
    this.side = side;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 10;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 10;
    this.x = x;
    this.y = y;
    this.visible = false;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      const enemyFort = root.dict['h_fort' + (1 - this.side)];
      for (let i = 0; i < 1000; i++) {
        this.x += this.xs;
        this.y += this.ys;
        if (this.y < -600 || this.x > 1920 || this.x < 0) {
          this.hit_flg = false;
          break;
        }
        if (enemyFort.hitTestPoint(this.x, this.y, true) || this.y > 570) {
          this.hit_flg = true;
          break;
        }
      }
      if (this.hit_flg) {
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict[root.id].scaleX = 0.3;
        root.dict[root.id].scaleY = 0.3;
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC23_HITS_DROP2(root.id, this.x, this.y, 3);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
      }
      this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK15_UKI ====================
export class ATK15_UKI extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK15_UKI');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rotation = rot;
    this.side = side;
    this.hp = 1;
    this.yrot = 0;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 3;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 3;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.yrot += 10;
      if (this.yrot > 360) this.yrot -= 360;
      const yrad = (this.yrot * Math.PI) / 180;
      const ysin = Math.sin(yrad);
      const ycos = Math.cos(yrad);
      if (this.y > 570) {
        this.hp = 0;
      } else if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        if (root.dict['h_fort' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
          this.hp = 0;
        } else {
          this.hp--;
        }
      }
      this.rotation += this.xs;
      this.x += this.xs + ycos;
      this.y += this.ys + ysin;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
    if (this.y < -600 || this.x > 1920 || this.x < 0) {
      root.dict['hit' + this.id].kill();
      this.kill();
      return;
    }
    if (this.hp <= 0) {
      root.se_bomb_flg = true;
      root.id++;
      root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
      root.dict['f_main'].addChild(root.dict[root.id]);
      root.id++;
      root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
      root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + this.id].kill();
      this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK16_MISSILE ====================
export class ATK16_MISSILE extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK16_MISSILE');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rot = rot;
    this.rotation = rot;
    this.side = side;
    this.speed = 4;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.speed;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.speed;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      if (this.y < -1200 || this.x > 2560 || this.x < -640) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true) || this.y > 570) {
        root.se_bomb_flg = true;
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      const enemyCore = root.dict['core' + (1 - this.side)];
      if (enemyCore && root.hp0_flg[1 - this.side] === 0) {
        this.rot = (Math.atan2(enemyCore.y - this.y, enemyCore.x - this.x) * 180) / Math.PI;
        if (this.rotation - 180 > this.rot) this.rot += 360;
        if (this.rotation + 180 < this.rot) this.rot -= 360;
      }
      if (this.speed < 15) this.speed += 0.3;
      if (this.speed > 14) {
        this.rotation += (this.rot - this.rotation) / 8;
      }
      this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.speed;
      this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.speed;
      const old_x = this.x;
      const old_y = this.y;
      this.x += this.xs;
      this.y += this.ys;
      root.id++;
      const trail = new ETC24_MISSILE(root.id, old_x, old_y);
      trail.rotation = this.rotation;
      trail.scaleX = Math.sqrt((old_x - this.x) ** 2 + (old_y - this.y) ** 2) / 100;
      root.dict[root.id] = trail;
      root.dict['f_atk_sub' + this.side].addChild(trail);
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK17_KABE ====================
export class ATK17_KABE extends MovieClip {
  constructor(id, x, y, rot, side, userId) {
    super('ATK17_KABE');
    this.id = id;
    this.user_id = userId;
    this.rotation = rot;
    this.side = side;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      const user = root.dict[this.user_id];
      if (!user || user.currentFrame < 4 || user.currentFrame > 6) {
        this.kill();
        return;
      }
      this.x = user.x + Math.cos((user.rot * Math.PI) / 180) * 20;
      this.y = user.y + Math.sin((user.rot * Math.PI) / 180) * 20;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK20_TOBI_BOMB ====================
export class ATK20_TOBI_BOMB extends MovieClip {
  constructor(id, x, y, side) {
    super('ATK20_TOBI_BOMB');
    this.id = id;
    this.x = x;
    this.y = y;
    this.side = side;
    this.xs = 0;
    this.ys = 0;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      if (this.y > 570 || root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        root.se_bomb_flg = true;
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict[root.id].scaleX = 0.5;
        root.dict[root.id].scaleY = 0.5;
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict[root.id].scaleX = 0.5;
        root.dict[root.id].scaleY = 0.5;
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      this.x += this.xs;
      this.y += this.ys;
      this.ys += 0.32;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK20_TOBI ====================
export class ATK20_TOBI extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK20_TOBI');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rot = rot;
    this.rotation = rot;
    this.side = side;
    this.speed = 1;
    this.hp = 3;
    this.cnt = 0;
    this.xl1 = side === 0 ? -640 : 0;
    this.xl2 = side === 0 ? 1920 : 2560;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.speed;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.speed;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      if (this.y < -600 || this.x > this.xl2 || this.x < this.xl1) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        this.hp--;
      }
      if (this.hp <= 0 || this.y > 570) {
        root.se_bomb_flg = true;
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      let t_rot = 180 * this.side;
      if (this.rot - 180 > t_rot) t_rot += 360;
      if (this.rot + 180 < t_rot) t_rot -= 360;
      this.rot += (t_rot - this.rot) / 32;
      if (this.rot < 90 || this.rot > 270) {
        this.rotation = this.rot;
        this.scaleX = 1;
      } else {
        this.rotation = this.rot - 180;
        this.scaleX = -1;
      }
      this.xs = Math.cos((this.rot * Math.PI) / 180) * this.speed;
      this.ys = Math.sin((this.rot * Math.PI) / 180) * this.speed;
      this.x += this.xs;
      this.y += this.ys;
      if (this.speed < 4) this.speed += 0.5;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
      this.cnt++;
      if (this.cnt === 40) {
        this.cnt = 0;
        root.se_tobi_bomb_flg = true;
        root.id++;
        root.dict[root.id] = new ATK20_TOBI_BOMB(root.id, this.x, this.y + 10, this.side);
        root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + root.id] = new ETC01_HITS(root.id);
        root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK21_SEN_TAMA ====================
export class ATK21_SEN_TAMA extends MovieClip {
  constructor(id, x, y, rot, power, side) {
    super('ATK21_SEN_TAMA');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rotation = rot;
    this.power = power;
    this.side = side;
    this.hp = 3;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.power;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.power;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      if (this.y > 570) {
        this.hp = 0;
      } else if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        if (root.dict['h_fort' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
          this.hp = 0;
        } else {
          this.hp--;
        }
      }
      this.rotation = (Math.atan2(this.ys, this.xs) * 180) / Math.PI;
      this.x += this.xs;
      this.y += this.ys;
      this.ys += 0.32;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
    if (this.hp <= 0) {
      root.se_bomb_flg = true;
      root.id++;
      root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
      root.dict[root.id].scaleX = 0.5;
      root.dict[root.id].scaleY = 0.5;
      root.dict['f_main'].addChild(root.dict[root.id]);
      root.id++;
      root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
      root.dict[root.id].scaleX = 0.5;
      root.dict[root.id].scaleY = 0.5;
      root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + this.id].kill();
      this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK21_SEN ====================
export class ATK21_SEN extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK21_SEN');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rot = rot;
    this.rotation = rot;
    this.side = side;
    this.speed = 6;
    this.hp = 3;
    this.cnt = 0;
    this.drop_flg = false;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * this.speed;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * this.speed;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      if (this.y < -1200 || this.x > 2560 || this.x < -640) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        this.hp--;
      }
      if (this.hp <= 0) {
        root.se_bomb_flg = true;
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC20_BOMB_BOMB(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      let t_rot = 180 * this.side;
      if (this.rot - 180 > t_rot) t_rot += 360;
      if (this.rot + 180 < t_rot) t_rot -= 360;
      this.rot += (t_rot - this.rot) / 16;
      this.x += this.xs;
      this.y += this.ys;
      this.ys += 0.32;
      if (this.y > 566) {
        if (!this.drop_flg) {
          this.drop_flg = true;
          root.se_tank_flg = true;
        }
        this.y = 566;
        this.ys = -this.ys / 8;
        this.xs = 2 - 4 * this.side;
      }
      if (this.drop_flg) {
        this.cnt++;
        if (this.rot < 90 || this.rot > 270) {
          this.rotation = this.rot;
          this.scaleX = 1;
        } else {
          this.rotation = this.rot - 180;
          this.scaleX = -1;
        }
      } else {
        this.rotation += this.xs * 4;
      }
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
      if (this.cnt === 40) {
        this.cnt = 0;
        const a_rot = -45 - 90 * this.side;
        root.se_cannon_flg = true;
        root.id++;
        root.dict[root.id] = new ATK21_SEN_TAMA(
          root.id,
          this.x + Math.cos((a_rot * Math.PI) / 180) * 20,
          this.y + Math.sin((a_rot * Math.PI) / 180) * 20,
          a_rot,
          20,
          this.side
        );
        root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + root.id] = new ETC01_HITS(root.id);
        root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK22_MINIGUN ====================
export class ATK22_MINIGUN extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK22_MINIGUN');
    this.id = id;
    this.rotation = rot;
    this.side = side;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 22;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 22;
    this.x = x + this.xs * 3;
    this.y = y + this.ys * 3;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      if (this.y > 570 || this.y < -600 || this.x > 1920 || this.x < 0) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        root.id++;
        root.dict[root.id] = new ETC03_KUDAKE(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      this.x += this.xs;
      this.y += this.ys;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK23_KATAI ====================
export class ATK23_KATAI extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK23_KATAI');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rot = rot;
    this.rotation = rot;
    this.side = side;
    this.hp = 20;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 2;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 2;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        this.gotoAndPlay('yarare');
        root.se_metal_flg = true;
        this.x += -Math.cos((this.rot * Math.PI) / 180);
        this.y += -Math.sin((this.rot * Math.PI) / 180);
        this.hp--;
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
      }
      this.x += this.xs;
      this.y += this.ys;
      this.rotation += this.xs * 4;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
      if (this.y < -600 || this.x > 1920 || this.x < 0) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (this.y > 570) {
        this.y = 570;
        this.ys = -this.ys;
      }
      if (this.hp <= 0) {
        root.se_ikimono_flg = true;
        root.id++;
        root.dict[root.id] = new ETC23_KATAI_D(root.id, this.x, this.y);
        root.dict[root.id].rotation = this.rotation;
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK23_TOGATTA ====================
export class ATK23_TOGATTA extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK23_TOGATTA');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rot = rot;
    this.rotation = rot - 90;
    this.side = side;
    this.hp = 7;
    this.xs = 0;
    this.ys = 0;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        this.gotoAndPlay('yarare');
        root.se_poko_flg = true;
        this.xs = -Math.cos((this.rot * Math.PI) / 180) * 2;
        this.ys = -Math.sin((this.rot * Math.PI) / 180) * 2;
        this.hp--;
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
      }
      this.xs += Math.cos((this.rot * Math.PI) / 180) * 0.3;
      this.ys += Math.sin((this.rot * Math.PI) / 180) * 0.3;
      this.x += this.xs;
      this.y += this.ys;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
      if (this.y < -600 || this.x > 1920 || this.x < 0) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (this.hp <= 0 || this.y > 570) {
        root.se_ikimono_flg = true;
        root.id++;
        root.dict[root.id] = new ETC23_TOGATTA_D(root.id, this.x, this.y);
        root.dict[root.id].rotation = this.rotation;
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK23_YOWAI ====================
export class ATK23_YOWAI extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ATK23_YOWAI');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rot = 0;
    this.t_rot = 0;
    this.rotation = rot;
    this.side = side;
    this.hp = 3;
    this.xs2 = 0;
    this.xs = Math.cos((this.rotation * Math.PI) / 180) * 3;
    this.ys = Math.sin((this.rotation * Math.PI) / 180) * 3;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      if (root.dict['h_team' + (1 - this.side)].hitTestPoint(this.x, this.y, true)) {
        this.gotoAndPlay('yarare');
        root.se_poko_flg = true;
        this.xs2 = -4 + 8 * this.side;
        this.hp--;
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
      }
      const enemyCore = root.dict['core' + (1 - this.side)];
      if (enemyCore && root.hp0_flg[1 - this.side] === 0) {
        this.t_rot = (Math.atan2(enemyCore.y - this.y, enemyCore.x - this.x) * 180) / Math.PI;
        if (this.rot - 180 > this.t_rot) this.t_rot += 360;
        if (this.rot + 180 < this.t_rot) this.t_rot -= 360;
      }
      this.rot += (this.t_rot - this.rot) / 8;
      this.xs = Math.cos((this.rot * Math.PI) / 180) * 3;
      this.ys = Math.sin((this.rot * Math.PI) / 180) * 3;
      this.x += this.xs + this.xs2;
      this.y += this.ys;
      this.rotation += this.xs;
      this.xs2 *= 0.9;
      root.dict['hit' + this.id].x = this.x;
      root.dict['hit' + this.id].y = this.y;
      if (this.y < -600 || this.x > 1920 || this.x < 0) {
        root.dict['hit' + this.id].kill();
        this.kill();
        return;
      }
      if (this.y > 570) {
        this.y = 570;
        this.ys = -this.ys;
      }
      if (this.hp <= 0) {
        root.se_ikimono_flg = true;
        root.id++;
        root.dict[root.id] = new ETC23_YOWAI_D(root.id, this.x, this.y);
        root.dict[root.id].rotation = this.rotation;
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.id++;
        root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
        root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + this.id].kill();
        this.kill();
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ATK24_KAI ====================
export class ATK24_KAI extends MovieClip {
  constructor(id, side) {
    super('ATK24_KAI');
    this.i = 0;
    this.j = 0;
    this.k = 0;
    this.cnt = 0;
    this.id = id;
    this.side = side;
    this.x1 = 0;
    this.y1 = 0;
    this.rot1 = 0;
    this.x2 = 0;
    this.y2 = 0;
    this.rot2 = 0;
    this.x = -100;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      this.nextFrame();
      this.x1 = -100;
      this.x2 = -100;
      this.k = 0;
      const count = root.kekkai_cnt[this.side] || 0;
      while (count > 0) {
        this.k++;
        this.i++;
        if (count === this.i) this.i = 0;
        const u = root.dict[root.kekkai_dict[this.side + '_' + this.i]];
        if ((u && u.currentFrame <= 3) || this.k >= count) break;
      }
      const u1 = root.dict[root.kekkai_dict[this.side + '_' + this.i]];
      if (u1 && u1.currentFrame <= 3) {
        this.x1 = u1.x + Math.cos((u1.rot * Math.PI) / 180) * 33;
        this.y1 = u1.y + Math.sin((u1.rot * Math.PI) / 180) * 33;
        this.rot1 = u1.rot;
      }
      this.j = this.i;
      while (count > 0) {
        this.j++;
        if (count === this.j) this.j = 0;
        const u = root.dict[root.kekkai_dict[this.side + '_' + this.j]];
        if ((u && u.currentFrame <= 3) || this.j === this.i) break;
      }
      const u2 = root.dict[root.kekkai_dict[this.side + '_' + this.j]];
      if (u2) {
        this.x2 = u2.x + Math.cos((u2.rot * Math.PI) / 180) * 33;
        this.y2 = u2.y + Math.sin((u2.rot * Math.PI) / 180) * 33;
        this.rot2 = u2.rot;
      }
      if (this.x1 > 0 && this.x2 > 0) {
        this.x = this.x1;
        this.y = this.y1;
        this.scaleX = Math.sqrt((this.x1 - this.x2) ** 2 + (this.y1 - this.y2) ** 2) / 100;
        this.rotation = (Math.atan2(this.y2 - this.y1, this.x2 - this.x1) * 180) / Math.PI;
      } else {
        this.x = -100;
        this.scaleX = 0;
      }
      const hit = root.dict['hit' + this.id];
      if (hit) {
        hit.x = this.x;
        hit.y = this.y;
        hit.scaleX = this.scaleX;
        hit.rotation = this.rotation;
      }
    }
  }
  kill() {
    const root = this.root;
    if (root.dict['hit' + this.id]) {
      if (root.dict['hit' + this.id].parent) root.dict['hit' + this.id].parent.removeChild(root.dict['hit' + this.id]);
      delete root.dict['hit' + this.id];
    }
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    root.dict[this.id] = null;
    delete root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}
