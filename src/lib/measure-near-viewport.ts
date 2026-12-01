type Measure=()=>void|(()=>void);
const pending=new Set<Measure>();
let frame=0;
function schedule(measure:Measure){
 pending.add(measure);
 if(frame)return;
 frame=requestAnimationFrame(()=>{
  frame=0;
  const tasks=[...pending];pending.clear();
  const commits=tasks.map(task=>task());
  for(const commit of commits)commit?.();
 });
}
export function measureNearViewport(element:Element,measure:Measure){
 let visible=false,disposed=false;
 const read:Measure=()=>disposed||!visible?undefined:measure();
 const request=()=>{if(visible&&!disposed)schedule(read);};
 const resize=new ResizeObserver(request);
 const intersection=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)request();
 },{rootMargin:'400px'});
 resize.observe(element);intersection.observe(element);
 document.fonts.ready.then(request);
 return ()=>{disposed=true;pending.delete(read);resize.disconnect();intersection.disconnect();};
}
