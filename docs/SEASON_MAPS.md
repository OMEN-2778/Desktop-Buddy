# 四季地图 (big update) — owner's plan

Status: seasonal art/test previews exist, no formal-version integration. Art first, owner
approves, then gameplay. Autumn polluted city review: `docs/AUTUMN_CITY.md`.

## 春 · 山谷农场 (art: `art/src/concept/spring_fields.py`, 春日花溪)
- Story: on 写信日 (spring) 爸爸妈妈 write a letter (existing letter system,
  `festival_fun3.js`): they have leased a farm in a valley and ask Buddy to get there
  before spring ends.
- The farm is the 春日花溪 map (now: 溪桥樱堤, 油菜花田, 风车花圃, 农舍, 菜园, and one long
  果园·牧场). Buddy plants trees and crops and keeps cows and sheep. Full hand-off with
  coordinates, files and every owner decision: `docs/SPRING_FARM.md`.
- Owner decisions (art): Chinese rural style for the farmhouse, its inside and the barn
  (grey tile roofs, lattice windows, couplets, a 粮仓 granary, a woven grain bin,
  bamboo fences). Inside: small; one open living room + kitchen on ONE wooden floor with a
  dining table; a small bath; two bedrooms. The parents' bedroom is theirs: Buddy may not
  sleep there (the parents will live on the farm later). Home interactions support up to
  three people (Buddy + 爸爸 + 妈妈): 3 seats on the settee, 3 at the dining table
  (`_farmstead.INSIDE_DATA`).
- No lanterns on the farmhouse (inside or out). Parents' room = upstairs right.
- Orchard and pasture are one long 684px map. Animals behind the fence. Shrubs (not flowers) under the lane. Sun
  shafts: only one (rarely two) sweeping past now and then; birds, butterflies live.

## 夏 · 草帽湾（热带岛屿 + 海底；用户 2026-11-04 定名） (art round 1 done: `docs/SUMMER_SEA.md`)
- A tropical island you can dive from. Buddy changes into a bikini or a wetsuit
  (new 造型室 pieces) and dives.
- The underwater map must be **big**. Owner's reference is the feeling of a diving
  game; build our own original sea, fish, mechanics and art, not a copy of any game.

## ⚠️ Rule for all season maps: no leaving on her own
Buddy never autonomously leaves a season map. Needs go to the map's house first (farmhouse /
lodge·cabana / detective's house), else the nearest spot in the map. Every map must offer a
spot for each of the six needs. Only the player or the story takes her out. (`AGENTS.md`)

## 秋 · 栗尾市 (final story: `docs/story/MAPLE_FULL_SCRIPT.md`; earlier drafts deleted)
- A small vertical industrial city, story-driven. All autumn a detective NPC stands at the
  front door with a "!" over his head; miss him and wait for next autumn. Talking to him flies
  Buddy to 栗尾市 in his private plane. Buddy may use the detective's house there for all needs.
- During the story, friend chats and invitations are muted (queued, delivered afterwards).
- After the story: open all year; office job optional, no effect; an unfinished story
  continues in winter. Story rules: no absolute good/bad, few NPCs
  (阿简 程青 程铁山 老郑 苏医生; 老郑 was 老周, renamed so 茵菲谷 keeps 老周).
- Ending: the grey city turns sunny with falling maple leaves; Buddy gets an office job there.

## 冬 · 雪松镇（网页与独立 PC 内测）

### 2026-12-29 · 小镇地图与日历

- 用户希望地名简短自然。小镇地图和悬停提示只显示「钟楼」「松果集市」等地名。打开钟楼后用「节日日历」作标题。平日地图和广场省去指路说明，活动日地图只显示活动名和目标或领取状态。
- 中英文地名、活动名及日历共用 `signsTravel.json`。物品来源也要同步核对 `goodsInfo.json`。旧存档按 `days` 的第三列记领奖记录，改显示名称时保留这一列及奖品顺序。
- 验收时在地图、日历和活动日原地切换中英文，确认能点地点、当日活动仍能参加、领过的奖品不会再发。英文缩到 25% 时，节日条上的按钮要全部可见。桌面端节日条宽度不足 300 CSS 像素时，标题和按钮分两排。

