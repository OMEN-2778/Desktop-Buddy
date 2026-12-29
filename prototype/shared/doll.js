// ================================================================ Buddy paper doll
// Shared by the dressing room page (prototype/creator) and the house demo
// (prototype/demo); tools/make_creator.py pastes it into both. DATA comes from
// make_creator.doll_data(): role maps per layer key + option tables.
//
// A look is plain data:
//   { name, gender, style, eyes, topStyle, bottomStyle, socks, acc: [..],
//     hair, skin, top, bottom, sock, eye }        <- the last six are colors
// layerKeys() must build the same keys as Doll.layers() in art/src/concept/doll.py.
function BuddyDoll(DATA) {
  const ROLES = ["hair", "skin", "top", "bottom", "eye", "sock"];
  const DW = DATA.W, DH = DATA.H;

  // ---------------------------------------------------------- color ramps
  // Mirror of tools/pixelkit/palette.py ramp_from(): one picked color -> 5 shades,
  // shadows drift cool (skin: toward red), highlights drift warm.
  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function rgbToHex(r, g, b) { return "#" + [r, g, b].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); }
  function rgbToHsv(r, g, b) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) { if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    return [h, max ? d / max : 0, max];
  }
  function hsvToRgb(h, s, v) {
    const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return [r + m, g + m, b + m];
  }
  function toward(h, t, a) { const d = (((t - h + 180) % 360) + 360) % 360 - 180; return (h + Math.max(-a, Math.min(a, d)) + 360) % 360; }
  const rampCache = new Map();
  function rampFrom(base, skin = false) {
    const key = base + (skin ? "s" : "c");
    if (rampCache.has(key)) return rampCache.get(key);
    const R = DATA.ramp, steps = skin ? R.skin : R.cloth, sh = skin ? R.skinShadowHue : R.shadowHue;
    const [h, s, v] = rgbToHsv(...hexToRgb(base));
    const out = steps.map(([dv, fs, dh]) => {
      let hh = h, ss = s, vv = v;
      if (dv < 0) { hh = toward(h, sh, dh); ss = Math.min(1, s * fs + 0.06); vv = v * (1 + dv); }
      else if (dv > 0) { hh = toward(h, R.lightHue, dh); ss = s * fs; vv = Math.min(1, v + (1 - v) * dv * (0.4 + 0.6 * v)); }
      return rgbToHex(...hsvToRgb(hh, ss, vv));
    });
    rampCache.set(key, out);
    return out;
  }
  function rampsOf(look) {
    const r = {};
    for (const role of ROLES) r[role] = rampFrom(look[role], role === "skin");
    return r;
  }

  // ---------------------------------------------------------- looks
  const PRESETS = {
    f: { gender: "f", style: "long", eyes: "round", topStyle: "sweater", bottomStyle: "pleated", socks: "short", acc: ["bow"],
         hair: "#433a54", skin: "#f6c39c", top: "#b94b4b", bottom: "#46619e", sock: "#e8e6ef", eye: "#46619e" },
    m: { gender: "m", style: "messy", eyes: "bean", topStyle: "jacket", bottomStyle: "jeans", socks: "short", acc: [],
         hair: "#7c4734", skin: "#f6c39c", top: "#447840", bottom: "#46619e", sock: "#e8e6ef", eye: "#7c4734" },
  };
  const has = (list, v) => list.some(o => o[0] === v);

  // ---------------------------------------------------------- names
  // Source names are stable. Resolve new rolls only, never reinterpret a saved
  // name or a typed nickname when the UI language changes. Pinyin uses family
  // name first, Japanese uses given name first in the English UI.
  const romanNames={
    "小桃":"Xiaotao","糯米":"Nuomi","栗子":"Lizi","小满":"Xiaoman","阿梨":"Ali",
    "七七":"Qiqi","柚子":"Youzi","年糕":"Niangao","芝麻":"Zhima","汤圆":"Tangyuan",
    "布丁":"Buding","小鹿":"Xiaolu","月月":"Yueyue","甜橙":"Tiancheng","棉花":"Mianhua",
    "小樱":"Xiaoying","小雨":"Xiaoyu","糖糖":"Tangtang","小葵":"Xiaokui","木子":"Muzi",
    "宁宁":"Ningning","小圆":"Xiaoyuan","奶糖":"Naitang","杏子":"Xingzi","桃酥":"Taosu",
    "小麦":"Xiaomai","朵朵":"Duoduo","贝贝":"Beibei","小夏":"Xiaoxia","橙子":"Chengzi",
    "豆沙":"Dousha","小月":"Xiaoyue","阿茶":"Acha","小雪":"Xiaoxue","泡芙":"Paofu",
    "果果":"Guoguo","小芋":"Xiaoyu","椰椰":"Yeye","桃子":"Taozi","小杏":"Xiaoxing",
    "糖糕":"Tanggao","泡泡":"Paopao","奶芙":"Naifu","软糖":"Ruantang","团子":"Tuanzi",
    "小椰":"Xiaoye","小铃":"Xiaoling","莓莓":"Meimei","小饼":"Xiaobing","布蕾":"Bulei",
    "花卷":"Huajuan","奶泡":"Naipao","橘子":"Juzi","小柚糖":"Xiaoyoutang","小云朵":"Xiaoyunduo",
    "阿棉":"Amian","芋圆":"Yuyuan","林知夏":"Lin Zhixia","林语桐":"Lin Yutong","林书宁":"Lin Shuning",
    "林晚晴":"Lin Wanqing","林予安":"Lin Yu'an","林星禾":"Lin Xinghe","陈知夏":"Chen Zhixia","陈语桐":"Chen Yutong",
    "陈书宁":"Chen Shuning","陈晚晴":"Chen Wanqing","陈予安":"Chen Yu'an","陈星禾":"Chen Xinghe","周知夏":"Zhou Zhixia",
    "周语桐":"Zhou Yutong","周书宁":"Zhou Shuning","周晚晴":"Zhou Wanqing","周予安":"Zhou Yu'an","周星禾":"Zhou Xinghe",
    "许知夏":"Xu Zhixia","许语桐":"Xu Yutong","许书宁":"Xu Shuning","许晚晴":"Xu Wanqing","许予安":"Xu Yu'an",
    "许星禾":"Xu Xinghe","沈知夏":"Shen Zhixia","沈语桐":"Shen Yutong","沈书宁":"Shen Shuning","沈晚晴":"Shen Wanqing",
    "沈予安":"Shen Yu'an","沈星禾":"Shen Xinghe","江知夏":"Jiang Zhixia","江语桐":"Jiang Yutong","江书宁":"Jiang Shuning",
    "江晚晴":"Jiang Wanqing","江予安":"Jiang Yu'an","江星禾":"Jiang Xinghe","顾知夏":"Gu Zhixia","顾语桐":"Gu Yutong",
    "顾书宁":"Gu Shuning","顾晚晴":"Gu Wanqing","顾予安":"Gu Yu'an","顾星禾":"Gu Xinghe","叶知夏":"Ye Zhixia",
    "叶语桐":"Ye Yutong","叶书宁":"Ye Shuning","叶晚晴":"Ye Wanqing","叶予安":"Ye Yu'an","叶星禾":"Ye Xinghe",
    "宋知夏":"Song Zhixia","宋语桐":"Song Yutong","宋书宁":"Song Shuning","宋晚晴":"Song Wanqing","宋予安":"Song Yu'an",
    "宋星禾":"Song Xinghe","苏知夏":"Su Zhixia","苏语桐":"Su Yutong","苏书宁":"Su Shuning","苏晚晴":"Su Wanqing",
    "苏予安":"Su Yu'an","苏星禾":"Su Xinghe","佐藤美咲":"Misaki Sato","铃木优奈":"Yuna Suzuki","高桥千鹤":"Chizuru Takahashi",
    "田中绘里":"Eri Tanaka","渡边琴音":"Kotone Watanabe","伊藤爱":"Ai Ito","山本纱织":"Saori Yamamoto","中村真央":"Mao Nakamura",
    "小林遥":"Haruka Kobayashi","加藤杏":"Anzu Kato","吉田凛":"Rin Yoshida","山田由衣":"Yui Yamada","佐佐木枫":"Kaede Sasaki",
    "山口葵":"Aoi Yamaguchi","松本奈奈":"Nana Matsumoto","井上诗织":"Shiori Inoue","木村玲":"Rei Kimura","林明日香":"Asuka Hayashi",
    "清水雪乃":"Yukino Shimizu","山崎惠":"Megumi Yamazaki","森彩夏":"Ayaka Mori","池田茜":"Akane Ikeda","桥本花音":"Kanon Hashimoto",
    "石川沙纪":"Saki Ishikawa","中岛咲良":"Sakura Nakajima","前田理香":"Rika Maeda","藤田美绪":"Mio Fujita","小川奈央":"Nao Ogawa",
    "冈田奏":"Kanade Okada","长谷川菫":"Sumire Hasegawa","村上结月":"Yuzuki Murakami","近藤萌":"Moe Kondo","石井穗香":"Honoka Ishii",
    "艾米":"Amy","艾玛":"Emma","奥莉维亚":"Olivia","索菲亚":"Sophia","伊莎贝拉":"Isabella",
    "米娅":"Mia","夏洛特":"Charlotte","阿米莉亚":"Amelia","哈珀":"Harper","伊芙琳":"Evelyn",
    "阿比盖尔":"Abigail","艾米莉":"Emily","伊丽莎白":"Elizabeth","艾弗里":"Avery","艾拉":"Ella",
    "斯嘉丽":"Scarlett","格蕾丝":"Grace","克洛伊":"Chloe","维多利亚":"Victoria","莱莉":"Riley",
    "阿丽娅":"Aria","莉莉":"Lily","埃莉诺":"Eleanor","汉娜":"Hannah","诺拉":"Nora",
    "佐伊":"Zoe","黑兹尔":"Hazel","奥罗拉":"Aurora","萨凡娜":"Savannah","奥黛丽":"Audrey",
    "布鲁克琳":"Brooklyn","贝拉":"Bella","克莱尔":"Claire","露西":"Lucy","安娜":"Anna",
    "卡罗琳":"Caroline","娜塔莉":"Natalie","爱丽丝":"Alice","莎拉":"Sarah","伊娃":"Eva",
    "玛雅":"Maya","艾琳":"Erin","娜奥米":"Naomi","露比":"Ruby","艾薇":"Ivy",
    "斯特拉":"Stella","薇拉":"Vera","西尔维娅":"Sylvia","阿黛尔":"Adele","罗丝":"Rose",
    "福福":"Fufu","芙芙":"Fufu","甜甜":"Tiantian","圆圆":"Yuanyuan","乐乐":"Lele",
    "萌萌":"Mengmeng","嘟嘟":"Dudu","丫丫":"Yaya","蓓蓓":"Beibei","妞妞":"Niuniu",
    "囡囡":"Nannan","苗苗":"Miaomiao","豆豆":"Doudou","菲菲":"Feifei","琪琪":"Qiqi",
    "悠悠":"Youyou","依依":"Yiyi","欢欢":"Huanhuan","晶晶":"Jingjing","美美":"Meimei",
    "心心":"Xinxin","星星":"Xingxing","笑笑":"Xiaoxiao","喵喵":"Miaomiao","啾啾":"Jiujiu",
    "咪咪":"Mimi","蜜蜜":"Mimi","桃桃":"Taotao","梨梨":"Lili","栗栗":"Lili",
    "粒粒":"Lili","软软":"Ruanruan","绵绵":"Mianmian","糯糯":"Nuonuo","呆呆":"Daidai",
    "萱萱":"Xuanxuan","茉茉":"Momo","柠柠":"Ningning","芊芊":"Qianqian","兔兔":"Tutu",
    "鹿鹿":"Lulu","雀雀":"Queque","莺莺":"Yingying","蝶蝶":"Diedie","花花":"Huahua",
    "叶叶":"Yeye","露露":"Lulu","霏霏":"Feifei","薇薇":"Weiwei","妮妮":"Nini",
    "茜茜":"Qianqian","灿灿":"Cancan","暖暖":"Nuannuan","叮叮":"Dingding","铃铃":"Lingling",
    "哒哒":"Dada","噜噜":"Lulu","乖乖":"Guaiguai","酥酥":"Susu","酱酱":"Jiangjiang",
    "芽芽":"Yaya","蕾蕾":"Leilei","蔓蔓":"Manman","柿柿":"Shishi","枣枣":"Zaozao",
    "橙橙":"Chengcheng","樱樱":"Yingying","杏杏":"Xingxing","芒芒":"Mangmang","榴榴":"Liuliu",
    "葡葡":"Pupu","菇菇":"Gugu","蒜蒜":"Suansuan","椒椒":"Jiaojiao","姜姜":"Jiangjiang",
    "糕糕":"Gaogao","饼饼":"Bingbing","粥粥":"Zhouzhou","茶茶":"Chacha","啵啵":"Bobo",
    "噗噗":"Pupu","嘻嘻":"Xixi","嘤嘤":"Yingying","蹦蹦":"Bengbeng","跳跳":"Tiaotiao",
    "晃晃":"Huanghuang","闪闪":"Shanshan","亮亮":"Liangliang","朵咪":"Duomi","咕咕":"Gugu",
    "啦啦":"Lala","嗒嗒":"Dada","喳喳":"Zhazha","叽叽":"Jiji","吱吱":"Zhizhi",
    "沫沫":"Momo","泡泡糖":"Paopaotang","珠珠":"Zhuzhu","贝壳":"Beike","莓果":"Meiguo",
    "茸茸":"Rongrong","毛毛球":"Maomaoqiu","甜丝丝":"Tiansisi","胖嘟嘟":"Pangdudu","圆滚滚":"Yuangungun",
    "软绵绵":"Ruanmianmian","毛茸茸":"Maorongrong","亮晶晶":"Liangjingjing","香喷喷":"Xiangpenpen","暖洋洋":"Nuanyangyang",
    "乐呵呵":"Lehehe","笑眯眯":"Xiaomimi","美滋滋":"Meizizi","粉嘟嘟":"Fendudu","水灵灵":"Shuilingling",
    "胖乎乎":"Panghuhu","慢吞吞":"Mantuntun","懒洋洋":"Lanyangyang","白胖胖":"Baipangpang","红彤彤":"Hongtongtong",
    "金灿灿":"Jincancan","喜洋洋":"Xiyangyang","轻飘飘":"Qingpiaopiao","热乎乎":"Rehuhu","糯叽叽":"Nuojiji",
    "晕乎乎":"Yunhuhu","圆溜溜":"Yuanliuliu","甜蜜蜜":"Tianmimi","香甜甜":"Xiangtiantian","糖豆豆":"Tangdoudou",
    "布丁丁":"Budingding","桃团团":"Taotuantuan","米粒粒":"Milili","柚宝宝":"Youbaobao","桃乐乐":"Taolele",
    "果冻冻":"Guodongdong","奶糕糕":"Naigaogao","芋泥泥":"Yunini","麻薯薯":"Mashushu","云朵朵":"Yunduoduo",
    "花卷卷":"Huajuanjuan","方糖糖":"Fangtangtang","雪球球":"Xueqiuqiu","糖霜霜":"Tangshuangshuang","蜜桃桃":"Mitaotao",
    "小饼饼":"Xiaobingbing","小酥酥":"Xiaosusu","奶昔昔":"Naixixi","栗团团":"Lituantuan","莓球球":"Meiqiuqiu",
    "王芝麻":"Wang Zhima","李饼饼":"Li Bingbing","张大花":"Zhang Dahua","赵糯米":"Zhao Nuomi","钱多多":"Qian Duoduo",
    "孙棉棉":"Sun Mianmian","周奶茶":"Zhou Naicha","吴小饭":"Wu Xiaofan","郑团子":"Zheng Tuanzi","冯布丁":"Feng Buding",
    "褚果冻":"Chu Guodong","卫甜甜":"Wei Tiantian","蒋豆花":"Jiang Douhua","韩奶昔":"Han Naixi","杨麻薯":"Yang Mashu",
    "朱珍珠":"Zhu Zhenzhu","秦小咪":"Qin Xiaomi","尤糖糖":"You Tangtang","许嘟嘟":"Xu Dudu","何泡泡":"He Paopao",
    "吕铃铛":"Lü Lingdang","施蘑菇":"Shi Mogu","孔酥酥":"Kong Susu","曹柚柚":"Cao Youyou","严芒果":"Yan Mangguo",
    "魏小喵":"Wei Xiaomiao","陶枣枣":"Tao Zaozao","姜小蒜":"Jiang Xiaosuan","戚芋头":"Qi Yutou","谢小葱":"Xie Xiaocong",
    "邹西柚":"Zou Xiyou","柏小雀":"Bai Xiaoque","窦豆奶":"Dou Dounai","章芋泥":"Zhang Yuni","葛蜜蜜":"Ge Mimi",
    "范饭饭":"Fan Fanfan","彭蓬蓬":"Peng Pengpeng","鲁卤蛋":"Lu Ludan","韦小葵":"Wei Xiaokui","史布蕾":"Shi Bulei",
    "唐糖果":"Tang Tangguo","薛雪梨":"Xue Xueli","雷小雨":"Lei Xiaoyu","贺喜喜":"He Xixi","倪妮妮":"Ni Nini",
    "罗萝卜":"Luo Luobo","郝好好":"Hao Haohao","安心心":"An Xinxin","常小鱼":"Chang Xiaoyu","于鱼鱼":"Yu Yuyu",
    "时小蜜":"Shi Xiaomi","傅芙芙":"Fu Fufu","齐七七":"Qi Qiqi","康小糖":"Kang Xiaotang","顾咕咕":"Gu Gugu",
    "孟梦梦":"Meng Mengmeng","黄小莺":"Huang Xiaoying","穆木木":"Mu Mumu","萧晓晓":"Xiao Xiaoxiao","姚瑶瑶":"Yao Yaoyao",
    "祁琪琪":"Qi Qiqi","米小米":"Mi Xiaomi","明月饼":"Ming Yuebing","戴呆呆":"Dai Daidai","庞胖胖":"Pang Pangpang",
    "熊棉花":"Xiong Mianhua","纪奇奇":"Ji Qiqi","祝福福":"Zhu Fufu","董冬冬":"Dong Dongdong","杜豆豆":"Du Doudou",
    "阮软软":"Ruan Ruanruan","季小橘":"Ji Xiaoju","贾甲甲":"Jia Jiajia","路露露":"Lu Lulu","颜甜甜":"Yan Tiantian",
    "郭果果":"Guo Guoguo","梅花花":"Mei Huahua","林小喵":"Lin Xiaomiao","钟铃铃":"Zhong Lingling","徐小咪":"Xu Xiaomi",
    "邱秋秋":"Qiu Qiuqiu","高糕糕":"Gao Gaogao","夏小瓜":"Xia Xiaogua","蔡菜菜":"Cai Caicai","田甜甜":"Tian Tiantian",
    "胡椒椒":"Hu Jiaojiao","柯可可":"Ke Keke","莫茉茉":"Mo Momo","丁叮叮":"Ding Dingding","洪红红":"Hong Honghong",
    "崔脆脆":"Cui Cuicui","程橙橙":"Cheng Chengcheng","陆鹿鹿":"Lu Lulu","焦小糖":"Jiao Xiaotang","谷粒粒":"Gu Lili",
    "刘六六":"Liu Liuliu","白糖糖":"Bai Tangtang","乔巧巧":"Qiao Qiaoqiao","温暖暖":"Wen Nuannuan","池小鱼":"Chi Xiaoyu",
    "牛奶糖":"Niu Naitang","桑葚葚":"Sang Shenren","包小饺":"Bao Xiaojiao","宁檬檬":"Ning Mengmeng","叶芽芽":"Ye Yaya",
    "龙小虾":"Long Xiaoxia","袁圆圆":"Yuan Yuanyuan","方小橙":"Fang Xiaocheng","赵宁":"Zhao Ning","吴恬":"Wu Tian",
    "唐蕊":"Tang Rui","邹敏":"Zou Min","陈禾":"Chen He","朱瑾":"Zhu Jin","蒋晴":"Jiang Qing",
    "杜婧":"Du Jing","沈遥":"Shen Yao","李姝":"Li Shu","袁茹":"Yuan Ru","秦悦":"Qin Yue",
    "韩蓓":"Han Bei","姜桐":"Jiang Tong","许妍":"Xu Yan","江蘅":"Jiang Heng","彭燕":"Peng Yan",
    "顾笙":"Gu Sheng","孙歆":"Sun Xin","夏澄":"Xia Cheng","周蔓":"Zhou Man","苏翎":"Su Ling",
    "方榕":"Fang Rong","梁沁":"Liang Qin","任素秋":"Ren Suqiu","顾闻莺":"Gu Wenying","陶映雪":"Tao Yingxue",
    "江汀兰":"Jiang Tinglan","叶南枝":"Ye Nanzhi","周雨歇":"Zhou Yuxie","白露微":"Bai Luwei","温如许":"Wen Ruxu",
    "宋宜年":"Song Yinian","唐疏影":"Tang Shuying","于静宜":"Yu Jingyi","何嘉言":"He Jiayan","姚舒宁":"Yao Shuning",
    "邓佳慧":"Deng Jiahui","马海玲":"Ma Hailing","邱慧珍":"Qiu Huizhen","尹心怡":"Yin Xinyi","梁玉兰":"Liang Yulan",
    "朱佩云":"Zhu Peiyun","贺向晴":"He Xiangqing","魏素娟":"Wei Sujuan","谭春晓":"Tan Chunxiao","黄美琪":"Huang Meiqi",
    "陈米粒":"Chen Mili","郑点点":"Zheng Diandian","宋小圆":"Song Xiaoyuan","罗铃铛":"Luo Lingdang","金果丹":"Jin Guodan",
    "方栗酥":"Fang Lisu","莫卷卷":"Mo Juanjuan","夏梨涡":"Xia Liwo","池荷包":"Chi Hebao","包月饼":"Bao Yuebing",
    "邹软糖":"Zou Ruantang","谷藤球":"Gu Tengqiu","小荔":"Xiaoli","小槐":"Xiaohuai","小芹":"Xiaoqin",
    "小椿":"Xiaochun","小橘灯":"Xiaojudeng","小瓦片":"Xiaowapian","小鸢":"Xiaoyuan","小苇":"Xiaowei",
    "小花卷":"Xiaohuajuan","小鹭":"Xiaolu","小樱饼":"Xiaoyingbing","小雀斑":"Xiaoqueban","小棠":"Xiaotang",
    "小萝":"Xiaoluo","小茶籽":"Xiaochazi","小芙":"Xiaofu","小蕙":"Xiaohui","小扣子":"Xiaokouzi",
    "小薄荷":"Xiaobohe","小布鞋":"Xiaobuxie","小麻团":"Xiaomatuan","小米穗":"Xiaomisui","小枣泥":"Xiaozaoni",
    "小满月":"Xiaomanyue","阿荞":"Aqiao","阿妤":"Ayu","阿岚":"Alan","阿瑶":"Ayao",
    "阿莲":"Alian","阿葵":"Akui","阿芮":"Arui","阿谨":"Ajin","阿姝":"Ashu",
    "阿宝珠":"Abaozhu","阿香兰":"Axianglan","阿青梅":"Aqingmei","阿晚晴":"Awanqing","阿秋水":"Aqiushui",
    "阿枝":"Azhi","阿沅":"Ayuan","阿茴":"Ahui","阿珂":"Ake","阿兰香":"Alanxiang",
    "阿秀禾":"Axiuhe","阿茜":"Aqian","阿银杏":"Ayinxing","阿沐":"Amu","阿布":"Abu",
    "土豆":"Tudou","小树":"Xiaoshu","石头":"Shitou","包子":"Baozi","阿福":"Afu",
    "冬瓜":"Donggua","小虎":"Xiaohu","卷卷":"Juanjuan","毛毛":"Maomao","大橙":"Dacheng",
    "阿柴":"Achai","豆丁":"Douding","饭团":"Fantuan","小舟":"Xiaozhou","阿星":"Axing",
    "阿辰":"Achen","林舟":"Linzhou","大可":"Dake","小野":"Xiaoye","阿川":"Achuan",
    "小松":"Xiaosong","阿森":"Asen","小北":"Xiaobei","阿哲":"Azhe","阿远":"Ayuan",
    "小岩":"Xiaoyan","南瓜":"Nangua","阿吉":"Aji","小谷":"Xiaogu","山竹":"Shanzhu",
    "阿木":"Amu","小河":"Xiaohe","阿朗":"Alang","阿洛":"Aluo","小柏":"Xiaobai",
    "阿良":"Aliang","小原":"Xiaoyuan","阿青":"Aqing","阿灿":"Acan","豆包":"Doubao",
    "阿乐":"Ale","饼干":"Binggan","阿圆":"Ayuan","毛豆":"Maodou","小可":"Xiaoke",
    "小熊":"Xiaoxiong","阿冬":"Adong","可乐":"Kele","小豆":"Xiaodou","阿栗":"Ali",
    "大福":"Dafu","阿团":"Atuan","小年糕":"Xiaoniangao","林知远":"Lin Zhiyuan","林景行":"Lin Jingxing",
    "林亦辰":"Lin Yichen","林予川":"Lin Yuchuan","林明轩":"Lin Mingxuan","林书衡":"Lin Shuheng","陈知远":"Chen Zhiyuan",
    "陈景行":"Chen Jingxing","陈亦辰":"Chen Yichen","陈予川":"Chen Yuchuan","陈明轩":"Chen Mingxuan","陈书衡":"Chen Shuheng",
    "周知远":"Zhou Zhiyuan","周景行":"Zhou Jingxing","周亦辰":"Zhou Yichen","周予川":"Zhou Yuchuan","周明轩":"Zhou Mingxuan",
    "周书衡":"Zhou Shuheng","许知远":"Xu Zhiyuan","许景行":"Xu Jingxing","许亦辰":"Xu Yichen","许予川":"Xu Yuchuan",
    "许明轩":"Xu Mingxuan","许书衡":"Xu Shuheng","沈知远":"Shen Zhiyuan","沈景行":"Shen Jingxing","沈亦辰":"Shen Yichen",
    "沈予川":"Shen Yuchuan","沈明轩":"Shen Mingxuan","沈书衡":"Shen Shuheng","江知远":"Jiang Zhiyuan","江景行":"Jiang Jingxing",
    "江亦辰":"Jiang Yichen","江予川":"Jiang Yuchuan","江明轩":"Jiang Mingxuan","江书衡":"Jiang Shuheng","顾知远":"Gu Zhiyuan",
    "顾景行":"Gu Jingxing","顾亦辰":"Gu Yichen","顾予川":"Gu Yuchuan","顾明轩":"Gu Mingxuan","顾书衡":"Gu Shuheng",
    "叶知远":"Ye Zhiyuan","叶景行":"Ye Jingxing","叶亦辰":"Ye Yichen","叶予川":"Ye Yuchuan","叶明轩":"Ye Mingxuan",
    "叶书衡":"Ye Shuheng","宋知远":"Song Zhiyuan","宋景行":"Song Jingxing","宋亦辰":"Song Yichen","宋予川":"Song Yuchuan",
    "宋明轩":"Song Mingxuan","宋书衡":"Song Shuheng","苏知远":"Su Zhiyuan","苏景行":"Su Jingxing","苏亦辰":"Su Yichen",
    "苏予川":"Su Yuchuan","苏明轩":"Su Mingxuan","苏书衡":"Su Shuheng","佐藤健":"Ken Sato","铃木大辅":"Daisuke Suzuki",
    "高桥悠真":"Yuma Takahashi","田中直树":"Naoki Tanaka","渡边翔":"Sho Watanabe","伊藤隼人":"Hayato Ito","山本诚":"Makoto Yamamoto",
    "中村武":"Takeshi Nakamura","小林拓海":"Takumi Kobayashi","加藤润":"Jun Kato","吉田雄介":"Yusuke Yoshida","山田律":"Ritsu Yamada",
    "佐佐木亮":"Ryo Sasaki","山口和也":"Kazuya Yamaguchi","松本勇":"Isamu Matsumoto","井上哲":"Satoshi Inoue","木村光":"Hikaru Kimura",
    "林一郎":"Ichiro Hayashi","清水莲":"Ren Shimizu","山崎阳介":"Yosuke Yamazaki","森龙二":"Ryuji Mori","池田宽":"Hiroshi Ikeda",
    "桥本启":"Kei Hashimoto","石川聪":"Satoshi Ishikawa","中岛司":"Tsukasa Nakajima","前田正人":"Masato Maeda","藤田悠斗":"Yuto Fujita",
    "小川航":"Wataru Ogawa","冈田博":"Hiroshi Okada","长谷川彻":"Toru Hasegawa","村上修":"Osamu Murakami","近藤彰":"Akira Kondo",
    "石井谦":"Ken Ishii","查尔斯":"Charles","亚瑟":"Arthur","奥利弗":"Oliver","诺亚":"Noah",
    "利亚姆":"Liam","伊桑":"Ethan","詹姆斯":"James","本杰明":"Benjamin","卢卡斯":"Lucas",
    "梅森":"Mason","亚历山大":"Alexander","亨利":"Henry","杰克逊":"Jackson","塞巴斯蒂安":"Sebastian",
    "艾登":"Aiden","马修":"Matthew","塞缪尔":"Samuel","大卫":"David","约瑟夫":"Joseph",
    "卡特":"Carter","欧文":"Owen","怀亚特":"Wyatt","约翰":"John","杰克":"Jack",
    "卢克":"Luke","杰登":"Jayden","迪伦":"Dylan","格雷森":"Grayson","莱维":"Levi",
    "艾萨克":"Isaac","加布里埃尔":"Gabriel","朱利安":"Julian","马特奥":"Mateo","安东尼":"Anthony",
    "里奥":"Leo","林肯":"Lincoln","约书亚":"Joshua","克里斯托弗":"Christopher","安德鲁":"Andrew",
    "西奥多":"Theodore","卡莱布":"Caleb","瑞安":"Ryan","阿舍":"Asher","内森":"Nathan",
    "托马斯":"Thomas","里昂":"Leon","阿德里安":"Adrian","埃里克":"Eric","马丁":"Martin",
    "维克托":"Victor","壮壮":"Zhuangzhuang","虎虎":"Huhu","墩墩":"Dundun","胖胖":"Pangpang",
    "憨憨":"Hanhan","球球":"Qiuqiu","蛋蛋":"Dandan","牛牛":"Niuniu","宝宝":"Baobao",
    "帅帅":"Shuaishuai","酷酷":"Kuku","冬冬":"Dongdong","东东":"Dongdong","磊磊":"Leilei",
    "鑫鑫":"Xinxin","旺旺":"Wangwang","发发":"Fafa","财财":"Caicai","喜喜":"Xixi",
    "顺顺":"Shunshun","稳稳":"Wenwen","呼呼":"Huhu","嗷嗷":"Aoao","呱呱":"Gugu",
    "哞哞":"Moumou","嘎嘎":"Gaga","咚咚":"Dongdong","咣咣":"Guangguang","哐哐":"Kuangkuang",
    "啪啪":"Papa","砰砰":"Pengpeng","当当":"Dangdang","叮当":"Dingdang","锤锤":"Chuichui",
    "棒棒":"Bangbang","铁铁":"Tietie","钢钢":"Ganggang","瓜瓜":"Guagua","薯薯":"Shushu",
    "芋芋":"Yuyu","笋笋":"Sunsun","菜菜":"Caicai","蒜头":"Suantou","葱葱":"Congcong",
    "饺饺":"Jiaojiao","包包":"Baobao","馍馍":"Momo","面面":"Mianmian","卤卤":"Lulu",
    "串串":"Chuanchuan","辣辣":"Lala","橘橘":"Juju","桔桔":"Juju","柚柚":"Youyou",
    "瓜子":"Guazi","豆芽":"Douya","熊熊":"Xiongxiong","鸭鸭":"Yaya","鹅鹅":"Ee",
    "猴猴":"Houhou","象象":"Xiangxiang","獾獾":"Huanhuan","鲸鲸":"Jingjing","虾虾":"Xiaxia",
    "蟹蟹":"Xiexie","石石":"Shishi","木木":"Mumu","森森":"Sensen","林林":"Linlin",
    "山山":"Shanshan","川川":"Chuanchuan","岩岩":"Yanyan","雷雷":"Leilei","跑跑":"Paopao",
    "滚滚":"Gungun","闹闹":"Naonao","皮皮":"Pipi","淘淘":"Taotao","毛毛虫":"Maomaochong",
    "球球蛋":"Qiuqiudan","胖墩墩":"Pangdundun","憨乎乎":"Hanhuhu","傻乎乎":"Shahuhu","黑黝黝":"Heiyouyou",
    "壮实实":"Zhuangshishi","笑哈哈":"Xiaohaha","硬邦邦":"Yingbangbang","毛刺刺":"Maocici","亮堂堂":"Liangtangtang",
    "闹哄哄":"Naohonghong","土豆豆":"Tudoudou","包子子":"Baozizi","饭团团":"Fantuantuan","馒头头":"Mantoutou",
    "锅盔盔":"Guokuikui","瓜皮皮":"Guapipi","豆包包":"Doubaobao","煎饼饼":"Jianbingbing","卤蛋蛋":"Ludandan",
    "薯条条":"Shutiaotiao","汽水水":"Qishuishui","栗子子":"Lizizi","核桃桃":"Hetaotao","锤子子":"Chuizizi",
    "石头头":"Shitoutou","木头头":"Mutoutou","虎墩墩":"Hudundun","熊大大":"Xiongdada","牛哄哄":"Niuhonghong",
    "雷公公":"Leigonggong","大块块":"Dakuaikuai","王大锤":"Wang Dachui","李铁柱":"Li Tiezhu","赵土豆":"Zhao Tudou",
    "钱满仓":"Qian Mancang","周小胖":"Zhou Xiaopang","吴大饼":"Wu Dabing","郑馒头":"Zheng Mantou","冯包子":"Feng Baozi",
    "陈饭团":"Chen Fantuan","卫煎饼":"Wei Jianbing","蒋卤蛋":"Jiang Ludan","沈锅巴":"Shen Guoba","韩大白":"Han Dabai",
    "杨二憨":"Yang Erhan","朱大肠":"Zhu Dachang","秦小虎":"Qin Xiaohu","尤油条":"You Youtiao","许大宝":"Xu Dabao",
    "何二宝":"He Erbao","吕大头":"Lü Datou","施石头":"Shi Shitou","张铁蛋":"Zhang Tiedan","孔小葱":"Kong Xiaocong",
    "曹大瓜":"Cao Dagua","严豆包":"Yan Doubao","华花卷":"Hua Huajuan","金元宝":"Jin Yuanbao","魏大熊":"Wei Daxiong",
    "陶罐罐":"Tao Guanguan","姜小辣":"Jiang Xiaola","戚大壮":"Qi Dazhuang","谢小土":"Xie Xiaotu","邹豆丁":"Zou Douding",
    "喻大鱼":"Yu Dayu","柏木头":"Bai Mutou","水饺子":"Shui Jiaozi","窦大豆":"Dou Dadou","章鱼丸":"Zhang Yuwan",
    "苏打饼":"Su Dabing","葛大爷":"Ge Daye","奚小虎":"Xi Xiaohu","范大饭":"Fan Dafan","彭大炮":"Peng Dapao",
    "鲁大卤":"Lu Dalu","马大哈":"Ma Daha","苗大壮":"Miao Dazhuang","凤小凰":"Feng Xiaohuang","花大饼":"Hua Dabing",
    "方大块":"Fang Dakuai","俞大鱼":"Yu Dayu","任大胖":"Ren Dapang","袁大头":"Yuan Datou","柳小树":"Liu Xiaoshu",
    "史大力":"Shi Dali","费大劲":"Fei Dajin","薛大瓜":"Xue Dagua","雷大锤":"Lei Dachui","贺大喜":"He Daxi",
    "倪小泥":"Ni Xiaoni","汤大圆":"Tang Dayuan","罗大萝":"Luo Daluo","毕大笔":"Bi Dabi","郝大好":"Hao Dahao",
    "安大山":"An Dashan","常大胃":"Chang Dawei","乐大头":"Yue Datou","于小鱼":"Yu Xiaoyu","时大钟":"Shi Dazhong",
    "傅大福":"Fu Dafu","皮大皮":"Pi Dapi","齐大胖":"Qi Dapang","康大壮":"Kang Dazhuang","伍大五":"Wu Dawu",
    "余大鱼":"Yu Dayu","顾大锅":"Gu Daguo","孟大猛":"Meng Dameng","黄大黄":"Huang Dahuang","穆大木":"Mu Damu",
    "萧小咕":"Xiao Xiaogu","尹大饼":"Yin Dabing","姚大摇":"Yao Dayao","邵大哨":"Shao Dashao","汪大汪":"Wang Dawang",
    "祁大棋":"Qi Daqi","毛大毛":"Mao Damao","明大亮":"Ming Daliang","计大算":"Ji Dasuan","成大橙":"Cheng Dacheng",
    "戴大呆":"Dai Dadai","宋大松":"Song Dasong","庞大胖":"Pang Dapang","熊二壮":"Xiong Erzhuang","纪大鸡":"Ji Daji",
    "舒大树":"Shu Dashu","屈大曲":"Qu Daqu","项大象":"Xiang Daxiang","董大冬":"Dong Dadong","梁大粮":"Liang Daliang",
    "杜大肚":"Du Dadu","阮大软":"Ruan Daruan","蓝大蓝":"Lan Dalan","季大鸡":"Ji Daji","麻大饼":"Ma Dabing",
    "强大壮":"Qiang Dazhuang","贾大甲":"Jia Dajia","路大路":"Lu Dalu","江大米":"Jiang Dami","童大童":"Tong Datong",
    "颜大盐":"Yan Dayan","郭大锅":"Guo Daguo","梅大眉":"Mei Damei","林大林":"Lin Dalin","钟大钟":"Zhong Dazhong",
    "徐大虚":"Xu Daxu","邱大球":"Qiu Daqiu","高大个":"Gao Dage","夏大瓜":"Xia Dagua","蔡大菜":"Cai Dacai",
    "田大田":"Tian Datian","胡大椒":"Hu Dajiao","霍大火":"Huo Dahuo","万大万":"Wan Dawan","柯大可":"Ke Dake",
    "卢大炉":"Lu Dalu","莫大莫":"Mo Damo","丁大钉":"Ding Dading","洪大红":"Hong Dahong","包大包":"Bao Dabao",
    "石大石":"Shi Dashi","崔大脆":"Cui Dacui","程大橙":"Cheng Dacheng","陆大陆":"Lu Dalu","牛大牛":"Niu Daniu",
    "侯大猴":"Hou Dahou","刘大溜":"Liu Daliu","龙大龙":"Long Dalong","白大白":"Bai Dabai","车大车":"Che Dache",
    "谷大谷":"Gu Dagu","熊大棉":"Xiong Damian","谢骏":"Xie Jun","吴岳":"Wu Yue","蔡衡":"Cai Heng",
    "郑朔":"Zheng Shuo","杨帆":"Yang Fan","范钧":"Fan Jun","孟潇":"Meng Xiao","张弛":"Zhang Chi",
    "姚铮":"Yao Zheng","罗铎":"Luo Duo","陈朗":"Chen Lang","林嵩":"Lin Song","胡牧":"Hu Mu",
    "钱松":"Qian Song","曹恺":"Cao Kai","刘晏":"Liu Yan","周垣":"Zhou Yuan","邱淳":"Qiu Chun",
    "陶冶":"Tao Ye","马拓":"Ma Tuo","施越":"Shi Yue","余鸣":"Yu Ming","萧野":"Xiao Ye",
    "高嵘":"Gao Rong","何景行":"He Jingxing","沈泊川":"Shen Bochuan","姜闻溪":"Jiang Wenxi","范南舟":"Fan Nanzhou",
    "周听松":"Zhou Tingsong","陈见山":"Chen Jianshan","白砚秋":"Bai Yanqiu","许知野":"Xu Zhiye","温时雨":"Wen Shiyu",
    "秦怀朴":"Qin Huaipu","唐明澈":"Tang Mingche","顾长汀":"Gu Changting","汪建平":"Wang Jianping","刘永新":"Liu Yongxin",
    "魏国梁":"Wei Guoliang","魏志远":"Wei Zhiyuan","陆嘉树":"Lu Jiashu","彭向阳":"Peng Xiangyang","谢荣生":"Xie Rongsheng",
    "叶立诚":"Ye Licheng","林文彬":"Lin Wenbin","丁耀华":"Ding Yaohua","韩晓峰":"Han Xiaofeng","岳春雷":"Yue Chunlei",
    "王板栗":"Wang Banli","石锅巴":"Shi Guoba","伍豆角":"Wu Doujiao","陆半拍":"Lu Banpai","邹算盘":"Zou Suanpan",
    "朱墨斗":"Zhu Modou","许三筷":"Xu Sankuai","金烧麦":"Jin Shaomai","牛花生":"Niu Huasheng","何糯团":"He Nuotuan",
    "邹纸鸢":"Zou Zhiyuan","胡弯钩":"Hu Wangou","小槌":"Xiaochui","小榛":"Xiaozhen","小芦":"Xiaolu",
    "小板凳":"Xiaobandeng","小木船":"Xiaomuchuan","小山雀":"Xiaoshanque","小川":"Xiaochuan","小墨斗":"Xiaomodou",
    "小榆钱":"Xiaoyuqian","小豆丁":"Xiaodouding","小石桥":"Xiaoshiqiao","小渔":"Xiaoyu","小雁":"Xiaoyan",
    "小辙":"Xiaozhe","小砚":"Xiaoyan","小稻穗":"Xiaodaosui","小北斗":"Xiaobeidou","小锣":"Xiaoluo",
    "小麦芽":"Xiaomaiya","小船桨":"Xiaochuanjiang","小棕熊":"Xiaozongxiong","小陶罐":"Xiaotaoguan","小铜铃":"Xiaotongling",
    "小芥末":"Xiaojiemo","阿钊":"Azhao","阿峻":"Ajun","阿棣":"Adi","阿恺":"Akai",
    "阿朔":"Ashuo","阿禾生":"Ahesheng","阿树根":"Ashugen","阿榕":"Arong","阿桥":"Aqiao",
    "阿笃":"Adu","阿青川":"Aqingchuan","阿泉":"Aquan","阿澈":"Ache","阿北辰":"Abeichen",
    "阿渡":"Adu","阿晖":"Ahui","阿榛":"Azhen","阿望":"Awang","阿石头":"Ashitou",
    "阿寿安":"Ashouan","阿砚青":"Ayanqing",
  };
  const rolledNames=new Set(Object.values(romanNames));
  const rolledName=n=>globalThis.buddyI18n?.locale==='en'&&Object.hasOwn(romanNames,n)?romanNames[n]:n;
  // The short manual input limit must not truncate a generated full name.
  const NAME_DEFAULT = "Buddy", NAME_MAX = 8;
  function cleanName(s) {
    const t = String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim();
    return rolledNames.has(t)?t:Array.from(t).slice(0, NAME_MAX).join("").trim();
  }
  // 200 names per gender: nicknames, Chinese, Japanese and Western transliterations.
  const NAME_GROUPS = {
  "f": [
    [
      "小桃",
      "糯米",
      "栗子",
      "小满",
      "阿梨",
      "七七",
      "柚子",
      "年糕",
      "芝麻",
      "汤圆",
      "布丁",
      "小鹿",
      "月月",
      "甜橙",
      "棉花",
      "小樱",
      "小雨",
      "糖糖",
      "小葵",
      "木子",
      "宁宁",
      "小圆",
      "奶糖",
      "杏子",
      "桃酥",
      "小麦",
      "朵朵",
      "贝贝",
      "小夏",
      "橙子",
      "豆沙",
      "小月",
      "阿茶",
      "小雪",
      "泡芙",
      "果果",
      "小芋",
      "椰椰",
      "桃子",
      "小杏",
      "糖糕",
      "泡泡",
      "奶芙",
      "软糖",
      "团子",
      "小椰",
      "小铃",
      "莓莓",
      "小饼",
      "布蕾",
      "花卷",
      "奶泡",
      "橘子",
      "小柚糖",
      "小云朵",
      "阿棉",
      "芋圆"
    ],
    [
      "林知夏",
      "林语桐",
      "林书宁",
      "林晚晴",
      "林予安",
      "林星禾",
      "陈知夏",
      "陈语桐",
      "陈书宁",
      "陈晚晴",
      "陈予安",
      "陈星禾",
      "周知夏",
      "周语桐",
      "周书宁",
      "周晚晴",
      "周予安",
      "周星禾",
      "许知夏",
      "许语桐",
      "许书宁",
      "许晚晴",
      "许予安",
      "许星禾",
      "沈知夏",
      "沈语桐",
      "沈书宁",
      "沈晚晴",
      "沈予安",
      "沈星禾",
      "江知夏",
      "江语桐",
      "江书宁",
      "江晚晴",
      "江予安",
      "江星禾",
      "顾知夏",
      "顾语桐",
      "顾书宁",
      "顾晚晴",
      "顾予安",
      "顾星禾",
      "叶知夏",
      "叶语桐",
      "叶书宁",
      "叶晚晴",
      "叶予安",
      "叶星禾",
      "宋知夏",
      "宋语桐",
      "宋书宁",
      "宋晚晴",
      "宋予安",
      "宋星禾",
      "苏知夏",
      "苏语桐",
      "苏书宁",
      "苏晚晴",
      "苏予安",
      "苏星禾"
    ],
    [
      "佐藤美咲",
      "铃木优奈",
      "高桥千鹤",
      "田中绘里",
      "渡边琴音",
      "伊藤爱",
      "山本纱织",
      "中村真央",
      "小林遥",
      "加藤杏",
      "吉田凛",
      "山田由衣",
      "佐佐木枫",
      "山口葵",
      "松本奈奈",
      "井上诗织",
      "木村玲",
      "林明日香",
      "清水雪乃",
      "山崎惠",
      "森彩夏",
      "池田茜",
      "桥本花音",
      "石川沙纪",
      "中岛咲良",
      "前田理香",
      "藤田美绪",
      "小川奈央",
      "冈田奏",
      "长谷川菫",
      "村上结月",
      "近藤萌",
      "石井穗香"
    ],
    [
      "艾米",
      "艾玛",
      "奥莉维亚",
      "索菲亚",
      "伊莎贝拉",
      "米娅",
      "夏洛特",
      "阿米莉亚",
      "哈珀",
      "伊芙琳",
      "阿比盖尔",
      "艾米莉",
      "伊丽莎白",
      "艾弗里",
      "艾拉",
      "斯嘉丽",
      "格蕾丝",
      "克洛伊",
      "维多利亚",
      "莱莉",
      "阿丽娅",
      "莉莉",
      "埃莉诺",
      "汉娜",
      "诺拉",
      "佐伊",
      "黑兹尔",
      "奥罗拉",
      "萨凡娜",
      "奥黛丽",
      "布鲁克琳",
      "贝拉",
      "克莱尔",
      "露西",
      "安娜",
      "卡罗琳",
      "娜塔莉",
      "爱丽丝",
      "莎拉",
      "伊娃",
      "玛雅",
      "艾琳",
      "娜奥米",
      "露比",
      "艾薇",
      "斯特拉",
      "薇拉",
      "西尔维娅",
      "阿黛尔",
      "罗丝"
    ],
    [
      "福福",
      "芙芙",
      "甜甜",
      "圆圆",
      "乐乐",
      "萌萌",
      "嘟嘟",
      "丫丫",
      "蓓蓓",
      "妞妞",
      "囡囡",
      "苗苗",
      "豆豆",
      "菲菲",
      "琪琪",
      "悠悠",
      "依依",
      "欢欢",
      "晶晶",
      "美美",
      "心心",
      "星星",
      "笑笑",
      "喵喵",
      "啾啾",
      "咪咪",
      "蜜蜜",
      "桃桃",
      "梨梨",
      "栗栗",
      "粒粒",
      "软软",
      "绵绵",
      "糯糯",
      "呆呆",
      "萱萱",
      "茉茉",
      "柠柠",
      "芊芊",
      "兔兔",
      "鹿鹿",
      "雀雀",
      "莺莺",
      "蝶蝶",
      "花花",
      "叶叶",
      "露露",
      "霏霏",
      "薇薇",
      "妮妮",
      "茜茜",
      "灿灿",
      "暖暖",
      "叮叮",
      "铃铃",
      "哒哒",
      "噜噜",
      "乖乖",
      "酥酥",
      "酱酱",
      "芽芽",
      "蕾蕾",
      "蔓蔓",
      "柿柿",
      "枣枣",
      "橙橙",
      "樱樱",
      "杏杏",
      "芒芒",
      "榴榴",
      "葡葡",
      "菇菇",
      "蒜蒜",
      "椒椒",
      "姜姜",
      "糕糕",
      "饼饼",
      "粥粥",
      "茶茶",
      "啵啵",
      "噗噗",
      "嘻嘻",
      "嘤嘤",
      "蹦蹦",
      "跳跳",
      "晃晃",
      "闪闪",
      "亮亮",
      "朵咪",
      "咕咕",
      "啦啦",
      "嗒嗒",
      "喳喳",
      "叽叽",
      "吱吱",
      "沫沫",
      "泡泡糖",
      "珠珠",
      "贝壳",
      "莓果",
      "茸茸",
      "毛毛球",
      "甜丝丝",
      "胖嘟嘟",
      "圆滚滚",
      "软绵绵",
      "毛茸茸",
      "亮晶晶",
      "香喷喷",
      "暖洋洋",
      "乐呵呵",
      "笑眯眯",
      "美滋滋",
      "粉嘟嘟",
      "水灵灵",
      "胖乎乎",
      "慢吞吞",
      "懒洋洋",
      "白胖胖",
      "红彤彤",
      "金灿灿",
      "喜洋洋",
      "轻飘飘",
      "热乎乎",
      "糯叽叽",
      "晕乎乎",
      "圆溜溜",
      "甜蜜蜜",
      "香甜甜",
      "糖豆豆",
      "布丁丁",
      "桃团团",
      "米粒粒",
      "柚宝宝",
      "桃乐乐",
      "果冻冻",
      "奶糕糕",
      "芋泥泥",
      "麻薯薯",
      "云朵朵",
      "花卷卷",
      "方糖糖",
      "雪球球",
      "糖霜霜",
      "蜜桃桃",
      "小饼饼",
      "小酥酥",
      "奶昔昔",
      "栗团团",
      "莓球球",
      "王芝麻",
      "李饼饼",
      "张大花",
      "赵糯米",
      "钱多多",
      "孙棉棉",
      "周奶茶",
      "吴小饭",
      "郑团子",
      "冯布丁",
      "褚果冻",
      "卫甜甜",
      "蒋豆花",
      "韩奶昔",
      "杨麻薯",
      "朱珍珠",
      "秦小咪",
      "尤糖糖",
      "许嘟嘟",
      "何泡泡",
      "吕铃铛",
      "施蘑菇",
      "孔酥酥",
      "曹柚柚",
      "严芒果",
      "魏小喵",
      "陶枣枣",
      "姜小蒜",
      "戚芋头",
      "谢小葱",
      "邹西柚",
      "柏小雀",
      "窦豆奶",
      "章芋泥",
      "葛蜜蜜",
      "范饭饭",
      "彭蓬蓬",
      "鲁卤蛋",
      "韦小葵",
      "史布蕾",
      "唐糖果",
      "薛雪梨",
      "雷小雨",
      "贺喜喜",
      "倪妮妮",
      "罗萝卜",
      "郝好好",
      "安心心",
      "常小鱼",
      "于鱼鱼",
      "时小蜜",
      "傅芙芙",
      "齐七七",
      "康小糖",
      "顾咕咕",
      "孟梦梦",
      "黄小莺",
      "穆木木",
      "萧晓晓",
      "姚瑶瑶",
      "祁琪琪",
      "米小米",
      "明月饼",
      "戴呆呆",
      "庞胖胖",
      "熊棉花",
      "纪奇奇",
      "祝福福",
      "董冬冬",
      "杜豆豆",
      "阮软软",
      "季小橘",
      "贾甲甲",
      "路露露",
      "颜甜甜",
      "郭果果",
      "梅花花",
      "林小喵",
      "钟铃铃",
      "徐小咪",
      "邱秋秋",
      "高糕糕",
      "夏小瓜",
      "蔡菜菜",
      "田甜甜",
      "胡椒椒",
      "柯可可",
      "莫茉茉",
      "丁叮叮",
      "洪红红",
      "崔脆脆",
      "程橙橙",
      "陆鹿鹿",
      "焦小糖",
      "谷粒粒",
      "刘六六",
      "白糖糖",
      "乔巧巧",
      "温暖暖",
      "池小鱼",
      "牛奶糖",
      "桑葚葚",
      "包小饺",
      "宁檬檬",
      "叶芽芽",
      "龙小虾",
      "袁圆圆",
      "方小橙"
    ]
  ],
  "m": [
    [
      "阿布",
      "土豆",
      "小树",
      "石头",
      "包子",
      "阿福",
      "冬瓜",
      "小虎",
      "卷卷",
      "毛毛",
      "大橙",
      "阿柴",
      "豆丁",
      "饭团",
      "小舟",
      "阿星",
      "阿辰",
      "林舟",
      "大可",
      "小野",
      "阿川",
      "小松",
      "阿森",
      "小北",
      "阿哲",
      "阿远",
      "小岩",
      "南瓜",
      "阿吉",
      "小谷",
      "山竹",
      "阿木",
      "小河",
      "阿朗",
      "阿洛",
      "小柏",
      "阿良",
      "小原",
      "阿青",
      "阿灿",
      "豆包",
      "小麦",
      "阿乐",
      "饼干",
      "阿圆",
      "毛豆",
      "小可",
      "栗栗",
      "小熊",
      "汤圆",
      "阿冬",
      "可乐",
      "小豆",
      "阿栗",
      "大福",
      "阿团",
      "小年糕"
    ],
    [
      "林知远",
      "林景行",
      "林亦辰",
      "林予川",
      "林明轩",
      "林书衡",
      "陈知远",
      "陈景行",
      "陈亦辰",
      "陈予川",
      "陈明轩",
      "陈书衡",
      "周知远",
      "周景行",
      "周亦辰",
      "周予川",
      "周明轩",
      "周书衡",
      "许知远",
      "许景行",
      "许亦辰",
      "许予川",
      "许明轩",
      "许书衡",
      "沈知远",
      "沈景行",
      "沈亦辰",
      "沈予川",
      "沈明轩",
      "沈书衡",
      "江知远",
      "江景行",
      "江亦辰",
      "江予川",
      "江明轩",
      "江书衡",
      "顾知远",
      "顾景行",
      "顾亦辰",
      "顾予川",
      "顾明轩",
      "顾书衡",
      "叶知远",
      "叶景行",
      "叶亦辰",
      "叶予川",
      "叶明轩",
      "叶书衡",
      "宋知远",
      "宋景行",
      "宋亦辰",
      "宋予川",
      "宋明轩",
      "宋书衡",
      "苏知远",
      "苏景行",
      "苏亦辰",
      "苏予川",
      "苏明轩",
      "苏书衡"
    ],
    [
      "佐藤健",
      "铃木大辅",
      "高桥悠真",
      "田中直树",
      "渡边翔",
      "伊藤隼人",
      "山本诚",
      "中村武",
      "小林拓海",
      "加藤润",
      "吉田雄介",
      "山田律",
      "佐佐木亮",
      "山口和也",
      "松本勇",
      "井上哲",
      "木村光",
      "林一郎",
      "清水莲",
      "山崎阳介",
      "森龙二",
      "池田宽",
      "桥本启",
      "石川聪",
      "中岛司",
      "前田正人",
      "藤田悠斗",
      "小川航",
      "冈田博",
      "长谷川彻",
      "村上修",
      "近藤彰",
      "石井谦"
    ],
    [
      "查尔斯",
      "亚瑟",
      "奥利弗",
      "诺亚",
      "利亚姆",
      "伊桑",
      "詹姆斯",
      "本杰明",
      "卢卡斯",
      "梅森",
      "亚历山大",
      "亨利",
      "杰克逊",
      "塞巴斯蒂安",
      "艾登",
      "马修",
      "塞缪尔",
      "大卫",
      "约瑟夫",
      "卡特",
      "欧文",
      "怀亚特",
      "约翰",
      "杰克",
      "卢克",
      "杰登",
      "迪伦",
      "格雷森",
      "莱维",
      "艾萨克",
      "加布里埃尔",
      "朱利安",
      "马特奥",
      "安东尼",
      "里奥",
      "林肯",
      "约书亚",
      "克里斯托弗",
      "安德鲁",
      "西奥多",
      "卡莱布",
      "瑞安",
      "阿舍",
      "内森",
      "托马斯",
      "里昂",
      "阿德里安",
      "埃里克",
      "马丁",
      "维克托"
    ],
    [
      "壮壮",
      "虎虎",
      "墩墩",
      "胖胖",
      "憨憨",
      "球球",
      "蛋蛋",
      "豆豆",
      "牛牛",
      "宝宝",
      "乐乐",
      "欢欢",
      "帅帅",
      "酷酷",
      "冬冬",
      "东东",
      "磊磊",
      "鑫鑫",
      "旺旺",
      "发发",
      "财财",
      "福福",
      "喜喜",
      "顺顺",
      "稳稳",
      "呼呼",
      "嗷嗷",
      "呱呱",
      "哞哞",
      "嘎嘎",
      "咚咚",
      "咣咣",
      "哐哐",
      "啪啪",
      "砰砰",
      "当当",
      "叮当",
      "锤锤",
      "棒棒",
      "铁铁",
      "钢钢",
      "瓜瓜",
      "薯薯",
      "芋芋",
      "笋笋",
      "菜菜",
      "蒜头",
      "葱葱",
      "饺饺",
      "包包",
      "馍馍",
      "面面",
      "卤卤",
      "串串",
      "辣辣",
      "橘橘",
      "桔桔",
      "柚柚",
      "瓜子",
      "豆芽",
      "熊熊",
      "鸭鸭",
      "鹅鹅",
      "猴猴",
      "象象",
      "獾獾",
      "鲸鲸",
      "虾虾",
      "蟹蟹",
      "石石",
      "木木",
      "森森",
      "林林",
      "山山",
      "川川",
      "岩岩",
      "雷雷",
      "跑跑",
      "滚滚",
      "闹闹",
      "皮皮",
      "淘淘",
      "毛毛虫",
      "球球蛋",
      "胖墩墩",
      "憨乎乎",
      "傻乎乎",
      "黑黝黝",
      "壮实实",
      "笑哈哈",
      "硬邦邦",
      "毛刺刺",
      "亮堂堂",
      "闹哄哄",
      "土豆豆",
      "包子子",
      "饭团团",
      "馒头头",
      "锅盔盔",
      "瓜皮皮",
      "豆包包",
      "煎饼饼",
      "卤蛋蛋",
      "薯条条",
      "汽水水",
      "栗子子",
      "核桃桃",
      "锤子子",
      "石头头",
      "木头头",
      "虎墩墩",
      "熊大大",
      "牛哄哄",
      "雷公公",
      "大块块",
      "王大锤",
      "李铁柱",
      "赵土豆",
      "钱满仓",
      "周小胖",
      "吴大饼",
      "郑馒头",
      "冯包子",
      "陈饭团",
      "卫煎饼",
      "蒋卤蛋",
      "沈锅巴",
      "韩大白",
      "杨二憨",
      "朱大肠",
      "秦小虎",
      "尤油条",
      "许大宝",
      "何二宝",
      "吕大头",
      "施石头",
      "张铁蛋",
      "孔小葱",
      "曹大瓜",
      "严豆包",
      "华花卷",
      "金元宝",
      "魏大熊",
      "陶罐罐",
      "姜小辣",
      "戚大壮",
      "谢小土",
      "邹豆丁",
      "喻大鱼",
      "柏木头",
      "水饺子",
      "窦大豆",
      "章鱼丸",
      "苏打饼",
      "葛大爷",
      "奚小虎",
      "范大饭",
      "彭大炮",
      "鲁大卤",
      "马大哈",
      "苗大壮",
      "凤小凰",
      "花大饼",
      "方大块",
      "俞大鱼",
      "任大胖",
      "袁大头",
      "柳小树",
      "史大力",
      "费大劲",
      "薛大瓜",
      "雷大锤",
      "贺大喜",
      "倪小泥",
      "汤大圆",
      "罗大萝",
      "毕大笔",
      "郝大好",
      "安大山",
      "常大胃",
      "乐大头",
      "于小鱼",
      "时大钟",
      "傅大福",
      "皮大皮",
      "齐大胖",
      "康大壮",
      "伍大五",
      "余大鱼",
      "顾大锅",
      "孟大猛",
      "黄大黄",
      "穆大木",
      "萧小咕",
      "尹大饼",
      "姚大摇",
      "邵大哨",
      "汪大汪",
      "祁大棋",
      "毛大毛",
      "明大亮",
      "计大算",
      "成大橙",
      "戴大呆",
      "宋大松",
      "庞大胖",
      "熊二壮",
      "纪大鸡",
      "舒大树",
      "屈大曲",
      "项大象",
      "董大冬",
      "梁大粮",
      "杜大肚",
      "阮大软",
      "蓝大蓝",
      "季大鸡",
      "麻大饼",
      "强大壮",
      "贾大甲",
      "路大路",
      "江大米",
      "童大童",
      "颜大盐",
      "郭大锅",
      "梅大眉",
      "林大林",
      "钟大钟",
      "徐大虚",
      "邱大球",
      "高大个",
      "夏大瓜",
      "蔡大菜",
      "田大田",
      "胡大椒",
      "霍大火",
      "万大万",
      "柯大可",
      "卢大炉",
      "莫大莫",
      "丁大钉",
      "洪大红",
      "包大包",
      "石大石",
      "崔大脆",
      "程大橙",
      "陆大陆",
      "牛大牛",
      "侯大猴",
      "刘大溜",
      "龙大龙",
      "白大白",
      "车大车",
      "谷大谷",
      "熊大棉"
    ]
  ]
};
  // owner 2026-11-17: names repeated too often → a fifth group of cartoon / silly names (AA 福福, ABB 胖嘟嘟,
  // a real surname + a silly given name 王芝麻); keep the old groups, saves and contacts still use those names.
  // Short Chinese names: everyday, literary, playful, and familiar nicknames.
  NAME_GROUPS.f.push(...[
    "赵宁 吴恬 唐蕊 邹敏 陈禾 朱瑾 蒋晴 杜婧 沈遥 李姝 袁茹 秦悦 韩蓓 姜桐 许妍 江蘅 彭燕 顾笙 孙歆 夏澄 周蔓 苏翎 方榕 梁沁",
    "任素秋 顾闻莺 陶映雪 林晚晴 江汀兰 叶南枝 周雨歇 白露微 温如许 宋宜年 唐疏影 于静宜 何嘉言 姚舒宁 邓佳慧 马海玲 邱慧珍 尹心怡 梁玉兰 朱佩云 贺向晴 魏素娟 谭春晓 黄美琪",
    "陈米粒 郑点点 宋小圆 罗铃铛 金果丹 方栗酥 莫卷卷 夏梨涡 池荷包 包月饼 邹软糖 谷藤球",
    "小荔 小槐 小芹 小椿 小橘灯 小瓦片 小鸢 小苇 小花卷 小鹭 小樱饼 小雀斑 小棠 小萝 小茶籽 小芙 小蕙 小扣子 小薄荷 小布鞋 小麻团 小米穗 小枣泥 小满月",
    "阿荞 阿妤 阿棉 阿岚 阿瑶 阿莲 阿葵 阿芮 阿谨 阿姝 阿宝珠 阿香兰 阿青梅 阿晚晴 阿秋水 阿枝 阿沅 阿茴 阿珂 阿兰香 阿秀禾 阿茜 阿银杏 阿沐"
  ].map(row=>row.split(" ")));
  NAME_GROUPS.m.push(...[
    "谢骏 吴岳 蔡衡 郑朔 杨帆 范钧 孟潇 张弛 姚铮 罗铎 陈朗 林嵩 胡牧 钱松 曹恺 刘晏 周垣 邱淳 陶冶 马拓 施越 余鸣 萧野 高嵘",
    "何景行 沈泊川 姜闻溪 范南舟 周听松 陈见山 白砚秋 许知野 温时雨 秦怀朴 唐明澈 顾长汀 汪建平 刘永新 魏国梁 魏志远 陆嘉树 彭向阳 谢荣生 叶立诚 林文彬 丁耀华 韩晓峰 岳春雷",
    "王板栗 石锅巴 伍豆角 陆半拍 邹算盘 朱墨斗 许三筷 金烧麦 牛花生 何糯团 邹纸鸢 胡弯钩",
    "小槌 小榛 小芦 小板凳 小木船 小山雀 小川 小墨斗 小榆钱 小豆丁 小石桥 小渔 小雁 小辙 小砚 小稻穗 小北斗 小锣 小麦芽 小船桨 小棕熊 小陶罐 小铜铃 小芥末",
    "阿钊 阿峻 阿棣 阿恺 阿朔 阿禾生 阿树根 阿榕 阿桥 阿笃 阿森 阿青川 阿泉 阿澈 阿北辰 阿渡 阿晖 阿榛 阿望 阿石头 阿寿安 阿栗 阿砚青 阿团"
  ].map(row=>row.split(" ")));
  const NAMES = {f:[...new Set(NAME_GROUPS.f.flat())],m:[...new Set(NAME_GROUPS.m.flat())]};
  function nameWeight(name) {
    if (/^.大.$/u.test(name)) return 0.06;
    if (/^[小阿]/u.test(name)) return 2;
    return 1;
  }
  function drawName(pool, random = Math.random) {
    let cursor = random() * pool.reduce((total, name) => total + nameWeight(name), 0);
    for (const name of pool) {
      cursor -= nameWeight(name);
      if (cursor < 0) return name;
    }
    return pool.at(-1);
  }
  function randomName(gender, not, exclude=[]) {
    const used=new Set([not,...exclude]);
    const pool=NAMES[gender === "m" ? "m" : "f"];
    return rolledName(drawName(pool.filter(n=>!used.has(n)&&!used.has(rolledName(n)))));
  }
  const pronoun = look => (look && look.gender === "m" ? "他" : "她");
  function normalize(l) {   // fill gaps / drop unknown values (old saves, hand edits)
    const p = PRESETS[l && l.gender === "m" ? "m" : "f"], o = DATA.options;
    const out = { ...p, ...(l || {}) };
    out.name = cleanName(out.name) || NAME_DEFAULT;
    if (!has(o.style, out.style)) out.style = p.style;
    if (!has(o.eyes, out.eyes)) out.eyes = p.eyes;
    if (!has(o.top, out.topStyle)) out.topStyle = p.topStyle;
    if (!has(o.bottom, out.bottomStyle)) out.bottomStyle = p.bottomStyle;
    if (!has(o.socks, out.socks)) out.socks = p.socks;
    out.acc = [];
    for(const a of Array.isArray(l?.acc)?l.acc:p.acc){if(!has(o.acc,a)||out.acc.includes(a))continue;out.acc=toggleAcc(out.acc,a);}
    for (const r of ROLES) if (!/^#[0-9a-f]{6}$/i.test(out[r] || "")) out[r] = p[r];
    for (const r of ROLES) out[r] = out[r].toLowerCase();
    return out;
  }
  // Wear / take off an accessory. Only one pair of eyewear at a time.
  function toggleAcc(list, a) {
    if (list.includes(a)) return list.filter(x => x !== a);
    const ew = DATA.eyewear;
    return [...list.filter(x => !(ew.includes(a) && ew.includes(x)) && !((DATA.hats||[]).includes(a) && DATA.hats.includes(x))), a];
  }

  // ---------------------------------------------------------- layers
  function layerKeys(look, f) {
    const arm = f.wave !== null && f.wave !== undefined;
    const acc = new Set(look.acc);
    const keys = [];
    const add = k => { if (DATA.layers[k]) keys.push(k); };
    const pose = DATA.pose[look.bottomStyle];
    const hat = DATA.hats.some(a => acc.has(a)) ? 1 : 0;      // hair above the beanie's cuff is clipped away
    add(`back/${look.style}/${f.bob}/${f.sway % 2}/${hat}`);
    add(`base/${arm ? 1 : 0}`);
    if (look.socks !== "none") add(`socks/${look.socks}`);
    add(`shoes/${pose.shoes}`);
    add(`bottom/${look.bottomStyle}`);
    add(`top/${look.topStyle}/${arm ? 1 : 0}`);
    add(`bib/${look.bottomStyle}`);
    for (const a of DATA.bodyAcc || ["scarf"]) if (acc.has(a)) add(`acc/${a}/0`);
    add(`head/${look.style}/${f.bob}/${hat}`);
    if (!hat) add(`ahoge/${look.style}/${f.sway % 2}/${f.bob}`);
    const eyes = ["neutral","confused","unimpressed","dazed","focused","angry","embarrassed"].includes(f.expr) ? look.eyes : "-";
    const brows = look.gender === "m" && DATA.eyewear.some(a => acc.has(a)) ? 1 : 0;
    add(`face/${look.gender}/${eyes}/${f.expr}/${f.look}/${f.bob}/${brows}`);
    for (const a of DATA.headAcc) {
      if (!acc.has(a)) continue;
      // the headphone band is fitted to the hairstyle's outline (or the hat's)
      add(a === "headphones" ? `acc/headphones/${hat ? "hat" : look.style}/${f.bob}` : `acc/${a}/${f.bob}`);
    }
    if (arm) add(`arm/${DATA.sleeves[look.topStyle]}/${f.wave}`);
    return keys;
  }

  const rgbCache = new Map();
  function rgb255(hex) {
    let v = rgbCache.get(hex);
    if (!v) { v = hexToRgb(hex).map(c => Math.round(c * 255)); rgbCache.set(hex, v); }
    return v;
  }
  // Paint one role map into an RGBA buffer (w x h) at (ox, oy).
  function paintLayer(buf, w, h, layer, ox, oy, ramps) {
    if (!layer) return;
    const y0 = layer.y || 0;
    layer.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const t = row[i];
        if (t === ".") continue;
        const c = DATA.colors[t];
        const hex = typeof c === "string" ? c : ramps[c[0]][c[1]];
        const x = ox + i, y = oy + y0 + j;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const [r, g, b] = rgb255(hex), p = (y * w + x) * 4;
        buf[p] = r; buf[p + 1] = g; buf[p + 2] = b; buf[p + 3] = 255;
      }
    });
  }
  const FRAME = { expr: "neutral", look: 0, bob: 0, sway: 0, wave: null };
  // Hand-drawn pieces use the same pivot as the corresponding animated layer.
  const inkOrder=['socks','bottom','top','pin','hair','face','acc'];
  const inkOffset=(part,bob)=>['hair','face','acc'].includes(part)?bob:0;
  function paintInk(buf, look, part, pose, bob=0) {
    const piece=look.ink?.[part];
    const dots=piece?.[pose] || (pose==='back' && ['face','acc'].includes(part) ? null : piece?.front);
    if(!dots)return;
    const offset=inkOffset(part,bob);
    for(const [key,hex] of Object.entries(dots)){
      const index=Number(key)+offset*DW;
      if(!Number.isInteger(index)||index<0||index>=DW*DH||!/^#[0-9a-f]{6}$/i.test(hex))continue;
      buf.set(rgb255(hex),index*4);
      buf[index*4+3]=255;
    }
  }
  function outfit(buf,look,fr,ramps,back){
    const pose=back?'back':'front';
    const keys=back?backKeys(look,fr):layerKeys(look,fr);
    const parts={back:'hair',ahoge:'hair',socks:'socks',bottom:'bottom',bib:'bottom',top:'top',acc:'acc'};
    for(const k of keys){
      const kind=k.split('/')[0];
      const slot=kind==='acc'&&(DATA.bodyAcc||['scarf']).includes(k.split('/')[1])?'pin':parts[kind];
      const piece=look.ink?.[slot];
      if(piece?.replace && (piece[pose]||piece.front||fr.sitting&&piece.sit))continue;
      const layer=back?backLayer(k,fr.bob):DATA.layers[k];
      if(kind==='head'&&look.ink?.hair?.replace&&(look.ink.hair[pose]||look.ink.hair.front||fr.sitting&&look.ink.hair.sit)){
        const rows=layer.rows.map((row,y)=>[...row].map((t,x)=>{
          if(DATA.colors[t]?.[0]!=='hair')return t;
          const line=(layer.y||0)+y-fr.bob;
          const inset=[10,10,7,5,4,3,3,3,3,3,3,3,4,5,7][line]??10;
          if(x<inset||x>=DW-inset)return '.';
          return tokenOf['skin/'+(x===inset||x===DW-inset-1||line===2?0:x>=DW-inset-3?1:2)];
        }).join(''));
        paintLayer(buf,DW,DH,{...layer,rows},0,0,ramps);
      }else paintLayer(buf,DW,DH,layer,0,0,ramps);
    }
    for(const part of inkOrder){
      if(!fr.sitting||!look.ink[part]?.sit)paintInk(buf,look,part,pose,fr.bob);
    }
  }
  // Buddy's 20x28 RGBA pixels for a look and an animation frame.
  function pixels(look, f, ramps = rampsOf(look)) {
    const buf = new Uint8ClampedArray(DW * DH * 4);
    const fr = { ...FRAME, ...f };
    if(look.ink)outfit(buf,look,fr,ramps,false);
    else for (const k of layerKeys(look, fr)) paintLayer(buf, DW, DH, DATA.layers[k], 0, 0, ramps);
    return buf;
  }
  function sitPixels(buf, look, ramps = rampsOf(look), bob=0) {
    const out = new Uint8ClampedArray(buf.length);
    out.set(buf.subarray(0, DW * 22 * 4), DW * 2 * 4);
    paintLayer(out, DW, DH, DATA.layers[`pose/sit/${look.bottomStyle}/${look.socks}`], 0, 0, ramps);
    for(const part of inkOrder){
      const piece=look.ink?.[part];
      if(piece?.sit)paintInk(out,look,part,'sit',bob);
      else if(piece?.front){
        for(const [key,hex] of Object.entries(piece.front)){
          const i=Number(key)+inkOffset(part,bob)*DW;
          if(i>=22*DW && i<DW*DH && Number.isInteger(i) && /^#[a-f0-9]{6}$/i.test(hex)){
            out.set(rgb255(hex),i*4);
            out[i*4+3]=255;
          }
        }
      }
    }
    return out;
  }
  function emotePixels(name, ramps) {
    const L = DATA.layers["emote/" + name];
    const buf = new Uint8ClampedArray(L.w * L.h * 4);
    paintLayer(buf, L.w, L.h, L, 0, 0, ramps);
    return { buf, w: L.w, h: L.h };
  }
  function toCanvas(buf, w, h, rows = h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = rows;
    c.getContext("2d").putImageData(new ImageData(buf.slice(0, w * rows * 4), w, rows), 0, 0);
    return c;
  }
  const cheer = look => (look.gender === "f" ? "heart" : "star");

  // ---------------------------------------------------------- back view
  // Buddy seen from behind (climbing the stairs): the same layers without the
  // face, eyewear or a raised arm. The face's skin turns into the back of the
  // head (ears and the nape stay skin), prints on the top become plain cloth,
  // and long hair hangs in front of the head and shoulders instead of behind.
  const tokenOf = {};                       // "role/shade" -> the token that paints it
  for (const [t, c] of Object.entries(DATA.colors)) if (typeof c !== "string") tokenOf[c.join("/")] = t;
  const SKIN_TO_HAIR = [0, 2, 2, 2];        // skin shade -> hair shade
  const backCache = new Map();
  function backLayer(k, bob) {
    const key = k + "|" + bob;
    if (backCache.has(key)) return backCache.get(key);
    const L = DATA.layers[k];
    const swap = (row, fn) => [...row].map((t, i) => (t === "." ? t : fn(DATA.colors[t], i) || t)).join("");
    let out = L;
    if (k.startsWith("head/")) {
      const y0 = L.y || 0;
      out = { ...L, rows: L.rows.map((row, j) => y0 + j >= 14 + bob ? row
        : swap(row, (c, i) => c[0] === "skin" && i > 2 && i < DW - 3 && tokenOf["hair/" + SKIN_TO_HAIR[c[1]]])) };
    } else if (k.startsWith("back/")) {
      // hair that hung behind her is now the surface we look at: mid shade,
      // a few darker strands below the crown, dark outline kept on the edge
      const y0 = L.y || 0, at = (x, y) => (L.rows[y] && L.rows[y][x]) || ".";
      out = { ...L, rows: L.rows.map((row, j) => swap(row, (c, i) => {
        if (c[0] !== "hair") return null;
        // (a top edge that starts below the crown lies on the head: no seam there)
        const dirs = y0 + j > 4 + bob ? [[1, 0], [-1, 0], [0, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
        if (dirs.some(([dx, dy]) => at(i + dx, j + dy) === ".")) return c[1] === 0 ? null : tokenOf["hair/1"];
        return tokenOf["hair/" + (y0 + j > 12 + bob && i % 4 === 1 ? 1 : 2)];
      })) };
    } else if (k.startsWith("top/")) {
      out = { ...L, rows: L.rows.map(row => swap(row, c => typeof c === "string" && tokenOf["top/2"])) };
    }
    backCache.set(key, out);
    return out;
  }
  function backKeys(look, f) {
    const eyewear = DATA.eyewear.map(a => `acc/${a}/`);
    const keys = layerKeys(look, { ...f, wave: null, expr: "neutral" })
      .filter(k => !k.startsWith("face/") && !eyewear.some(e => k.startsWith(e)));
    const hair = keys.filter(k => k.startsWith("back/")), rest = keys.filter(k => !k.startsWith("back/"));
    let at = rest.findIndex(k => k.startsWith("head/")) + 1;
    if (rest[at] && rest[at].startsWith("ahoge/")) at++;
    rest.splice(at, 0, ...hair);
    return rest;
  }
  function pixelsBack(look, f, ramps = rampsOf(look)) {
    const buf = new Uint8ClampedArray(DW * DH * 4);
    const fr = { ...FRAME, ...f };
    if(look.ink)outfit(buf,look,fr,ramps,true);
    else for (const k of backKeys(look, fr)) paintLayer(buf, DW, DH, backLayer(k, fr.bob), 0, 0, ramps);
    return buf;
  }

  return { W: DW, H: DH, ROLES, PRESETS, NAME_DEFAULT, NAME_MAX, cleanName, randomName, drawName, rolledName, NAMES, NAME_GROUPS, pronoun, rampFrom, rampsOf, normalize, toggleAcc, layerKeys, paintLayer,
           pixels, pixelsBack, sitPixels, emotePixels, toCanvas, hexToRgb, cheer };
}
