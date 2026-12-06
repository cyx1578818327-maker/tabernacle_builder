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
    id:'cloud', title:['香云越过内幔','An incense cloud inside the veil'], ref:'cloud', visual:'cloud',
    lead:['亚伦带着香炉的火炭和捣细的香进入幔内。供职时，会幕里只有他。','Aaron takes coals in a censer and finely ground incense inside the veil. He is alone in the tent during the service.'],
    prompt:['在图上指出香云所遮掩的位置。','On the diagram, select the place the incense cloud covers.'],
    answer:['mercy'], nodes:['holy','veil','mercy'], route:['altar','holy','veil','mercy'],
    hint:['利16:13说香的烟云遮掩法柜上的哪个部分？','Leviticus 16:13 names a part of the ark that the cloud covers. Which one?'],
    result:['香的烟云遮掩施恩座。接下来才是公牛的血。','The incense cloud covers the mercy seat. The bull’s blood follows.'],
  },
  {
    id:'bull', title:['先带入公牛的血','The bull’s blood comes first'], ref:'blood', visual:'mercy',
    lead:['在香云之后，亚伦取公牛的血。经文区分施恩座东面与座前，座前弹血七次。','After the incense cloud, Aaron takes the bull’s blood. The text distinguishes the east side of the mercy seat from the seven sprinklings in front of it.'],
    prompt:['这只公牛的赎罪祭是为谁？','For whom is the bull offered?'],
    choices:[['people','以色列全会众','The whole assembly of Israel'],['house','亚伦自己和本家','Aaron and his household']],
    answer:['house'], route:['court','holy','veil','mercy'],
    hint:['回看利16:11。百姓的公山羊在下一幕。','Read Leviticus 16:11. The people’s goat follows in the next scene.'],
    extra:['goats'],
    result:['公牛为亚伦和本家。它的血在百姓的赎罪祭羊血之前带入。','The bull is for Aaron and his household. Its blood precedes the blood of the people’s goat.'],
  },
  {
    id:'blood', title:['再带入为百姓献的羊血','The blood of the people’s goat follows'], ref:'blood', visual:'mercy',
    lead:['随后，亚伦把为百姓献的公山羊的血带入幔内，照处理公牛血的方式办理。','Aaron then takes the blood of the people’s sin-offering goat inside the veil and applies it as he did the bull’s blood.'],
    prompt:['在图上选出这次血的路线终点。','On the diagram, select where this blood is taken.'],
    answer:['mercy'], nodes:['court','holy','veil','mercy'], route:['court','holy','veil','mercy'],
    hint:['在利16:15中找「幔子内」，再找亚伦把血弹在哪里。','Find “inside the veil” in Leviticus 16:15, then look for where Aaron applies the blood.'],
    result:['羊血也到施恩座和座前。利16:16–17把这段与百姓的污秽、过犯，以及会幕的洁净相连。','The goat’s blood also reaches the mercy seat and the area before it. Verses 16–17 connect this service to the people’s uncleanness and transgressions and to the cleansing of the tent.'],
  },
  {
    id:'cleanse', title:['从幔内到坛','From the inner room to the altar'], ref:'cleanse', extra:['blood','year'], visual:'map',
    lead:['亚伦出来到耶和华面前的坛，将公牛和公山羊的血抹在坛角周围，又在坛上弹七次，使坛洁净成圣。','Aaron comes out to the altar before the LORD, applies the bull’s and goat’s blood to its horns and sprinkles it seven times, cleansing and consecrating it.'],
    prompt:['在图上选全经文提到的三个洁净范围。','Select all three areas named in the text.'],
    answer:['mercy','holy','altar'], nodes:['camp','holy','mercy','altar'], route:['mercy','holy','altar'],
    hint:['对照利16:20、33，找至圣所、会幕和坛。','Compare Leviticus 16:20 and 33 for the inner sanctuary, the tent and the altar.'],
    result:['至圣所、会幕和坛都在经文所说的范围中。此处按利16:18标作「耶和华面前的坛」。','The Most Holy Place, tent and altar are all included. The map uses the wording of Leviticus 16:18, “the altar before the LORD.”'],
  },
  {
    id:'release', title:['活羊被送往旷野','The live goat goes into the wilderness'], ref:'release', visual:'wilderness',
    lead:['亚伦双手按活羊的头，承认以色列人的罪。所派的人带羊离开营地。','Aaron lays both hands on the live goat and confesses Israel’s sins. A designated person leads the goat away.'],
    prompt:['活羊最终在哪里被释放？','Where is the live goat released?'],
    answer:['wilderness'], nodes:['camp','wilderness','outside'], route:['court','camp','wilderness'],
    hint:['利16:22说活羊被放在无人之地。','Leviticus 16:22 describes the goat released in a remote place.'],
    result:['活羊担当所承认的罪，被放在旷野。放羊的人洗衣、洗身，然后回营。','The live goat bears the confessed sins and is released in the wilderness. The person who releases it washes clothes and body before returning to camp.'],
  },
  {
    id:'outside', title:['另一条出营路线','A separate route outside camp'], ref:'outside', visual:'outside',
    lead:['亚伦脱下细麻衣，洗身换衣，献自己和百姓的燔祭，并在坛上焚烧赎罪祭牲的脂油。','Aaron removes the linen garments, bathes, changes clothes and offers the burnt offerings for himself and the people. The fat of the sin offerings is burned on the altar.'],
    prompt:['公牛和赎罪祭公山羊的残余要送到哪里处理？','Where are the remains of the sin-offering bull and goat taken?'],
    answer:['outside'], nodes:['camp','wilderness','outside'], route:['court','camp','outside'],
    hint:['利16:27说的是搬出营外焚烧。活羊释放的路线在上一幕。','Leviticus 16:27 describes taking the remains outside camp to be burned. The live goat’s release was the preceding scene.'],
    result:['祭牲的皮、肉和粪送到营外焚烧。焚烧的人洗衣、洗身后回营。','The skin, flesh and dung are burned outside camp. The person who burns them washes clothes and body before returning.'],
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
    id:'rhythms', title:['把三种节奏放在一起','Compare three rhythms'], ref:'heb9a', extra:['repeat','once'], visual:'rhythm',
    lead:['点开三张时间卡，回想前面走过的圣所与赎罪日。','Open each of the three time cards to recall the Holy Place and the Day of Atonement.'],
    prompt:['全看过后，找出希伯来书说到「献上自己」的那张卡。','After opening all three cards, identify the one where Hebrews describes offering himself.'],
    answer:['once'],
    hint:['来9:11–14说，基督用自己的血，只一次进入圣所。','Hebrews 9:11–14 describes Christ entering by his own blood, once for all.'],
    result:['每日和每年的供职有各自的节奏。基督一次献上自己，成了永远赎罪的事。','Daily and annual service each had its rhythm. Christ offered himself once and secured eternal redemption.'],
  },
  {
    id:'repeat', title:['为什么还要再献？','Why offer again?'], ref:'repeat', extra:['heb9a'], visual:'rhythm',
    lead:['利未记说百姓在那日得洁净。希伯来书进一步问，反复献的祭能否使礼拜的人在良心上得以完全。','Leviticus describes the people being cleansed that day. Hebrews goes on to ask whether repeated sacrifices could perfect the worshipper’s conscience.'],
    prompt:['哪句话能同时保留这两部分的经文？','Which statement makes sense of both passages?'],
    choices:[
      ['complete','每年的祭物已使敬拜者的良心永远完全','The annual offerings already perfected the worshipper’s conscience forever'],
      ['limited','礼仪带来规定的洁净，而反复献祭让人想起罪，不能使良心完全','The rites provided the prescribed cleansing. Repeated offerings recalled sins and could not perfect the conscience'],
    ], answer:['limited'],
    hint:['比较来9:9、13–14和来10:1–4；留意「身体洁净」与「良心」。','Compare Hebrews 9:9, 13–14 and 10:1–4. Notice bodily cleansing and the conscience.'],
    result:['希伯来书承认身体洁净，也指出反复献祭的限度。于是作者转向基督所献的祭。','Hebrews recognizes bodily cleansing and describes the limits of repeated offerings. It then turns to the sacrifice Christ offered.'],
  },
  {
    id:'once', title:['基督献上什么？','What does Christ offer?'], ref:'heb9b', extra:['heb9a','once'], visual:'rhythm',
    lead:['希伯来书把大祭司每年带着祭牲的血进入，与基督来到神面前作比较。','Hebrews compares the high priest entering each year with sacrificial blood to Christ appearing before God.'],
    prompt:['哪一项最准确概括基督所做的事？','Which statement best describes what Christ did?'],
    choices:[['self','献上自己，一次成就永远的救赎','He offered himself once, securing eternal redemption'],['many','多次带着祭牲的血进入','He entered repeatedly with the blood of animals']],
    answer:['self'],
    hint:['读来9:24–26，也可对照来10:10–14。','Read Hebrews 9:24–26 and compare 10:10–14.'],
    result:['基督为我们显在神面前。他一次献上自己，洁净人的良心，使人事奉永生的神。','Christ appears before God for us. He offered himself once, cleansing the conscience to serve the living God.'],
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
