// All 30 UNIT classes: UNIT01_YUMI..UNIT24_KAI (combat units) & UNIT25_WOOD..UNIT30_TURBO (walls & engines)
// 100% faithful port from FORT05.swf AS3 logic

import { MovieClip, Event } from './swf_runtime.js';
import {
  ETC01_HITS,
  ETC02_UNITDOWN,
  ETC07_HITS_DROP,
  ETC11_HITS_KEN,
  ETC14_HITS_HEAL,
  ETC15_HEAL,
  ETC16_HEAL_ICON,
  ETC17_REPAIR_ICON,
  ETC18_REPAIR,
  ETC19_ENGINE_BOMB,
  ETC21_HITS_YARI,
  ETC22_HITS_NAGI,
  GRP_LASER,
} from './entities_etc.js';
import {
  ATK01_YUMI,
  ATK02_GUN,
  ATK03_BOMB,
  ATK04_MAGIC,
  ATK07_YUMI2,
  ATK09_CANNON,
  ATK11_HANE,
  ATK12_RETSU,
  ATK13_SHOTGUN,
  ATK14_SNIPER,
  ATK15_UKI,
  ATK16_MISSILE,
  ATK17_KABE,
  ATK20_TOBI,
  ATK21_SEN,
  ATK22_MINIGUN,
  ATK23_KATAI,
  ATK23_TOGATTA,
  ATK23_YOWAI,
} from './entities_atk.js';

// Shared base for UNIT01..UNIT24 combat ball units
class BaseUnit extends MovieClip {
  constructor(symName, unitNum, id, unitX, unitY, rot, side, hp, speed, power = 0, useCntOffset = true) {
    super(symName);
    this.unitNum = unitNum;
    this.id = id;
    this.unit_x = unitX;
    this.unit_y = unitY;
    this.rot = rot;
    this.side = side;
    this.maxhp = hp;
    this.hp = hp;
    this.speed = speed;
    this.power = power;
    this.cnt = 0;
    this.ys = 0;
    this.drop_y = 0;
    this.x = -100;

    if (useCntOffset && this.speed > 0) {
      this.cnt = this.cnt - (this.unit_x % this.speed);
    }
    if (side === 1) {
      this.unit_x = 380 - this.unit_x;
      this.rot = (Math.atan2(Math.sin((this.rot * Math.PI) / 180), -Math.cos((this.rot * Math.PI) / 180)) * 180) / Math.PI;
    }
    this._applyFacing();
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }

  _applyFacing() {
    if (this.rot > 360) this.rot -= 360;
    else if (this.rot < 0) this.rot += 360;
    if (this.rot < 90 + this.side || this.rot > 270 - this.side) {
      this.rotation = this.rot;
      this.scaleX = 1;
    } else {
      this.rotation = this.rot - 180;
      this.scaleX = -1;
    }
  }

  _stepGravityAndPos() {
    const root = this.root;
    const base = root.dict['base' + this.side];
    this.x = base.x - 190 + this.unit_x;
    this.y = base.y - 400 + this.unit_y;
    this.ys += 1;
    this.drop_y = this.unit_y + this.ys;
    const hWall = root.dict['h_wall' + this.side];
    while (hWall.hitTestPoint(this.x, base.y - 400 + this.drop_y + 15, true)) {
      this.drop_y -= 1;
      this.ys = 0;
      if (this.drop_y < -200) break;
    }
    this.unit_y = this.drop_y;
    this.y = base.y - 400 + this.unit_y;
    const hit = root.dict['hit' + this.id];
    if (hit) {
      hit.x = this.x;
      hit.y = this.y;
    }
  }

  _isHitByEnemy() {
    const root = this.root;
    const enemyAtk = root.dict['h_atk' + (1 - this.side)];
    return (
      enemyAtk.hitTestPoint(this.x - 8, this.y - 8, true) ||
      enemyAtk.hitTestPoint(this.x + 8, this.y - 8, true) ||
      enemyAtk.hitTestPoint(this.x - 8, this.y + 8, true) ||
      enemyAtk.hitTestPoint(this.x + 8, this.y + 8, true) ||
      root.dokkan_flg[this.side]
    );
  }

  _die() {
    const root = this.root;
    root.yarare_set();
    root.id++;
    root.dict[root.id] = new ETC07_HITS_DROP(root.id, this.x, this.y);
    root.dict['h_unit' + this.side].addChild(root.dict[root.id]);
    root.id++;
    root.dict[root.id] = new ETC02_UNITDOWN(root.id, this.x, this.y, this.rot, this.unitNum);
    root.dict['f_main'].addChild(root.dict[root.id]);
    if (root.dict['hit' + this.id]) root.dict['hit' + this.id].kill();
    this.kill();
  }

