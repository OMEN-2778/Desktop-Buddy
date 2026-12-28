# 航天中心与桌面飞行

2026-12-28，独立内测。沿用机场机舱与原有日记、设置、音量、置顶开关。正式包、手机和试玩页不加载航天中心。本轮未修改雪松镇、丢丢平板、物品栏和物价系统。

飞行界面从上到下依次为日记、同宽的「小人无法选中」「归位」「返航」，设置齿轮在日记上方。打开「小人无法选中」时，飞船和它的对话气泡允许鼠标点击穿透，鼠标追踪继续工作。再次点击同一按钮恢复飞船互动。每次起飞默认关闭。

## 实机路径

1. 出门去机场。点玻璃窗前带火箭的第二块牌子，或点小人选「第二航站牌」。选择「航天中心」。旧牌子的四个目的地不变。
2. 点测控楼、发射台或小人。可以追踪信号、查看飞行记录、乘火箭或回机场。追踪信号在 12 秒内对准绿色区 3 次，不是起飞前置条件。点发射台右边的制服领航员，或选「乘火箭 / 乘飞碟」，预览两种飞船、六种涂装与五档速度。按「确认起飞」后记住选择。起飞准备时取消保留原设置，倒数结束前 Esc 可中止本次飞行。
3. 失重后原处保留日记和归位、返航。设置齿轮常驻。点舱体可转向、喷射、制动、绕圈、拍照、找亲友通话。可直接拖动和抛出，连屏时可以选择跨屏飞行。设置中的导入、重生、房间编辑与教程需要先返航。
4. 返航落在航天中心，点小人可回机场。飞行过程中存档会保留飞行记录，再打开时安全停在地面。网页仅在浏览器视口模拟飞行，不能越过浏览器去别的软件上层。

## 2026-12-28 飞船造型与操控

[发射台和试乘实机图](design/orbit-review.png) · [飞碟底灯与收藏品动图](design/orbit-ufo.gif)

- 地图移除公路小车。公园云在天空和建筑层之间移动。阿澄、林叔、小满分别在 x=36、131、186，轮换短对话。制服领航员在 x=289，头顶色卡也能点。返航后主角停在游客之间。
- 火箭用短圆侧鳍、圆顶舱头和带描边的烟团。飞碟用半球舱、薄盘、三盏轮亮底灯和光线拖尾。飞碟受力时朝运动方向侧倾，再阻尼回正，转向和绕圈也不翻舱。两种船共用绘制入口 orbitCraft 和中心锚点，飞行时根据设备像素比调整画布。
- 飞碟首次飞行约 3–7 秒后，之后每隔 6–15 秒向下随机抛出三枚现有收藏品图标。图标按重力下落并在 1.55 秒内淡出，不接收点击，不增减库存。减少动效时关闭移动云、彩蛋和尾迹。
- 升降台送人入舱，撤臂后起飞。地图最后一帧保留无船背景，按起飞前窗口偏移与 DPI 对齐桌面舱体，再让地图向下退出。设置常驻，归位、返航、舱体菜单共用胶囊和像素图标。
- 拖动时用光标对齐船心，边缘受工作区限制。松手时按最近约 75 毫秒的轨迹计算朝向和甩速，停手再松开不会继续甩飞。甩飞速度上限为标准档每秒 1650 CSS 像素，碰壁同步反射朝向。

## 2026-12-27 飞行和拖窗调整

- 普通喷射 2.2 秒，超级喷射 3.2 秒，超级倒车 2.6 秒。持续推力碰壁时同步反射，倒车和制动从反向喷口排气。待机偶尔自主追踪鼠标 5 秒。点火箭选「鼠标追踪」持续跟随，临时做完其他动作后恢复，点「取消追踪」、归位或返航结束。悬停不暂停。
- 聊天复用 makeNpcPill 和 roundClip。trail.js 循环复用最多 84 个小画布，按时间和飞行距离发射烟团或光线。烟雾不拦截鼠标，减少动效时隐藏，归位、拖动飞船和改变显示器布局都会清空。
- 桌面版所有地图共用超过 4 CSS 像素的拖窗判定。季节地图、农田、剧情和机会卡在桌面上等单击确认。保留救援长按、输入、音量、滚动条、装修、画笔和小游戏的专用操作。
- 太空中拖界面移动日记、归位、返航这一组控件，拖火箭仍可抛出。全屏透明窗口保持覆盖工作区，返航时 orbit_end 仅应用控件位移，未拖动时恢复原位。空白桌面仍可点穿。

## 航天中心色彩和独立配乐

- 海湾与测控楼使用低饱和雾蓝、灰青色和柔白，夜景保留暖光。art/src/concept/_orbit.py 的 COAST 色板与航站牌和玩家涂装分开。
- 地面和发射倒计时播放《发射场的海风》（96 秒，100 BPM）。进入桌面飞行切到《没有回音的频率》（128 秒，60 BPM），返航恢复地面曲。飞行时只刷新音乐，不恢复主世界模拟。音乐开关与音量沿用游戏设置。
- 用 Python、NumPy、SciPy 和 ffmpeg 执行 `python3 AUDIO_LIBRARY/tools/compose_orbit.py` 可重新合成两首原创曲。音色、电波、延迟与混响全部程序生成，无外部采样。导出到 AUDIO_LIBRARY/ORBIT/BGM，只有含航天中心的构建加入资源与缓存版本。

## Windows 单机综合测试

