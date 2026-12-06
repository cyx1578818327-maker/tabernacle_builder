// Shared layout keeps actor routes, props, collision and task directions aligned.
export const walkBounds={left:-22,right:22,back:-24.50,front:39};
export const weavingBench={x:-15.4,z:30.8,halfWidth:.82,halfDepth:.60};
export function blocksWorkbench(x,z){return Math.abs(x-weavingBench.x)<weavingBench.halfWidth&&Math.abs(z-weavingBench.z)<weavingBench.halfDepth;}
export function blocksFence(x,z){
 const r=.38;
 return (Math.abs(Math.abs(x)-12.5)<r&&z>-25-r&&z<25+r)
  ||(Math.abs(z-25)<r&&Math.abs(x)>4.55&&Math.abs(x)<12.5+r)
  ||(Math.abs(z+25)<r&&Math.abs(x)<12.5+r);
}
export const structureBarriers=[[-4,4,-18,-1.65],[-1.54,1.54,13.55,16.46],[-1.02,1.02,2.99,5.02]];
export function isWalkable(x,z){return x>=walkBounds.left&&x<=walkBounds.right&&z>=walkBounds.back&&z<=walkBounds.front&&!blocksFence(x,z)&&!structureBarriers.some(([l,r,b,f])=>x>l&&x<r&&z>b&&z<f);}
export const courtyardRoutes={
 youth:[[-2.3,21.3,6,'招呼来访者'],[-2.2,23.4,4,'整理记录袋'],[-2.2,26.8,5,'在院门外迎接来访者'],[-3.5,28.4,6,'与营地来访者交谈'],[-2.2,26.8,3,'回到院门附近'],[-2.2,23.4,3,'回到院门附近']],
 widow:[[-6,28.5,8,'检查细面包'],[-7.8,30.8,7,'整理自己的篮子'],[-7.3,32.5,6,'在院门外安静等候'],[-5.6,30.6,5,'等候祭司']],
 artisan:[[-14.1,30.8,8,'整理毛线'],[-14.1,29.4,7,'检查织线'],[-14.1,32.3,6,'收好工作用具'],[-12.4,32,5,'查看幔子的织纹']],
 family:[[6.6,29.8,7,'照看孩子'],[8.5,31,7,'整理带来的饼'],[8.1,33.1,8,'与孩子讲述感恩的事'],[6.2,32.1,5,'等候家人']],
 shepherd:[[16.4,29.7,7,'检查牵绳'],[18,31.7,7,'整理随身口袋'],[16.5,34.5,6,'留意同行的人'],[14.8,32.6,6,'在营地边缘等候']],
};
export function npcHome(id){const p=courtyardRoutes[id==='child'?'family':id]?.[0];return p?{x:p[0]+(id==='child'?.55:0),z:p[1]-(id==='child'?.70:0)}:null;}
// Route the visible guide through the gate when a goal is across the enclosure.
export function navigationWaypoint(player,target){
 const inside=p=>Math.abs(p.x)<12.12&&p.z<24.62;
 if(inside(player)&&!inside(target))return {x:0,z:27,label:'经院门前往营地',viaGate:true};
 if(!inside(player)&&inside(target))return {x:0,z:22.8,label:'经院门进入外院',viaGate:true};
 return target;
}