  _checkHeal() {
    const root = this.root;
    if (this.hp < this.maxhp && root.dict['h_heal' + this.side].hitTestPoint(this.x, this.y, true)) {
      this.hp++;
      root.id++;
      root.dict[root.id] = new ETC16_HEAL_ICON(root.id, this.x, this.y);
      root.dict['f_main'].addChild(root.dict[root.id]);
    }
  }

  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== UNIT01_YUMI ====================
export class UNIT01_YUMI extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT01_YUMI', 1, id, x, y, rot, side, 10, 30, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 6) {
      root.se_yumi_flg = true;
      this.cnt = 0;
      this.power = 15;
      root.id++;
      root.dict[root.id] = new ATK01_YUMI(root.id, this.x, this.y, this.rot, this.power, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT02_GUN ====================
export class UNIT02_GUN extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT02_GUN', 2, id, x, y, rot, side, 10, 60, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed || this.cnt === this.speed + 2 || this.cnt === this.speed + 4) {
      this.gotoAndPlay('shoot');
      if (this.cnt === this.speed) root.se_gun_flg = true;
      else if (this.cnt === this.speed + 4) this.cnt = 0;
      root.id++;
      root.dict[root.id] = new ATK02_GUN(root.id, this.x, this.y, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT03_KEN ====================
export class UNIT03_KEN extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT03_KEN', 3, id, x, y, rot, side, 30, 10, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.cnt = 0;
      root.se_swing_flg = true;
      this.gotoAndPlay('attack');
      root.id++;
      root.dict[root.id] = new ETC11_HITS_KEN(root.id, this.x, this.y, this.rot, this.id);
      root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
    }
  }
}

// ==================== UNIT04_TATE ====================
export class UNIT04_TATE extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT04_TATE', 4, id, x, y, rot, side, 20, 0, 0, false); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    if (root.dict['hit' + this.id]) root.dict['hit' + this.id].nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      if (root.dict['hit' + this.id]) root.dict['hit' + this.id].gotoAndPlay(3);
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
  }
}

// ==================== UNIT05_BOMB ====================
export class UNIT05_BOMB extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT05_BOMB', 5, id, x, y, rot, side, 10, 120, 10); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('attack');
    } else if (this.cnt === this.speed + 1) {
      root.se_yumi_flg = true;
      this.cnt = 0;
      root.id++;
      root.dict[root.id] = new ATK03_BOMB(root.id, this.x, this.y - 10, this.rot, this.power, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT06_MAGIC ====================
export class UNIT06_MAGIC extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT06_MAGIC', 6, id, x, y, rot, side, 10, 150, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('beam');
    } else if (this.cnt === this.speed + 1) {
      root.se_beam_flg = true;
      const rad = (this.rot * Math.PI) / 180;
      root.id++;
      root.dict[root.id] = new ATK04_MAGIC(root.id, this.x + Math.cos(rad) * 38, this.y + Math.sin(rad) * 38, this.rot, this.side, this.id);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);

      root.id++;
      root.dict[root.id] = new GRP_LASER();
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict[root.id].x = root.dict[root.id - 1].x;
      root.dict[root.id].y = root.dict[root.id - 1].y;
      root.dict[root.id].scaleX = 0;

      root.dict['hit' + root.id] = new GRP_LASER();
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
      root.dict['hit' + root.id].x = root.dict[root.id - 1].x;
      root.dict['hit' + root.id].y = root.dict[root.id - 1].y;
      root.dict['hit' + root.id].scaleX = 0;
    } else if (this.cnt === this.speed + 31) {
      this.gotoAndPlay('stay');
      this.cnt = 0;
    }
  }
}

// ==================== UNIT07_DOKYU ====================
export class UNIT07_DOKYU extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT07_DOKYU', 7, id, x, y, rot, side, 10, 60, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 6) {
      root.se_yumi_flg = true;
      this.cnt = 0;
      this.power = 25;
      root.id++;
      root.dict[root.id] = new ATK07_YUMI2(root.id, this.x, this.y, this.rot, this.power, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT08_YARI ====================
export class UNIT08_YARI extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT08_YARI', 8, id, x, y, rot, side, 30, 20, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.cnt = 0;
      root.se_yari_flg = true;
      this.gotoAndPlay('attack');
      root.id++;
      root.dict[root.id] = new ETC21_HITS_YARI(root.id, this.x, this.y, this.rot, this.id);
      root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
    }
  }
}

