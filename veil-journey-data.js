export const chapters = {
  veil: {
    title:['幔子前的等候','Waiting before the veil'],
    subtitle:['赎罪日 · 利未记 16 章','Day of Atonement · Leviticus 16'],
  },
  fulfillment: {
    title:['从重复到成全','From repetition to fulfillment'],
    subtitle:['会幕旅程终章 · 希伯来书 9–10 章','Journey finale · Hebrews 9–10'],
  },
};

export const places = {
  camp:['营地观察区','Camp observation area'],
  court:['外院与入口','Courtyard and entrance'],
  holy:['会幕 · 幔外的圣所','Tent · Holy Place outside the veil'],
  veil:['内幔','Inner veil'],
  mercy:['至圣所 · 施恩座','Most Holy Place · Mercy seat'],
  altar:['耶和华面前的坛','Altar before the LORD'],
  wilderness:['旷野 · 释放活羊','Wilderness · Live goat released'],
  outside:['营外 · 处理祭牲残余','Outside camp · Remains taken away'],
};

export const rhythms = {
  daily:{
    title:['每日','Daily'],
    note:['回想亚伦照管灯火和烧香的清晨与黄昏。来10:11也提到祭司天天事奉、反复献祭。','Recall the lamps and incense tended morning and evening. Hebrews 10:11 also describes priests serving daily and offering sacrifices repeatedly.'],
  },
  annual:{
    title:['每年','Every year'],
    note:['七月初十，大祭司按规定为祭司和百姓赎罪，洁净圣所、会幕和坛。次年再举行。','On the tenth day of the seventh month, the high priest made atonement for the priests and people and cleansed the sanctuary, tent and altar. The observance returned the next year.'],
  },
  once:{
    title:['一次献上','Once for all'],
    note:['基督献上自己，得了永远的救赎。希伯来书邀请人存着诚心和信心亲近神。','Christ offered himself and secured eternal redemption. Hebrews invites people to draw near to God with sincere hearts and faith.'],
  },
};

export const veilSteps = [
  {
    id:'linen', title:['特别的一天','A day set apart'], ref:'linen', extra:['year'], visual:'linen',
    lead:['七月初十，营中停止日常工作。亚伦沐浴后预备进入会幕。','On the tenth day of the seventh month, ordinary work stops in the camp. After bathing, Aaron prepares for the service.'],
    prompt:['这一天进入幔内之前，亚伦穿什么？','What does Aaron wear before entering inside the veil on this day?'],
    choices:[
      ['gold','平日的以弗得与胸牌','The ephod and breastpiece'],
      ['linen','圣内袍、裤子、带子和冠冕，都是细麻布','A holy coat, undergarments, sash and turban, all of linen'],
    ], answer:['linen'],
    hint:['看利16:4。经文特地列出四件细麻衣。','Read Leviticus 16:4, which names four linen garments.'],
    result:['亚伦穿上细麻圣衣。你留在营地的观察区，接下来的幔内场景会以教学镜头呈现。','Aaron puts on the holy linen garments. You remain at the camp observation area. Teaching views will show what happens inside the veil.'],
  },
  {
    id:'goats', title:['两只羊，两条路','Two goats, two paths'], ref:'goats', visual:'goats',
    lead:['两只公山羊在会幕门口拈阄。一阄归耶和华，一阄归阿撒泻勒。','Lots are cast for two male goats at the entrance, one for the LORD and one for Azazel.'],
    prompt:['把用途配给两张签。','Match a role to each lot.'],
    match:[
      {id:'forLord', label:['归耶和华','For the LORD'], correct:'offering'},
      {id:'azazel', label:['归阿撒泻勒','For Azazel'], correct:'live'},
    ],
    choices:[
      ['live','活着留待送入旷野','Kept alive to be sent into the wilderness'],
      ['offering','献为百姓的赎罪祭','The sin offering for the people'],
    ],
    hint:['利16:9说哪只献为赎罪祭？第10节说哪只活着？','Which goat becomes the sin offering in verse 9? Which remains alive in verse 10?'],
    result:['归耶和华的羊为百姓献作赎罪祭。另一只羊活着等候，后面才送往旷野。亚伦先为自己和本家献公牛。','The goat for the LORD is a sin offering for the people. The other remains alive and is sent away later. Aaron first offers the bull for himself and his household.'],
  },
  {
    id:'cloud', title:['香云与血：进入幔内','Incense cloud and blood: inside the veil'], ref:'cloud', extra:['blood','cleanse'], visual:'cloud',
    lead:['亚伦带着火炭和捣细的香进入幔内，香的烟云遮掩施恩座（利16:12–13）。然后他先带入公牛的血，为自己和本家；再带入为百姓献的公山羊的血（16:14–15）。','Aaron takes coals and finely ground incense inside the veil, and the cloud covers the mercy seat (Lev 16:12–13). Then he brings in the bull’s blood for himself and his household, and after it the blood of the goat offered for the people (16:14–15).'],
    route:['altar','holy','veil','mercy'],
    result:['次序是：先香云，再公牛的血（为亚伦和本家），再羊血（为百姓）。他出来后，又用血使耶和华面前的坛洁净（16:18–19）。至圣所、会幕和坛都在洁净的范围中（16:33）。','The order: first the incense cloud, then the bull’s blood (for Aaron and his household), then the goat’s blood (for the people). Coming out, he cleanses the altar before the LORD with the blood (16:18–19). The Most Holy Place, the tent and the altar are all cleansed (16:33).'],
  },
  {
    id:'release', title:['两条出营的路','Two routes out of camp'], ref:'release', extra:['outside'], visual:'wilderness',
    lead:['亚伦双手按在活羊的头上，承认以色列人一切的罪孽过犯，由所派的人把羊带到旷野（利16:21–22）。另外，公牛和公山羊的皮、肉、粪要搬到营外焚烧（16:27）。','Aaron lays both hands on the live goat’s head and confesses all Israel’s iniquities and transgressions; a designated man leads it into the wilderness (Lev 16:21–22). Separately, the skin, flesh and dung of the bull and goat are carried outside the camp and burned (16:27).'],
    route:['court','camp','wilderness'],
    result:['活羊担当所承认的罪，被放在旷野；祭牲的残余在营外焚烧。放羊的人和焚烧的人都要洗衣服、用水洗身，然后才可以回营（16:26、28）。','The live goat bears the confessed sins and is released in the wilderness; the remains of the offerings are burned outside the camp. Both the man who releases the goat and the one who burns the remains wash their clothes and bathe before returning to camp (16:26, 28).'],
  },
  {
    id:'year', title:['次年的同一天','The same day the following year'], ref:'year', visual:'calendar',
    lead:['这一天为百姓赎罪、使他们得洁净。营地日历转到次年，仍然标着七月初十。','On this day atonement is made for the people so that they may be clean. The camp calendar moves forward a year and the same day is marked.'],
    prompt:['这里的「一年一次」指什么？','What happens once a year?'],
    choices:[['day','每年这一天举行赎罪日礼仪','The Day of Atonement is observed on this day each year'],['entry','这一天只能跨过内幔一次','The high priest crosses the veil only once that day']],
    answer:['day'],
    hint:['回想香云、公牛的血和羊血的几段。利16:34定的是年度礼仪。','Recall the cloud, bull’s blood and goat’s blood. Leviticus 16:34 sets the yearly observance.'],
    result:['一年一度的是赎罪日礼仪。接下来对照希伯来书，看作者为什么特意提到「每年」与「一次」。','The Day of Atonement recurs yearly. Hebrews then draws attention to the difference between “every year” and “once for all.”'],
  },
];

