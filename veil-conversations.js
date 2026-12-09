const elian={id:'youth', name:['以连','Elian']};
const joann={id:'child', name:['约安','Johan']};
// The New Testament reflection belongs to the reader today, not to people in the camp.
const today={id:'journal', name:['今天的你','You, today']};
const line=(speaker,zh,en)=>({...speaker,text:[zh,en]});
const option=(to,zh,en)=>({to,label:[zh,en]});

export const veilConversations={
  arrival:{
    title:['营地观察区','Camp observation area'],
    speaker:elian.name,
    greeting:{
      lines:[
        line(elian,'今天是七月初十。','Today is the tenth day of the seventh month.'),
        line(elian,'平日的工作先停下了，我们在这里等候。','Ordinary work has paused. We are waiting here in camp.'),
      ],
      choices:[option('day','今天和别的日子有什么不同？','What makes today different?'),
        option('wait','我们要在哪里等？','Where should we wait?')],
    },
    day:{
      lines:[line(elian,'今天是赎罪日。','It is the Day of Atonement.'),
        line(elian,'你先看看亚伦怎样预备，留意他穿什么。','Watch how Aaron prepares, and notice what he wears.')],
      choices:[option(null,'开始观察','Begin observing')],
    },
    wait:{
      lines:[line(elian,'我们留在营地的观察区。','We remain here in the camp observation area.'),
        line(elian,'等会儿你可以用教学地图看清幔内发生的事。','In a moment the teaching diagram will help you see what happens inside the veil.')],
      choices:[option(null,'开始观察','Begin observing')],
    },
  },
  cloud:{
    title:['香云前的对话','Before the incense cloud'],
    speaker:elian.name,
    greeting:{
      lines:[line(elian,'亚伦已经预备好，接下来请留意他带了什么。','Aaron is ready. Watch what he takes with him.')],
      choices:[option('position','我们也进去吗？','Do we go in too?'),
        option('watch','我会仔细看香云。','I will watch the incense cloud closely.')],
    },
    position:{
      lines:[line(elian,'供职时只有亚伦在会幕里。','During the service, Aaron alone is in the tent.'),
        line(elian,'镜头会带你观察，你仍在营地的观察区。','The teaching view lets you watch from here in the camp observation area.')],
      choices:[option(null,'观看教学镜头','Watch the teaching view')],
    },
    watch:{
      lines:[line(elian,'看完再读经文，想一想香云所到的位置。','After watching, read the passage and think about where the cloud goes.')],
      choices:[option(null,'观看教学镜头','Watch the teaching view')],
    },
  },
  rhythms:{
    title:['与约安回顾','A conversation with Johan'],
    speaker:joann.name,
    greeting:{
      lines:[line(joann,'我们看过日常的灯火，也看过赎罪日。','We have seen the daily lamplight and the Day of Atonement.'),
        line(joann,'为什么有些事每日做，有些却一年才做一次？','Why do some things happen every day and others only once a year?')],
      choices:[option('compare','我们把这两种时间放在一起看。','Let’s compare the two schedules.'),
        option('read','我们去读读经文怎么说。','Let’s see what Scripture says.')],
    },
    compare:{
      lines:[line(joann,'好，那就从我们见过的灯火开始。','All right. Let’s start with the lamplight we remember.')],
      choices:[option(null,'打开时间卡','Open the time cards')],
    },
    read:{
      lines:[line(joann,'我们一起读。你看到特别的地方，就停下来告诉我。','Let’s read together. Stop and tell me what stands out to you.')],
      choices:[option(null,'回到经文和时间卡','Go to Scripture and the time cards')],
    },
  },
  reflection:{
    title:['合上手记，回到今天','Close the journal, back to today'],
    speaker:today.name,
    action:['合上手记，回到今天','Close the journal, back to today'],
    greeting:{
      lines:[line(today,'约安和营中的人还不知道后来的事。可是今天的我们读到希伯来书：赎罪日年年举行，而基督一次献上了自己。','Johan and the people in the camp did not yet know what came later. But today we read in Hebrews: the Day of Atonement came every year, while Christ offered himself once.')],
      choices:[option('annual','先想年年举行的礼仪','First, the yearly service'),
        option('christ','先想基督所献的祭','First, Christ’s offering')],
    },
    annual:{
      lines:[line(today,'希伯来书 10:3 说，这些祭物是叫人每年想起罪来。','Hebrews 10:3 says these sacrifices were a reminder of sins every year.'),
        line(today,'那么基督的献上有什么不同？','So how is Christ’s offering different?')],
      choices:[option(null,'把两点写进见闻','Write both points in the journal')],
    },
    christ:{
      lines:[line(today,'希伯来书 9:12 说，基督不是用山羊和牛犊的血，乃是用自己的血，只一次进入圣所，成了永远赎罪的事。','Hebrews 9:12 says Christ entered once for all, not by the blood of goats and calves but by his own blood, securing an eternal redemption.'),
        line(today,'再想想：这和大祭司年年带祭牲的血有什么分别？','Think again: how does that differ from the high priest bringing animal blood year after year?')],
      choices:[option(null,'把两点写进见闻','Write both points in the journal')],
    },
  },
};