// ==================== UNIT09_CANNON ====================
export class UNIT09_CANNON extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT09_CANNON', 9, id, x, y, rot, side, 10, 120, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
      root.se_cannon_flg = true;
      this.cnt = 0;
      this.power = 10;
      const rad = ((this.rotation - 45) * Math.PI) / 180;
      root.id++;
      root.dict[root.id] = new ATK09_CANNON(root.id, this.x + Math.cos(rad) * 38, this.y + Math.sin(rad) * 38, this.rot, this.power, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT10_NAGI ====================
export class UNIT10_NAGI extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT10_NAGI', 10, id, x, y, rot, side, 30, 20, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.cnt = 0;
      root.se_nagi_flg = true;
      this.gotoAndPlay('attack');
      root.id++;
      root.dict[root.id] = new ETC22_HITS_NAGI(root.id, this.x, this.y, this.rot, this.id);
      root.dict['h_atk' + this.side].addChild(root.dict[root.id]);
    }
  }
}

// ==================== UNIT11_HANE ====================
export class UNIT11_HANE extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT11_HANE', 11, id, x, y, rot, side, 10, 50, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
      root.se_bound_flg = true;
      this.cnt = 0;
      root.id++;
      root.dict[root.id] = new ATK11_HANE(root.id, this.x, this.y, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
      root.dict['hit' + root.id].scaleX = 0.8;
      root.dict['hit' + root.id].scaleY = 0.8;
    }
  }
}

// ==================== UNIT12_RETSU ====================
export class UNIT12_RETSU extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT12_RETSU', 12, id, x, y, rot, side, 10, 140, 15); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('attack');
    } else if (this.cnt === this.speed + 1) {
      root.se_yumi_flg = true;
      this.cnt = 0;
      root.id++;
      root.dict[root.id] = new ATK12_RETSU(root.id, this.x, this.y - 10, this.rot, this.power, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT13_SHOTGUN ====================
export class UNIT13_SHOTGUN extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT13_SHOTGUN', 13, id, x, y, rot, side, 10, 80, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
      root.se_shotgun_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      const sx = this.x + Math.cos(rad) * 40;
      const sy = this.y + Math.sin(rad) * 40;
      for (let i = 0; i < 9; i++) {
        const atk_rot = this.rot - 40 + 10 * i;
        root.id++;
        root.dict[root.id] = new ATK13_SHOTGUN(root.id, sx, sy, atk_rot, this.side);
        root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
        root.dict['hit' + root.id] = new ETC01_HITS(root.id);
        root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
      }
    }
  }
}

// ==================== UNIT14_SNIPER ====================
export class UNIT14_SNIPER extends BaseUnit {
  constructor(id, x, y, rot, side) {
    super('UNIT14_SNIPER', 14, id, x, y, rot, side, 10, 100, 0);
    this.t_rot = 0;
  }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    const enemyCore = root.dict['core' + (1 - this.side)];
    if (enemyCore && root.hp0_flg[1 - this.side] === 0) {
      this.t_rot = (Math.atan2(enemyCore.y - this.y, enemyCore.x - this.x) * 180) / Math.PI;
      if (this.rot - 180 > this.t_rot) this.t_rot += 360;
      if (this.rot + 180 < this.t_rot) this.t_rot -= 360;
    }
    if (this.rot > this.t_rot) this.rot -= 1;
    if (this.rot < this.t_rot) this.rot += 1;
    this._applyFacing();

    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === 3) root.se_sniper2_flg = true;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
      root.se_sniper_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      root.id++;
      root.dict[root.id] = new ATK14_SNIPER(root.id, this.x + Math.cos(rad) * 40, this.y + Math.sin(rad) * 40, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
    }
  }
}

// ==================== UNIT15_UKI ====================
export class UNIT15_UKI extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT15_UKI', 15, id, x, y, rot, side, 10, 180, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 8) {
      root.se_uki_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      root.id++;
      root.dict[root.id] = new ATK15_UKI(root.id, this.x + Math.cos(rad) * 50, this.y + Math.sin(rad) * 50, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT16_MISSILE ====================
export class UNIT16_MISSILE extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT16_MISSILE', 16, id, x, y, rot, side, 10, 180, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
      root.se_missile_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      root.id++;
      root.dict[root.id] = new ATK16_MISSILE(root.id, this.x + Math.cos(rad) * 45, this.y + Math.sin(rad) * 45, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
      root.dict['hit' + root.id].scaleX = 0.8;
      root.dict['hit' + root.id].scaleY = 0.8;
    }
  }
}

