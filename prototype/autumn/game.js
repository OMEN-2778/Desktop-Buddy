const AUTUMN_WC = {settle:2, minimum:8, rate:6};
// Translations stay on display surfaces. Place names are also used by
// service and seating logic, so keep the simulation's original values.
const liweiText = (key, args) => buddyI18n.text('liwei.' + key, args);
function liweiLabel(source) {
    if (!source || buddyI18n.locale !== 'en') return source;
    const id = 'liwei.label.' + source;
    return buddyI18n.has(id) ? buddyI18n.text(id) : uiLabel(source);
}
// Full-game TEST controller, no independent RAF. One continuous orthogonal route graph.
function makeSeason_autumn(opts, DATA) {
    const canvas = document.createElement("canvas");
    canvas.width = 342;
    canvas.height = DATA.town ? 236 : 118;
    const renderCanvas = document.createElement("canvas");
    let resolution = 1, ctx = renderCanvas.getContext("2d");
    const root = document.createElement("section");
    root.className = "season-controller";
    root.dataset.kind = "autumn";
    root.hidden = true;
    root.innerHTML = '<div class="controls"><strong>栗尾市</strong><button data-map>全城地图</button><button data-home>侦探事务所</button><button data-goal>当前线索</button><button data-exit>返回小屋</button></div><p data-status></p>';
    const toolbarLabels = [...root.querySelectorAll("strong, button")].map(node => [node, node.textContent]);
    function localizeToolbar() {
        for (const [node, label] of toolbarLabels) node.textContent = liweiLabel(label);
    }
    localizeToolbar();
    window.addEventListener("buddy:language", localizeToolbar);
    const modal = document.createElement("section");
    modal.className = "autumn-panel";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    opts.view.parentElement.append(modal);
    const foregroundAlpha = new Map;
    let frameDt = 0;
    const headCanvas = document.createElement("canvas");
    headCanvas.width = 20;
    headCanvas.height = 28;
    const headCtx = headCanvas.getContext("2d");
    const keys = new Set, images = new Map, fx = makeSeasonEffects();
    let weatherKind = "clear";
    let hover = null, dialog = null, lastFocus = null;
    const town = DATA.town;
    const footLine = () => town ? canvas.height / 2 + 14 : canvas.height - 43;
    const state = {
        loaded: false,
        x: DATA.landmarks[0].x,
        y: DATA.landmarks[0].y,
        camX: DATA.landmarks[0].x - 171,
        camY: DATA.landmarks[0].y - footLine(),
        facing: -1,
        time: 0,
        streetTime: 0,
        paused: false,
        walk: false,
        inside: false,
        indoorSite: "detective_home",
        target: null,
        route: [],
        goal: null,
        service: null,
        door: null,
        quest: 0,
        stage: 0,
        flags: {},
        found: [],
        mapOpen: false,
        autoAt: 0,
        layoutVersion: DATA.layoutVersion,
        liftY: DATA.lift.bottom,
        riding: false,
        keyboard: false
    };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const navigation = town && autumnTownNavigation(DATA,town);
    const nodes = [], edges = [], nodeMap = new Map;
    function node(x, y) {
        const k = x + "," + y;
        if (!nodeMap.has(k)) {
            nodeMap.set(k, nodes.length);
            nodes.push({
                x: x,
                y: y,
                links: []
            });
        }
        return nodeMap.get(k);
    }
    for (const [, points] of DATA.routes) for (const [x, y] of points) node(x, y);
    for (const [name, points] of DATA.routes) for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1], [bx, by] = points[i];
        if (ax !== bx && ay !== by) throw Error("Autumn route must be orthogonal");
        const list = nodes.map((n, j) => ({
            n: n,
            j: j
        })).filter(({n: n}) => ax === bx ? n.x === ax && n.y >= Math.min(ay, by) && n.y <= Math.max(ay, by) : n.y === ay && n.x >= Math.min(ax, bx) && n.x <= Math.max(ax, bx)).sort((a, b) => ax === bx ? a.n.y - b.n.y : a.n.x - b.n.x);
        for (let j = 1; j < list.length; j++) {
            const a = list[j - 1].j, b = list[j].j;
            if (edges.some(e => e.a === a && e.b === b)) continue;
            const kind = name === "货运升降机" && ax === bx ? "lift" : ax === bx ? "stairs" : "street", id = edges.length;
            edges.push({
                a: a,
                b: b,
                kind: kind
            });
            nodes[a].links.push({
                to: b,
                id: id
            });
            nodes[b].links.push({
                to: a,
                id: id
            });
        }
    }
    // Both floors connect at the central stair landing.
    const indoorNodes = [{x:18,y:108},{x:140,y:108},{x:222,y:108},{x:243,y:108},{x:326,y:108},{x:243,y:50},{x:18,y:50},{x:275,y:50},{x:325,y:50}];
    const indoorPairs = [[0,1],[1,2],[2,3],[3,4],[3,5],[5,6],[5,7],[7,8]];
    function graph() {
        if (!state.inside) return {
            nodes: nodes,
            edges: edges
        };
        return {
            nodes: indoorNodes,
            edges: indoorPairs.map(([a, b]) => ({
                a: a,
                b: b,
                kind: indoorNodes[a].y === indoorNodes[b].y ? "street" : "stairs"
            }))
        };
    }
    function nearest(x, y, g = graph()) {
        if (navigation && !state.inside) return navigation.nearest(x,y);
        let best = null;
        for (let i = 0; i < g.edges.length; i++) {
            const e = g.edges[i], a = g.nodes[e.a], b = g.nodes[e.b], dx = b.x - a.x, dy = b.y - a.y, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1), p = {
                x: a.x + t * dx,
                y: a.y + t * dy
            }, d = Math.hypot(x - p.x, y - p.y);
            if (!best || d < best.d) best = {
                ...p,
                d: d,
                id: i,
                e: e
            };
        }
        return best;
    }
    function plan(x, y) {
        if (navigation && !state.inside) return navigation.route(state,x,y);
        const g = graph(), a = nearest(state.x, state.y, g), b = nearest(x, y, g), ns = [ ...g.nodes.map(n => ({
            x: n.x,
            y: n.y
        })), a, b ], start = ns.length - 2, end = ns.length - 1, adj = ns.map(() => []);
        const connect = (i, j, kind) => {
            const cost = dist(ns[i], ns[j]) * (kind === "stairs" ? 1.3 : kind === "lift" ? .55 : 1);
            adj[i].push({
                to: j,
                cost: cost,
                kind: kind
            });
            adj[j].push({
                to: i,
                cost: cost,
                kind: kind
            });
        };
        for (const e of g.edges) connect(e.a, e.b, e.kind);
        for (const [idx, p] of [ [ start, a ], [ end, b ] ]) for (const n of [ p.e.a, p.e.b ]) connect(idx, n, p.e.kind);
        if (a.id === b.id) connect(start, end, a.e.kind);
        const scores = ns.map(() => Infinity), previous = [], open = new Set(ns.map((_, i) => i));
        scores[start] = 0;
        while (open.size) {
            let k = -1;
            for (const i of open) if (k < 0 || scores[i] < scores[k]) k = i;
            if (k === end || !Number.isFinite(scores[k])) break;
            open.delete(k);
            for (const e of adj[k]) if (scores[k] + e.cost < scores[e.to]) {
                scores[e.to] = scores[k] + e.cost;
                previous[e.to] = {
                    from: k,
                    kind: e.kind
                };
            }
        }
        if (!Number.isFinite(scores[end])) return [];
        const route = [];
        for (let i = end; i !== start; ) {
            const prev = previous[i];
            if (!prev) return [];
            route.unshift({
                ...ns[i],
                kind: prev.kind
            });
            i = prev.from;
        }
        return route.filter((p, i) => i || dist(p, state) > .01);
    }
    function clearRoute() {
        state.target = null;
        state.route = [];
        state.goal = null;
        state.walk = false;
    }
    function privateOffice(x,y) {
        return state.inside && state.indoorSite==="detective_home" && lodging()==="hotel" &&
            (y<86 || x>=250);
    }
    function goTo(x, y, goal = null) {
        if(privateOffice(x,y)) return false;
        if (state.door) return false;
        state.service = null;
        state.pose = null;
        state.mapOpen = false;
        const path = plan(x, y);
        if (!path.length) {
            clearRoute();
            const end=navigation&&!state.inside ? navigation.nearest(x,y) : {x,y};
            if (end && dist(end,state)<1) {
                state.goal = goal;
                arrive();
                return true;
            }
            return false;
        }
        state.route = path;
        state.target = state.route.shift();
        state.goal = goal;
        state.autoAt = opts.now() + 45;
        return true;
    }
    const landmarksWithSprites=sceneTargetsFor(DATA.landmarkSprites).map(t=>({...DATA.landmarks.find(p=>p.id===t.id),spriteX:t.x,spriteY:t.y,img:t.img}));
    const landmarkTargets=landmarksWithSprites.map(p=>({x:p.spriteX,y:p.spriteY,img:p.img,landmark:p}));
    const landmark = id => DATA.landmarks.find(p => p.id === id);
    const lodging = () => window.liweiStory?.lodging() || "detective_home";
    const indoors = () => landmark(state.indoorSite) || landmark("detective_home");
    function visit(id, need = null, automatic = false) {
        const p = landmark(id);
        if (!p) return false;
        close();
        return goTo(p.x, p.y, {
            id: id,
            need: need,
            automatic: automatic,
            storyChapter: !automatic && !need ? window.liweiStory?.siteChapter(id) : null
        });
    }
    const cast = new Map(DATA.npcNames.map((name,index)=>[name,{
        id:'autumn_'+name,name,portrait:()=>images.get(DATA.npcs[index][0])
    }]));
    const speech=createStorySpeech({view:opts.view,speakerFor:name=>dialog?.person?.name===name
        ? {id:dialog.person.id,name,portrait:()=>dialog.portrait}
        : cast.get(name.replace(/（电话）$/,'')),onClose:close,anchor:who=>{
        if(who===opts.heroName())return {x:state.x-state.camX,y:state.y-state.camY};
        const n=!state.inside&&npcRows().find(n=>n.name===who);
        return n?{x:n.x-state.camX,y:n.y-state.camY}:null;
    }});
    function pauseModal() {
        speech.hide();dialog=null;
        lastFocus = document.activeElement;
        modal.hidden = false;
        modal.innerHTML = "";
        const dismiss = document.createElement("button");
        dismiss.className = "autumn-close";
        dismiss.type = "button";
        dismiss.textContent = "×";
        dismiss.setAttribute("aria-label", liweiLabel("关闭"));
        dismiss.onclick = close;
        modal.append(dismiss);
        clearKeys();
    }
    function close() {
        if(!modal.hidden)gameAudio.sound("ui-close",.35,{tag:"autumn-panel"});
        speech.hide();
        dialog = null;
        modal.hidden = true;
        modal.removeAttribute("data-scene-confirm");
        modal.replaceChildren();
        if (lastFocus?.isConnected) lastFocus.focus();
        lastFocus = null;
    }
    function panel(title, text, choices, {sceneConfirm = false, taskChoice = false} = {}) {
        pauseModal();
        gameAudio.sound("ui-open",.43,{tag:"autumn-panel"});
        modal.toggleAttribute("data-scene-confirm",sceneConfirm);
        modal.toggleAttribute("data-task-choice",taskChoice);
        const h = document.createElement("h2");
        h.textContent = liweiLabel(title);
        const body = document.createElement("div");
        body.className = "autumn-panel-body";
        const p = document.createElement("p");
        p.textContent = liweiLabel(text);
        body.append(p);
        body.hidden = !text;
        const actions = document.createElement("div");
        actions.className = "autumn-actions";
        for (const [label, fn, kind] of choices) {
            const b = document.createElement("button");
            b.textContent = liweiLabel(label);
            if (taskChoice && kind) b.dataset.kind=kind;
            b.onclick = () => {
                close();
                fn?.();
            };
            actions.append(b);
        }
        modal.append(h, body, actions);
        actions.querySelector("button")?.focus();
    }
    function talk(lines, done, special=true, person=null) {
        close();clearKeys();let i=0;
        const portrait = person && streetLayers.find(layer=>layer.npc?.id===person.id)?.img;
        dialog={lines,done,person,portrait};
        const show=()=>{const [who,text]=lines[i];speech.show(who==='我'?opts.heroName():who,text,{asNpc:who!=='我',special,last:i===lines.length-1,advance:()=>{
            opts.record((who==='我'?opts.heroName():who)+'：'+text);
            if(++i>=lines.length){close();done?.();updateStatus();}else show();
        }});};show();
    }
    const residentLines = [
        ["上头风硬，站一会儿耳朵就冻得发凉。","顺着这条往下走，拐过弯儿就没那么顶风了。","今早走这段，石阶上还挂着露水呢。","对面那个山头，得天彻底透亮才看得清。"],
        ["过来瞅一眼，今儿的排班贴出来没。","从门口抄这条近些，就是那几块石板松了，脚下留神。","早些年我天天站这儿等人下班。","这条街也就上午闹腾，过了饭点立马静下来。"],
        ["食堂的面一掀锅，我在街对面都能闻见香。","被单晾了一上午了，得赶紧回去收。","这天儿，就想端碗热的暖暖手。","本来出门买袋盐，摸兜又忘带零钱了。"],
        ["有空去公园歇歇脚呗，那头有两张长椅。","小摊那口锅又滋啦响了。得，今儿晚饭有着落了。","我等会儿绕集市转一圈，顺道给家里捎点菜。","别急着走，这阵风刮一小会儿就过。"],
        ["前两天有人顺手把栈桥边那堆旧绳子理顺了。","我就爱傍晚来这边溜达，水面上静得很。","湖边石头长苔滑脚，踩木板走稳当些。","小时候放学，总爱绕湖边多走这一截再回家。"],
        ["溜达两圈就得回，家里饭还没下锅呢。","瞧，池边那条大鱼又探头了。","今儿这张长椅倒是干的，没沾水。","你坐吧，我站着活动活动腿。"]
    ];
    function talkResident(person) {
        const rows=residentLines[person.local>=44?5:Math.floor(person.local/8)];
        const line=rows[(person.local+Math.floor(state.streetTime/45))%rows.length];
        talk([[person.name,line],["我","嗯，回头我也往这边走走。"]],()=>{
            const needs=opts.needs();
            needs.social=Math.min(100,needs.social+10);
        },false,person);
    }
    function chapter(q, stage, entry) {
        state.quest = q;
        if(q===6) opts.hint(liweiLabel("造型室已解锁「侦探条纹大衣」"));
        state.stage = stage;
        opts.record(entry);
        state.autoAt = opts.now() + 25;
    }
    function npcRows() {
        if(window.liweiStory) return liweiStory.actors();
        return [ [ "jian", "阿简", state.quest === 0 ? "airstrip" : "plaza", "m", 0 ], [ "qing", "程青", "mine_office", "f", 1 ], [ "zhou", "老郑", "canteen", "m", 2 ], [ "doctor", "苏医生", "clinic", "f", 3 ], ...state.quest >= 2 ? [ [ "father", "程铁山", "hut", "m", 4 ] ] : [] ].map(([id, name, loc, gender, seed]) => ({
            id: id,
            name: name,
            gender: gender,
            seed: seed,
            x: landmark(loc).x - 22,
            y: landmark(loc).y
        }));
    }
    const objective = () => window.liweiStory ? liweiStory.objective() : liweiLabel([ "先和停机坪的阿简说说话", "去公司、食堂、诊所问问程铁山的下落", "到山上的小屋找程铁山", "再去诊所、食堂和公司看看", "去公司看账本，再到市政厅参加公开讨论", "到中城广场和大家聊聊", "栗尾市已开放，想逛多久都行" ][state.quest] || "四处逛逛");
    function converse(id) {
        if(window.liweiStory) return liweiStory.meet(id);
        const q = state.quest, f = state.flags;
        if (q === 1 && [ "qing", "zhou", "doctor" ].every(n => f["heard_" + n])) return talk(AUTUMN_STORY.dust, () => chapter(2, 1, "运输车盖上了篷布，工人街开始洒水。山上的小屋也许有人。"));
        if (id === "jian" && q === 0) return talk(AUTUMN_STORY.intro, () => chapter(1, 0, "借住阿简的老房子，开始寻找程铁山。"));
        if (q === 1 && [ "qing", "zhou", "doctor" ].includes(id) && !f["heard_" + id]) return talk(AUTUMN_STORY[id === "qing" ? "qing1" : id === "zhou" ? "zhou1" : "su1"], () => {
            f["heard_" + id] = true;
            if ([ "qing", "zhou", "doctor" ].every(n => f["heard_" + n])) talk(AUTUMN_STORY.dust, () => chapter(2, 1, "运输车盖上了篷布，工人街开始洒水。山上的小屋也许有人。"));
        });
        if (id === "father" && q === 2) return talk(AUTUMN_STORY.father, () => chapter(3, 2, "找到程铁山；旧排水口封住了，河水开始变清。老郑少了一班活。"));
        if (q === 3 && id === "doctor" && !f.letter) return talk(AUTUMN_STORY.doctor, () => {
            f.letter = true;
        });
        if (q === 3 && id === "zhou" && f.letter && !f.zhouLetter) return talk(AUTUMN_STORY.zhou3, () => {
            f.zhouLetter = true;
        });
        if (q === 3 && id === "qing" && f.zhouLetter) return talk(AUTUMN_STORY.qing3, () => chapter(4, 3, "旧炉停了。程青准备把账本公开，去公司看看。"));
        if (id === "qing" && q === 4 && !f.ledger) return talk(AUTUMN_STORY.ledger, () => {
            f.ledger = true;
            opts.record("账本和检测报告准备好了，去市政厅，再到广场公开讨论。");
        });
        return talk(AUTUMN_STORY.ambient[id],null,false);
    }
    function beginService(need, location, action) {
        const names = {
            hunger: "吃点热饭",
            energy: "睡一会儿",
            hygiene: "洗个澡",
            bladder: "上厕所",
            social: "聊聊天",
            fun: "歇一歇，看看书"
        };
        state.service = {
            need: need,
            location: location,
            elapsed: 0,
            seat: town?.swingSeat && location === landmark("swing")?.name ? "swing" : null
        };
        state.pose = [ "energy", "social", "fun" ].includes(need) || need === "hunger" && !state.inside ? "sit" : null;
        opts.record((state.inside ? "在" + indoors().name + "里" : location) + "，" + (action || names[need]) + "。");
    }
    function enter(automaticNeed = null, site = "detective_home") {
        state.door = {
            elapsed: 0,
            to: true,
            site,
            need: automaticNeed
        };
        clearRoute();
    }
    function leave(destination = null, need = null) {
        close();
        return goTo(222, 108, {
            id: "exit_inside", destination, need
        });
    }
    function arrive() {
        const goal = state.goal;
        state.goal = null;
        if (!goal) return;
        if (goal.id === "exit_inside") {
            state.door = {
                elapsed: 0,
                to: false,
                destination: goal.destination,
                need: goal.need
            };
            return;
        }
        if (goal.id === "home_use") {
            opts.home?.arrived(goal.spot,goal);
            return;
        }
        if (goal.id === "inside_service") {
            beginService(goal.need, indoors().name);
            return;
        }
        if ((goal.id === "detective_home" || goal.id === "hotel") && goal.automatic) {
            enter(goal.need, goal.id);
            return;
        }
        if (goal.id.startsWith("npc:")) {
            if (goal.person) talkResident(goal.person);
            else converse(goal.id.slice(4));
            return;
        }
        if (goal.automatic && !goal.need) {
            care(["market","canteen","syrup","chestnut"].includes(goal.id) ? "hunger" : "fun");
            return;
        }
        if (goal.need) {
            if (goal.need === "hygiene") return care("hygiene", true);
            beginService(goal.need, landmark(goal.id).name);
            return;
        }
        if (goal.storyChapter && window.liweiStory?.next().includes(goal.storyChapter)) return liweiStory.begin(goal.storyChapter);
        interact(goal.id);
    }
    function interact(id) {
        const p = landmark(id);
        if (!p) return;
        if(window.liweiNeighborhood?.site(id)) return;
        if(window.liweiStory && liweiStory.site(id)) return;
        if (id === "hotel") {
            const reserved = lodging() === "hotel";
            return panel(p.name, reserved ? "前台留了钥匙，客房在楼上。" : "前台登记簿上还没你的名字。",
                reserved ? [["回客房", () => enter(null, id)], ["离开"]] : [["离开"]]);
        }
        if (id === "repair_stall") return panel(p.name,"门口搁着两个封好口的纸箱。",[["离开"]]);
        if (id === "detective_home") return panel(p.name, lodging() === "hotel" ? "阿简平时在这儿见客人。" : "阿简留了钥匙，床铺、厨房和洗漱间都能用。", [ [ "进屋", () => enter() ], ...(window.liweiStory?.facilityChoices(id) || []), ...(window.liweiNeighborhood?.choices(id) || []), [ "先不进去" ] ]);
        if (id === "hut") return state.quest >= 2 ? converse("father") : panel("山上的小屋", "门虚掩着。先把公司的消息和诊所那边的情况问清楚。", [ [ "好" ] ]);
        if (id === "mine_office") return state.quest >= 6 ? talk(AUTUMN_STORY.office) : converse("qing");
        if (id === "clinic") return converse("doctor");
        if (id === "townhall" && state.quest === 4 && state.flags.ledger) return talk(AUTUMN_STORY.meeting, () => chapter(5, 4, "公开讨论结束。矿区开始分步转型，烟囱停了；也有人准备离开。去中城广场和大家聊聊吧。"));
        if (!window.liweiStory && id === "plaza" && state.quest === 5) return talk(AUTUMN_STORY.epilogue, () => chapter(6,4,"与大家聊过近况。栗尾市从此全年开放；办公室想去就去，不去也没关系。"));
        if (id === "notice") return panel(p.name, state.quest < 4 ? "墙上贴着运输安排，几张纸面都落了层灰。" : state.quest < 5 ? "公开讨论：工资、债务、河水检测。表上有日期，也有空着的项目。" : "新的河水与空气报告按月贴在这里。做完的和没做完的，都留着。", [ [ "记进日记", () => discover("notice", "看了广场的公告，日期和没完成的项目都还在。") ], [ "离开" ] ]);
        if (id === "airstrip") return panel(p.name, state.quest < 6 ? "雾霾还没散，阿简正在等能起飞的天气。测试时也可以随时返回小屋。" : "天清了，飞机随时可以出发。栗尾市以后全年都能来。", [ [ "返回小屋", opts.exit ], [ "再逛逛" ] ]);
        if (id === "laundry") return panel(p.name, "这儿是洗衣服的。", [["离开"]]);
        if (id === "bath") return panel(p.name, "想洗澡的话，回住处用浴缸就行。", [
            ["回住处洗澡", () => care("hygiene", true)], ["离开"]
        ]);
        const services = {
            toilet: [ "使用公厕", "bladder" ],
            lookout: [ "坐下看看远处", "fun" ],
            pavilion: [ town ? "用望远镜看看" : "进亭子里坐坐", "fun" ],
            reeds: [ "在长椅上吹吹风", "fun" ],
            swing: [ "荡一会儿秋千", "fun" ],
            koi: [ "坐在池边喂锦鲤", "fun" ],
            plaza: [ "坐一会儿，聊聊天", "social" ]
        };
        const dishes = {
            market: [["吃个葱油饼","pancake"], ["喝碗豆浆","drink"], ["吃根烤玉米","vegetables"]],
            canteen: [["吃碗热面","noodles"], ["吃份盖饭","rice"], ["喝碗蛋花汤","soup"]],
            syrup: [["尝块原味枫糖","pudding"], ["来杯枫糖牛奶","drink"], ["吃块枫糖饼","pancake"]],
            chestnut: [["剥几颗热栗子","vegetables"], ["吃块栗子糕","cake"], ["喝碗栗子粥","porridge"]]
        };
        if (dishes[id]) {
            const options = dishes[id].map(([label,look]) => [label, () => beginService("hunger", p.name, label), look]);
            if (id === "canteen") options.push(["找老郑聊聊", () => converse("zhou")]);
            options.push(...(window.liweiStory?.facilityChoices(id) || []));
            opts.menu(p.name, options);
            return;
        }
        if (services[id]) {
            const [label, need] = services[id];
            const choices = window.liweiStory?.facilityChoices(id) || [];
            if (!choices.length) return beginService(need, p.name, label);
            return panel(p.name, "", [[label, () => beginService(need, p.name, label)], ...choices, ["离开"]]);
        }
        const discoveries = {
            nursery: "苗圃的树叶上积着一层细灰。",
            pier: "旧码头的缆绳还拴着船，木板缝里渗着洗不掉的锈水印。",
            mine: "旧矿道墙上留着工人的照片，最下面那排比上面的新。",
            townhall: "市政厅的告示里夹着旧矿区改造的申请，盖章的日期很早。"
        };
        if (discoveries[id]) discover(id, discoveries[id]);
    }
    function discover(id, text) {
        if (state.found.includes(id)) {
            opts.hint(liweiLabel("这处已经看过了"));
            return;
        }
        state.found.push(id);
        opts.record(text);
        opts.needs().fun = Math.min(100, opts.needs().fun + 5);
        opts.hint(liweiLabel(text));
    }
    const indoorSpots = [
      {id:"bed",name:"客房床铺",x:30,y:50,rect:[11,32,42,20],need:"energy"},
      {id:"bath",name:"浴缸",x:275,y:50,rect:[261,18,31,35],need:"hygiene"},
      {id:"wc",name:"卫生间",x:325,y:50,rect:[318,30,16,24],need:"bladder"},
      {id:"kitchen",name:"厨房",x:290,y:108,rect:[259,69,76,42],need:"hunger"},
      {id:"sofa",name:"沙发",x:28,y:108,rect:[9,90,40,19],need:"social"},
      {id:"books",name:"电视",x:28,y:108,rect:[55,84,32,25],need:"fun"},
      {id:"exit",name:"出门",x:222,y:108,rect:[216,72,14,36]}
    ];
    function insideVisit(need) {
        if (opts.home) return opts.home.need(need);   // the game shell: the home's own acts (map-test/autumn_home.js)
        const p = indoorSpots.find(p => p.need === need);
        return p && goTo(p.x, p.y, {
            id: "inside_service",
            need: need
        });
    }
    let manualUntil = 0;
    function playerInput() {
        manualUntil = performance.now() + 20000;
        opts.home?.cancelActivity();
    }
    function canPlan() {
        return performance.now() >= manualUntil && !state.target && !state.goal &&
            !state.door && !keys.size && !state.mapOpen && !dialog && modal.hidden &&
            !ringOf && !pickOn && !cardHolds() && !storyLocked();
    }
    function care(need, manual = false) {
        if (!need || sim.mode==="down") return;
        if (!manual && !canPlan()) return;
        if (window.liweiStory?.locked()) return;
        if (manual) state.service = state.pose = null;
        if (state.service || state.goal?.automatic || state.goal?.id === "inside_service" || state.goal?.id === "home_use" || opts.home?.busy()) return;
        close();
        if (need === "social" && town) {
            if (remoteSocial && !manual) return;
            return state.inside ? leave("plaza", need) : visit("plaza", need, true);
        }
        if (state.inside) {
            if (state.indoorSite !== lodging() && (!manual || need === "hygiene")) return leave(lodging(), need);
            return insideVisit(need);
        }
        const local = need === "fun" ? ["swing","koi"] : need === "bladder" ? ["toilet"] :
            need === "hunger" ? ["market","chestnut","canteen","syrup"] : [];
        let destination = lodging(), shortest = Infinity;
        for (const id of [destination,...local]) {
            const p=landmark(id);
            if(!p)continue;
            const route=plan(p.x,p.y);
            if(!route.length && dist(state,p)>1)continue;
            let from=state, length=0;
            for(const next of route){length+=dist(from,next);from=next;}
            if(length<shortest){shortest=length;destination=id;}
        }
        return visit(destination,need,true);
    }
    function stepNeeds(dt) {
        if (!(dt > 0) || state.paused || !opts.active()) return;
        const n = opts.needs();
        if (pickOn==="autumn_stall" && n.hunger<30 && performance.now()>=manualUntil) closePicker();
        if (state.service) {
            const a = state.service, rate = {
                hunger: 2.4,
                energy: .4,
                hygiene: 3,
                bladder: AUTUMN_WC.rate,
                social: 1.6,
                fun: 1.3
            }[a.need];
            const toilet = a.need === "bladder";
            const effective = toilet ? Math.max(0, dt - Math.max(0,AUTUMN_WC.settle-a.elapsed)) : dt;
            n[a.need] = Math.min(100, n[a.need] + rate * effective);
            a.elapsed += dt;
            if (n[a.need] >= 97 && (!toilet || a.elapsed >= AUTUMN_WC.minimum)) {
                opts.record(toilet ? "洗过手，走出卫生间。" : "歇够了，接着在城里转转。");
                state.service = null;
                state.pose = null;
                state.autoAt = opts.now() + 35;
            }
        }
    }
    function move(dt) {
        state.walk = false;
        if (state.paused || state.door || (modal.hidden === false || dialog) || state.service || state.mapOpen) return;
        if (!state.target && keys.size) {
            const dx = (keys.has("ArrowRight") || keys.has("d") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("a") ? 1 : 0), dy = (keys.has("ArrowDown") || keys.has("s") ? 1 : 0) - (keys.has("ArrowUp") || keys.has("w") ? 1 : 0), g = graph(), near = nearest(state.x, state.y, g);
            let best = null;
            if (navigation && !state.inside) {
                best=navigation.step(state,dx,dy);
            } else {
                for (const index of [ near.e.a, near.e.b ]) {
                    const a = g.nodes[index], vx = a.x - state.x, vy = a.y - state.y, score = (vx * dx + vy * dy) / Math.max(.1, Math.hypot(vx, vy));
                    if (Math.hypot(vx, vy) > .5 && score > .4 && (!best || score > best.score)) best = {
                        ...a,
                        score: score
                    };
                }
                if (!best) {
                    const k = g.nodes.findIndex(n => dist(n, state) < .5);
                    if (k >= 0) for (const e of g.edges) {
                        const to = e.a === k ? e.b : e.b === k ? e.a : null;
                        if (to === null) continue;
                        const a = g.nodes[to], score = ((a.x - state.x) * dx + (a.y - state.y) * dy) / Math.max(.1, dist(a, state));
                        if (score > .4 && (!best || score > best.score)) best = {
                            ...a,
                            score: score
                        };
                    }
                }
            }
            if (best) goTo(best.x, best.y);
        }
        if(state.target)state.rushWalk=1;else if(state.rushWalk||state.rush&&performance.now()-state.rush>3000){state.rush=0;state.rushWalk=0;} // player-sent walks go 2x (owner 2026-11-05)
        let remaining = opts.walkSpeed * dt * (state.rush ? 2 : 1);
        while (state.target && remaining > 0) {
            const p = state.target;
            if (p.kind === "lift" && !state.riding) {
                const diff = state.y - state.liftY;
                if (Math.abs(diff) > 1) {
                    state.liftY += Math.sign(diff) * Math.min(Math.abs(diff), remaining * 3);
                    break;
                }
                state.riding = true;
            }
            const dx = p.x - state.x, dy = p.y - state.y, d = Math.hypot(dx, dy), factor = p.kind === "stairs" ? .74 : p.kind === "lift" ? 1.5 : 1, step = remaining * factor;
            state.walk = true;
            if (Math.abs(dx) > .01) state.facing = Math.sign(dx);
            if (d <= step) {
                state.x = p.x;
                state.y = p.y;
                if (p.kind === "lift") {
                    state.liftY = state.y;
                    state.riding = false;
                }
                remaining -= d / factor;
                state.target = state.route.shift() || null;
                if (!state.target) {
                    arrive();
                    break;
                }
            } else {
                state.x += dx / d * step;
                state.y += dy / d * step;
                remaining = 0;
            }
            if (p.kind === "lift") state.liftY = state.y;
        }
    }
    function advanceDoor(dt) {
        const d = state.door;
        if (!d) return;
        d.elapsed += dt;
        if (!d.mid && d.elapsed >= .3) {
            d.mid = true;
            state.inside = d.to;
            if (d.to) state.indoorSite = d.site;
            const outside = indoors();
            state.x = d.to ? 222 : outside.x;
            state.y = d.to ? 108 : outside.y;
            syncHeight();
            snapCamera();
        }
        if (d.elapsed >= .65) {
            state.door = null;
            if (d.to && d.need) insideVisit(d.need);
            if (!d.to && d.destination) visit(d.destination, d.need, !!d.need);
        }
    }
    function syncHeight() {
        canvas.height=town&&!state.inside ? 236 : 118;
    }
    function camera(dt, lift = 0) {
        if (state.inside) {
            state.camX = state.camY = 0;
            return;
        }
        const legacySummit = !town && state.x > 80 + (DATA.ox || 0) && state.x < 345 + (DATA.ox || 0);
        const progress = legacySummit ? clamp((DATA.summit.triggerY-state.y)/65,0,1) : 0;
        const summitOffset = 14 * progress * progress * (3 - 2 * progress);
        const x = clamp(state.x - 171, 0, DATA.width - 342);
        const y = clamp(state.y - footLine() + summitOffset + lift, 0, DATA.height - canvas.height);
        const t = town ? 1 : 1 - Math.exp(-dt * 5);
        state.camX += (x - state.camX) * t;
        state.camY += (y - state.camY) * t;
    }
    const snapCamera = lift => camera(Infinity, lift);
    // A loaded image can be drawn even if a WebView rejects eager decode().
    function imageReady(image, label, src) {
        return new Promise((resolve, reject) => {
            const failed = () => reject(new Error(`栗尾市图片加载失败：${label}`));
            if (src === undefined && image.complete) {
                if (image.naturalWidth) resolve();
                else failed();
                return;
            }
            image.addEventListener("load", resolve, {once:true});
            image.addEventListener("error", failed, {once:true});
            if (src !== undefined) image.src = src;
        });
    }
    function load(src, index) {
        if (images.has(src)) return;
        const im = new Image();
        images.set(src, im);
        return imageReady(im, `场景素材 ${index + 1}`, src);
    }
    const [foliageWidth, foliageHeight] = DATA.foliageCell;
    const foliageCol = p => p.frame % DATA.foliageCols * foliageWidth;
    const foliageRow = p => Math.floor(p.frame / DATA.foliageCols) * foliageHeight;
    function drawFalls() {
        // the waterfall's sheet keeps falling: bright streaks slide down each leap, foam flickers at the foot
        if (!DATA.water) return;
        const t = state.time, clear = state.stage >= 2;
        for (const [x, y0, y1, w0] of DATA.water.falls) {
            if (x > state.camX + 342 || x + 20 < state.camX || y1 < state.camY || y0 > state.camY + canvas.height) continue;
            const w = clear ? w0 : Math.max(5, w0 >> 1), fx = clear ? x : x + Math.floor(w0 / 3), h = y1 - y0;
            for (let i = 0; i < w * 3; i++) {
                const col = i % w, len = 4 + i * 5 % 9, y = y0 + (i * 37 + t * (46 + i % 5 * 9)) % h;
                ctx.fillStyle = clear ? (i % 3 ? "#f6f9fd" : "#7fc4b6") : (i % 3 ? "#cbb99c" : "#8a8f6f");
                ctx.fillRect(fx + col, Math.floor(y), 1, Math.min(len, y1 - Math.floor(y)));
            }
            ctx.fillStyle = clear ? "#f6f9fd" : "#cbb99c";
            for (let i = 0; i < 5; i++) ctx.fillRect(fx - 3 + (i * 7 + Math.floor(t * 6 + i * 3) % 5) % (w + 6), y1 - 2 + (Math.floor(t * 4) + i) % 3, 2, 1);
        }
    }
    function drawRiver() {
        const r=DATA.river,t=state.time;
        drawFalls();
        if(r.bottom<state.camY||r.top>state.camY+canvas.height)return;
        // Native pixel wavelets: move on the water only, avoiding baked shoreline rocks.
        const land=DATA.water?DATA.water.land:[],inLand=(x,y)=>land.some(q=>{let on=false;for(let a=0,b=q.length-1;a<q.length;b=a++){const[xa,ya]=q[a],[xb,yb]=q[b];if(ya>y!==yb>y&&x<(xb-xa)*(y-ya)/(yb-ya)+xa)on=!on;}return on;});
        for(let i=0;i<170;i++){
            const x=Math.floor((i*79+t*(2+i%3))%DATA.width),y=r.top+((i*53)%Math.max(1,r.bottom-r.top-2));
            if(y<state.camY-2||y>state.camY+canvas.height+2||r.rocks.some(([rx,ry])=>Math.abs(x-rx)<24&&Math.abs(y-ry)<11)||inLand(x-8,y)||inLand(x+14,y)||inLand(x+3,y-12)||inLand(x+3,y+10))continue;
            ctx.fillStyle=(state.stage>=2?r.clean:r.dirty)[i%3?0:1];
            const w=3+i%8;ctx.fillRect(x,y,w,1);if(i%4===0)ctx.fillRect(x+2,y+2,w-3,1);
        }
        const bob=Math.round(Math.sin(t*1.1)*1.5),by=r.boatY+bob;
        const [shadowX,shadowY,shadowWidth]=r.boatShadow;
        ctx.fillStyle=r.shadow[state.stage>=2?1:0];
        for(let row=0;row<4;row++)ctx.fillRect(r.boatX+shadowX+row*3,by+shadowY+row*2,shadowWidth-row*8,1);
        // The shore end stays fixed while the cleat follows the boat's bob.
        const [moorX,moorY]=r.moor, [cleatX,cleatY]=r.cleat;
        const endX=r.boatX+cleatX,endY=by+cleatY;
        ctx.fillStyle=r.rope;
        for(let i=0;i<=32;i++){
            const u=i/32;
            ctx.fillRect(Math.round(moorX+(endX-moorX)*u),Math.round(moorY+(endY-moorY)*u+Math.sin(u*Math.PI)*3),1,1);
        }
        const img=images.get(DATA.boat);
        return {depth:by+img.height,img,x:r.boatX,y:by};
    }
    function drawSigns(overview=false) {
        const en=buddyI18n.locale==='en';
        ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#e6dfcf";
        for (const p of DATA.signs) {
            if(!overview && (p.x+p.w<state.camX||p.x>state.camX+342||p.y+p.h<state.camY||p.y>state.camY+canvas.height))continue;
            ctx.font=en ? 'bold '+Math.min(p.size,10)+'px sans-serif' : p.size+'px "Buddy Autumn Signs"';
            ctx.fillText(en ? buddyI18n.text(p.labelKey) : p.text,p.x+p.w/2,p.y+p.h/2-1,p.w-6);
        }
        if(en)ctx.drawImage(images.get(DATA.chestnutIcon),806,566);
        ctx.restore();
    }
    // Use the same replacement pixels on the street, overview and the
    // occluding building slices so walking behind a sign can't reveal Chinese.
    const signedLayers=new Set(town?.signs.entries.map(p=>p.layer).filter(id=>id!=null));
    function paintTownSigns(g,frame,layer=null) {
        if(buddyI18n.locale!=='en')return;
        const signs=town.signs, sheet=images.get(signs.src);
        const row=['polluted','repair','closed'].includes(frame.key) ? signs.rowHeight : 0;
        for(const p of signs.entries){
            if(layer!==null && layer!==p.layer)continue;
            g.drawImage(sheet,p.u,row,p.w,p.h,p.x,p.y,p.w,p.h);
        }
    }
    // Plants and the split front rails are one depth list, ordered by where they stand (owner 2026-11-11: a tree
    // standing in front of a rail covers it; reeds behind a maple stay behind it).
    let depthList = null, depthStage = -1;
    const townLayers=town?.layers.map((entry,id)=>({entry,id})).sort((a,b)=>a.entry[4]-b.entry[4])||[];
    const seasonKey=()=>opts.season()==="autumn"?"town":opts.season();
    function townVariant() {
        return state.stage>=4 ? seasonKey() : state.stage>=3 ? "closed" : state.stage>=2 ? "repair" : "polluted";
    }
    const townArt=new Map();
    let drawnTown="polluted";
    function loadTown(key) {
        if (townArt.has(key)) return townArt.get(key);
        const textures=[];
        const pending=[...town.variants[key],...town.horizon[key]].map((src,index)=>{
            const image=new Image();
            textures.push(image);
            return imageReady(image, `${key} 图层 ${index + 1}`, src);
        });
        const entry={textures,ready:false};
        entry.pending=Promise.all(pending).then(()=>{
            entry.ready=true;
        });
        entry.pending.catch(error=>console.error('栗尾市场景加载失败',error));
        townArt.set(key,entry);
        return entry;
    }
    function townFrame() {
        const key=townVariant();
        const next=loadTown(key);
        if(next.ready && key!==drawnTown) {
            for(const [other,entry] of townArt) {
                if(other!==key && other!=="polluted" && entry.ready)townArt.delete(other);
            }
            townMasks.clear();
            drawnTown=key;
        }
        const [base,wind,atlas,sky,far,mid,summit,windSummit]=townArt.get(drawnTown).textures;
        const sway=!reduceMotionUI && Math.floor(state.time/.72)%2;
        return {base,wind:sway?wind:null,atlas,sky,far,mid,summit:sway?windSummit:summit,sway,key:drawnTown};
    }
    const townClouds = (town?.clouds || []).map(src => {
        const image = new Image();
        image.src = src;
        return image;
    });
    function drawTownHorizon(frame) {
        // The ridge and clouds have independent camera ratios. The little
        // lookout normally sits around this camera height.
        const anchor = 120, dy = state.camY - anchor;
        ctx.drawImage(frame.sky,0,0);
        ctx.globalAlpha = state.stage < 3 ? .62 : .9;
        for (let i = 0; i < 10; i++) {
            const cloud = townClouds[i % townClouds.length];
            if (!cloud?.naturalWidth) continue;
            const drift = reduceMotionUI ? 0 : state.time * (1.6 + i % 3 * .6);
            const x = (50 + i * 113 + drift) % (DATA.width + 90) - 45 - state.camX * .10;
            const y = 11 + i * 13 % 19 - dy * .16;
            ctx.drawImage(cloud,Math.round(x),Math.round(y));
        }
        ctx.globalAlpha = 1;
        ctx.drawImage(frame.far,Math.round(-state.camX*.24),Math.round(town.ridgeY[0]-anchor-dy*.30));
        ctx.drawImage(frame.mid,Math.round(-state.camX*.52),Math.round(town.ridgeY[1]-anchor-dy*.58));
    }
    const townEgrets=(town?.egrets||[]).map(src=>{
        const im=new Image();im.src=src;return im;
    });
    function townWater() {
        if(state.camY+canvas.height<1940)return;
        const t=reduceMotionUI?10:realClock, clean=state.stage>=4;
        const areas=[[1974,75,337],[1987,873,982],[2055,30,365],[2130,45,919]];
        ctx.save();
        for(const [y,left,right] of areas){
            if (y+30<state.camY || y>state.camY+canvas.height)continue;
            for(let i=0;i<16;i++){
                const phase=(t*.17+i*.218+y)%1;
                const x=left+(i*91+Math.floor(t*3))%(right-left-20);
                if(x<state.camX-20||x>state.camX+342)continue;
                const yy=y+(i*11)%25, span=3+Math.floor(14*phase);
                ctx.globalAlpha=Math.sin(phase*Math.PI)*(clean?.33:.17);
                ctx.fillStyle=clean?"#bcdfdd":"#7fb7ad";
                ctx.fillRect(x,yy,span,1);
                if(i%3===0)ctx.fillRect(x+Math.floor(span/2),yy+2,span-2,1);
            }
        }
        ctx.restore();
    }
    function townShoreBirds() {
        if(state.stage<4||state.camY+canvas.height<1930||townEgrets.length<4)return;
        const t=reduceMotionUI?1:realClock;
        const sites=[[303,1947],[361,1948],[884,1967]];
        for(const [i,[baseX,baseY]] of sites.entries()){
            const clock=(t+9*i)%58, flight=clock>48;
            const x=baseX+(flight?(clock-48)*15:Math.sin(clock*.48+i)*5);
            const y=baseY-(flight?Math.min(72,(clock-48)**1.3*7):0);
            if(x<state.camX-36||x>state.camX+378||y<state.camY-28)continue;
            const image=townEgrets[flight?2+(Math.floor(t*5)%2):Number((clock+i)%6>4)];
            if(!image.complete||!image.naturalWidth)continue;
            ctx.save();
            ctx.globalAlpha=flight?Math.min(1,(58-clock)*.8):Math.min(1,clock*2);
            if(!flight){
                const a=ctx.globalAlpha;ctx.globalAlpha=a*.19;
                ctx.translate(Math.round(x)-14,Math.round(y)+1);
                ctx.scale(1,-.25);ctx.drawImage(image,0,-24,29,24);
                ctx.restore();ctx.save();ctx.globalAlpha=a;
            }
            ctx.drawImage(image,Math.round(x)-14,Math.round(y)-22,29,24);
            ctx.restore();
        }
    }
    function townAutumnLeaves() {
        if(state.stage<4||seasonKey()!=="town"||reduceMotionUI)return;
        const t=realClock, colors=["#b95b36","#de8a45","#edba67","#a54835"];
        ctx.save();
        for(let i=0;i<220;i++){
            const phase=(t*(.06+i%5*.008)+i*.287)%1;
            const x=(i*193.73+phase*82+Math.sin(t*2+i)*12)%DATA.width;
            const y=(i*193.31+phase*56)%DATA.height;
            if(x<state.camX||x>state.camX+342||y<state.camY||y>state.camY+canvas.height)continue;
            const size=1+i%2, xx=Math.round(x), yy=Math.round(y);
            ctx.globalAlpha=Math.sin(phase*Math.PI)*.89;
            ctx.fillStyle=colors[i%colors.length];
            ctx.fillRect(xx,yy,size*2+1,size);
            ctx.fillRect(xx+size,yy-1,size+1,size+2);
            ctx.fillStyle="#733d2d";
            ctx.fillRect(xx-1,yy+size,2,1);
        }
        ctx.restore();
    }
    function drawTownGround(image) {
        const top = town.summitSlice, height = DATA.height - top;
        ctx.drawImage(image,0,top,DATA.width,height,0,top,DATA.width,height);
    }
    function lampLight(radiusX, radiusY, stops) {
        const sprite = document.createElement("canvas");
        sprite.width = radiusX * 2;
        sprite.height = radiusY * 2;
        const light = sprite.getContext("2d");
        light.setTransform(radiusX, 0, 0, radiusY, radiusX, radiusY);
        const gradient = light.createRadialGradient(0, 0, 0, 0, 0, 1);
        for (const [at,color] of stops) gradient.addColorStop(at,color);
        light.fillStyle = gradient;
        light.fillRect(-1, -1, 2, 2);
        return sprite;
    }
    let lampHalo, lampPool;
    function drawTownLamps(shade) {
        if (shade <= .22 || !town.lamps?.length) return;
        const progress = Math.min(1, (shade - .22) / .68);
        lampHalo ??= lampLight(18, 18, [
            [0,"rgba(255,232,172,.9)"], [.21,"rgba(255,211,128,.62)"],
            [.49,"rgba(252,175,81,.24)"], [1,"rgba(247,156,71,0)"],
        ]);
        lampPool ??= lampLight(35, 13, [
            [0,"rgba(255,203,121,.36)"], [.46,"rgba(250,188,105,.20)"],
            [1,"rgba(244,164,81,0)"],
        ]);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = progress * progress * (3 - 2 * progress);
        for (const [baseX,baseY] of town.lamps) {
            // Match the lantern glass in City.lamp. Its pool falls in front of the post.
            const x = Math.round(baseX + 12 - state.camX);
            const y = Math.round(baseY - state.camY);
            if (x < -35 || x > canvas.width + 35 || y < -20 || y > canvas.height + 59) continue;
            ctx.drawImage(lampPool, x - 35, y - 8);
            ctx.drawImage(lampHalo, x - 18, y - 58);
        }
        ctx.restore();
    }
    function coverTownActor(frame,x,y) {
        if (!frame.atlas) return;
        const offset=frame.sway?frame.atlas.width/2:0;
        for (const {id,entry:[l,t,r,b,depth,ax,ay]} of townLayers) {
            if (depth<=y) continue;
            const left=Math.max(l,Math.floor(x)-13),top=Math.max(t,Math.floor(y)-31);
            const right=Math.min(r,Math.ceil(x)+13),bottom=Math.min(b,Math.ceil(y)+2);
            if (left>=right||top>=bottom) continue;
            if(buddyI18n.locale==='en' && signedLayers.has(id)){
                ctx.drawImage(townMask(frame,id).img,left-l,top-t,right-left,bottom-top,left,top,right-left,bottom-top);
                continue;
            }
            ctx.drawImage(frame.atlas,ax+offset+left-l,ay+top-t,right-left,bottom-top,
                          left,top,right-left,bottom-top);
        }
    }
    const townMasks=new Map;
    function townMask(frame,id) {
        const key=frame.key+"/"+frame.sway+"/"+id+"/"+buddyI18n.locale;
        if (!townMasks.has(key)) {
            const [l,t,r,b,,ax,ay]=town.layers[id];
            const img=document.createElement("canvas");
            img.width=r-l;img.height=b-t;
            const g=img.getContext("2d");
            g.drawImage(frame.atlas,ax+(frame.sway?frame.atlas.width/2:0),ay,img.width,img.height,0,0,img.width,img.height);
            if(signedLayers.has(id)){
                g.translate(-l,-t);
                paintTownSigns(g,frame,id);
            }
            townMasks.set(key,{img,x:l,y:t});
        }
        return townMasks.get(key);
    }
    function drawBathSteam() {
        const [originX,originY]=town.bathSteam;
        const time=reduceMotionUI ? 1.6 : realClock;
        ctx.save();
        for(let i=6;i>=0;i--){
            const t=(time*.33+i/7)%1, radius=Math.round(3+t*9);
            const x=Math.round(originX-state.camX+32*t*t+Math.sin(t*8+i)*2*t);
            const y=Math.round(originY-state.camY-32*t);
            ctx.globalAlpha=Math.min(1,t*12)*Math.pow(1-t,1.5)*.72;
            ctx.fillStyle="#e8edf2";
            ctx.fillRect(x-radius,y-2,2*radius+1,5);
            ctx.fillRect(x-radius+2,y-4,2*radius-3,9);
            ctx.fillStyle="#fffdfa";
            ctx.fillRect(x-radius+2,y-3,2*radius-4,5);
            ctx.fillRect(x-radius+4,y-6,Math.max(2,radius),3);
        }
        ctx.restore();
    }
    function drawRunwayPlane() {
        const sprite = images.get(town.runway.plane);
        const phase = state.streetTime % 94 - 19;
        const landing = 8, parked = 5, takeoff = 9;
        if (!sprite || reduceMotionUI || phase < 0 || phase >= landing + parked + takeoff) return;
        const [left,north,right,south] = town.runway.bounds;
        const stop = left + (right-left)*.39, ground = (north+south)/2 + 9;
        let x = stop, height = 0;
        if (phase < landing) {
            const p = phase / landing, start = left-230;
            x = start + (stop-start)*(1-(1-p)**3);
            height = 56*Math.max(0,1-p/.55)**2;
        } else if (phase >= landing + parked) {
            const p = (phase-landing-parked)/takeoff;
            x = stop + (right+260-stop)*p**3;
            height = 65*Math.max(0,(p-.58)/.42)**2;
        }
        if (x+sprite.width < state.camX || x > state.camX+342) return;
        ctx.save();
        ctx.beginPath();
        ctx.rect(left+4,north+4,right-left-8,south-north-8);
        ctx.clip();
        ctx.fillStyle = "#292836";
        ctx.globalAlpha = .24*(1-height/75);
        ctx.beginPath();
        ctx.ellipse(x+40,ground+2,32,4,0,0,Math.PI*2);
        ctx.fill();
        ctx.restore();
        ctx.drawImage(sprite,Math.round(x),Math.round(ground-29-height));
    }
    function townBirds() {
        if (state.camY>221) return;
        ctx.fillStyle=state.stage<4?"#766959":"#526983";
        for (let i=0;i<(state.stage<3?2:5);i++) {
            const time=reduceMotionUI?0:state.time;
            const x=319+Math.floor((i*68+time*(16+i))%290);
            const y=174+i*9+Math.round(Math.sin(time+i)*4), wing=Math.floor(time*7+i)%3-1;
            ctx.fillRect(x-1,y,3,1);
            ctx.fillRect(x-2,y+wing,1,1);ctx.fillRect(x+2,y+wing,1,1);
            ctx.fillRect(x-3,y+wing*2,1,1);ctx.fillRect(x+3,y+wing*2,1,1);
        }
    }
    function depthItems() {
        if (depthStage === state.stage) return depthList;
        depthStage = state.stage;
        foregroundAlpha.clear();
        foregroundSprites = new WeakMap();
        depthList = [ ...DATA.foliage[state.stage].map(p => ({ p: p, base: p.base, rail: -1 })), ...DATA.foreground.map((p, i) => ({ p: p, base: Math.max(p.a[1], p.b[1]), rail: i })) ];
        depthList.sort((u, v) => u.base - v.base);
        return depthList;
    }
    let streetLayers = [];
    let foregroundSprites = new WeakMap();
    function foliageSprite(item) {
        const p=item.p;
        if(item.rail>=0)return images.get(p.img);
        let sprite=foregroundSprites.get(p);
        if(!sprite){
            sprite=document.createElement("canvas");sprite.width=p.w;sprite.height=p.h;
            sprite.getContext("2d").drawImage(images.get(DATA.foliageSheets[state.stage]),
                foliageCol(p),foliageRow(p),p.w,p.h,0,0,p.w,p.h);
            foregroundSprites.set(p,sprite);
        }
        return sprite;
    }
    function sceneryLayer(item, watched) {
        const p=item.p,rail=item.rail>=0;
        const hides=watched.some(actor=>item.base>=actor.y-3&&actor.x+12>p.x&&actor.x-12<p.x+p.w&&
            actor.y>p.y&&actor.y-29<p.y+p.h);
        const key=rail?"rail"+item.rail:"tree"+p.frame;
        const target=hides?(rail ? .28 : .3):1, previous=foregroundAlpha.get(key)??1;
        const alpha=previous+(target-previous)*(1-Math.exp(-frameDt*14));
        foregroundAlpha.set(key,alpha);
        return {depth:item.base+3,alpha,img:foliageSprite(item),x:p.x,y:p.y};
    }
    function drawStreet(boat, freshTown=null) {
        const npcs=npcRows().filter(n=>Math.abs(n.x-state.x)<=240&&Math.abs(n.y-state.y)<=190);
        const watched=[state,...npcs.filter(n=>n.mark)];
        const layers=window.liweiStory?.active?[]:opts.residents?.(state,canvas.height,npcs)||[];
        if(boat)layers.push(boat);
        const stall=window.liweiNeighborhood?.stallScenery();
        if(stall)layers.push(stall);
        for(const item of freshTown ? [] : depthItems()){
            const p=item.p;
            if(p.x+p.w<state.camX||p.x>state.camX+342||p.y+p.h<state.camY||p.y>state.camY+canvas.height)continue;
            layers.push(sceneryLayer(item,watched));
        }
        for(const n of npcs){
            const sprite=window.liweiStory?.frameFor(n.name,n,n.sitting?"sit":undefined)||
                images.get(DATA.npcs[n.seed][(state.time+n.seed)%4.7<.16?1:0]);
            layers.push({depth:n.y,walker:true,npc:n,img:sprite,x:n.x-10,y:n.y-28,draw(){
                if(n.sitting){
                    ctx.fillStyle="#644c40";ctx.fillRect(n.x-5,n.y-6,2,6);ctx.fillRect(n.x+4,n.y-6,2,6);
                    ctx.fillStyle="#a38362";ctx.fillRect(n.x-6,n.y-8,13,3);
                }
                ctx.drawImage(sprite,n.x-10,n.y-28);
                if(hover?.npc&&hover.id===n.id)drawObjectHover(ctx,sprite,n.x-10,n.y-28);
            }});
        }
        if(!freshTown)layers.push({depth:state.liftY,x:DATA.lift.x-15,y:state.liftY-31,draw(){
            const x=DATA.lift.x,y=state.liftY;
            ctx.fillStyle="#262434";ctx.fillRect(x-15,y-31,30,33);
            ctx.fillStyle="#87573e";ctx.fillRect(x-12,y-28,24,27);
        }});
        const [heroX,heroY]=state.service?.seat==="swing" && town ? town.swingSeat : [state.x,state.y];
        layers.push({depth:heroY,x:heroX-10,walker:true,draw:()=>drawStreetHero(heroX,heroY)});
        if(!freshTown)layers.push({depth:state.liftY+.1,alpha:state.riding ? .3 : 1,draw(){
            const x=DATA.lift.x,y=state.liftY;
            ctx.fillStyle="#8b8899";
            for(let i=0;i<5;i++)ctx.fillRect(x-12+i*6,y-29,1,27);
            ctx.fillRect(x-12,y+1,24,2);
        }});
        layers.sort((a,b)=>a.depth-b.depth);
        streetLayers=layers;
        for(const layer of layers){
            ctx.globalAlpha=layer.alpha??1;
            if(layer.draw)layer.draw();
            else {
                ctx.drawImage(layer.img,layer.x,layer.y);
                if(layer.npc&&hover?.id===layer.npc.id)drawObjectHover(ctx,layer.img,layer.x,layer.y);
            }
            if(freshTown && layer.walker)coverTownActor(freshTown,layer.x+10,layer.depth);
        }
        ctx.globalAlpha=1;
        for(const n of npcs){
            const sign=window.liweiStory?n.mark:
                state.quest===0&&n.id==="jian"?"!":state.quest===2&&n.id==="father"?"?":null;
            if(sign)drawQuestMarker(ctx,n.x,n.y-(n.sitting?22:28),sign,()=>pickNpc(n));
        }
    }
    function drawStreetHero(heroX=state.x,heroY=state.y) {
        if(state.service?.seat==="swing" && town){
            opts.drawHero(ctx,heroX,heroY,state,null);
            return;
        }
        const need=state.service?.need;
        if(["hunger","social","fun"].includes(need)){
            ctx.fillStyle="#5d3831";ctx.fillRect(state.x-9,state.y-5,18,3);
            ctx.fillRect(state.x-7,state.y-2,2,5);ctx.fillRect(state.x+5,state.y-2,2,5);
            if(need==="hunger"){
                ctx.fillRect(state.x+10,state.y-10,18,3);ctx.fillRect(state.x+13,state.y-7,2,5);
                ctx.fillRect(state.x+24,state.y-7,2,5);
                ctx.fillStyle="#e0ddd8";ctx.fillRect(state.x+15,state.y-13,9,3);
                ctx.fillStyle="#d29b30";ctx.fillRect(state.x+17,state.y-14,5,1);
            }
        }
        if(need!=="hygiene"&&need!=="bladder")opts.drawHero(ctx,state.x,state.y,state,null);
    }
    function drawPollution() {
        const opacity = [.13, .10, .07, .035, 0][state.stage];
        if (!opacity) return;
        ctx.save();
        ctx.fillStyle = "#7c7150";
        ctx.globalAlpha = opacity;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // One narrow pocket of grit, well apart from the next. Use outdoor
        // time so pausing or reading dialogue cannot advance the gust.
        const cycle = Math.floor(state.streetTime / 60);
        const elapsed = state.streetTime % 60 - (22 + (cycle * 17) % 26);
        if (state.stage < 3 && weatherKind === "clear" && !reduceMotionUI &&
            !window.liweiStory?.locked() && elapsed >= 0 && elapsed < 2.4) {
            const phase = elapsed / 2.4;
            ctx.globalAlpha = (.32 - state.stage * .06) * Math.sin(Math.PI * phase);
            const x = -42 + phase * (canvas.width + 70);
            const y = canvas.height * .72 + (cycle % 4) * 4;
            for (let i = 0; i < 8; i++) {
                ctx.fillStyle = i % 3 ? "#cdb98f" : "#978263";
                ctx.fillRect(Math.round(x + i * 6), Math.round(y + (i * 7) % 11 - phase * 6), i % 3 + 1, 1);
            }
        }
        ctx.restore();
    }
    function draw() {
        if(canvas.height!==(town&&!state.inside?236:118))syncHeight();
        speech.position();
        const vh=canvas.height, ratio = resolution;
        if (renderCanvas.width !== 342 * ratio || renderCanvas.height !== vh * ratio) {
            renderCanvas.width = 342 * ratio;
            renderCanvas.height = vh * ratio;
        }
        ctx = renderCanvas.getContext("2d");
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, 342, vh);
        if (!state.loaded) return;
        const freshTown = town && townFrame();
        const bg = freshTown ? freshTown.base : images.get(DATA.scenes[state.stage]);
        // Distance layers (owner 2026-11-11): sky, far range and mid hills are separate pictures behind the map and
        // follow the camera at their own speeds (x, y factors); at the top-left rest position they sit as painted.
        const back = DATA.backdrop && DATA.backdrop[state.stage >= 4 ? "clean" : state.stage >= 3 ? "clear" : "polluted"];
        const PARALLAX = [ [ "sky", .08, .1 ], [ "far", .22, .3 ], [ "mid", .5, .6 ] ];
        if (state.mapOpen) {
            const sc = Math.min(342 / DATA.width, canvas.height / DATA.height), ox = (342 - DATA.width * sc) / 2;
            if (back) for (const [k] of PARALLAX) { const im = images.get(back[k]); ctx.drawImage(im, ox, 0, im.width * sc, im.height * sc); }
            ctx.drawImage(bg, ox, 0, DATA.width * sc, DATA.height * sc);
            if(freshTown){
                ctx.save();ctx.translate(ox,0);ctx.scale(sc,sc);
                paintTownSigns(ctx,freshTown);
                ctx.restore();
                ctx.fillStyle = "#efc452";
                ctx.fillRect(ox+state.x*sc-2,state.y*sc-2,4,4);
                return;
            }
            const boat=images.get(DATA.boat), river=DATA.river;
            ctx.drawImage(boat,ox+river.boatX*sc,(river.boatY+Math.round(Math.sin(state.time*1.1)*1.5))*sc,boat.width*sc,boat.height*sc);
            ctx.save();ctx.translate(ox,0);ctx.scale(sc,sc);
            drawSigns(true);ctx.restore();
            for (const p of DATA.foliage[state.stage]) ctx.drawImage(images.get(DATA.foliageSheets[state.stage]), foliageCol(p), foliageRow(p), p.w, p.h, ox + p.x * sc, p.y * sc, p.w * sc, p.h * sc);
            ctx.drawImage(images.get(DATA.front), ox, 0, DATA.width * sc, DATA.height * sc);
            ctx.fillStyle = "#efc452";
            ctx.fillRect(ox + state.x * sc - 2, state.y * sc - 2, 4, 4);
            return;
        }
        if (back && !state.inside) for (const [k, fx, fy] of PARALLAX) ctx.drawImage(images.get(back[k]), -state.camX * fx, -state.camY * fy);
        const visibleHorizon = freshTown && !state.inside && state.camY < town.summitSlice;
        if (visibleHorizon) drawTownHorizon(freshTown);
        ctx.save();
        ctx.translate(-state.camX, -state.camY);
        if (state.inside) {
            const hotel = state.indoorSite === "hotel";
            const lodging = images.get(hotel ? DATA.hotelInside : DATA.inside);
            ctx.drawImage(globalThis.workshop?.interiors?.season(hotel ? "hotel" : "autumn",lodging) || lodging,0,0);
        }
        else if (visibleHorizon) {
            ctx.drawImage(freshTown.summit,0,0);
            drawTownGround(bg);
        } else ctx.drawImage(bg,0,0);
        const shade=opts.light();
        if (state.inside) {
            const panes=DATA.officeWindows?.slice(2*state.stage,2*state.stage+2);
            if(panes?.length===2){
                ctx.drawImage(images.get(panes[0]),0,0);
                if(shade>0){
                    ctx.globalAlpha=shade;
                    ctx.drawImage(images.get(panes[1]),0,0);
                    ctx.globalAlpha=1;
                }
            }
            opts.home?.under(ctx);
        }
        if (!state.inside) {
            if(freshTown?.wind)drawTownGround(freshTown.wind);
            if(freshTown){paintTownSigns(ctx,freshTown);townWater();townShoreBirds();townBirds();drawRunwayPlane();}
            const boat=freshTown?null:drawRiver();
            if(!freshTown)drawSigns();
            if(hover?.img)drawObjectHover(ctx,hover.img,hover.spriteX,hover.spriteY);
            drawStreet(boat,freshTown);
            if(freshTown)townAutumnLeaves();
        }
        const privacy = state.service && [ "hygiene", "bladder" ].includes(state.service.need);
        if (state.inside && state.service?.need === "hygiene") {
            headCtx.clearRect(0, 0, 20, 28);
            opts.drawHero(headCtx, 10, 28, {
                ...state,
                pose: null,
                walk: false
            }, null);
            ctx.drawImage(headCanvas, 0, 0, 20, 15, 268, 26, 20, 15);
        } else if (state.inside && state.service?.need === "energy") {
            ctx.save();
            ctx.translate(42, 44);
            ctx.rotate(-Math.PI / 2);
            opts.drawHero(ctx, 0, 0, {
                ...state,
                pose: null,
                walk: false
            }, null);
            ctx.restore();
        } else if (state.inside && !privacy) opts.drawHero(ctx, state.x, state.y, state, null);
        if (state.inside) opts.home?.over(ctx);
        if(window.liweiStory) liweiStory.draw(ctx, images);
        window.liweiNeighborhood?.drawOutdoor(ctx);
        if (hover && !state.inside && !hover.npc && !hover.img) {
            ctx.fillStyle="#fae59c";
            for(let i=0;i<4;i++)ctx.fillRect(hover.x-3+i,hover.y+5+i,7-i*2,1);
        }
        ctx.restore();
        if (!state.inside) {
            if (town?.bathSteam) drawBathSteam();
            if (state.stage < 3) {
                ctx.fillStyle = "#c4c1bc";
                for (let i = 0; i < 12; i++) {
                    const x = DATA.smoke[0] - state.camX + Math.round((state.time * 5 + i * 7) % 65), y = DATA.smoke[1] - state.camY - (state.time * 2 + i * 5) % 45;
                    if (x >= 0 && x < 342 && y >= 0 && y < canvas.height) ctx.fillRect(x, y, 3 + i % 3, 1);
                }
            }
            drawPollution();
            fx.weather(ctx, weatherKind, state.time, 342, canvas.height);
        }
        const night = shade * .38;
        if (night) {
            ctx.fillStyle = `rgba(26,22,37,${night})`;
            ctx.fillRect(0, 0, 342, canvas.height);
        }
        if (freshTown && !state.inside) drawTownLamps(shade);
        if (state.door) {
            const alpha = Math.sin(Math.min(1, state.door.elapsed / .65) * Math.PI);
            ctx.fillStyle = `rgba(38,42,54,${alpha})`;
            ctx.fillRect(0, 0, 342, canvas.height);
        }
        if (state.service) {
            ctx.fillStyle = "#262a36";
            ctx.fillRect(99, canvas.height - 6, 144, 5);
            ctx.fillStyle = "#a7cd6b";
            const v = opts.needs()[state.service.need];
            ctx.fillRect(101, canvas.height - 4, Math.round(140 * v / 100), 2);
        }
    }
    function hit(x, y) {
        if (state.inside && opts.home?.residentHit?.(x,y)) return {id:"jian",name:"阿简",npc:true,x:state.resident.x,y:108};
        if (state.inside && opts.home) return opts.home.hit(x,y);
        if (state.inside) return indoorSpots.find(p => x >= p.rect[0] && y >= p.rect[1] && x < p.rect[0] + p.rect[2] && y < p.rect[1] + p.rect[3]);
        if(town) {
            const frame=townFrame();
            if(!frame.atlas)return null;
            const npc=sceneTargetAt(streetLayers.filter(layer=>layer.npc||layer.vendor),x,y);
            const personHit=()=>npc.vendor ? landmark(npc.vendor) : {...npc.npc,npc:true};
            const sprite=sceneTargetAt(landmarkTargets,x,y)?.landmark;
            const place=sprite || DATA.landmarks.find(p=>p.layer==null &&
                !landmarksWithSprites.some(mark=>mark.id===p.id) && x>=p.rect[0] && y>=p.rect[1] &&
                x<p.rect[0]+p.rect[2] && y<p.rect[1]+p.rect[3]);
            for(let i=townLayers.length-1;i>=0;i--) {
                const {entry:[l,t,r,b,depth],id}=townLayers[i];
                if(npc && depth<=npc.depth)return personHit();
                if(x<l||y<t||x>=r||y>=b)continue;
                if(place && y>=depth)return place;
                const mask=townMask(frame,id);
                if(!sceneTargetAt([mask],x,y))continue;
                const building=DATA.landmarks.find(p=>p.layer===id);
                return building ? {...building,img:mask.img,spriteX:mask.x,spriteY:mask.y} : place;
            }
            if(npc)return personHit();
            return place||null;
        }
        const target=sceneTargetAt(streetLayers.filter(layer=>(layer.alpha??1)>.6),x,y);
        if(target?.npc)return {...target.npc,npc:true};
        if(target)return null;
        const model=sceneTargetAt(landmarkTargets,x,y);
        if(model)return model.landmark;
        return DATA.landmarks.find(p => !landmarksWithSprites.some(mark=>mark.id===p.id) && (p.id !== "lookout" || (Math.abs(x-p.x)<18 && y<=p.y && y>=p.y-28)) && x >= p.rect[0] && y >= p.rect[1] && x < p.rect[0] + p.rect[2] && y < p.rect[1] + p.rect[3]);
    }
    function pickNpc(n) {
        if(window.liweiStory?.active)return;
        playerInput();
        state.service = state.pose = null;
        clearKeys();
        approachNpc(n);
    }
    function approachNpc(n) {
        const goal = {id: "npc:" + n.id, person:n.local!=null?n:null, storyWalk: !!(window.liweiStory && n.mark)};
        if (goal.storyWalk && navigation) {
            const route = plan(n.x, n.y);
            let previous = state, length = 0;
            for (const step of route) {
                length += dist(previous, step);
                previous = step;
            }
            if (dist(previous, n) <= 3 && length <= 24) {
                clearRoute();
                converse(n.id);
                return;
            }
        }
        if (!goTo(n.x + (state.x < n.x ? -18 : 18), n.y, goal) && goal.storyWalk)
            goTo(n.x, n.y, goal);
    }
    function pick(x, y) {
        if (window.liweiStory?.active) return;
        playerInput();
        state.service = state.pose = null;
        clearKeys();
        if (state.mapOpen) {
            const sc = Math.min(342 / DATA.width, canvas.height / DATA.height), ox = (342 - DATA.width * sc) / 2;
            x = (x - ox) / sc;
            y /= sc;
            state.mapOpen = false;
            const p = nearest(x, y);
            if(town && p.d>13){opts.hint(liweiLabel("点地图上的灰色街道或栈桥"));return;}
            goTo(p.x, p.y);
            return;
        }
        if(privateOffice(x,y)) {
            window.liweiStory?.eventNotice(liweiLabel("这是阿简自己的屋子，别往里进了。"));
            return;
        }
        const p = hit(x, y);
        if (p) {
            if (state.inside) {
                if(p.npc)window.liweiStory.meet("jian",true); else if (p.id === "exit") leave(); else if (opts.home) opts.home.click(p.id); else goTo(p.x, p.y, {
                    id: "inside_service",
                    need: p.need
                });
            } else if (p.npc) approachNpc(p); else visit(p.id);
            return;
        }
        const dest = nearest(x, y);
        if (dest.d > (navigation&&!state.inside ? 13 : 36)) {
            opts.hint(liweiLabel(town&&!state.inside ? "点街道或栈桥就能走过去" : "沿石阶或街道走吧，楼梯口可以上下换层"));
            return;
        }
        close();
        goTo(dest.x, dest.y);
    }
    function hoverAt(x, y) {
        hover = hit(x, y);
        updateHoverSign();
        return hover;
    }
    function updateHoverSign() {
        const name=hover?.name || "";
        // Local pedestrians can have player-provided names. Only translate the fixed cast.
        if(hover?.npc && hover.local!=null)canvas.title=name;
        else if(hover?.npc && /^广场居民\d+$/.test(name) && buddyI18n.locale==='en')canvas.title=liweiLabel("广场居民");
        else canvas.title=liweiLabel(name);
    }
    window.addEventListener("buddy:language",()=>{
        if(!opts.active() || !hover)return;
        updateHoverSign();
        opts.view.title=canvas.title;
    });
    function updateStatus() {
        const homeLabel = liweiLabel(lodging() === "hotel" ? "回山城旅馆" : "侦探事务所");
        if (homeButton.textContent !== homeLabel) homeButton.textContent = homeLabel;
        root.querySelector("[data-status]").textContent = state.service ? liweiLabel({
            hunger: "正在吃饭",
            energy: "正在睡觉",
            hygiene: "正在洗漱",
            bladder: "正在使用卫生间",
            social: "正在聊天",
            fun: "正在休息"
        }[state.service.need]) + " · " + Math.round(opts.needs()[state.service.need]) + "%" : state.inside ? liweiText("indoor", {place: liweiLabel(indoors().name)}) : objective();
    }
    function tick(dt, realDt = dt) {
        if (!state.loaded) return;
        frameDt = state.paused ? 0 : realDt;
        if (!state.paused) {
            state.time += realDt;
            if (!state.inside && !state.mapOpen && !state.door && !dialog && modal.hidden && !state.goal?.person && !window.liweiStory?.locked()) state.streetTime += realDt;
            advanceDoor(realDt);
            if (state.inside) opts.home?.tickResident(dt);
            move(dt);
            if (canPlan() && !state.service && !state.inside && opts.now() >= state.autoAt) {
                state.autoAt = opts.now() + 35 + Math.random() * 30;
                const nearby = navigation ? navigation.nearby(state) : nodes.filter(n => dist(n, state) > 25 && dist(n, state) < 130);
                if (nearby.length) {
                    const p = nearby[Math.floor(Math.random() * nearby.length)];
                    goTo(p.x, p.y);
                }
            }
            camera(realDt);
        }
        draw();
        updateStatus();
    }
    function clearKeys() {
        keys.clear();
        if (state.keyboard) {
            state.keyboard = false;
            clearRoute();
        }
    }
    function reset() {
        close();
        clearRoute();
        state.inside = false;
        state.indoorSite = "detective_home";
        state.door = null;
        state.service = null;
        state.pose = null;
        state.mapOpen = false;
        state.x = landmark("airstrip").x;
        state.y = landmark("airstrip").y;
        syncHeight();
        snapCamera();
        state.autoAt = opts.now() + 30;
    }
    function restore() {
        if(privateOffice(state.x,state.y)){
            state.x=222;state.y=108;state.service=state.pose=null;state.homeSpot=null;
            clearRoute();
        }
        close();
        state.keyboard = false;
        state.door = null;
        state.mapOpen = false;
        if (!landmark(state.indoorSite) || state.indoorSite !== lodging()) state.indoorSite = "detective_home";
        state.quest = clamp(Math.floor(state.quest) || 0, 0, 6);
        state.stage = clamp(Math.floor(state.stage) || 0, 0, 4);
        state.flags ||= {};
        delete state.flags.tree;
        state.found = Array.from(state.found || []);
        if (town && [5,6].includes(state.layoutVersion) && DATA.layoutVersion === 7) {
            if (!state.inside && state.target) {
                const id = state.goal?.id;
                const moved = id === "airstrip" ? id :
                    state.layoutVersion === 5 && ["hut","npc:father"].includes(id) ? "hut" : null;
                if (moved) {
                    state.route = [];
                    state.target = landmark(moved);
                }
            }
            state.layoutVersion = DATA.layoutVersion;
        }
        if (state.layoutVersion !== DATA.layoutVersion) {
            const target = state.goal?.id && landmark(state.goal.id);
            const migrateTravel=town && !state.inside && state.target && target;
            if (!town || !state.inside) {
                const spot=town && state.layoutVersion===4
                    ? town.oldLandmarks.find(p=>p.id===state.goal?.id) ||
                        town.oldLandmarks.filter(p=>landmark(p.id)).sort((a,b)=>dist(a,state)-dist(b,state))[0]
                    : null;
                const arrival=landmark(spot?.id)||landmark("airstrip");
                state.x=arrival.x;state.y=arrival.y;
                state.inside=false;
            }
            state.route=[];
            state.target=migrateTravel ? {x:target.x,y:target.y} : null;
            if (!migrateTravel) state.goal=null;
            if (!state.inside) state.service=state.pose=null;
            state.layoutVersion = DATA.layoutVersion;
        }
        state.liftY = clamp(Number(state.liftY) || DATA.lift.bottom, DATA.lift.top, DATA.lift.bottom);
        state.riding = false;
        // Older office saves may be halfway up the previous stairwell.
        if (state.inside && state.y > 50 && state.y < 108) state.x = 243;
        if (state.resident?.y > 50 && state.resident.y < 108) state.resident.x = 243;
        const p = nearest(state.x, state.y);
        state.x = p.x;
        state.y = p.y;
        syncHeight();
        snapCamera();
        if (!state.inside && state.service?.need === "hygiene") state.service = state.pose = null;
        if (!state.inside && state.goal?.need === "hygiene" && state.goal.id !== lodging()) {
            clearRoute();
            if (!window.liweiStory?.locked()) care("hygiene", true);
        }
        const toilet = town && !state.inside ? landmark("toilet") : null;
        if (toilet && state.service?.need === "bladder" && state.service.location === toilet.name && dist(state,toilet)>20) {
            state.service=state.pose=null;
            goTo(toilet.x,toilet.y,{id:"toilet",need:"bladder",automatic:true});
        }
        if (state.target) {
            const target = toilet && state.goal?.id === "toilet" ? toilet : state.route.at(-1) || state.target;
            if (privateOffice(target.x,target.y)) clearRoute();
            else {
                const goal = state.goal;
                state.route = plan(target.x, target.y);
                state.target = state.route.shift() || null;
                state.goal = goal;
            }
        }
        updateStatus();
    }
    canvas.getBoundingClientRect = () => opts.view.getBoundingClientRect();
    canvas.addEventListener("pointerdown", e => {
        const b = opts.view.getBoundingClientRect();
        pick((e.clientX - b.left) * 342 / b.width + (state.mapOpen ? 0 : state.camX), (e.clientY - b.top) * canvas.height / b.height + (state.mapOpen ? 0 : state.camY));
    });
    window.addEventListener("keydown", e => {
        if (opts.active() && e.key === "Escape" && (!modal.hidden || dialog)) {
            e.preventDefault();
            close();
            return;
        }
        if (!opts.active() || /INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName) || !modal.hidden || dialog) return;
        if ([ "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d" ].includes(e.key)) {
            e.preventDefault();
            if (window.liweiStory?.active || cardHolds()) return;
            closeRing();
            playerInput();
            if (!keys.has(e.key)) {
                clearRoute();
                state.service = null;
                state.pose = null;
                state.keyboard = true;
            }
            keys.add(e.key);
        }
    });
    window.addEventListener("keyup", e => {
        keys.delete(e.key);
        if (!keys.size && state.keyboard) {
            state.keyboard = false;
            clearRoute();
        }
    });
    window.addEventListener("blur", clearKeys);
    root.querySelector("[data-map]").onclick = () => {
        close();
        state.mapOpen = !state.mapOpen;
        clearRoute();
    };
    const homeButton = root.querySelector("[data-home]");
    homeButton.onclick = () => {
        const site = lodging();
        if (!state.inside) visit(site);
        else if (state.indoorSite !== site) leave(site);
    };
    root.querySelector("[data-goal]").onclick = () => panel("当前线索", objective(), [ [ "知道了" ] ]);
    root.querySelector("[data-exit]").onclick = opts.exit;
    let loadError = null;
    // The current town paints its signs into the map. Legacy signs can use the system font.
    if (DATA.signs.length && typeof FontFace === "function") {
        const signFont = new FontFace("Buddy Autumn Signs", 'url("'+DATA.signFont+'")');
        signFont.load().then(face=>document.fonts.add(face)).catch(error=>console.warn("栗尾市招牌字体加载失败",error));
    }
    const assets = town ? [town.signs.src,DATA.inside,DATA.hotelInside,town.runway.plane,...DATA.officeWindows,...DATA.npcs.flat()]
        : [DATA.chestnutIcon,...DATA.scenes,...Object.values(DATA.backdrop||{}).flatMap(b=>Object.values(b)),DATA.front,DATA.inside,
           ...(DATA.officeWindows||[]),DATA.boat,...DATA.npcs.flat(),...DATA.foreground.map(p=>p.img),...DATA.foliageSheets];
    Promise.all([town&&loadTown('polluted').pending,...assets.map(load),
                 ...landmarkTargets.map(({img}, index)=>imageReady(img, `地标 ${index + 1}`))]).then(() => {
        state.loaded = true;
        if (opts.active()) draw();
        updateStatus();
    }).catch(e => {
        loadError = e;
        console.error(e);
        if (typeof TAURI !== "undefined" && TAURI)
            TAURI.core.invoke("log_js", {message: String(e)}).catch(() => {});
    });
    return {
        panel, talk, enter, clearRoute, canPlan, playerInput,
        root: root,
        canvas: canvas,
        renderCanvas: renderCanvas,
        state: state,
        modal: modal,
        speech: speech,
        DATA: DATA,
        get loadError() { return loadError; },
        foregroundAlpha: foregroundAlpha,
        nodes: nodes,
        edges: edges,
        npcRows: npcRows,
        syncHeight,
        snapCamera,
        townVariant: town ? townVariant : null,
        drawnTown: () => town ? drawnTown : null,
        goTo: goTo,
        visit: visit,
        interact: interact,
        converse: converse,
        care: care,
        lodging,
        stepNeeds: stepNeeds,
        close: close,
        talk: talk,
        plan: plan,
        nearest: nearest,
        pick: pick,
        hit: hit,
        hover: hoverAt,
        tick: tick,
        draw: draw,
        reset: reset,
        restore: restore,
        leave: leave,
        clearKeys: clearKeys,
        setResolution: r => resolution = Math.max(1, r),
        setWeather: kind => weatherKind = kind,
        get modalOpen() {
            return !modal.hidden || speech.open;
        },
        objective: objective
    };
}