`--pc-test` 含雪松镇与航天中心、亲友自定义、市集、平板、装修和完整游戏。使用独立的 `com.desktopbuddy.pctest` 配置与存档目录。没有网页调试面板、作弊选项和自动更新。新旧测试版之间通过导出和导入副本迁移，避免共用存档文件。不要用此配置打正式版。

从干净工作树开始，保证 desktop/dist 中没有其他预览页。需先安装 desktop 的 npm 依赖及 Tauri 构建工具。下面示例在 Windows 上使用 Git Bash，二进制文件只作内测。

```sh
PYTHONPATH=tools python3 tools/make_demo.py
PYTHONPATH=tools python3 tools/make_season_game_test.py --pc-test
BUDDY_MINIFY=1 npm --prefix desktop run web
node tools/check_window_drag.js
node tools/check_orbit_physics.js
node tools/check_orbit.js desktop/dist/index.html
(cd desktop && npm run tauri -- build --no-bundle --config src-tauri/tauri.pc-test.conf.json)
```

用支持字节范围请求的本地 HTTP 服务托管 desktop/dist，再用该地址运行 `tools/check_cedar.js`、`tools/check_cedar_living.js`、`tools/check_town_market.js`、`tools/check_save_roundtrip.js`。音频验收使用 `node tools/check_game_audio.js http://127.0.0.1:8911/ --pc-test`，检查 38 首 BGM 和 161 个音效。GNU 版需把 WebView2Loader.dll 和 EXE 打包在同一文件夹。

## 只含航天中心的独立构建与验证

每次从干净的 make_demo 产物开始，在仓库根执行。不要提交生成的 HTML 或桌面二进制文件。网页内测用以下命令。

```sh
PYTHONPATH=tools python3 tools/make_demo.py
PYTHONPATH=tools python3 tools/make_season_game_test.py
node tools/check_orbit_physics.js
node tools/check_orbit.js
node tools/check_airport_ui.js
```

桌面内测需要独立应用标识。建议在干净工作树执行，避免其他网页产物一并打包。不要移除 --config，未指定独立标识的宿主会拒绝扩大窗口。内测无需向正式更新源请求升级，使用自己的配置和存档。Windows GNU 构建请连同 WebView2Loader.dll 分发。

```sh
PYTHONPATH=tools python3 tools/make_demo.py
PYTHONPATH=tools python3 tools/make_season_game_test.py --release --orbit-test
BUDDY_MINIFY=1 npm --prefix desktop run web
node tools/check_orbit.js desktop/dist/index.html
(cd desktop && npm run tauri -- build --no-bundle --config src-tauri/tauri.orbit.conf.json)
```

## 实现边界

- 素材由 art/src/concept/_orbit.py 的 build() 生成，tools/orbit_assets.py 只在目标构建中注入图层、界面、音效接口和场景。场景坐标宽 342、高 152，人物脚底 y=133，主塔 x=210，火箭中心 x=245。测控楼只画正面，海湾日景用亮蓝白、夜景冷蓝。发射箭和飞行舱从同一套涂装生成。
- prototype/map-test/orbit/center.js 扩展机场，复用门和飞机转场。地面和太空跟候机厅一样暂缓需求、来电和游戏日期，菜单与倒计时遵守暂停，只有玩家离开。追踪信号、机舱、发射和降落均使用帧间时间。
- outfit.js 用 lifeFlags.orbit.rocket 保存确认后的色名、速度倍率和飞碟标记 shape=ufo。旧存档默认火箭，保留原速度。五枚无字长胶囊对应 0.55、1、1.6、2.2、3 倍，原快速档仍为第三档，仅影响位移，气泡、操控和交互按真实时间计时。
- tools/orbit_assets.py 在内测帧循环更新时间戳后分流，飞行时只更新飞行画面，冻结主世界时间、六项需求、宠物与社交模拟。返航不补算离开时间。
- flight.js 用原透明 WebView 显示飞船，空白区域沿用 cursor_in_window 与 set_click_through。日记保持原 DOM 及处理函数。飞行中暂时停用普通的窗口自适应和拖窗逻辑，返航后恢复。仅浏览器有深蓝背景。拍照只画小人和像素地球，不采集桌面内容。
- desktop/src-tauri/src/orbit.rs 保存初始窗口大小及位置。默认只用起飞屏工作区，跨屏用各工作区并集，兼容副屏负坐标。macOS 先将不同屏幕的物理像素还原为点。前端再按 webview 的 DPR 转换。定期重查屏幕，拔屏后收回到可见区。physics.js 对每块工作区单独内缩，只有足够宽的相邻边界允许穿越，不能飞进空洞。
- voices.js 用 lifeFlags.orbit 存起飞与落地次数、最近一张游戏内照片、信号、已读索引及至多 16 位联系人的后续话题。联系结束写进原日记。七个游戏日内同一联系人可续聊一次，关系变化不沿用旧身份。不写亲密度或恋爱阶段。跨屏偏好单独保存在本机。
- sound.js 的合成声接入游戏已有音效总线。浏览器需用户操作解锁，服从静音和后台暂停。

## 复测重点

check_orbit.js 在 Chromium 测完整旅程，后半部分用模拟的 Tauri 桥测试跨屏、点击穿透和异常恢复。Windows 与 macOS 的真机验收需要实际测试单屏、相邻副屏、不同缩放、拔屏、托盘置顶切换、点透桌面和退出重开。尤其注意 macOS 的独立空间与 Windows 多 DPI 设置。不要用浏览器模拟通过代替真机结果。