// ==================== UNIT17_REPAIR ====================
export class UNIT17_REPAIR extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT17_REPAIR', 17, id, x, y, rot, side, 10, 150, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    // Note: UNIT17_REPAIR does NOT call _checkHeal (authentic AS3 behavior)
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 4) {
      root.se_repair_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      const wrk_hx = this.x + Math.cos(rad) * 120;
      const wrk_hy = this.y + Math.sin(rad) * 120;
      for (let i = 0; i < 32; i++) {
        const wrk_rot = Math.round(Math.random() * 360);
        const wrk_power = Math.round(Math.random() * 100);
        const r2 = (wrk_rot * Math.PI) / 180;
        root.id++;
        root.dict[root.id] = new ETC18_REPAIR(root.id, wrk_hx + Math.cos(r2) * wrk_power, wrk_hy + Math.sin(r2) * wrk_power);
        root.dict['f_main'].addChild(root.dict[root.id]);
      }
      root.id++;
      root.dict[root.id] = new ETC14_HITS_HEAL(root.id, wrk_hx, wrk_hy);
      root.dict['h_repair' + this.side].addChild(root.dict[root.id]);
    }
  }
}

// ==================== UNIT18_HEAL ====================
export class UNIT18_HEAL extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT18_HEAL', 18, id, x, y, rot, side, 10, 150, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    // Note: UNIT18_HEAL does NOT heal itself (authentic AS3 behavior)
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 4) {
      root.se_heal_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      const wrk_hx = this.x + Math.cos(rad) * 120;
      const wrk_hy = this.y + Math.sin(rad) * 120;
      for (let i = 0; i < 32; i++) {
        const wrk_rot = Math.round(Math.random() * 360);
        const wrk_power = Math.round(Math.random() * 100);
        const r2 = (wrk_rot * Math.PI) / 180;
        root.id++;
        root.dict[root.id] = new ETC15_HEAL(root.id, wrk_hx + Math.cos(r2) * wrk_power, wrk_hy + Math.sin(r2) * wrk_power);
        root.dict['f_main'].addChild(root.dict[root.id]);
      }
      root.id++;
      root.dict[root.id] = new ETC14_HITS_HEAL(root.id, wrk_hx, wrk_hy);
      root.dict['h_heal' + this.side].addChild(root.dict[root.id]);
    }
  }
}

// ==================== UNIT19_KABE ====================
export class UNIT19_KABE extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT19_KABE', 19, id, x, y, rot, side, 20, 60, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      this.cnt = -(this.unit_x % this.speed);
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
      root.se_tate_flg = true;
      const rad = (this.rot * Math.PI) / 180;
      const kx = this.x + Math.cos(rad) * 20;
      const ky = this.y + Math.sin(rad) * 20;
      root.id++;
      root.dict[root.id] = new ATK17_KABE(root.id, kx, ky, this.rot, this.side, this.id);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.id++;
      root.dict[root.id] = new ATK17_KABE(root.id, kx, ky, this.rot, this.side, this.id);
      root.dict[root.id].scaleX = 1.2;
      root.dict[root.id].scaleY = 1.2;
      root.dict['h_unit' + this.side].addChild(root.dict[root.id]);
    }
    if (this.cnt > this.speed + 300) {
      this.cnt = 0;
      this.gotoAndPlay('stay');
    }
  }
}

// ==================== UNIT20_TOBI ====================
export class UNIT20_TOBI extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT20_TOBI', 20, id, x, y, rot, side, 10, 300, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 4) {
      root.se_tobi_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      root.id++;
      root.dict[root.id] = new ATK20_TOBI(root.id, this.x + Math.cos(rad) * 25, this.y + Math.sin(rad) * 25, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT21_SEN ====================
export class UNIT21_SEN extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT21_SEN', 21, id, x, y, rot, side, 10, 300, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 3) {
      root.se_poi2_flg = true;
      this.cnt = 0;
      const rad = (this.rot * Math.PI) / 180;
      root.id++;
      root.dict[root.id] = new ATK21_SEN(root.id, this.x + Math.cos(rad) * 35, this.y + Math.sin(rad) * 35, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT22_MINIGUN ====================
export class UNIT22_MINIGUN extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT22_MINIGUN', 22, id, x, y, rot, side, 10, 200, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      if (!root.dokkan_flg[this.side]) {
        root.se_ministart_flg = true;
        this.cnt = 0;
      }
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt >= this.speed && this.cnt % 4 === 0) {
      this.gotoAndPlay('shoot');
      root.se_minigun_flg = true;
      root.id++;
      root.dict[root.id] = new ATK22_MINIGUN(root.id, this.x, this.y, this.rot, this.side);
      root.dict['f_atk' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_atk' + this.side].addChild(root.dict['hit' + root.id]);
    }
    if (this.cnt >= this.speed + 200) {
      root.se_ministart_flg = true;
      this.cnt = 0;
    }
  }
}

