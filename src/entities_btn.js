// All 23 BTN UI classes (BTN01_DESIGN..BTN26_STAGE_BACK)
// 100% faithful port from FORT05.swf AS3 logic

import { MovieClip, Event, MouseEvent } from './swf_runtime.js';
import { EDIT01_UNIT, ETC25_PASSERROR, GRP_HEAL, GRP_REPAIR } from './entities_etc.js';

// ==================== BTN01_DESIGN ====================
export class BTN01_DESIGN extends MovieClip {
  constructor(x, y, id) {
    super('BTN01_DESIGN');
    this.id = id;
    this.price_flg = true;
    this.locked_flg = false;
    this.unit_disp.gotoAndStop(this.id);
    this.mask = this.unit_mask;
    if (this.id === 9) this.unit_disp.y += 11;
    if (this.id === 14) this.unit_disp.x -= 13;
    if (this.id === 21) this.unit_disp.y = 10;
    if (this.id === 22) this.unit_disp.x -= 20;
    if (this.id === 23) this.unit_disp.y = 9;
    this.x = x;
    this.y = y;

    this._ef = this.onEnterFrame.bind(this);
    this._dn = this.MouseLDownFunc.bind(this);
    this._up = this.MouseLDownFuncUP.bind(this);
    this._ov = this.MouseLDownFuncOVER.bind(this);
    this._ot = this.MouseLDownFuncOUT.bind(this);
    this.addEventListener(Event.ENTER_FRAME, this._ef);
    this.addEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.addEventListener(MouseEvent.MOUSE_UP, this._up);
    this.addEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.addEventListener(MouseEvent.MOUSE_OUT, this._ot);
  }
  onEnterFrame() {
    if (this.locked_flg) return;
    if (this.root.cost + this.root.unit_data[this.id].COST > this.root.gold) {
      this.price_flg = false;
      this.unit_disp.alpha = 0.5;
      this.status_disp.gotoAndStop(3);
    } else {
      this.price_flg = true;
      this.unit_disp.alpha = 1;
      this.status_disp.gotoAndStop(1);
    }
  }
  MouseLDownFunc() {
    if (!this.visible) return;
    if (this.price_flg && !this.locked_flg) {
      this.body.gotoAndStop(3);
      if (this.root.edit_flg === 0) {
        const root = this.root;
        root.edit_flg = 1;
        root.id++;
        root.dict['edit' + root.id] = new EDIT01_UNIT(root.id, this.x, this.y, 0, this.id);
        root.dict['root'].addChild(root.dict['edit' + root.id]);
        if (this.id === 17) {
          root.dict['heal' + root.id] = new GRP_REPAIR();
          root.dict['heal' + root.id].visible = false;
          root.dict['edit_check'].addChild(root.dict['heal' + root.id]);
        }
        if (this.id === 18) {
          root.dict['heal' + root.id] = new GRP_HEAL();
          root.dict['heal' + root.id].visible = false;
          root.dict['edit_check'].addChild(root.dict['heal' + root.id]);
        }
        root.se_click_flg = true;
      }
    }
  }
  MouseLDownFuncUP() {
    if (this.price_flg && !this.locked_flg) this.body.gotoAndStop(1);
  }
  MouseLDownFuncOVER() {
    if (this.price_flg && !this.locked_flg) {
      this.body.gotoAndStop(2);
      this.root.dict['f_bg'].unit_help.gotoAndStop(this.id);
    }
  }
  MouseLDownFuncOUT() {
    if (this.price_flg && !this.locked_flg) this.body.gotoAndStop(1);
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._ef);
    this.removeEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.removeEventListener(MouseEvent.MOUSE_UP, this._up);
    this.removeEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.removeEventListener(MouseEvent.MOUSE_OUT, this._ot);
    this.root.dict['btn' + this.id] = null;
    delete this.root.dict['btn' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// Helper for standard 4-event buttons
class SimpleBtn extends MovieClip {
  constructor(symName, dictKey, x, y) {
    super(symName);
    this._dictKey = dictKey;
    this.x = x;
    this.y = y;
    this._dn = this.MouseLDownFunc.bind(this);
    this._up = this.MouseLDownFuncUP.bind(this);
    this._ov = this.MouseLDownFuncOVER.bind(this);
    this._ot = this.MouseLDownFuncOUT.bind(this);
    this.addEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.addEventListener(MouseEvent.MOUSE_UP, this._up);
    this.addEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.addEventListener(MouseEvent.MOUSE_OUT, this._ot);
  }
  MouseLDownFuncUP() { this.body.gotoAndStop(1); }
  MouseLDownFuncOVER() { this.body.gotoAndStop(2); }
  MouseLDownFuncOUT() { this.body.gotoAndStop(1); }
  kill() {
    this.removeEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.removeEventListener(MouseEvent.MOUSE_UP, this._up);
    this.removeEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.removeEventListener(MouseEvent.MOUSE_OUT, this._ot);
    if (this._dictKey) {
      this.root.dict[this._dictKey] = null;
      delete this.root.dict[this._dictKey];
    }
    if (this.parent) this.parent.removeChild(this);
  }
}

// Helper for 2-click confirmation buttons (SUBMIT, INIT, GIVEUP, PASS_SUBMIT)
class ConfirmBtn extends MovieClip {
  constructor(symName, dictKey, x, y) {
    super(symName);
    this._dictKey = dictKey;
    this.confirm_flg = false;
    this.x = x;
    this.y = y;
    this._dn = this.MouseLDownFunc.bind(this);
    this._up = this.MouseLDownFuncUP.bind(this);
    this._ov = this.MouseLDownFuncOVER.bind(this);
    this._ef = this.onEnterFrame.bind(this);
    this.addEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.addEventListener(MouseEvent.MOUSE_UP, this._up);
    this.addEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.addEventListener(Event.ENTER_FRAME, this._ef);
  }
  MouseLDownFuncUP() { this.body.gotoAndStop(1); }
  MouseLDownFuncOVER() { this.body.gotoAndStop(2); }
  onEnterFrame() {
    if (!this.hitTestPoint(this.stage.mouseX, this.stage.mouseY, true)) {
      this.body.gotoAndStop(1);
      if (this.confirm_flg) {
        this.confirm_flg = false;
        this.confirm.gotoAndStop(1);
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._ef);
    this.removeEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.removeEventListener(MouseEvent.MOUSE_UP, this._up);
    this.removeEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.root.dict[this._dictKey] = null;
    delete this.root.dict[this._dictKey];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== BTN02_START ====================
export class BTN02_START extends SimpleBtn {
  constructor(x, y) {
    super('BTN02_START', 'btn_start', x, y);
    this.start_mode = 0;
  }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    if (this.start_mode === 0) {
      root.dict['title'].visible = false;
      root.dict['btn_vs'].visible = false;
      root.dict['btn_kansen'].visible = false;
      root.dict['btn_help'].visible = false;
      root.dict['stage_select_bg'].visible = true;
      root.dict['btn_stage_next'].visible = true;
      root.dict['btn_stage_back'].visible = true;
      this.start_mode = 1;
      this.y += 100;
    } else {
      root.game_mode = 'title_close';
      root.game_mode2 = 'design_setup';
      root.game_mode3 = '1P';
    }
    root.se_click_flg = true;
  }
}

// ==================== BTN03_PAUSE ====================
export class BTN03_PAUSE extends SimpleBtn {
  constructor(x, y) { super('BTN03_PAUSE', 'btn_pause', x, y); }
  MouseLDownFunc() {
    if (this.root.game_mode !== 'main') return;
    this.body.gotoAndStop(3);
    if (this.root.pause_flg) {
      this.root.pause_flg = false;
      this.mark.gotoAndStop(1);
    } else {
      this.root.pause_flg = true;
      this.mark.gotoAndStop(2);
    }
    this.root.se_click_flg = true;
  }
}

// ==================== BTN04_VISUAL ====================
export class BTN04_VISUAL extends SimpleBtn {
  constructor(x, y) { super('BTN04_VISUAL', 'btn_visual', x, y); }
  MouseLDownFunc() {
    this.body.gotoAndStop(3);
    if (this.root.visual_flg === 0) {
      this.root.visual_flg = 1;
      this.mark.gotoAndStop(2);
      this.root.ChangeQuality('M');
    } else if (this.root.visual_flg === 1) {
      this.root.visual_flg = 2;
      this.mark.gotoAndStop(3);
      this.root.ChangeQuality('L');
    } else {
      this.root.visual_flg = 0;
      this.mark.gotoAndStop(1);
      this.root.ChangeQuality('H');
    }
    this.root.se_click_flg = true;
  }
}

// ==================== BTN05_SOUND ====================
export class BTN05_SOUND extends SimpleBtn {
  constructor(x, y) { super('BTN05_SOUND', 'btn_sound', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    if (root.sound_flg) {
      root.sound_flg = false;
      this.mark.gotoAndStop(2);
    } else {
      root.clearAllSoundFlags();
      root.sound_flg = true;
      this.mark.gotoAndStop(1);
    }
    root.se_click_flg = true;
  }
}

// ==================== BTN06_TAB ====================
export class BTN06_TAB extends MovieClip {
  constructor(x, y, id) {
    super('BTN06_TAB');
    this.id = id;
    this.x = x;
    this.y = y;
    this.alpha = 0;
    this._dn = this.MouseLDownFunc.bind(this);
    this.addEventListener(MouseEvent.MOUSE_DOWN, this._dn);
  }
  MouseLDownFunc() {
    this.root.se_click_flg = true;
    this.root.tab_change(this.id);
  }
  kill() {
    this.removeEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.root.dict['tab' + this.id] = null;
    delete this.root.dict['tab' + this.id];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== BTN07_SUBMIT ====================
export class BTN07_SUBMIT extends ConfirmBtn {
  constructor(x, y) { super('BTN07_SUBMIT', 'btn_submit', x, y); }
  MouseLDownFunc() {
    this.body.gotoAndStop(3);
    if (!this.confirm_flg) {
      this.confirm_flg = true;
      this.confirm.gotoAndStop(2);
      this.root.se_click_flg = true;
    } else {
      this.confirm_flg = false;
      this.confirm.gotoAndStop(1);
      this.root.game_mode = 'design_close';
      this.root.se_save_flg = true;
    }
  }
}

// ==================== BTN09_PASSWORD ====================
export class BTN09_PASSWORD extends SimpleBtn {
  constructor(x, y) { super('BTN09_PASSWORD', 'btn_password', x, y); }
  MouseLDownFunc() {
    this.body.gotoAndStop(3);
    this.root.design_change('password');
    this.root.se_click_flg = true;
  }
}

// ==================== BTN10_BACK_DESGIN ====================
export class BTN10_BACK_DESGIN extends SimpleBtn {
  constructor(x, y, backMode) {
    super('BTN10_BACK_DESGIN', 'btn_back', x, y);
    this.back_mode = backMode;
  }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    if (this.back_mode === 0) {
      root.design_change('design');
    } else if (this.back_mode === 1) {
      if (root.game_mode3 === 'com') {
        root.game_mode = 'pass_close';
        root.game_mode2 = 'pass_input';
        root.game_mode4 = 1;
      } else {
        root.game_mode = 'pass_close';
        root.game_mode2 = 'design_setup';
      }
    } else if (this.back_mode === 2) {
      root.game_mode = 'pass_close';
      root.game_mode2 = 'title_setup';
    }
    root.se_click_flg = true;
  }
}

// ==================== BTN11_SAVE ====================
export class BTN11_SAVE extends SimpleBtn {
  constructor(x, y) { super('BTN11_SAVE', 'btn_save', x, y); }
  MouseLDownFunc() {
    this.body.gotoAndStop(3);
    this.root.design_change('save');
    this.root.se_click_flg = true;
  }
}

// ==================== BTN12_SLOT ====================
export class BTN12_SLOT extends MovieClip {
  constructor(x, y, slotNo, slotMode) {
    super('BTN12_SLOT');
    this.x = x;
    this.y = y;
    this.slot_no = slotNo;
    this.slot_mode = slotMode;
    this.confirm_flg = false;
    this.no_disp.gotoAndStop(this.slot_no);
    this.save_wrk.visible = false;
    this.no_save.visible = false;
    for (const k of ['y1','y2','y3','y4','m1','m2','d1','d2','c1','c2','c3','c4']) {
      this[k].visible = false;
    }
    this._dn = this.MouseLDownFunc.bind(this);
    this._up = this.MouseLDownFuncUP.bind(this);
    this._ov = this.MouseLDownFuncOVER.bind(this);
    this._ef = this.onEnterFrame.bind(this);
    this.addEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.addEventListener(MouseEvent.MOUSE_UP, this._up);
    this.addEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.addEventListener(Event.ENTER_FRAME, this._ef);
  }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    if (!this.confirm_flg) {
      if (this.slot_mode === 0) {
        this.confirm_flg = true;
        this.confirm.gotoAndStop(2);
      } else if (root.save_txt[this.slot_no]) {
        this.confirm_flg = true;
        this.confirm.gotoAndStop(3);
      }
      root.se_click_flg = true;
    } else {
      this.confirm_flg = false;
      this.confirm.gotoAndStop(1);
      if (this.slot_mode === 0) {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        root.pass_write();
        root.save_txt[this.slot_no] = root.pass_code;
        root.save_money[this.slot_no] = root.cost;
        root.save_date[this.slot_no] = `${yyyy}/${mm}/${dd}`;
        root.auto_save();
      } else {
        root.pass_to_design(root.save_txt[this.slot_no]);
      }
      root.se_save_flg = true;
      root.design_change('design');
    }
  }
  MouseLDownFuncUP() { this.body.gotoAndStop(1); }
  MouseLDownFuncOVER() { this.body.gotoAndStop(2); }
  onEnterFrame() {
    const root = this.root;
    if (this.slot_mode === 0) this.no_disp.gotoAndStop(this.slot_no);
    else this.no_disp.gotoAndStop(this.slot_no + 4);

    if (root.save_txt[this.slot_no]) {
      this.no_save.visible = false;
      this.save_wrk.visible = true;
      for (const k of ['y1','y2','y3','y4','m1','m2','d1','d2','c1','c2','c3','c4']) {
        this[k].visible = true;
      }
      const sd = root.save_date[this.slot_no] || '2008/01/01';
      this.y1.gotoAndStop(Number(sd.charAt(0)) + 1);
      this.y2.gotoAndStop(Number(sd.charAt(1)) + 1);
      this.y3.gotoAndStop(Number(sd.charAt(2)) + 1);
      this.y4.gotoAndStop(Number(sd.charAt(3)) + 1);
      this.m1.gotoAndStop(Number(sd.charAt(5)) + 1);
      this.m2.gotoAndStop(Number(sd.charAt(6)) + 1);
      this.d1.gotoAndStop(Number(sd.charAt(8)) + 1);
      this.d2.gotoAndStop(Number(sd.charAt(9)) + 1);
      const sc = ('0000' + (root.save_money[this.slot_no] || 0)).slice(-4);
      this.c1.gotoAndStop(Number(sc.charAt(0)) + 1);
      this.c2.gotoAndStop(Number(sc.charAt(1)) + 1);
      this.c3.gotoAndStop(Number(sc.charAt(2)) + 1);
      this.c4.gotoAndStop(Number(sc.charAt(3)) + 1);
    } else {
      this.no_save.visible = true;
      this.save_wrk.visible = false;
      for (const k of ['y1','y2','y3','y4','m1','m2','d1','d2','c1','c2','c3','c4']) {
        this[k].visible = false;
      }
    }
    if (!this.hitTestPoint(this.stage.mouseX, this.stage.mouseY, true)) {
      this.body.gotoAndStop(1);
      if (this.confirm_flg) {
        this.confirm_flg = false;
        this.confirm.gotoAndStop(1);
      }
    }
  }
  kill() {
    this.removeEventListener(Event.ENTER_FRAME, this._ef);
    this.removeEventListener(MouseEvent.MOUSE_DOWN, this._dn);
    this.removeEventListener(MouseEvent.MOUSE_UP, this._up);
    this.removeEventListener(MouseEvent.MOUSE_OVER, this._ov);
    this.root.dict['btn_slot' + this.slot_no] = null;
    delete this.root.dict['btn_slot' + this.slot_no];
    if (this.parent) this.parent.removeChild(this);
  }
}

// ==================== BTN13_LOAD ====================
export class BTN13_LOAD extends SimpleBtn {
  constructor(x, y) { super('BTN13_LOAD', 'btn_load', x, y); }
  MouseLDownFunc() {
    this.body.gotoAndStop(3);
    this.root.design_change('load');
    this.root.se_click_flg = true;
  }
}

// ==================== BTN14_INIT ====================
export class BTN14_INIT extends ConfirmBtn {
  constructor(x, y) { super('BTN14_INIT', 'btn_init', x, y); }
  MouseLDownFunc() {
    this.body.gotoAndStop(3);
    if (!this.confirm_flg) {
      this.confirm_flg = true;
      this.confirm.gotoAndStop(2);
      this.root.se_click_flg = true;
    } else {
      this.confirm_flg = false;
      this.confirm.gotoAndStop(1);
      this.root.design_reset();
      this.root.se_save_flg = true;
    }
  }
}

// ==================== BTN15_VIEWMODE ====================
export class BTN15_VIEWMODE extends SimpleBtn {
  constructor(x, y) { super('BTN15_VIEWMODE', 'btn_viewmode', x, y); }
  MouseLDownFunc() {
    if (this.root.game_mode !== 'main') return;
    this.body.gotoAndStop(3);
    if (this.root.view_mode === 0) {
      this.root.view_mode = 1;
      this.mark.gotoAndStop(2);
    } else {
      this.root.view_mode = 0;
      this.mark.gotoAndStop(1);
    }
    this.root.se_click_flg = true;
  }
  MouseLDownFuncUP() { if (this.root.game_mode === 'main') this.body.gotoAndStop(1); }
  MouseLDownFuncOVER() { if (this.root.game_mode === 'main') this.body.gotoAndStop(2); }
  MouseLDownFuncOUT() { if (this.root.game_mode === 'main') this.body.gotoAndStop(1); }
}

// ==================== BTN16_TITLE ====================
export class BTN16_TITLE extends SimpleBtn {
  constructor(x, y) { super('BTN16_TITLE', 'btn_title', x, y); }
  MouseLDownFunc() {
    this.body.gotoAndStop(3);
    this.root.game_mode = 'main_close';
    this.root.game_mode2 = 'title_setup';
    this.root.se_click_flg = true;
  }
}

// ==================== BTN17_RETRY ====================
export class BTN17_RETRY extends SimpleBtn {
  constructor(x, y, frameNum) {
    super('BTN17_RETRY', 'btn_retry', x, y);
    this.body.gotoAndStop(frameNum);
  }
  MouseLDownFunc() {
    const root = this.root;
    this.body.body.gotoAndStop(3);
    if (root.game_mode3 === 'com') {
      root.game_mode = 'main_close';
      root.game_mode2 = 'pass_input';
      root.game_mode4 = 1;
    } else {
      root.game_mode = 'main_close';
      root.game_mode2 = 'design_setup';
    }
    root.se_click_flg = true;
  }
  MouseLDownFuncUP() { this.body.body.gotoAndStop(1); }
  MouseLDownFuncOVER() { this.body.body.gotoAndStop(2); }
  MouseLDownFuncOUT() { this.body.body.gotoAndStop(1); }
}

// ==================== BTN18_GIVEUP ====================
export class BTN18_GIVEUP extends ConfirmBtn {
  constructor(x, y) { super('BTN18_GIVEUP', 'btn_giveup', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    if (root.game_mode !== 'main') return;
    this.body.gotoAndStop(3);
    if (!this.confirm_flg) {
      this.confirm_flg = true;
      this.confirm.gotoAndStop(2);
      root.se_click_flg = true;
    } else {
      this.confirm_flg = false;
      this.confirm.gotoAndStop(1);
      root.se_save_flg = true;
      root.pause_flg = false;
      root.wrk = 0;
      root.hp0_flg[0] = 1;
      root.game_mode = 'game_set';
    }
  }
}

// ==================== BTN19_PASS_SUBMIT ====================
export class BTN19_PASS_SUBMIT extends ConfirmBtn {
  constructor(x, y) { super('BTN19_PASS_SUBMIT', 'btn_pass_ok', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    if (!this.confirm_flg) {
      this.confirm_flg = true;
      this.confirm.gotoAndStop(2);
      root.se_click_flg = true;
    } else {
      this.confirm_flg = false;
      this.confirm.gotoAndStop(1);
      const rawTxt = (root.dict['f_pass_bg'].passwin.passtxt.text || '').trim();
      if (root.pass_check(rawTxt)) {
        if (root.game_mode3 === 'com' && root.game_mode4 === 1) {
          root.pass_txt_1p = rawTxt;
          root.game_mode = 'pass_close';
          root.game_mode2 = 'pass_input';
          root.game_mode4 = 2;
        } else {
          root.pass_txt_2p = rawTxt;
          root.game_mode = 'pass_close';
          root.game_mode2 = 'main_setup';
        }
        root.se_save_flg = true;
      } else {
        if (root.dict['pass_error']) root.dict['pass_error'].kill();
        root.dict['pass_error'] = new ETC25_PASSERROR();
        root.dict['root'].addChild(root.dict['pass_error']);
        root.se_yarare_flg[2] = true;
      }
    }
  }
}

// ==================== BTN20_VS ====================
export class BTN20_VS extends SimpleBtn {
  constructor(x, y) { super('BTN20_VS', 'btn_vs', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    root.game_mode = 'title_close';
    root.game_mode2 = 'design_setup';
    root.game_mode3 = '2P';
    root.se_click_flg = true;
  }
}

// ==================== BTN21_KANSEN ====================
export class BTN21_KANSEN extends SimpleBtn {
  constructor(x, y) { super('BTN21_KANSEN', 'btn_kansen', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    root.game_mode = 'title_close';
    root.game_mode2 = 'pass_input';
    root.game_mode3 = 'com';
    root.game_mode4 = 1;
    root.se_click_flg = true;
  }
}

// ==================== BTN22_ASOBIKATA ====================
export class BTN22_ASOBIKATA extends SimpleBtn {
  constructor(x, y) { super('BTN22_ASOBIKATA', 'btn_help', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    root.game_mode = 'title_close';
    root.game_mode2 = 'asobikata';
    root.se_click_flg = true;
  }
}

// ==================== BTN23_NEXT ====================
export class BTN23_NEXT extends SimpleBtn {
  constructor(x, y, frameNum) {
    super('BTN23_NEXT', 'btn_next', x, y);
    this.body.gotoAndStop(frameNum);
  }
  MouseLDownFunc() {
    const root = this.root;
    this.body.body.gotoAndStop(3);
    if (root.dict['help'].currentFrame < 4) {
      root.dict['help'].nextFrame();
      if (root.dict['help'].currentFrame === 4) {
        this.body.gotoAndStop(2);
        this.x -= 130;
      }
    } else if (root.dict['help'].currentFrame === 4) {
      root.game_mode = 'asobikata_close';
    }
    root.se_click_flg = true;
  }
  MouseLDownFuncUP() { this.body.body.gotoAndStop(1); }
  MouseLDownFuncOVER() { this.body.body.gotoAndStop(2); }
  MouseLDownFuncOUT() { this.body.body.gotoAndStop(1); }
}

// ==================== BTN24_HAYAOKURI ====================
export class BTN24_HAYAOKURI extends SimpleBtn {
  constructor(x, y) { super('BTN24_HAYAOKURI', 'btn_speed', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    if (root.game_mode !== 'main') return;
    this.body.gotoAndStop(3);
    if (root.haya_flg) {
      root.haya_flg = false;
      this.stage.frameRate = 30;
      this.mark.gotoAndStop(1);
    } else {
      root.haya_flg = true;
      this.stage.frameRate = 1200;
      this.mark.gotoAndStop(2);
    }
    root.se_click_flg = true;
  }
}

// ==================== BTN25_STAGE_NEXT ====================
export class BTN25_STAGE_NEXT extends SimpleBtn {
  constructor(x, y) { super('BTN25_STAGE_NEXT', 'btn_stage_next', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    if (root.wave <= root.tech && root.wave < 16) {
      root.wave++;
      root.dict['stage_select_bg'].stage_disp.gotoAndStop(root.wave);
    }
    root.se_click_flg = true;
  }
}

// ==================== BTN26_STAGE_BACK ====================
export class BTN26_STAGE_BACK extends SimpleBtn {
  constructor(x, y) { super('BTN26_STAGE_BACK', 'btn_stage_back', x, y); }
  MouseLDownFunc() {
    const root = this.root;
    this.body.gotoAndStop(3);
    if (root.wave > 1) {
      root.wave--;
      root.dict['stage_select_bg'].stage_disp.gotoAndStop(root.wave);
    }
    root.se_click_flg = true;
  }
}
