// Chinese Union Version (1919); English is displayed by Crossway's own reader.
export const chapterPassages={
 naya:{zh:'利未记 5:7–13',en:'Leviticus 5:7–13',ref:'Leviticus 5:7-13',verses:[
 [7,'他的力量若不够献一只羊羔，就要因所犯的罪，把两只斑鸠或是两只雏鸽带到耶和华面前为赎愆祭：一只作赎罪祭，一只作燔祭。'],
 [8,'把这些带到祭司那里，祭司就要先把那赎罪祭献上，从鸟的颈项上揪下头来，只是不可把鸟撕断。'],
 [9,'也把些赎罪祭牲的血弹在坛的旁边，剩下的血要流在坛的脚那里。这是赎罪祭。'],
 [10,'他要照例献第二只为燔祭。至于他所犯的罪，祭司要为他赎了，他必蒙赦免。'],
 [11,'他的力量若不够献两只斑鸠或是两只雏鸽，就要因所犯的罪带供物来，就是细面伊法十分之一为赎罪祭；不可加上油，也不可加上乳香，因为是赎罪祭。'],
 [12,'他要把供物带到祭司那里，祭司要取出自己的一把来作为记念，按献给耶和华火祭的条例烧在坛上。这是赎罪祭。'],
 [13,'至于他在这几件事中所犯的罪，祭司要为他赎了，他必蒙赦免。剩下的面都归与祭司，和素祭一样。']
 ]},
 grain:{zh:'利未记 2:1–3',en:'Leviticus 2:1–3',ref:'Leviticus 2:1-3',verses:[
 [1,'若有人献素祭为供物给耶和华，要用细面浇上油，加上乳香，'],
 [2,'带到亚伦子孙作祭司的那里。祭司就要从细面中取出一把来，并取些油和所有的乳香，然后要把所取的这些作为记念，烧在坛上，是献与耶和华为馨香的火祭。'],
 [3,'素祭所剩的要归给亚伦和他的子孙；这是献与耶和华的火祭中为至圣的。']
 ]}
};
export function esvReaderUrl(id){
 const passage=chapterPassages[id]||chapterPassages.naya;
 const options=new URLSearchParams({body_font_size:'18',header_font_size:'18',footer_font_size:'14',body_font_color:'F2E6D1',body_background_color:'24211C',header_background_color:'302A21',header_font_color:'F2E6D1',footer_background_color:'302A21',footer_font_color:'D4BB8F'});
 return 'https://www.esv.org/crossref/'+encodeURIComponent(passage.ref)+'/?'+options;
}