// ==================== UNIT23_HEN ====================
export class UNIT23_HEN extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT23_HEN', 23, id, x, y, rot, side, 10, 100, 0); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
    this.cnt++;
    if (this.cnt === this.speed) {
      this.gotoAndPlay('shoot');
    } else if (this.cnt === this.speed + 8) {
      root.se_uki_flg = true;
      this.cnt = 0;
      root.id++;
      const rad = (this.rot * Math.PI) / 180;
      const sx = this.x + Math.cos(rad) * 25;
      const sy = this.y + Math.sin(rad) * 25;
      const i_type = Math.round(Math.random() * 6);
      if (i_type === 5) {
        root.dict[root.id] = new ATK23_KATAI(root.id, sx, sy, this.rot, this.side);
      } else if (i_type === 3 || i_type === 4) {
        root.dict[root.id] = new ATK23_TOGATTA(root.id, sx, sy, this.rot, this.side);
      } else {
        root.dict[root.id] = new ATK23_YOWAI(root.id, sx, sy, this.rot, this.side);
      }
      root.dict['f_unit' + this.side].addChild(root.dict[root.id]);
      root.dict['hit' + root.id] = new ETC01_HITS(root.id);
      root.dict['h_unit' + this.side].addChild(root.dict['hit' + root.id]);
    }
  }
}

// ==================== UNIT24_KAI ====================
export class UNIT24_KAI extends BaseUnit {
  constructor(id, x, y, rot, side) { super('UNIT24_KAI', 24, id, x, y, rot, side, 20, 0, 0, false); }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    this.nextFrame();
    this._stepGravityAndPos();
    if (this._isHitByEnemy()) {
      this.gotoAndPlay('itai');
      root.se_poko_flg = true;
      this.hp--;
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) { this._die(); return; }
    }
    this._checkHeal();
  }
}