### 雪松镇玩法

本轮只做雪松镇。镇中心、雪松林、雪原、月牙湖与高山雪道在一张连续地图上，第二套地图另定。用户要求北欧风格、常年积雪、夏季花海、两天圣诞、四季同旋律配乐、只有支线。机场全年直达，测试页也可以点「去雪松镇」。单机版从机场左侧航站牌进入，构建方法见 `docs/ORBIT.md`。正式版、手机包和公开试玩首页不开放此地。

- 画面为 342 × 196 逻辑像素，场景为 1800 × 374。按方向键或点地面走动，点小人回家。点小人打开小镇地图或丢丢平板，点钟楼看日历，活动当天可从节日条直接前往。天数从 1 起算，每季 14 天。夏天湖水解冻，滑冰摘星暂停，北坡保留雪道。
- 活动日暂定春 4、11，夏 3、10，秋 5、12，冬 5、8、9、13。冬 8 平安夜、冬 9 圣诞节，避开原有的冬至和雪人日。市集两天分别可赢铃铛和水晶球。树下礼物每天一次，市集按件加价。节日项目要求单轮达标。
- 12 位委托人的支线互相独立。手作、垂钓、旗门、滑冰摘星、篝火、驯鹿围场和极光台等都能直接游玩。普通委托中的活动次数可累计，交实物会扣材料。奖励、制作、售价和活动日期都是本轮的初始平衡值。
- 红莓旅店的洗澡、如厕、做饭、吃饭、读书、睡觉沿用原有生活动作，前台电话可以补社交。需求低时先去镇内解决。切换地图只接受玩家指令。单局小游戏关闭或重载会放弃本轮，结算后才入账。
- `prototype/map-test/cedar/town.js` 管理地点交互、行走、委托、物品和节日，`landscape.js` 管理分层场景与角色，`games.js` 管理四种小游戏，`town.css` 复用社交面板。图集由 `art/src/concept/_cedar.py` 构建。地图只在 `tools/make_season_game_test.py` 的非正式构建注入。
- 进度写入 `lifeFlags.cedar`，仓库、藏品和账目复用 `springFarm.X.F`，地点和坐标随 `seasonMapTest` 保存。物品编号按当前图鉴顺序固定为 `cedar_0` 到 `cedar_41`，下次加物品保留原编号。雪松镇账目带有地点标记，不能使新玩家跳过农庄序章。
- 新原创主题《邮船靠岸以前》共 32 小节。第二版按玩家的冬季修改稿保留 133 个音的音高、起点和长度，四季共用。独立的 72 音和声按春夏秋冬分别使用单簧管、尼龙吉他、大提琴与长笛。编辑工程由 `AUDIO_LIBRARY/tools/cedar_editor.py` 生成。春天以长笛开场，夏天用钢弦吉他，秋天用单簧管，冬天用钢琴和竖琴。重制四首循环曲用 `python3 AUDIO_LIBRARY/tools/compose_cedar.py`，依赖 numpy、scipy、ffmpeg、libfluidsynth 和本地 TimGM6mb 音色库，也可用 `BUDDY_SF2` 指定本地 GM 音色库。音色库不随游戏打包。加 `--sfx` 仅重制原有的 9 个音效。常规构建直接复制已提交的 MP3。
- 运行 `PYTHONPATH=tools python3 tools/make_demo.py` 和 `PYTHONPATH=tools python3 tools/make_season_game_test.py`。用 `python3 -m http.server 8799 -d desktop/dist` 提供页面后执行 `node tools/check_cedar.js`，检查航班、缩放、委托、买卖、节日边界、小游戏、六项需求和存档。

### 雪松镇的界面、雪道与重绘（2026-12-26）

