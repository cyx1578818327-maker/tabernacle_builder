// Chinese Union Version (1919). English is supplied by the official ESV reader.
export const ethanPassages={
 offering:{zh:'利未记 1:3–5',en:'Leviticus 1:3–5',ref:'Leviticus 1:3-5',verses:[
 ['3','他的供物若以牛为燔祭，就要在会幕门口献一只没有残疾的公牛，可以在耶和华面前蒙悦纳。'],
 ['4','他要按手在燔祭牲的头上，燔祭便蒙悦纳，为他赎罪。'],
 ['5','他要在耶和华面前宰公牛；亚伦子孙作祭司的，要奉上血，把血洒在会幕门口、坛的周围。']
 ]},
 service:{zh:'利未记 1:6–9',en:'Leviticus 1:6–9',ref:'Leviticus 1:6-9',verses:[
 ['6','那人要剥去燔祭牲的皮，把燔祭牲切成块子。'],
 ['7','祭司亚伦的子孙要把火放在坛上，把柴摆在火上。'],
 ['8','亚伦子孙作祭司的，要把肉块和头并脂油摆在坛上火的柴上。'],
 ['9','但燔祭的脏腑与腿要用水洗。祭司就要把一切全烧在坛上，当作燔祭，献与耶和华为馨香的火祭。']
 ]}
};
export const roleCards=[
 {id:'bring',zh:'把公牛带到门口，按手在它头上',en:'Bring the bull to the entrance and lay a hand on its head',ref:'利1:3–4 / Lev. 1:3–4'},
 {id:'prepare',zh:'宰牲，剥皮并切成块子',en:'Slaughter, skin, and cut the offering into pieces',ref:'利1:5–6 / Lev. 1:5–6'},
 {id:'blood',zh:'奉上血，把血洒在坛的周围',en:'Present the blood and throw it against the altar’s sides',ref:'利1:5 / Lev. 1:5'},
 {id:'altar',zh:'放火摆柴、摆列祭物并焚烧',en:'Prepare the altar fire and wood, arrange the offering, and burn it',ref:'利1:7–9 / Lev. 1:7–9'}
];
export function ethanEsvUrl(id){const p=ethanPassages[id]||ethanPassages.offering;return 'https://www.esv.org/crossref/'+encodeURIComponent(p.ref)+'/?body_font_size=18&body_background_color=24211C&body_font_color=F2E6D1&header_background_color=302A21&header_font_color=F2E6D1&footer_background_color=302A21&footer_font_color=D4BB8F';}