// ==================== WALLS: UNIT25_WOOD, UNIT26_STONE, UNIT28_IRON ====================
function makeWallBlock(symName, maxhp, hitSoundProp) {
  return class extends MovieClip {
    constructor(id, unitX, unitY, side) {
      super(symName);
      this.id = id;
      this.unit_x = side === 1 ? 380 - unitX : unitX;
      this.unit_y = unitY;
      this.side = side;
      this.maxhp = maxhp;
      this.hp = maxhp;
      this.x = -100;
      this._onEnterFrame = this.onEnterFrame.bind(this);
      this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    }
    onEnterFrame() {
      const root = this.root;
      if (root.pause_flg || root.game_mode !== 'main') return;
      const base = root.dict['base' + this.side];
      this.x = base.x - 190 + this.unit_x;
      this.y = base.y - 400 + this.unit_y;
      const hit = root.dict['hit' + this.id];
      if (hit) { hit.x = this.x; hit.y = this.y; }

      if (this.currentFrame > 5 || root.hp0_flg[this.side] > 0) {
        this.nextFrame();
        if (this.currentFrame > 9 || root.hp0_flg[this.side] > 0) {
          root.se_kudake_flg = true;
          if (hit) hit.kill();
          this.kill();
          return;
        }
      } else {
        const enemyAtk = root.dict['h_atk' + (1 - this.side)];
        if (
          enemyAtk.hitTestPoint(this.x - 6, this.y - 6, true) ||
          enemyAtk.hitTestPoint(this.x + 6, this.y - 6, true) ||
          enemyAtk.hitTestPoint(this.x - 6, this.y + 6, true) ||
          enemyAtk.hitTestPoint(this.x + 6, this.y + 6, true)
        ) {
          root[hitSoundProp] = true;
          this.hp--;
          if (this.hp <= 0) {
            this.nextFrame();
            this.hp = this.maxhp;
          }
        }
      }

      if (this.hp === this.maxhp && this.currentFrame === 1) return;
      if (root.dict['h_repair' + this.side].hitTestPoint(this.x, this.y, true)) {
        this.hp++;
        if (this.hp > this.maxhp) {
          this.hp = 1;
          this.prevFrame();
        }
        root.id++;
        root.dict[root.id] = new ETC17_REPAIR_ICON(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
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

export const UNIT25_WOOD = makeWallBlock('UNIT25_WOOD', 7, 'se_poko_flg');
export const UNIT26_STONE = makeWallBlock('UNIT26_STONE', 15, 'se_poko_flg');
export const UNIT28_IRON = makeWallBlock('UNIT28_IRON', 30, 'se_metal_flg');

// ==================== UNIT27_PAPER ====================
export class UNIT27_PAPER extends MovieClip {
  constructor(id, unitX, unitY, side) {
    super('UNIT27_PAPER');
    this.id = id;
    this.unit_x = side === 1 ? 380 - unitX : unitX;
    this.unit_y = unitY;
    this.side = side;
    this.x = -100;
    if (side === 1) this.scaleX = -1;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (root.pause_flg || root.game_mode !== 'main') return;
    const base = root.dict['base' + this.side];
    this.x = base.x - 190 + this.unit_x;
    this.y = base.y - 400 + this.unit_y;
    const hit = root.dict['hit' + this.id];
    if (hit) { hit.x = this.x; hit.y = this.y; }

    if (this.currentFrame > 1 || root.hp0_flg[this.side] > 0) {
      this.nextFrame();
      if (this.currentFrame > 5 || root.hp0_flg[this.side] > 0) {
        if (hit) hit.kill();
        this.kill();
        return;
      }
    } else {
      const enemyAtk = root.dict['h_atk' + (1 - this.side)];
      if (
        enemyAtk.hitTestPoint(this.x - 6, this.y - 6, true) ||
        enemyAtk.hitTestPoint(this.x + 6, this.y - 6, true) ||
        enemyAtk.hitTestPoint(this.x - 6, this.y + 6, true) ||
        enemyAtk.hitTestPoint(this.x + 6, this.y + 6, true)
      ) {
        root.se_kudake_flg = true;
        this.nextFrame();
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

// ==================== ENGINES: UNIT29_JET & UNIT30_TURBO ====================
function makeEngineBlock(symName, maxhp, axlDelta) {
  return class extends MovieClip {
    constructor(id, unitX, unitY, side) {
      super(symName);
      this.id = id;
      this.unit_x = side === 1 ? 380 - unitX : unitX;
      this.unit_y = unitY;
      this.side = side;
      this.maxhp = maxhp;
      this.hp = maxhp;
      this.x = -100;
      if (side === 1) this.scaleX = -1;
      this._onEnterFrame = this.onEnterFrame.bind(this);
      this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    }
    onEnterFrame() {
      const root = this.root;
      if (root.pause_flg || root.game_mode !== 'main') return;
      this.nextFrame();
      const base = root.dict['base' + this.side];
      this.x = base.x - 190 + this.unit_x;
      this.y = base.y - 400 + this.unit_y;
      const hit = root.dict['hit' + this.id];
      if (hit) { hit.x = this.x; hit.y = this.y; }

      const enemyAtk = root.dict['h_atk' + (1 - this.side)];
      if (
        enemyAtk.hitTestPoint(this.x - 6, this.y - 6, true) ||
        enemyAtk.hitTestPoint(this.x + 6, this.y - 6, true) ||
        enemyAtk.hitTestPoint(this.x - 6, this.y + 6, true) ||
        enemyAtk.hitTestPoint(this.x + 6, this.y + 6, true)
      ) {
        root.se_poko_flg = true;
        this.hp--;
      }
      if (this.hp <= 0 || root.hp0_flg[this.side] > 0) {
        base.axl -= axlDelta;
        root.id++;
        root.dict[root.id] = new ETC19_ENGINE_BOMB(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
        root.se_engine_bomb_flg = true;
        if (hit) hit.kill();
        this.kill();
        return;
      }
      if (this.hp < this.maxhp && root.dict['h_repair' + this.side].hitTestPoint(this.x, this.y, true)) {
        this.hp++;
        root.id++;
        root.dict[root.id] = new ETC17_REPAIR_ICON(root.id, this.x, this.y);
        root.dict['f_main'].addChild(root.dict[root.id]);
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

export const UNIT29_JET = makeEngineBlock('UNIT29_JET', 15, 1);
export const UNIT30_TURBO = makeEngineBlock('UNIT30_TURBO', 50, 2);