- 游戏标题直接说明玩法。北坡为「极速滑雪」，月牙湖为「滑冰摘星」，老栈桥和湖边小屋分别为「海钓达人」「湖钓达人」，圣诞包礼物为「礼盒记忆赛」。沿用原地点名、委托、成绩键及奖励。
- 镇外景和「极速滑雪」共用分层原画。横移时天空、雪峰、山麓、远林、近林、地面各跟随 10%、22%、42%、64%、80%、100%。纵移幅度收敛在地平线内。开启系统减少动态效果时各层同速。小地图、旅店窗景和静态游戏背景仍用完整合成图。
- 屋顶灯串分段挂在烟囱金属支架和钟楼两侧，钟面要露出来。围栏灯固定到立柱，其他节庆用三角旗。星空和极光随天空移动，由山林遮挡。运行 `node tools/preview_cedar.js --video` 看走动和雪橇经过的镜头。
- 地图上沿不放额外的背包、地图、委托或日期按钮。平板沿用仓库和藏品。在解锁农庄之前，雪松镇只开放平板的仓库与礼物页。物品走原有的 `addItem`、`inv`、`seen`。平板和松果集市共用 `cedarTown.sale`，同种货每天最多卖五份。42 个独立小图标在 `art/src/concept/cedar_icons.py`。
- 雪松镇物品沿用 16 × 16 的底图和原来的编号。矿物、花果、鱼和节庆奖品要能从轮廓辨认。雪板徽章和冰花的来源与小游戏标题一致。运行 `node tools/preview_cedar.js --items` 从内测页生成[夜景与物品合图](design/cedar-items.png)，粉色底是 10 件节日纪念品。
- 12 个可接委托只在镇内展示，不占进行中数量。接单后可在任务页导航、回看剧情。委托人使用剧情气泡和选项。10 个节日走 `festToday`、`FEST_BAR`，跨日回调要检查地点和活动。冬 8、冬 9 的领奖状态各自保留。
- 北坡从山口延伸到地图南边界。「极速滑雪」向右滑，点按或拖到目标雪道，也能用上下键或数字 1 到 3。原左右键可用。镜头前进，旗门从右侧出现，按小人脚下的位置判断过门。保留 12 道旗、原来的纪录、奖励和委托条件。
- 重绘稿已接入网页内测。美术统一使用有色深描边、2:1 地面、错缝路面、屋顶侧墙和分簇的草叶。主图在 `art/src/concept/_cedar.py`，已移除重复审图代码。运行 `node tools/preview_cedar.js` 从构建好的内测页输出 [场景、小游戏和家饰合图](design/cedar-review.png)，加 `--video` 生成带冬季曲前半段的场景演示。脚本用临时浏览器，指定日期、天气、机位和雪橇经过的时间，普通游玩仍有随机等待。可用 `CHROMIUM_PATH` 指定浏览器。

### 西岸、天气和圣诞家饰（2026-12-26）

