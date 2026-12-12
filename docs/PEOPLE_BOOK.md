# 命运重来器与绣线工房

## 2026-12-12 玩家决定

- 新玩家和设置里重生的玩家，结束教程后自动进入亲友册。可以沿用默认人物。已玩过的存档通过主屋电脑的「命运重来器」主动进入。
- 父母分别编辑亲近程度，茵菲谷共用一条剧情。可保留作者的家庭线，也可由果农桑禾来信交接果园。既有通讯录、任务记录、农庄经营进度保留。
- 主角与自定义小人都能逐格绘制。挂机、走路、坐下时头部会起伏，发型、五官和头饰需要跟随。衣物和贴在身体上的装饰独立绘制。恋爱系统留待后续。

## 预览与回归

只在 tools/make_season_game_test.py 的普通网页构建中挂载，正式版、手机版和试玩版不开放。普通 /map-test/ 读取原来的测试档，/map-test/?fate=1 使用独立的存档、设置和造型键。网页不能直接读取电脑上的正式版存档。备份按钮导出操作前的游戏快照。

运行 PYTHONPATH=tools python tools/make_demo.py、npm run web --prefix desktop、PYTHONPATH=tools python tools/make_season_game_test.py。运行 node tools/check_people_book.js 检查新档、重生、亲友、两类饰品、三种朝向/姿态、旧档和桑禾故事。可设置 CHROMIUM_PATH 和 SHOTS。正式版另行运行 make_season_game_test.py --release 和 check_save_roundtrip.js。

## 代码和存档

- prototype/map-test/people/editor.js 在原有 BuddyStudio 上挂载人物列表、亲属、称呼、性格和住处。先改草稿，完成后按 id 更新人物和世界中的对应条目。父母始终使用 dad、mom。旧档缺少 peoplePending 不强制进入。新档未完成前保留标记。访客、通话、剧情和春节团聚期间不允许中途替换演员。
- socialSnapshot 中每个联系人保留 kin、nickname、customTraits，亲近程度复用 affinity。亲密、平常、疏远、紧张初始分别为 90、55、30、10。好感变化会影响后续话题和分支。关系标签不等同于恋爱资格。
- stories.js 管理 71 组对话、23 张情景卡和节庆场景。修改 flags.orchardRoute 时只替换未拆的任务信，已开通航班则发交接信，不重建 springFarm。spring_story.js 接管迎接、看房和下地，infei_farm.js 的摘梨事件驱动回信。season_parents.js 按路线关闭农庄父母的作息与帮助。原线春节仍使用既有日程，疏远或紧张时另写对白和日记。
- paint.js 以左上为原点，20 × 28 画布，每个点用 20y+x 存在 look.ink[部件][front/back/sit]。饰品可同时绘制 acc 和 pin。shared/doll.js 在渲染原始帧时给 hair、face、acc 加相同的 bob，保留身体坐标。坐姿由上身下移两格和坐姿腿合成，另画坐姿的部件只绘制一次。背面不复制正面五官、头饰。原版无 ink 的人物仍走原有绘制路径。
- 亲友册支持缩窄为单列，顶部操作常驻。测试入口「农庄来信」便于直接预览写信日分支。单独测试其他系统时须先处理新手亲友册，避免模态框拦截点击。

## 2026-12-12 亲疏分支

父母分别按当前好感 0–19、20–44、45–69、70–100 进入紧张、疏远、平常、亲密。前两档不因自动聊天或普通通话结束而涨好感，可以通过主动选择靠近的事件选项或亲友册改变。拒绝不扣好感。性格在档内影响部分谈话，不能覆盖亲疏。22 点至次日 5 点的消息有熬夜对白。

stories.js 的 voices 和 more 按父母、档位、渠道组织，parentLines 保留轮换进度。春节十幕分别选两个人的台词和心情。妈妈负责原农庄引导，父亲关系不改变她的语气。桑禾线继续使用原果园进度。运行 tools/check_parent_tone.js 复核混合家庭、机会卡、来信及消息。

## 确认窗口
按作者要求，亲友册、命运重来器和绣线工房使用游戏内像素弹窗。用 await kinAsk 等待选择，默认聚焦取消，Esc 保留草稿。
