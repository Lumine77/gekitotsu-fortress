# 激突要塞！ v1.3 (Native HTML5 Reproduction)

原生 HTML5 Canvas 2D + Web Audio API 复现的经典 Flash 小游戏 **《激突要塞！》v1.3**（原版 `FORT05.swf`，`640×480 @ 30fps`，AS3），零 Flash / 零 Ruffle 依赖。

## 特性一览
- **完整 4 种游戏模式**：
  - `ゲームスタート`（16 关单人闯关，资金与科技解锁进度持久化至 `localStorage`，含第 16 关最终 Boss 旋转激光）
  - `誰かの要塞に挑戦`（自建要塞挑战任意合法 61 进制 2P 密码）
  - `ただただ観戦する`（输入 1P 与 2P 密码纯观战）
  - `あそびかた`（完整 4 页图文玩法教程）
- **原版素材与物理 100% 还原**：
  - 618 个原版矢量图形（`Path2D`）、189 组精灵时间轴、7 张位图与 45 份原版音效
  - 全部 30 种守备玉与要塞壁/引擎、23 种攻击/激光/结界/召唤物逻辑
  - 完整 61 进制要塞密码编解码，与原版 Flash 密码完全互通
  - 支持 4 槽位保存/读取、瞄准 `Shift` 45° 对齐、拖出框外退款、自动/手动视角、暂停与倍速快进
- **外置可选辅助栏**（不修改游戏本体逻辑）：自适应/原尺寸缩放、临时沙盒全解锁（¥1500 / 16关）、官方关卡密码快捷复制与存档重置。

## 本地运行
本项目为纯静态前端项目，任意静态 HTTP 服务器即可直接运行（可直接部署至 GitHub Pages）：

```bash
python3 -m http.server 8765
```

然后在浏览器访问 `http://localhost:8765`。

## 目录结构
- `index.html` — 游戏主页面与外置工具栏
- `src/swf_runtime.js` — 原生 SWF 矢量渲染、时间轴、遮罩、精确矢量 `hitTestPoint` 与 Web Audio 引擎
- `src/game_main.js` — `MainTimeline` 主控制器（13 个游戏状态、16 关官方密码、61 进制密码与存档）
- `src/entities_unit.js` — 全部 30 种单位与要塞壁实现
- `src/entities_atk.js` — 全部 23 种投射物/激光/结界/召唤物与最终 Boss 核心
- `src/entities_btn.js` — 全部 23 种 UI 交互按钮
- `src/entities_etc.js` — 编辑器单位/核心、要塞底座与战斗特效
- `src/bootstrap.js` / `src/style.css` — 启动加载与界面样式
- `assets/swf_assets.json` — 提取的矢量图形、精灵时间轴、位图与帧脚本数据
- `assets/sounds_bundle.json` / `assets/sounds/` — 45 份原始游戏音效
