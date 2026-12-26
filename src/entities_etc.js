// Static GRP/SYSTEM/MC wrappers, ETC01-ETC26 effects & hitboxes, EDIT01-02 editor clips, WALL00_CORE & WALL01_BASE
// 100% faithful port from FORT05.swf AS3 logic

import { MovieClip, Event, MouseEvent } from './swf_runtime.js';

// Static symbol MovieClip helpers
export const GRP01_BG = class extends MovieClip { constructor() { super('GRP01_BG'); } };
export const GRP02_TITLE = class extends MovieClip { constructor() { super('GRP02_TITLE'); } };
export const GRP03_DESIGN = class extends MovieClip { constructor() { super('GRP03_DESIGN'); } };
export const GRP04_ALLOW = class extends MovieClip { constructor() { super('GRP04_ALLOW'); } };
export const GRP05_TAB = class extends MovieClip { constructor() { super('GRP05_TAB'); } };
export const GRP06_UNITHELP = class extends MovieClip { constructor() { super('GRP06_UNITHELP'); } };
export const GRP07_HEART = class extends MovieClip { constructor() { super('GRP07_HEART'); } };
export const GRP08_GAMEOVER = class extends MovieClip { constructor() { super('GRP08_GAMEOVER'); } };
export const GRP_HELP = class extends MovieClip { constructor() { super('GRP_HELP'); } };
export const GRP_PRIZE = class extends MovieClip { constructor() { super('GRP_PRIZE'); } };
export const GRP_STAGE = class extends MovieClip { constructor() { super('GRP_STAGE'); } };
export const GRP_PASS_BG = class extends MovieClip { constructor() { super('GRP_PASS_BG'); } };
export const GRP_LASER = class extends MovieClip { constructor() { super('GRP_LASER'); } };
export const GRP_BOSS_LASER = class extends MovieClip { constructor() { super('GRP_BOSS_LASER'); } };
export const GRP_HEAL = class extends MovieClip { constructor() { super('GRP_HEAL'); } };
export const GRP_REPAIR = class extends MovieClip { constructor() { super('GRP_REPAIR'); } };
export const SYSTEM_BG = class extends MovieClip { constructor() { super('SYSTEM_BG'); } };
export const SYSTEM_MINIMAP_BG = class extends MovieClip { constructor() { super('SYSTEM_MINIMAP_BG'); } };
export const SYSTEM_MINIMAP = class extends MovieClip { constructor() { super('SYSTEM_MINIMAP'); } };
export const SYSTEM_MINIDOT_1 = class extends MovieClip { constructor() { super('SYSTEM_MINIDOT_1'); } };
export const SYSTEM_MINIDOT_2 = class extends MovieClip { constructor() { super('SYSTEM_MINIDOT_2'); } };
export const SYSTEM_SLIDE = class extends MovieClip { constructor() { super('SYSTEM_SLIDE'); } };
export const MC = class extends MovieClip {
  constructor() {
    super('MC');
    this.mouseEnabled = false;
  }
};

