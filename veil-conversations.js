const elian={id:'youth', name:['以连','Elian']};
const joann={id:'child', name:['约安','Joann']};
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
    title:['与约安回顾','A conversation with Joann'],
    speaker:joann.name,
    greeting:{
      lines:[line(joann,'我们看过日常的灯火，也看过赎罪日。','We have seen the daily lamplight and the Day of Atonement.'),
        line(joann,'为什么有些事每日做，有些却一年才做一次？','Why do some things happen every day and others only once a year?')],
      choices:[option('compare','我们把这两种时间放在一起看。','Let’s compare the two schedules.'),
        option('read','我想听听希伯来书怎么说。','I want to see what Hebrews says.')],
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
    title:['把你的发现告诉约安','Share your findings with Joann'],
    speaker:joann.name,
    greeting:{
      lines:[line(joann,'你能告诉我，为什么赎罪日年年举行，而基督一次献上自己吗？','Can you tell me why the Day of Atonement came every year and why Christ offered himself once?')],
      choices:[option('annual','我先说年年举行的礼仪。','I will start with the yearly service.'),
        option('christ','我先说基督所献的祭。','I will start with Christ’s offering.')],
    },
    annual:{
      lines:[line(joann,'我们可以从希伯来书说的「每年想起罪」谈起。','We can start with what Hebrews says about remembering sins each year.'),
        line(joann,'接着你想怎样说出基督的献上？','How would you describe Christ’s offering next?')],
      choices:[option(null,'把两点写进见闻','Write both points in the journal')],
    },
    christ:{
      lines:[line(joann,'希伯来书说，基督献上的是自己。','Hebrews says that Christ offered himself.'),
        line(joann,'你可以再想想，这和大祭司年年带祭牲的血有什么分别。','Think about how that differs from the high priest bringing the blood of animals year after year.')],
      choices:[option(null,'把两点写进见闻','Write both points in the journal')],
    },
  },
};
