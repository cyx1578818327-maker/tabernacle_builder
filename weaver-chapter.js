import * as T from './vendor/three.module.js';
import {verseCard} from './verse-card.js?v=2';
import {createDialogueFraming} from './dialogue-framing.js?v=1';
import {navigationWaypoint} from './camp-layout.js?v=1';
import {WEAVER_KEY,restoreWeaver,reduceWeaver,weaverStage,sampleIds,destinationIds,fieldStops} from './weaver-state.js?v=1';
import {weaverPassages,weaverEsvUrl} from './weaver-scripture.js?v=1';
import {awardWeaverStamp,WEAVER_STAMP_SVG} from './journey-collection.js?v=5';
import {mountLoom,mountSorter,reaction,stampCeremony,reflection} from './handson.js?v=7';
const adiLines={firstPass:['第一纬要从第一根经线的上面过去。看看哪根综杆会把第一根留在下面？','The first row should pass over the first warp. Which rod leaves warp 1 down?'],alternate:['和上一纬一样了！这样纬线会滑出来。换另一根综杆试试。','That matches the last row — the weft would slip out. Try the other rod.'],incomplete:['还有织物没放好呢，三块都要找到位置。','Some cloth still has no place. All three need one.'],linen:['外院的白幔是用捻的细麻做的，你再看看出27:9？','The white court hangings are fine twined linen — look again at Exodus 27:9?'],coloured:['蓝、紫、朱红的那块是院门的门帘，不是盖在帐幕上的。','The blue, purple and scarlet piece is the gate screen, not a tent covering.'],goat:['山羊毛织的那块粗一些，是盖在帐幕上的罩棚。','The coarser goat-hair cloth is the covering over the tent.'],people:['只有金银值得记下吗？经上可特别记了那些亲手纺线的妇女呢。','Only gold and silver worth remembering? Scripture names the women who spun with their own hands.']};
const swatches={linen:'repeating-linear-gradient(0deg,#f4efe2 0 3px,#e4dccb 3px 4px),repeating-linear-gradient(90deg,#f4efe2 0 3px,#ddd3bf 3px 4px)',coloured:'repeating-linear-gradient(90deg,#2f4f8f 0 6px,#5b2f6e 6px 12px,#a3262a 12px 18px,#efe9dc 18px 22px)',goat:'repeating-linear-gradient(45deg,#4a3a2e 0 3px,#5b4636 3px 6px),#4a3a2e'};
const placeArt={court:'linear-gradient(180deg,#d9c9a4 0 15%,#f4efe2 15% 85%,#b39a6c 85%)',screen:'linear-gradient(180deg,#d9c9a4 0 15%,transparent 15%),repeating-linear-gradient(90deg,#2f4f8f 0 10px,#5b2f6e 10px 20px,#a3262a 20px 30px,#efe9dc 30px 36px)',cover:'linear-gradient(170deg,#7a3f22 0 30%,#4a3a2e 30% 100%)'};
const en=()=>document.documentElement.dataset.language==='en',t=(zh,eng)=>en()?eng:zh;
const samples={linen:['白细麻','Fine linen'],coloured:['三色交织的细麻','Linen with coloured yarns'],goat:['山羊毛织物','Goat-hair cloth']};
const places={court:['外院白幔','White court hangings'],screen:['彩色院门','Coloured court screen'],cover:['主帐毛织罩棚','Goat-hair tent covering']};
const titles={intro:['一梭一线的工作','A shuttle and a thread'],samples:['近看三份样本','Inspect three samples'],read:['打开经文，自己观察','Read and observe'],weave:['试一试经纬交织','Try interlacing threads'],sort:['为三份样本核对用途','Match the samples to their uses'],field:['把样本与会幕实物对照','Compare with the Tabernacle'],return:['和亚笛说说你的发现','Talk with Adi about what you found'],done:['细心的手，愿意的心','Skilled hands, willing hearts']};
const errors={firstPass:['第一纬从第一根经线的上方开始。试过这一纬后，下一纬再换到下方。','Begin the first row over the first warp; the next row will begin under it.'],nearSample:['先走近样本架，再查看这块织物。','Approach the sample rack before examining this cloth.'],readFirst:['先看过三块样本、读过三段经文，再试织。','Inspect all three samples and read all three passages first.'],alternate:['看看上一纬从哪一面开始。相邻两纬要上下交替，才能把经线交织起来。','Look at the previous row. Adjacent wefts alternate over and under the first warp.'],weaveFirst:['先完成经纬示意，再整理用途。','Complete the interlacing demonstration first.'],incomplete:['还有样本未安排用途。三个位置都可以修改。','Some samples still need a destination. You can revise every choice.'],linen:['再看出27:9：外院的普通帷子使用捻的细麻。','Revisit Exodus 27:9: the ordinary court hangings use fine twined linen.'],coloured:['再比较出27:16与26:7：彩色院门与毛织罩棚不是同一构件。','Compare Exodus 27:16 and 26:7: the coloured screen and goat-hair covering are different elements.'],goat:['山羊毛织物属于帐幕上的罩棚；外侧皮盖又是另外的层次。','Goat-hair cloth forms the covering over the Tabernacle; the outer skins are separate layers.'],sortFirst:['请先核对样本的用途。','Check the sample assignments first.'],nearObject:['请按方向提示走近这一处，再主动查看。','Follow the direction guide and approach this object before examining it.'],observeFirst:['还有会幕实物没有查看，请先完成三处对照。','Complete all three comparisons with the actual structure first.'],nearAdi:['回到亚笛身边，再当面分享。','Return to Adi to share your findings.'],people:['请再读出35:25–26。经文记下了妇女的技艺和甘心参与。','Read Exodus 35:25–26 again: the passage records women’s skilled and willing participation.'],explainFirst:['先把发现告诉亚笛，再收好纪念。','Share your findings with Adi before receiving the keepsake.']};
export function createWeaverChapter({scene,canvas,camera,workshop,player,getNpc,enterWalk,closeNpc,onComplete,onCollection,onNextChapter,revealCover=()=>{},floor=()=>0,isWalking=()=>true}){
 let state;try{state=restoreWeaver(JSON.parse(localStorage.getItem(WEAVER_KEY)||'{}'));}catch{state=restoreWeaver();}
 let justDone=false,active=false,view=null,backView=null,passage='court',selectedSample='linen',fieldTarget='court',feedback=null,focusBefore=null,reported=false;
 const framing=createDialogueFraming(camera),main=document.querySelector('main');
 const panel=document.createElement('section');panel.className='pilot-panel weaver-panel';panel.hidden=true;panel.dataset.localeIgnore='';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','weaver-title');main.append(panel);
 const hud=document.createElement('aside');hud.className='pilot-hud weaver-hud';hud.hidden=true;hud.dataset.localeIgnore='';main.append(hud);
 const trigger=document.createElement('button');trigger.className='pilot-trigger weaver-trigger';trigger.hidden=true;trigger.dataset.localeIgnore='';main.append(trigger);
 const marker=new T.Mesh(new T.RingGeometry(.23,.27,36),new T.MeshBasicMaterial({color:0xc9b392,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.visible=false;scene.add(marker);
 const distance=p=>Math.hypot(player().x-p.x,player().z-p.z);
 const nearAdi=()=>true;
 function node(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
 function button(zh,eng,fn,primary=false){const b=node('button',t(zh,eng),primary?'pilot-primary':'');b.type='button';b.onclick=fn;return b;}
 function text(zh,eng){panel.append(node('p',t(zh,eng)));}
 function actions(...buttons){const r=node('div',null,'pilot-actions');r.append(...buttons);panel.append(r);}
 function save(){try{localStorage.setItem(WEAVER_KEY,JSON.stringify(state));}catch{}}
 function sync(){workshop.setAssigned(state.assignments);if(state.done){awardWeaverStamp(localStorage,true);if(!reported){reported=true;onComplete?.();}}}
 function emit(e){const result=reduceWeaver(state,e);state=result.state;feedback=result.error;
  // Smoother flow: Scripture is read inside the steps, and the comparison walk is folded into the sort.
  if(state.started)for(const id of ['court','cover','people'])state=reduceWeaver(state,{type:'READ',id}).state;
  if(!result.error&&e.type==='CONFIRM')for(const id of destinationIds)state=reduceWeaver(state,{type:'OBSERVE',id,near:true}).state;
  save();sync();return !result.error;}
 function shut(){revealCover(false);view=null;panel.hidden=true;document.body.classList.remove('pilot-modal');framing.reset();focusBefore?.focus?.();updateHud();}
 function exit(){shut();active=false;hud.hidden=trigger.hidden=true;marker.visible=false;document.body.classList.remove('pilot-active');save();}
 function open(next){closeNpc?.();focusBefore=document.activeElement;view=next;panel.hidden=false;trigger.hidden=true;document.body.classList.add('pilot-modal');render();panel.scrollTop=0;panel.querySelector('button')?.focus();}
 function start(){active=true;enterWalk?.();document.body.classList.add('pilot-active');feedback=null;open(getNpc()?weaverStage(state):'loading');updateHud();}
 function showReading(id='court'){backView=panel.hidden?null:view;passage=id;open('scripture');}
 function returnReading(mark=false){if(mark&&state.started&&!state.done)emit({type:'READ',id:passage});const previous=backView;backView=null;if(previous)open(previous);else shut();}
 function inspect(id){selectedSample=id;if(emit({type:'INSPECT',id,near:true}))open('sample');else open('samples');}
 function inspectField(id){fieldTarget=id;if(emit({type:'OBSERVE',id,near:distance(fieldStops[id])<3.3})){if(id==='cover')revealCover(true);open('field-detail');}else open('field');}
 function stepNext(){open(weaverStage(state));}
 function renderReading(){
  text('留意经文怎样区分材料、位置和参与的人。这里列的是所标节数，空缺的节数没有拼接成连续引文。','Observe the materials, locations, and people in the text. Only the numbered verses are shown; omitted verses are not presented as continuous text.');
  const tabs=node('div',null,'pilot-scripture-tabs');for(const id of ['court','cover','people']){const b=button(weaverPassages[id].zh,weaverPassages[id].en,()=>{passage=id;render();});b.setAttribute('aria-pressed',String(id===passage));tabs.append(b);}panel.append(tabs);
  const p=weaverPassages[passage];panel.append(node('h3',en()?p.en+' · ESV':p.zh+' · 和合本'));
  if(en()){const f=node('iframe');f.className='pilot-esv-reader';f.title=p.en+' — ESV';f.src=weaverEsvUrl(passage);f.referrerPolicy='strict-origin-when-cross-origin';panel.append(f);text('ESV text is provided by Crossway’s reader. If unavailable, open the source below.','ESV text is provided by Crossway’s reader. If unavailable, open the source below.');}
  else {const verses=node('div',null,'pilot-verses');for(const [n,v]of p.verses){const row=node('p');row.append(node('sup',n),node('span',v));verses.append(row);}panel.append(verses);}
  const a=node('a',t('打开经文来源','Open passage source'),'pilot-source');a.href=en()?'https://www.esv.org/'+encodeURIComponent(p.ref)+'/':'https://zh.wikisource.org/wiki/聖經_(和合本)/出埃及記';a.target='_blank';a.rel='noopener';panel.append(a);
  actions(button('已读这一段','I have read this passage',()=>returnReading(true),true),button('返回，不标记已读','Back without marking as read',()=>returnReading(false)));
 }
 function render(){
  const aux=['scripture','sample','field-detail'].includes(view);panel.replaceChildren();panel.classList.toggle('pilot-reader',view==='scripture');panel.classList.toggle('pilot-wide',['weave','sort'].includes(view));
  const h=node('header');h.append(node('small',t('织工的一梭一线','ADI · THE WEAVER')),button(aux?'返回':'暂停',aux?'Back':'Pause',()=>{if(view==='scripture')returnReading();else if(view==='sample')open('samples');else if(view==='field-detail')stepNext();else shut();}));
  const title=node('h2',view==='loading'?t('正在准备织工的故事','Preparing Adi’s story'):view==='scripture'?t('阅读经文','Read Scripture'):view==='sample'?t(...samples[selectedSample]):view==='field-detail'?t(...places[fieldTarget]):t(...titles[view]||titles[weaverStage(state)]));title.id='weaver-title';panel.append(h,title);
  if(view==='scripture'){renderReading();return;}
  if(view==='loading'){text('织工的形象还在载入，样本架已准备好了。','Adi’s figure is loading; the sample rack is ready.');actions(button('先自由探索','Explore first',exit),button('刷新重试','Reload and retry',()=>location.reload()));return;}
  const tools=node('div',null,'pilot-reading-tools');tools.append(button('阅读经文','Read Scripture',()=>showReading()),button('旅程收藏','Collection',()=>{exit();onCollection?.();}));panel.append(tools);
  if(!['intro','done'].includes(view)){const ol=node('ol',null,'pilot-progress');for(const [stage,zh,eng]of [['samples','样本','Inspect'],['weave','经纬','Interlace'],['sort','用途','Match'],['return','分享','Share']]){const li=node('li',t(zh,eng));if(stage===weaverStage(state))li.setAttribute('aria-current','step');if(stage===weaverStage(state))li.className='is-current';ol.append(li);}panel.append(ol);}
  if(view==='intro'){
   text('亚笛：“我把几份样本留在架上了。远看都是布，近看却各不一样。愿意陪我核对它们要用在哪里吗？”','Adi: “I have left three samples on the rack. They all look like cloth from a distance, but look closer. Will you help me check where each belongs?”');
   text('你会亲自查看样本、试一段经纬交织，再带着经文去看会幕。亚笛在工作区等你回来。','Inspect the samples, try interlacing threads, then compare them with the Tabernacle using Scripture. Adi will wait in his work area.');
   actions(button('一起整理样本','Let’s examine the samples',()=>{emit({type:'START'});stepNext();},true),button('先看看营地','Explore camp first',exit));
  }else if(view==='samples'){
   text('点一块织物，或用下面的按钮。三块都看一看，留意纤维、交织和收边。','Select a cloth or use the buttons below. Examine each one: its fibres, interlacing, and bound edge.');
   for(const id of ['coloured','goat','linen'])actions(button((state.inspected[id]?'已看 · ':'查看 · ')+samples[id][0],(state.inspected[id]?'Seen · ':'Inspect · ')+samples[id][1],()=>inspect(id)));
   if(sampleIds.every(id=>state.inspected[id]))actions(button('样本看清了，查阅经文','Read Scripture next',stepNext,true));
  }else if(view==='sample'){
   const observations={linen:['细麻的经纬紧密交错，纱线粗细略有变化；边缘折回并收住，不是一块光滑白板。','The linen has close interlacing, slight variations in yarn thickness, and a bound edge.'],coloured:['蓝、紫、朱红色线在交叉处交替浮沉；靠近看是纱线，退远后颜色融在一起。','Blue, purple, and scarlet yarns alternate at crossings. Close up, you can see threads; at a distance their colours blend.'],goat:['山羊毛织物的纤维更粗，表面有短小毛羽，仍然看得出经纬结构。','The goat-hair cloth has coarser fibres and short fuzz, while retaining a woven structure.']};text(...observations[selectedSample]);
   text('先记住看见的特征，再用经文核对用途。具体花纹和纱线粗细由这一场景作视觉呈现。','Remember what you can see, then check its use in Scripture. The exact pattern and yarn thickness are visual choices in this scene.');actions(Object.values(state.inspected).every(Boolean)?button('下一步：试试经纬交织','Next: try interlacing',()=>{emit({type:'READ',id:'people'});stepNext();},true):button('查看其他样本','Examine the other samples',()=>open('samples'),true));
  }else if(view==='read'){
   text('三份经文分别说到外院、主帐的材料，以及纺线的人。你可以随时回来重读。','Three readings describe the court, the Tabernacle’s layers, and the people who spun the yarn. Return to them at any time.');
   for(const id of ['court','cover','people'])actions(button((state.read[id]?'已读 · ':'阅读 · ')+weaverPassages[id].zh,(state.read[id]?'Read · ':'Open · ')+weaverPassages[id].en,()=>showReading(id)));
   if(Object.values(state.read).every(Boolean))actions(button('试试经纬交织','Try interlacing',stepNext,true));
  }else if(view==='weave'){
   verseCard(panel,weaverPassages.people,t,null,'https://www.esv.org/'+encodeURIComponent(weaverPassages.people.ref)+'/');
   text('竖着绷紧的是经线。点一根综杆，把一半经线提起来，再把梭子从中间穿过去。每一纬要和上一纬交替，布才织得牢。','The taut vertical threads are the warp. Choose a heddle rod to lift half of them, then pass the shuttle through. Each row must alternate with the last for the cloth to hold.');
   const slot=node('div',null,'pilot-react-slot');
   mountLoom(panel,{tr:t,woven:()=>state.woven,onPass:pattern=>{const ok=emit({type:'PASS',pattern});slot.replaceChildren();if(!ok&&adiLines[feedback])reaction(slot,{name:t('亚笛','Adi'),initial:t('笛','A'),mood:'worried',line:t(...adiLines[feedback]),hue:'#76598f'});else if(ok&&state.woven===4){reaction(slot,{name:t('亚笛','Adi'),initial:t('笛','A'),mood:'happy',line:t('一上一下，一下一上，布就这样立住了。你的手很稳！','Over, under, under, over — that is how cloth holds. Steady hands!'),hue:'#76598f'});const go=button('经纬交织好了，整理用途','Interlacing complete; match the uses',stepNext,true);slot.append(go);}feedback=null;return ok;}});
   panel.append(slot);if(state.woven>=4)actions(button('经纬交织好了，整理用途','Interlacing complete; match the uses',stepNext,true));
   return;
  }else if(view==='sort'){
   text('三块样本各有去处。把织物放到它在会幕上的位置；放错了可以拖回来重放。','Each sample has a place. Put each cloth where it belongs on the Tabernacle; you can drag it back and try again.');
   verseCard(panel,weaverPassages.court,t,['9','16'],'https://www.esv.org/'+encodeURIComponent(weaverPassages.court.ref)+'/');verseCard(panel,weaverPassages.cover,t,['7'],'https://www.esv.org/'+encodeURIComponent(weaverPassages.cover.ref)+'/');
   const slot=node('div',null,'pilot-react-slot');
   mountSorter(panel,{tr:t,items:sampleIds.map(id=>({id,label:t(...samples[id]),swatch:swatches[id]})),targets:destinationIds.map(id=>({id,label:t(...places[id]),art:placeArt[id]})),get:()=>state.assignments,assign:(id,dest)=>{emit({type:'ASSIGN',id,destination:dest});feedback=null;slot.replaceChildren();},confirmLabel:t('请亚笛核对','Ask Adi to check'),onConfirm:()=>{slot.replaceChildren();if(emit({type:'CONFIRM'})){reaction(slot,{name:t('亚笛','Adi'),initial:t('笛','A'),mood:'happy',line:t('全对了！细麻做院子的帷子，彩线做院门的帘子，山羊毛做罩棚。','All correct! Linen for the court hangings, coloured yarn for the gate screen, goat hair for the covering.'),hue:'#76598f'});slot.append(button('继续','Continue',stepNext,true));}else{reaction(slot,{name:t('亚笛','Adi'),initial:t('笛','A'),mood:'worried',line:t(...(adiLines[feedback]||errors[feedback])),hue:'#76598f'});}feedback=null;}});
   panel.append(slot);
   return;
  }else if(view==='field'){
   text('现在去会幕前核对。靠近不会自动算完成，请主动查看三处实物。查看主帐时，会暂时显露毛织罩棚，便于与你的样本对照。','Now compare with the actual structure. Approach and explicitly examine each of the three places. Examining the tent temporarily reveals its goat-hair covering for comparison with your sample.');
   for(const id of destinationIds)actions(button((state.observed[id]?'已看 · ':'前往 · ')+places[id][0],(state.observed[id]?'Seen · ':'Go to · ')+places[id][1],()=>{fieldTarget=id;shut();}));
  }else if(view==='field-detail'){
   const obs={court:['这里的普通白幔与彩色院门分开，细麻表面有细密经纬和折边。你手中的白细麻样本对应这一处。','The ordinary white hangings are distinct from the coloured gate screen. Look for the linen weave and folded hem.'],screen:['院门将蓝、紫、朱红线与细麻合在一幅织物中。经文给出材料，具体纹样仍有复原空间。','The gate screen combines blue, purple, and scarlet yarns with linen. Scripture names the materials; the exact design is reconstructed.'],cover:['显露的毛织层在皮盖里面、细麻层外面。粗纤维织物与外侧的染红公羊皮、顶盖不是同一种材料。','The revealed goat-hair cloth lies beneath the skins and outside the linen. It differs from the red ram skins and outer covering.']};text(...obs[fieldTarget]);
   actions(button('回到行走，查看下一处','Continue to the next comparison',()=>{fieldTarget=destinationIds.find(id=>!state.observed[id])||'court';shut();},true),button('查看任务进度','View task progress',stepNext));
  }else if(view==='return'){
   if(!nearAdi()){text('三处已经核对完了。回营地工作区，向亚笛分享你发现的人与手艺。','All three comparisons are complete. Return to Adi’s work area and share what you discovered about people and their skills.');actions(button('回去找亚笛','Return to Adi',shut,true));}
   else if(!state.explained){text('亚笛：“你看见了织物，也读到了纺线的人。会幕的工作里，这些人的技艺怎样参与其中？”','Adi: “You have seen the cloth and read about those who spun it. How did their skills contribute to the work?”');actions(button('妇女亲手纺线，甘心把技艺和材料带来','Women spun with skill and willingly brought their work',()=>{emit({type:'EXPLAIN',answer:'offered-skill',near:nearAdi()});render();},true),button('只有昂贵的金属才值得记下','Only expensive metals deserve to be remembered',()=>{emit({type:'EXPLAIN',answer:'wealth',near:nearAdi()});render();}));}
   else {text('亚笛：“一梭一线都有人耐心做好。谢谢你不只看颜色，也认真看见做工的人。”','Adi: “Each shuttle and thread carries patient work. Thank you for noticing the people behind the colours.”');actions(button('收好织工的纪念印章','Receive the weaver’s keepsake',()=>{if(emit({type:'FINISH',near:nearAdi()})){justDone=true;stepNext();}else render();},true));}
  }else if(view==='done'){
   const v25=weaverPassages.people.verses.find(v=>String(v[0])==='25');stampCeremony(panel,{svg:WEAVER_STAMP_SVG,title:t('获得旅程印章：经纬与巧手','Journey stamp earned: Warp, weft & skilled hands'),verse:en()?'“And every skillful woman spun with her hands…”':v25?.[1],cite:t('出埃及记 35:25 · 和合本','Exodus 35:25 · ESV'),fresh:justDone});justDone=false;
   reflection(panel,{tr:t,key:'tabernacle-reflect-weaver',prompt:t('经上记下了那些亲手纺线、甘心献上手艺的妇女。你手里有什么日常的技艺或劳动，可以甘心献给神？','Scripture remembers the women who spun with their own hands and willingly gave their skill. What everyday skill or work of yours could you offer to God willingly?')});
   text('亚笛：“下次看见一幅幔子，你会记得它的线、它的位置，还有那些愿意献上手艺的人。”','Adi: “The next time you see a hanging, remember its threads, its place, and those who willingly offered their skill.”');
   if(onNextChapter)actions(button('下一章：以坦的牵绳','Next: Ethan’s lead rope',()=>{exit();onNextChapter();},true));
   actions(button('打开旅程收藏册','Open journey collection',()=>{exit();onCollection?.();},true),button('继续自由探索','Continue exploring',exit),button('再读织物经文','Read the textile passages again',()=>showReading()));
  }
  if(feedback){if(adiLines[feedback]){reaction(panel,{name:t('亚笛','Adi'),initial:t('笛','A'),mood:'worried',line:t(...adiLines[feedback]),hue:'#76598f'});}else{const p=node('p',t(...errors[feedback]),'pilot-feedback');p.setAttribute('role','status');panel.append(p);}}
 }
 function destination(){const stage=weaverStage(state);if(stage==='field'){if(state.observed[fieldTarget])fieldTarget=destinationIds.find(id=>!state.observed[id])||fieldTarget;return{...fieldStops[fieldTarget],label:t(...places[fieldTarget])};}if(stage==='return')return getNpc()?{...getNpc().position,label:t('回到亚笛身边','Return to Adi')}:null;if(stage==='samples')return {...workshop.samples[selectedSample].position,label:t('前往样本架','Approach the sample rack')};return null;}
 function updateHud(){hud.hidden=!active;if(!active)return;hud.replaceChildren();hud.append(node('strong',t('织工的一梭一线','Adi’s threads')),node('span',t(...titles[weaverStage(state)])),button('继续任务','Continue task',stepNext),button('阅读经文','Read Scripture',()=>showReading()),button('退出任务','Leave task',exit));const d=destination();if(d){const nav=navigationWaypoint(player(),d);const label=node('span',null,'weaver-direction');label.dataset.direction='';hud.append(label);}}
 let lastStage=weaverStage(state),lastNear=false;
 const ray=new T.Raycaster();let press=null;
 canvas.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY];});canvas.addEventListener('pointerup',e=>{if(!active||!panel.hidden||weaverStage(state)!=='samples'||!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>6)return;const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);for(const id of sampleIds)if(ray.intersectObjects(workshop.samples[id].objects,true).length){inspect(id);break;}});
 document.addEventListener('keydown',e=>{if(panel.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(view==='scripture')returnReading();else shut();}else if(e.key==='Tab'){const all=[...panel.querySelectorAll('button,a[href],select,iframe')].filter(e=>!e.disabled),first=all[0],last=all.at(-1);if(e.shiftKey&&document.activeElement===first){last?.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first?.focus();e.preventDefault();}}else if(['KeyE','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.stopImmediatePropagation();},true);
 document.addEventListener('tabernacle-language-change',()=>{if(!panel.hidden)render();updateHud();});sync();
 return{start,exit,isActive:()=>active,isBusy:()=>!panel.hidden,state:()=>state,
  frame(){if(!active)return;const stage=weaverStage(state);if(view==='loading'&&getNpc())stepNext();if(lastStage!==stage){lastStage=stage;updateHud();}if(view==='return'&&nearAdi()!==lastNear)render();lastNear=nearAdi();
   const dest=destination();marker.visible=!!dest&&panel.hidden;if(dest){const nav=navigationWaypoint(player(),dest);marker.position.set(nav.x,floor(nav.x,nav.z)+.025,nav.z);const direction=hud.querySelector('[data-direction]');if(direction){const forward=new T.Vector3();camera.getWorldDirection(forward);const dx=nav.x-player().x,dz=nav.z-player().z,len=Math.hypot(dx,dz),dot=len?(forward.x*dx+forward.z*dz)/len:1,cross=forward.z*dx-forward.x*dz;direction.textContent=(dot>.8?'↑ ':dot<-.6?'↶ ':cross>0?'← ':'→ ')+(nav.viaGate?t('经院门通行 · ','Via the court gate · '):'')+dest.label+' · '+len.toFixed(1)+t(' 米',' m');}}
   trigger.hidden=!panel.hidden||!isWalking();if(trigger.hidden)return;
   if(stage==='samples'){const id=[...sampleIds].sort((a,b)=>distance(workshop.samples[a].position)-distance(workshop.samples[b].position)).find(id=>!state.inspected[id]&&distance(workshop.samples[id].position)<2.7);trigger.hidden=!id;if(id){trigger.textContent=t('查看样本：','Examine: ')+t(...samples[id]);trigger.onclick=()=>inspect(id);}}
   else if(stage==='field'){trigger.hidden=distance(fieldStops[fieldTarget])>=3.3;trigger.textContent=t('查看：','Examine: ')+t(...places[fieldTarget]);trigger.onclick=()=>inspectField(fieldTarget);}
   else if(stage==='return'){trigger.hidden=!nearAdi();trigger.textContent=t('向亚笛分享','Share with Adi');trigger.onclick=stepNext;}
   else trigger.hidden=true;
  },
  frameCamera(){if(panel.hidden||view==='scripture'){framing.reset();return;}if(view==='sample'){const p=workshop.samples[selectedSample].position.clone();p.y-=.48;framing.frame({position:p},1.15,canvas.clientWidth,canvas.clientHeight,panel.getBoundingClientRect());}else if(view==='field-detail'){const targets={court:[-7.2,.45,25,1.8],screen:[0,.45,25,1.8],cover:[1.3,1.8,-2.8,3.3]},[x,y,z,height]=targets[fieldTarget];framing.frame({position:new T.Vector3(x,floor(x,z)+y,z)},height,canvas.clientWidth,canvas.clientHeight,panel.getBoundingClientRect());}else if(['weave','sort','samples','read'].includes(view)){const p=workshop.samples.coloured.position.clone();p.y-=.40;framing.frame({position:p},1.6,canvas.clientWidth,canvas.clientHeight,panel.getBoundingClientRect());}else if(getNpc())framing.frame(getNpc(),1.74,canvas.clientWidth,canvas.clientHeight,panel.getBoundingClientRect());}
 };
}