export const fulfillmentSteps = [
  {
    id:'rhythms', title:['把三种节奏放在一起','Compare three rhythms'], ref:'heb9a', extra:['repeat','heb9b','once'], visual:'rhythm',
    lead:['点开三张时间卡，回想前面走过的圣所与赎罪日。','Open each of the three time cards to recall the Holy Place and the Day of Atonement.'],
    prompt:['全看过后，找出希伯来书说到「献上自己」的那张卡。','After opening all three cards, identify the one where Hebrews describes offering himself.'],
    answer:['once'],
    hint:['来9:11–14说，基督用自己的血，只一次进入圣所。','Hebrews 9:11–14 describes Christ entering by his own blood, once for all.'],
    result:['每日和每年的供职一再重复。希伯来书说，这些祭物叫人每年想起罪来，不能使良心完全（来10:1–4）。基督却一次献上自己，成了永远赎罪的事（来9:12），为我们显在神面前（9:24）。','Daily and yearly service was repeated again and again. Hebrews says those sacrifices were a yearly reminder of sins and could not perfect the conscience (Heb 10:1–4). Christ offered himself once and secured eternal redemption (9:12), appearing before God for us (9:24).'],
  },
  {
    id:'near', title:['怎样回应？','How do we respond?'], ref:'near', visual:'near',
    lead:['希伯来书用「又新又活的路」来说明耶稣为人打开的亲近之路。','Hebrews speaks of a new and living way that Jesus opened for people to draw near.'],
    prompt:['作者邀请读者怎样来到神面前？','How does the writer invite readers to approach God?'],
    choices:[['calendar','等到下一次年度礼仪才亲近','Wait for the next yearly observance'],['faith','存着诚心和充足的信心','With sincere hearts and full assurance of faith']],
    answer:['faith'],
    hint:['来10:22直接说到读者的回应。','Hebrews 10:22 directly describes the response.'],
    result:['希伯来书邀请人因耶稣的献上，存着诚心和信心来到神面前。','Because of Jesus’ offering, Hebrews invites people to draw near to God in sincerity and faith.'],
  },
];
