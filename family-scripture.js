// Chinese Union Version (1919), with modern punctuation.
// Source: https://zh.wikisource.org/zh-hans/聖經_(和合本)/利未記#第七章
// English is supplied by Crossway's official ESV reader, not locally reproduced.
export const familyPassages={
 thanks:{zh:'利未记 7:11–15',en:'Leviticus 7:11–15',ref:'Leviticus 7:11-15',verses:[
 ['11','人献与耶和华平安祭的条例乃是这样：'],
 ['12','他若为感谢献上，就要用调油的无酵饼和抹油的无酵薄饼，并用油调匀细面作的饼，与感谢祭一同献上。'],
 ['13','要用有酵的饼和为感谢献的平安祭，与供物一同献上。'],
 ['14','从各样的供物中，他要把一个饼献给耶和华为举祭，是要归给洒平安祭牲血的祭司。'],
 ['15','为感谢献平安祭牲的肉，要在献的日子吃，一点不可留到早晨。']
 ]},
 time:{zh:'利未记 7:16–21',en:'Leviticus 7:16–21',ref:'Leviticus 7:16-21',verses:[
 ['16','若所献的是为还愿，或是甘心献的，必在献祭的日子吃，所剩下的第二天也可以吃。'],
 ['17','但所剩下的祭肉，到第三天要用火焚烧。'],
 ['18','第三天若吃了平安祭的肉，这祭必不蒙悦纳，人所献的也不算为祭，反为可憎嫌的；吃这祭肉的，就必担当他的罪孽。'],
 ['19','挨了污秽物的肉就不可吃，要用火焚烧。至于平安祭的肉，凡洁净的人都要吃。'],
 ['20','只是献与耶和华平安祭的肉，人若不洁净而吃了，这人必从民中剪除。'],
 ['21','有人摸了什么不洁净的物，或是人的不洁净，或是不洁净的牲畜，或是不洁可憎之物，吃了献与耶和华平安祭的肉，这人必从民中剪除。']
 ]},
 shares:{zh:'利未记 7:28–34',en:'Leviticus 7:28–34',ref:'Leviticus 7:28-34',verses:[
 ['28','耶和华对摩西说：'],
 ['29','你晓谕以色列人说：献平安祭给耶和华的，要从平安祭中取些来奉给耶和华。'],
 ['30','他亲手献给耶和华的火祭，就是脂油和胸，要带来，好把胸在耶和华面前作摇祭，摇一摇。'],
 ['31','祭司要把脂油在坛上焚烧，但胸要归亚伦和他的子孙。'],
 ['32','你们要从平安祭中把右腿作举祭，奉给祭司。'],
 ['33','亚伦子孙中，献平安祭牲血和脂油的，要得这右腿为分。'],
 ['34','因为我从以色列人的平安祭中，取了这摇的胸和举的腿，给祭司亚伦和他子孙，作他们从以色列人中所永得的分。']
 ]}
};
export function familyEsvUrl(id){const p=familyPassages[id]||familyPassages.thanks;return 'https://www.esv.org/crossref/'+encodeURIComponent(p.ref)+'/?body_font_size=18&body_background_color=24211C&body_font_color=F2E6D1&header_background_color=302A21&header_font_color=F2E6D1&footer_background_color=302A21&footer_font_color=D4BB8F';}