// ==================== ETC01_HITS ====================
export class ETC01_HITS extends MovieClip {
  constructor(id) {
    super('ETC01_HITS');
    this.id = id;
    this.x = -100;
  }
  kill() {
    this.root.dict['hit' + this.id] = null;
    delete this.root.dict['hit' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC02_UNITDOWN ====================
export class ETC02_UNITDOWN extends MovieClip {
  constructor(id, x, y, rot, unitFrame) {
    super('ETC02_UNITDOWN');
    this.id = id;
    this.rot = rot;
    this.x = x;
    this.y = y;
    this.xs = -(Math.random() * 10 + 3);
    this.ys = -(Math.random() * 8 + 3);
    this.gotoAndStop(unitFrame);
    if (this.rot > 360) this.rot -= 360;
    else if (this.rot < 0) this.rot += 360;
    if (this.rot < 90 || this.rot > 270) {
      this.rotation = this.rot;
      this.scaleX = 1;
    } else {
      this.rotation = this.rot - 180;
      this.xs = -this.xs;
      this.scaleX = -1;
    }
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.x += this.xs;
    this.y += this.ys;
    this.rotation -= this.scaleX * 4;
    this.ys += 1;
    if (this.y > 1000) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC03_KUDAKE ====================
export class ETC03_KUDAKE extends MovieClip {
  constructor(id, x, y) {
    super('ETC03_KUDAKE');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this.rotation = Math.random() * 360;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.nextFrame();
    this.cnt++;
    if (this.cnt >= 3) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC04_DOKKAN ====================
export class ETC04_DOKKAN extends MovieClip {
  constructor(id, x, y) {
    super('ETC04_DOKKAN');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this.alpha = 1;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.cnt++;
    this.alpha -= 0.2;
    if (this.cnt >= 4) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC05_FORT ====================
export class ETC05_FORT extends MovieClip {
  constructor(x, y, side) {
    super('ETC05_FORT');
    this.id = side;
    this.x = x;
    this.y = y;
  }
  kill() {
    this.root.dict['base_hit' + this.id] = null;
    delete this.root.dict['base_hit' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC06_BLOCK ====================
export class ETC06_BLOCK extends MovieClip {
  constructor(id) {
    super('ETC06_BLOCK');
    this.id = id;
  }
  kill() {
    this.root.dict['hit' + this.id] = null;
    delete this.root.dict['hit' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC07_HITS_DROP ====================
export class ETC07_HITS_DROP extends MovieClip {
  constructor(id, x, y) {
    super('ETC07_HITS_DROP');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.cnt++;
    if (this.cnt >= 0) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC08_CORE ====================
export class ETC08_CORE extends MovieClip {
  constructor(side) {
    super('ETC08_CORE');
    this.id = side;
  }
  kill() {
    this.root.dict['hit_core' + this.id] = null;
    delete this.root.dict['hit_core' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC09_HP_BAR ====================
export class ETC09_HP_BAR extends MovieClip {
  constructor(side, x, y) {
    super('ETC09_HP_BAR');
    this.side = side;
    this.disp_hp = 0;
    this.x = x;
    this.y = y;
    this.bar_in.gotoAndStop(1);
    if (this.side === 1) {
      this.bar_in.rotation = 180;
      this.bar_in.x = -140;
    }
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    if (this.disp_hp > this.root.fort_hp[this.side] && this.disp_hp > 0) {
      this.disp_hp--;
    } else if (this.disp_hp < this.root.fort_hp[this.side]) {
      this.disp_hp++;
    }
    this.bar_in.scaleX = this.disp_hp / 100;
    if (this.disp_hp < 25) this.bar_in.gotoAndStop(3);
    else if (this.disp_hp < 50) this.bar_in.gotoAndStop(2);
    else this.bar_in.gotoAndStop(1);
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict['hp_bar' + this.side] = null;
    delete this.root.dict['hp_bar' + this.side];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC10_BRAST ====================
export class ETC10_BRAST extends MovieClip {
  constructor(id, x, y) {
    super('ETC10_BRAST');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.nextFrame();
    this.cnt++;
    if (this.cnt >= 10) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC11_HITS_KEN ====================
export class ETC11_HITS_KEN extends MovieClip {
  constructor(id, x, y, rot, userId) {
    super('ETC11_HITS_KEN');
    this.id = id;
    this.user_id = userId;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    let r = rot;
    if (r > 360) r -= 360;
    else if (r < 0) r += 360;
    if (r < 90 || r > 270) {
      this.rotation = r;
      this.scaleX = 1;
    } else {
      this.rotation = r - 180;
      this.scaleX = -1;
    }
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.nextFrame();
      if (this.root.dict[this.user_id]) {
        this.x = this.root.dict[this.user_id].x;
        this.y = this.root.dict[this.user_id].y;
      }
      this.cnt++;
      if (this.cnt >= 5) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC12_HITS_TATE ====================
export class ETC12_HITS_TATE extends MovieClip {
  constructor(id, x, y, rot, side) {
    super('ETC12_HITS_TATE');
    this.id = id;
    this.x = x;
    this.y = y;
    this.rot = rot;
    this.side = side;
    if (side === 1) {
      this.rot = (Math.atan2(Math.sin((this.rot * Math.PI) / 180), -Math.cos((this.rot * Math.PI) / 180)) * 180) / Math.PI;
    }
    if (this.rot > 360) this.rot -= 360;
    else if (this.rot < 0) this.rot += 360;
    if (this.rot < 90 || this.rot > 270) {
      this.rotation = this.rot;
      this.scaleX = 1;
    } else {
      this.rotation = this.rot - 180;
      this.scaleX = -1;
    }
  }
  kill() {
    this.root.dict['hit' + this.id] = null;
    delete this.root.dict['hit' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC13_KAISI ====================
export class ETC13_KAISI extends MovieClip {
  constructor(frameNum) {
    super('ETC13_KAISI');
    this.cnt = 0;
    this.gotoAndPlay(frameNum);
    this.x = 320;
    this.y = -100;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    if (this.y === 240) {
      this.cnt++;
      if (this.cnt > 30) this.y += 20;
    } else {
      this.y += 20;
    }
    if (this.y > 530) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict['dora'] = null;
    delete this.root.dict['dora'];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC14_HITS_HEAL ====================
export class ETC14_HITS_HEAL extends MovieClip {
  constructor(id, x, y) {
    super('ETC14_HITS_HEAL');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.cnt++;
    if (this.cnt >= 0) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC15_HEAL ====================
export class ETC15_HEAL extends MovieClip {
  constructor(id, x, y) {
    super('ETC15_HEAL');
    this.id = id;
    this.x = x;
    this.y = y;
    this.cnt = Math.round(Math.random() * 5) - 4;
    this.rotation = Math.random() * 360;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.cnt++;
      if (this.cnt > 0) this.nextFrame();
      if (this.cnt >= 6) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC16_HEAL_ICON ====================
export class ETC16_HEAL_ICON extends MovieClip {
  constructor(id, x, y) {
    super('ETC16_HEAL_ICON');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.cnt++;
      this.y -= 2;
      if (this.cnt >= 15) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC17_REPAIR_ICON ====================
export class ETC17_REPAIR_ICON extends MovieClip {
  constructor(id, x, y) {
    super('ETC17_REPAIR_ICON');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.cnt++;
      this.y -= 2;
      if (this.cnt >= 15) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC18_REPAIR ====================
export class ETC18_REPAIR extends MovieClip {
  constructor(id, x, y) {
    super('ETC18_REPAIR');
    this.id = id;
    this.x = x;
    this.y = y;
    this.cnt = Math.round(Math.random() * 5) - 4;
    this.rotation = Math.random() * 360;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.cnt++;
      if (this.cnt > 0) this.nextFrame();
      if (this.cnt >= 6) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC19_ENGINE_BOMB ====================
export class ETC19_ENGINE_BOMB extends MovieClip {
  constructor(id, x, y) {
    super('ETC19_ENGINE_BOMB');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.nextFrame();
    this.cnt++;
    if (this.cnt >= 5) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC20_BOMB_BOMB ====================
export class ETC20_BOMB_BOMB extends MovieClip {
  constructor(id, x, y) {
    super('ETC20_BOMB_BOMB');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.nextFrame();
      this.cnt++;
      if (this.cnt >= 4) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC21_HITS_YARI ====================
export class ETC21_HITS_YARI extends MovieClip {
  constructor(id, x, y, rot, userId) {
    super('ETC21_HITS_YARI');
    this.id = id;
    this.user_id = userId;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    let r = rot;
    if (r > 360) r -= 360;
    else if (r < 0) r += 360;
    if (r < 90 || r > 270) {
      this.rotation = r;
      this.scaleX = 1;
    } else {
      this.rotation = r - 180;
      this.scaleX = -1;
    }
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.nextFrame();
      if (this.root.dict[this.user_id]) {
        this.x = this.root.dict[this.user_id].x;
        this.y = this.root.dict[this.user_id].y;
      }
      this.cnt++;
      if (this.cnt >= 5) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC22_HITS_NAGI ====================
export class ETC22_HITS_NAGI extends MovieClip {
  constructor(id, x, y, rot, userId) {
    super('ETC22_HITS_NAGI');
    this.id = id;
    this.user_id = userId;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    let r = rot;
    if (r > 360) r -= 360;
    else if (r < 0) r += 360;
    if (r < 90 || r > 270) {
      this.rotation = r;
      this.scaleX = 1;
    } else {
      this.rotation = r - 180;
      this.scaleX = -1;
    }
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.nextFrame();
      if (this.root.dict[this.user_id]) {
        this.x = this.root.dict[this.user_id].x;
        this.y = this.root.dict[this.user_id].y;
      }
      this.cnt++;
      if (this.cnt >= 10) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC23_HITS_DROP2 ====================
export class ETC23_HITS_DROP2 extends MovieClip {
  constructor(id, x, y, cnt) {
    super('ETC23_HITS_DROP2');
    this.id = id;
    this.x = x;
    this.y = y;
    this.cnt = cnt;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (this.root.pause_flg) return;
    this.cnt--;
    if (this.cnt <= 0) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC23_KATAI_D / TOGATTA_D / YOWAI_D ====================
function makeCreatureDeath(symName) {
  return class extends MovieClip {
    constructor(id, x, y) {
      super(symName);
      this.id = id;
      this.cnt = 0;
      this.x = x;
      this.y = y;
      this.rotation = Math.random() * 360;
      this._onEnterFrame = this.onEnterFrame.bind(this);
      this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    }
    onEnterFrame() {
      if (this.root.pause_flg) return;
      this.nextFrame();
      this.cnt++;
      if (this.cnt >= 5) this.kill();
    }
    kill() {
      this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
      this.root.dict[this.id] = null;
      delete this.root.dict[this.id];
      if (this.parent) this.parent.removeChild(this);
    }
  };
}
export const ETC23_KATAI_D = makeCreatureDeath('ETC23_KATAI_D');
export const ETC23_TOGATTA_D = makeCreatureDeath('ETC23_TOGATTA_D');
export const ETC23_YOWAI_D = makeCreatureDeath('ETC23_YOWAI_D');

// ==================== ETC24_MISSILE ====================
export class ETC24_MISSILE extends MovieClip {
  constructor(id, x, y) {
    super('ETC24_MISSILE');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.alpha -= 0.05;
      if (this.alpha < 0.1) this.kill();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC25_PASSERROR ====================
export class ETC25_PASSERROR extends MovieClip {
  constructor() {
    super('ETC25_PASSERROR');
    this.x = 320;
    this.y = 0;
    this.ys = 4;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    this.y += this.ys;
    this.ys += 1;
    if (this.y > 480) this.kill();
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict['pass_error'] = null;
    delete this.root.dict['pass_error'];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== ETC26_BOSS_START ====================
export class ETC26_BOSS_START extends MovieClip {
  constructor(id, x, y) {
    super('ETC26_BOSS_START');
    this.id = id;
    this.cnt = 0;
    this.x = x;
    this.y = y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    if (!this.root.pause_flg && this.root.game_mode === 'main') {
      this.nextFrame();
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict[this.id] = null;
    delete this.root.dict[this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== EDIT01_UNIT ====================
export class EDIT01_UNIT extends MovieClip {
  constructor(id, unitX, unitY, rot, type) {
    super('EDIT01_UNIT');
    this.id = id;
    this.type = type;
    this.unit_x = unitX;
    this.unit_y = unitY;
    this.rot = rot;
    this.ys = 0;
    this.drop_y = 0;
    this.mode = 0;
    this.dis_x = 0;
    this.dis_y = 0;
    this.dis = 0;
    this.click_flg = false;
    this.cnt = 0;
    this.ok_flg = false;
    this.cnt2 = 0;

    this.unit_disp.gotoAndStop(this.type);
    if (this.rot > 360) this.rot -= 360;
    else if (this.rot < 0) this.rot += 360;
    if (this.rot < 90 || this.rot > 270) {
      this.unit_disp.rotation = this.rot;
      this.unit_disp.scaleX = 1;
    } else {
      this.unit_disp.rotation = this.rot - 180;
      this.unit_disp.scaleX = -1;
    }
    this.x = 20 + this.unit_x;
    this.y = 16 + this.unit_y;
    this.alpha = 0.5;

    this._onEnterFrame = this.onEnterFrame.bind(this);
    this._onDown = this.MouseLDownFunc.bind(this);
    this._onUp = this.MouseLUpFunc.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.addEventListener(MouseEvent.MOUSE_DOWN, this._onDown);
    this.addEventListener(MouseEvent.MOUSE_UP, this._onUp);
  }

  MouseLDownFunc() {
    const root = this.root;
    if (this.mode === 0) {
      if (this.ok_flg) {
        root.cost += root.unit_data[this.type].COST;
        root.se_buy_flg = true;
        if (this.type < 25) {
          this.mode = 1;
          this.alpha = 1;
          root.dict['allow'].visible = true;
          this.ys = 0;
        } else {
          root.dict['edit_wall'].addChild(this);
          this.mode = 2;
          this.alpha = 1;
          root.edit_flg = 0;
        }
      } else {
        root.se_poi_flg = true;
        root.edit_flg = 0;
        this.kill();
      }
    } else if (this.mode === 2 && root.edit_flg === 0) {
      root.se_click_flg = true;
      if (this.type < 25) {
        this.cnt = 0;
        this.click_flg = true;
      } else {
        this.click_flg = false;
        this.alpha = 0.5;
        this.mode = 3;
        root.edit_flg = 1;
      }
    }
  }

  MouseLUpFunc() {
    const root = this.root;
    if (this.mode === 2 && this.click_flg && this.type < 25) {
      this.click_flg = false;
      root.edit_flg = 1;
      this.mode = 1;
      root.dict['allow'].visible = true;
    }
    if (this.mode === 3) {
      if (this.ok_flg) {
        this.click_flg = false;
        root.se_click_flg = true;
        root.edit_flg = 0;
        this.alpha = 1;
        this.mode = 2;
        this.ys = 0;
      } else {
        root.cost -= root.unit_data[this.type].COST;
        root.se_buy_flg = true;
        root.edit_flg = 0;
        this.kill();
      }
    }
  }

  onEnterFrame() {
    const root = this.root;
    const stage = this.stage;
    this.cnt2++;
    if (this.cnt2 > 100) this.cnt2 = 10;

    if (this.type === 17 || this.type === 18) {
      const h = root.dict['heal' + this.id];
      if (h) {
        h.x = this.x + Math.cos((this.rot * Math.PI) / 180) * 120;
        h.y = this.y + Math.sin((this.rot * Math.PI) / 180) * 120;
        h.rotation += 1;
        h.visible = true;
      }
    }

    if (this.click_flg) {
      this.cnt++;
      if (this.cnt > 8) {
        this.click_flg = false;
        this.alpha = 0.5;
        this.mode = 3;
        root.edit_flg = 1;
      }
    }

    if (this.mode === 0 || this.mode === 3) {
      this.unit_x = Math.round(stage.mouseX - 20);
      this.unit_y = Math.round(stage.mouseY - 15);
    }

    this.x = root.dict['base0'].x - 190 + this.unit_x;
    this.y = root.dict['base0'].y - 400 + this.unit_y;

    if (this.unit_x >= 16 && this.unit_x <= 364 && this.unit_y >= 20 && this.unit_y <= 370) {
      this.ok_flg = true;
      this.out_disp.gotoAndStop(1);
    } else {
      this.ok_flg = false;
      if (this.mode === 0) this.out_disp.gotoAndStop(2);
      else if (this.mode === 3) this.out_disp.gotoAndStop(3);
    }

    if (this.mode !== 0 && this.mode !== 3 && this.type < 25 && this.cnt2 > 5) {
      this.ys += 1;
      this.drop_y = this.unit_y + this.ys;
      while (root.dict['edit_wall'].hitTestPoint(this.x, root.dict['base0'].y - 400 + this.drop_y + 15, true)) {
        this.drop_y -= 1;
        this.ys = 0;
        if (this.drop_y < -50) break;
      }
      this.unit_y = this.drop_y;
      this.y = root.dict['base0'].y - 400 + this.unit_y;
    }

    if (this.unit_y < 20) {
      this.unit_y = 20;
      this.y = root.dict['base0'].y - 400 + this.unit_y;
    }

    if (this.mode === 1) {
      this.rot = Math.round((Math.atan2(stage.mouseY - this.y, stage.mouseX - this.x) * 180) / Math.PI);
      if (root.shift_flg) {
        this.rot = 45 * Math.round(this.rot / 45);
      }
      if (this.rot > 360) this.rot -= 360;
      else if (this.rot < 0) this.rot += 360;
      if (this.rot < 90 || this.rot > 270) {
        this.unit_disp.rotation = this.rot;
        this.unit_disp.scaleX = 1;
      } else {
        this.unit_disp.rotation = this.rot - 180;
        this.unit_disp.scaleX = -1;
      }
      root.dict['allow'].x = this.x;
      root.dict['allow'].y = this.y;
      root.dict['allow'].rotation = this.rot;

      this.dis_x = stage.mouseX - this.x;
      this.dis_y = stage.mouseY - this.y;
      this.dis = Math.sqrt(this.dis_x * this.dis_x + this.dis_y * this.dis_y);
      if (root.stage_click_flg && this.dis > 20) {
        root.se_click_flg = true;
        this.cnt = 0;
        this.mode = 2;
        root.dict['allow'].visible = false;
        root.edit_flg = 0;
      }
    }

    if (root.mouse_up_flg) {
      if (this.mode === 2 && this.click_flg && this.type < 25) {
        this.click_flg = false;
        root.edit_flg = 1;
        this.mode = 1;
        root.dict['allow'].visible = true;
      }
      if (this.mode === 3) {
        if (this.ok_flg) {
          this.click_flg = false;
          root.se_click_flg = true;
          root.edit_flg = 0;
          this.alpha = 1;
          this.mode = 2;
          this.ys = 0;
        } else {
          root.cost -= root.unit_data[this.type].COST;
          root.se_buy_flg = true;
          root.edit_flg = 0;
          this.kill();
        }
      }
    }
  }

  kill() {
    const root = this.root;
    if (this.type === 17 || this.type === 18) {
      const h = root.dict['heal' + this.id];
      if (h) {
        if (h.parent) h.parent.removeChild(h);
        delete root.dict['heal' + this.id];
      }
    }
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.removeEventListener(MouseEvent.MOUSE_DOWN, this._onDown);
    this.removeEventListener(MouseEvent.MOUSE_UP, this._onUp);
    root.dict['edit' + this.id] = null;
    delete root.dict['edit' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== EDIT02_CORE ====================
export class EDIT02_CORE extends MovieClip {
  constructor(unitX, unitY) {
    super('EDIT02_CORE');
    this.unit_x = unitX;
    this.unit_y = unitY;
    this.mode = 2;
    this.ok_flg = false;
    this.out_disp.scaleX = 3;
    this.out_disp.scaleY = 3;
    this.x = 20 + this.unit_x;
    this.y = 16 + this.unit_y;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this._onDown = this.MouseLDownFunc.bind(this);
    this._onUp = this.MouseLUpFunc.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.addEventListener(MouseEvent.MOUSE_DOWN, this._onDown);
    this.addEventListener(MouseEvent.MOUSE_UP, this._onUp);
  }
  MouseLDownFunc() {
    if (this.mode === 2 && this.root.edit_flg === 0) {
      this.alpha = 0.5;
      this.mode = 3;
      this.root.edit_flg = 1;
      this.root.se_click_flg = true;
    }
  }
  MouseLUpFunc() {
    if (this.mode === 3) {
      if (!this.ok_flg) {
        if (this.unit_x < 52) this.unit_x = 52;
        else if (this.unit_x > 328) this.unit_x = 328;
        if (this.unit_y < 58) this.unit_y = 58;
        else if (this.unit_y > 334) this.unit_y = 334;
      }
      this.root.se_click_flg = true;
      this.root.edit_flg = 0;
      this.alpha = 1;
      this.mode = 2;
    }
  }
  onEnterFrame() {
    const root = this.root;
    if (this.mode === 3) {
      this.unit_x = Math.round(this.stage.mouseX - 20);
      this.unit_y = Math.round(this.stage.mouseY - 15);
      // Also complete drag if mouse was released outside core hitbox
      if (root.mouse_up_flg) {
        this.MouseLUpFunc();
      }
    }
    this.x = root.dict['base0'].x - 190 + this.unit_x;
    this.y = root.dict['base0'].y - 400 + this.unit_y;
    if (this.unit_x >= 52 && this.unit_x <= 328 && this.unit_y >= 58 && this.unit_y <= 334) {
      this.ok_flg = true;
      this.out_disp.gotoAndStop(1);
    } else {
      this.ok_flg = false;
      this.out_disp.gotoAndStop(2);
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.removeEventListener(MouseEvent.MOUSE_DOWN, this._onDown);
    this.removeEventListener(MouseEvent.MOUSE_UP, this._onUp);
    this.root.dict['edit_core'] = null;
    delete this.root.dict['edit_core'];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== WALL00_CORE ====================
export class WALL00_CORE extends MovieClip {
  constructor(unitX, unitY, side) {
    super('WALL00_CORE');
    this.unit_x = unitX;
    this.unit_y = unitY;
    this.side = side;
    this.dmg_flg = false;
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
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict['core' + this.side] = null;
    delete this.root.dict['core' + this.side];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== WALL01_BASE ====================
export class WALL01_BASE extends MovieClip {
  constructor(x, y, side) {
    super('WALL01_BASE');
    this.x = x;
    this.y = y;
    this.xx = x;
    this.yy = y;
    this.side = side;
    this.max_speed = 999;
    this.axl = 1;
    this.xs = 0;
    this.ys = 0;
    this.hp = 100;
    this.wrk = 0;
    this.tobasare_flg = false;
    this.ring1.rotation = Math.random() * 360;
    this.ring2.rotation = Math.random() * 360;
    this._onEnterFrame = this.onEnterFrame.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._onEnterFrame);
  }
  onEnterFrame() {
    const root = this.root;
    if (!root.pause_flg && root.game_mode === 'main') {
      if (this.xs < this.max_speed) {
        this.xs += this.axl / 1000;
      }
      this.ys += 0.05;
      this.xx += this.xs - 2 * this.xs * this.side;
      this.yy += this.ys;
      if (this.yy > 532) {
        this.yy = 532;
        this.ys = -this.ys * 0.5;
        if (this.ys < -0.1) root.se_goro_flg = true;
      }
      this.x = Math.round(this.xx);
      this.y = Math.round(this.yy);
      this.tobasare_flg = false;
      if (this.x < 190) {
        this.wrk = Math.round(-this.xs * 5) + 1;
        this.xx = 191;
        this.xs = -this.xs / 2;
        this.tobasare_flg = true;
      } else if (this.x > 1730) {
        this.wrk = Math.round(-this.xs * 5) + 1;
        this.xx = 1729;
        this.xs = -this.xs / 2;
        this.tobasare_flg = true;
      }
      if (this.tobasare_flg && root.hp0_flg[this.side] === 0) {
        root.dokkan_flg[this.side] = true;
        if (this.wrk < 0) this.wrk = 0;
        root.fort_hp[this.side] -= this.wrk;
        root.dict['core' + this.side].dmg_flg = true;
        root.id++;
        root.dict[root.id] = new ETC04_DOKKAN(root.id, 0, 0);
        root.addChild(root.dict[root.id]);
        root.se_dokan_flg = true;
      }
      root.dict['mini_dot_' + this.side].x = 200 + this.x / 8;
      root.dict['mini_dot_' + this.side].y = 402 + this.y / 8 - 20;
      const wheelDelta = this.xs - 2 * this.xs * this.side;
      this.ring1.rotation += wheelDelta;
      this.ring2.rotation += wheelDelta;
      if (root.dict['base_hit' + this.side]) {
        root.dict['base_hit' + this.side].x = this.x;
        root.dict['base_hit' + this.side].y = this.y;
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._onEnterFrame);
    this.root.dict['base' + this.side] = null;
    delete this.root.dict['base' + this.side];
    if (this.parent) this.parent.removeChild(this);
  }
}
