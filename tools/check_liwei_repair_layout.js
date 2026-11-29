const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require("playwright");

(async()=>{
  const b=await chromium.launch({executablePath:"/usr/bin/chromium",args:["--no-sandbox"]});
  const source=fs.readFileSync("desktop/dist/map-test/index.html");
  const cases=[
    {name:"桌面",viewport:{width:1440,height:900},deviceScaleFactor:1},
    {name:"小窗口",viewport:{width:640,height:480},deviceScaleFactor:2},
    {name:"窄屏触控",viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true},
  ];
  try {
    const checks=await Promise.allSettled(cases.filter(item=>!process.env.LIWEI_LAYOUT_CASE||item.name===process.env.LIWEI_LAYOUT_CASE).map(async({name,...options})=>{
      const page=await b.newPage({...options,reducedMotion:"reduce"});
      page.setDefaultTimeout(15000);
      const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      const mode=async locator=>options.hasTouch?locator.tap():locator.click();
      const panel=page.locator(".liwei-repair");
      const control=(label)=>panel.getByRole("button",{name:label,exact:true});
      const open=async(type,scale)=>{
        await page.evaluate(({type,scale})=>{
          setScale(scale);
          const save=snapshot(),today=springFarm.X.today(),n=save.liweiNeighborhood;
          Object.assign(n,{shopOpen:true,plays:0,playDay:today});
          save.springFarm.coins=40;
          n.orders={fixture:{id:"fixture",day:today,type,title:"试修",client:"梁阿姨",detail:"先看一眼。",coin:0,seed:912,difficulty:2}};
          n.counter.pending="fixture";
          restore(save);
          const c=seasonMapTest.state.autumn,plot=c.DATA.landmarks.find(mark=>mark.id==="repair_stall");
          Object.assign(c.state,{x:plot.x,y:plot.y,inside:false});
          c.snapCamera();c.interact(plot.id);
        },{type,scale});
        await control("接过来修").waitFor();
      };
      const inspect=async(label)=>{
        const layout=await panel.evaluate(el=>{
          const rect=el.getBoundingClientRect(), body=el.querySelector(".rw-body");
          const viewport=window.visualViewport;
          const x=viewport?.offsetLeft||0,y=viewport?.offsetTop||0,zoom=viewport?.scale||1;
          return {x:(rect.left-x)*zoom,y:(rect.top-y)*zoom,right:(rect.right-x)*zoom,bottom:(rect.bottom-y)*zoom,
            width:(viewport?.width||document.documentElement.clientWidth)*zoom,height:(viewport?.height||innerHeight)*zoom,
            horizontal:body.scrollWidth-body.clientWidth};
        });
        assert(layout.x>=-1&&layout.y>=-1&&layout.right<=layout.width+1&&layout.bottom<=layout.height+1,
          name+" "+label+" 脱离可视区 "+JSON.stringify(layout));
        assert(layout.horizontal<=2,name+" "+label+" 出现横向裁切 "+JSON.stringify(layout));
      };
      try {
        await page.route("http://repair-layout.test/**",r=>r.request().isNavigationRequest()
          ?r.fulfill({contentType:"text/html; charset=utf-8",body:source}):r.abort());
        await page.goto("http://repair-layout.test/?liwei=6&repair-test=1",{timeout:60000});
        await page.waitForFunction(()=>booted&&seasonMapTest.state.autumn.state.loaded);
        await mode(page.getByRole("button",{name:"直接测试维修台",exact:true}));
        await control("开始塔防").waitFor();
        const sizes=process.env.LIWEI_LAYOUT_SCALE ? [Number(process.env.LIWEI_LAYOUT_SCALE)] : await page.evaluate(()=>[...SCALES,"auto"]);
        for(const scale of sizes){
          for(const kind of ["defense","mines","gomoku","bike","pipes","tape","gears","conversation","cannon"]){
            await open(kind,scale);
            await inspect(scale+" "+kind+" 来客卡");
            await mode(control("接过来修"));
            await panel.locator(".rw-difficulty-stars").waitFor();
            await inspect(scale+" "+kind+" 星级");
            await panel.locator(".rw-game").waitFor();
            await inspect(scale+" "+kind+" 棋盘");
            if(kind==="defense"){
              await mode(panel.locator(".rw-board-defense button").first());
              await mode(control("接通电源"));
              await panel.locator(".rw-defense-shot").first().waitFor();
            } else if(kind==="mines"){
              const flag=control("切换插旗模式");
              const cells=panel.locator(".rw-board-mines button");
              await mode(flag);await mode(cells.nth(1));
              assert.match(await cells.nth(1).getAttribute("aria-label"),/已标记/);
              await mode(flag);await mode(cells.first());
              if(scale===25){
                const fault=await page.evaluate(()=>{
                  const pool=Array.from({length:36},(_,i)=>i).filter(i=>![0,1,6,7].includes(i));
                  return pool[liweiRepairRandom(912)(pool.length)];
                });
                await mode(cells.nth(fault));
                await control("我修不了这个").waitFor();
                await inspect("25% 失败");
                await mode(control("重新试一次"));
                await panel.locator(".rw-board-mines").waitFor();
                await mode(cells.first());await mode(cells.nth(fault));
                await mode(control("我修不了这个"));
              }
            } else if(kind==="gomoku"){
              const cell=panel.locator(".rw-board-gomoku button").last();
              await mode(cell);
              assert.match(await cell.getAttribute("aria-label"),/白子/);
            } else if(kind==="bike"){
              await mode(control("开始试转"));
              await control("校正").waitFor();
            } else if(kind==="pipes"){
              await mode(panel.locator(".rw-grid button").first());
              await mode(control("开水试流"));
            } else if(kind==="tape"){
              const next=await page.evaluate(()=>liweiRepairRandom(912)(2)?1:5);
              await mode(panel.locator(".rw-grid button").nth(next));
              assert.match(await panel.locator(".rw-grid button").nth(next).getAttribute("class"),/rw-picked/);
            } else if(kind==="gears"){
              assert.equal(await panel.locator(".rw-gear-tooth").count(),24);
              const marker=panel.locator(".rw-gear-token");
              assert.equal(await marker.count(),1);
              const tooth=await page.evaluate(()=>{
                const draw=liweiRepairRandom(912);
                let phase=[draw(8),draw(8),draw(8)],piece={gear:draw(3),tooth:draw(8)},direction=1;
                let transfer=null;
                for(let i=0;transfer===null||i<Math.max(9,transfer+2);i++){
                  if(i===0||(transfer!==null&&i%5===0))direction=draw(2)?1:-1;
                  const from=piece.gear;
                  ({phase,piece}=liweiGearStep(phase,piece,direction));
                  if(transfer===null&&piece.gear!==from)transfer=i+1;
                }
                return "第 "+(piece.gear+1)+" 个轮 "+(piece.tooth+1)+" 号齿";
              });
              await mode(control("转动齿轮"));
              assert.equal(await marker.count(),1);
              await panel.locator(".rw-gear-token-fading").waitFor();
              await marker.waitFor({state:"hidden"});
              await panel.getByText("零件停在哪一齿？",{exact:true}).waitFor();
              assert.equal(await marker.count(),0);
              await mode(control(tooth));
              await panel.getByText("修好了",{exact:true}).waitFor();
            } else if(kind==="conversation"){
              const current=()=>page.evaluate(()=>{
                const n=snapshot().liweiNeighborhood;
                return LIWEI_QUESTION_BY_ID.get(n.orders.fixture.questionId);
              });
              const question=await current();
              await mode(control(question.choices[1]));
              await panel.locator(".rw-customer-quote").getByText(question.choices[0],{exact:false}).waitFor();
              await mode(control("继续"));
              await mode(control("重新试一次"));
              await panel.locator(".rw-customer-quote").waitFor();
              const retry=await current();
              assert.notEqual(retry.id,question.id);
              assert.notEqual(retry.family,question.family);
              assert.equal(await page.evaluate(()=>snapshot().liweiNeighborhood.plays),0);
              await mode(control(retry.choices[0]));
              await panel.getByText(retry.reply,{exact:true}).waitFor();
              await mode(control("继续"));
              await panel.getByText("修好了",{exact:true}).waitFor();
            } else {
              await mode(control("启动炮台"));
              await mode(control("暂停"));
              const canvas=panel.locator(".rw-cannon-canvas");
              const image=()=>canvas.evaluate(el=>el.toDataURL());
              await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
              const paused=await image();
              await page.waitForTimeout(1100);
              assert.equal(await image(),paused);
              await mode(control("继续"));
              await page.waitForFunction(frozen=>document.querySelector(".rw-cannon-canvas").toDataURL()!==frozen,paused);
            }
          }
          await open("defense",scale);
          await mode(control("店面升级"));
          await inspect(scale+" 店面升级");
          if(!options.hasTouch)await page.mouse.move(0,0);
          assert(await panel.evaluate(el=>[...el.querySelectorAll(".rw-upgrade")].every(card=>{
            const buy=card.querySelector("button").getBoundingClientRect(), bounds=card.getBoundingClientRect();
            const divider=getComputedStyle(card.querySelector(".rw-upgrade-description")).borderTopWidth;
            return Math.abs(bounds.bottom-buy.bottom-(bounds.right-buy.right))<2&&parseFloat(divider)>0;
          })),name+" "+scale+" 升级按钮没有靠齐卡片右下角");

          await mode(panel.locator(".rw-upgrade").filter({hasText:"装饰招牌"}).getByRole("button"));
          await inspect(scale+" 支付确认");
          await mode(control("取消"));
          assert.equal(await page.evaluate(()=>springFarm.X.F.coins),40);
          await mode(panel.getByRole("button",{name:"关上维修台",exact:true}));
        }
        assert.deepEqual(errors,[]);
        console.log("PASS "+name+" · "+sizes.join(" / ")+" · 九种小游戏、来客卡和升级确认");
      } finally {
        await page.close();
      }
    }));
    const failures=checks.filter(check=>check.status==="rejected");
    for(const failure of failures)console.error(failure.reason);
    assert.equal(failures.length,0);
  } finally {
    await b.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
