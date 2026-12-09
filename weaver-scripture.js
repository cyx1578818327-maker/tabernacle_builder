// Chinese Union Version (1919), with punctuation normalized for reading.
export const weaverPassages={
 court:{zh:'出埃及记 27:9、16',en:'Exodus 27:9,16',ref:'Exodus 27:9,16',verses:[
 ['9','你要做帐幕的院子。院子的南面要用捻的细麻做帷子，长一百肘。'],
 ['16','院子的门当有帘子，长二十肘，要拿蓝色、紫色、朱红色线，和捻的细麻，用绣花的手工织成，柱子四根，带卯的座四个。']
 ]},
 cover:{zh:'出埃及记 26:1、7、14、31',en:'Exodus 26:1,7,14,31',ref:'Exodus 26:1,7,14,31',verses:[
 ['1','你要用十幅幔子做帐幕。这些幔子要用捻的细麻和蓝色、紫色、朱红色线制造，并用巧匠的手工绣上基路伯。'],
 ['7','你要用山羊毛织十一幅幔子，作为帐幕以上的罩棚。'],
 ['14','又要用染红的公羊皮做罩棚的盖；再用海狗皮做一层罩棚上的顶盖。'],
 ['31','你要用蓝色、紫色、朱红色线，和捻的细麻织幔子，以巧匠的手工绣上基路伯。']
 ]},
 people:{zh:'出埃及记 35:25–26、35',en:'Exodus 35:25–26, 35',ref:'Exodus 35:25-26,35',verses:[
 ['25','凡心中有智慧的妇女亲手纺线，把所纺的蓝色、紫色、朱红色线，和细麻都拿了来。'],
 ['26','凡有智慧、心里受感的妇女就纺山羊毛。'],
 ['35','耶和华使他们的心满有智慧，能做各样的工，无论是雕刻的工，巧匠的工，用蓝色、紫色、朱红色线和细麻、绣花的工，并机匠的工，他们都能做，也能想出奇巧的工。']
 ]}
};
export function weaverEsvUrl(id){const p=weaverPassages[id]||weaverPassages.court;return 'https://www.esv.org/crossref/'+encodeURIComponent(p.ref)+'/?body_font_size=18&body_background_color=24211C&body_font_color=F2E6D1&header_background_color=302A21&header_font_color=F2E6D1&footer_background_color=302A21&footer_font_color=D4BB8F';}