- 西侧延伸 516 像素。沿用旧村镇坐标，世界横坐标为 −516 到 1283，背景和小地图按 `land.west` 换算。灯塔可取邮票，栈桥可钓鱼。海岸、桥面与通行范围一起改。湖岸、海岸使用不同岩层切面、卵石和季节覆层。
- 松枝错落，根部固定，树梢有风摆和落雪。鹿会走动、觅食、靠近抬头。另有野兔、林鸟、雁群、船、灯塔、烟、炉火和滑雪足迹。冬 8、9 都有集市，仅冬 9 天空可见时有雪橇。首次等 25 至 85 秒，飞行 10.6 秒，间隔 115 至 260 秒。暂停和室内不计时。小雪、大雪和本地暴风雪随三小时山地预报和本体天气变化，夏季保持绿地。减少动态效果时雪景静止、雪橇不飞。
- 12 位镇民各有委托开场、接单、等候、答谢、四段日常、夏天与圣诞闲聊。事件新标题和旧存档领奖键分开。四个小游戏共用像素成绩条和结算画面，冰面、雪道、包裹、市集、湖钓和海钓各有场景。
- 红莓旅店采用与主屋剖面一致的正投影。屋脊、檐口和地板平行，三扇老虎窗正对玩家，窗台和檐口之间保留连续坡面。避免在剖面套用街道的侧向透视。屋顶使用镇内同一套夜色和亮窗处理。见 [日夜对照](design/cedar-lodge.png) 和 [带配乐的实机场景演示](design/cedar-tour.mp4)。
- 红莓旅店用 `cedar/lodge.js` 在主屋装修模型上绘制独立一层，脚底为 y=187，重载旧存档会重设站立高度。旅店不覆盖玩家住宅。家具原图和墙纸为 `art/src/concept/_cedar_home.py`，只在网页内测添加。主屋装修提供「圣诞」分类，4 张墙纸放在「墙纸 → 花纹」。角色行为和换色沿用原有装修系统。
- 22 款图样按永久键 `yule_*` 记在 `lifeFlags.cedar.decor`。一款可反复使用。12 款来自委托，回镇或载入雪松镇时补发旧档已完成的任务。7 款在「小镇地图 → 圣诞家饰」购买，3 款藏在灯塔、月牙湖和北坡附近。获取时提示主屋入口。独立于 42 件平板藏品，正常出售藏品不会丢失图样。
- 在常规检查之外运行 `CEDAR_DPR=2 node tools/check_cedar.js` 与 `node tools/check_cedar_living.js`，验证西侧寻路、负坐标存读、雪橇日期和暂停、三种降雪、家饰来源、带回主屋装修和保存。主屋共用代码另跑 `node tools/check_home_layout.js`，正式页用存档往返和季节回归脚本复核。

## Owner answers (2026-11-02)
- 农庄解锁后**全年开放**（不再只限春季，也没有“春末前必须到达”的截止）。
- 机场航班**不收丢丢币**。

## Open questions for the owner (older; the two above are answered)
- Farm open only in spring, or all year once unlocked (crops/trees changing by season)?
- What if Buddy doesn't reach the farm before spring ends?
- Crop growth time; do fruit trees keep growing after spring?
- Animals: which (cows, sheep, chickens…), and what Buddy does with them.
- Diving: what she does underwater (look at fish, collect, photograph, treasure…), and
  is there a limit like an oxygen meter?

## 最新入口规则（2026-11-02，覆盖旧的家门直达设想）
全部季节目的地统一：家门→机场→气泡式航班/购票选择。当前仅春季农庄筹备上线，
其余三个目的地显示问号，不能购买或前往。春季航线须在本次更新后玩家经历的
第一个写信日收到妈妈的承包农场邀请后解锁。投递与解锁状态需持久化，不追溯
旧存档已过节日、不重复投递。父母今后住农舍，平时外出忙，偶尔出现帮浇水。
这是用户确认的正式上线方向；当前已发布地图测试页尚未按该入口实现。
丢丢币经济见 DIDI_CURRENCY.md；购票价格尚未定案，不擅自新增生活成本。

## 统一剧情对白表现（2026-11-02，用户确认，待实现）
所有地图（含秋日）对白融合进现有主角/NPC头顶对话气泡，按当前说话人显示，
不再把逐句剧情放在整块白色面板中。普通对白保留现有样式；任务或特殊对白
使用白色—浅蓝色渐变底，保留像素边框/圆角与已有气泡动效。任务选择和信息
界面不等同于口头对白。跨地点/电话说话仍要明确，不为套气泡让角色瞬移。

### 2026-11-02 UI / 转场实现状态
剧情气泡已实际实现：秋日逐句对白使用原生气泡皮肤，任务对白白浅蓝渐变；春夏NPC也统一皮肤。信息面板保留。机场与两秒机舱阶梯转场已接 `/map-test/`，正式季节发布/写信日解锁/币制仍待办。详见 `NEXT_AGENT_HANDOFF.md`，该状态覆盖此前“对白待实现”的记录。
