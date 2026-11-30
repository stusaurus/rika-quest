(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.AquaMotion=api;
})(globalThis,function(){
  const WALL={left:463,right:537,bottom:308}, LIMIT={left:8,right:992,top:10,bottom:464};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function extent(angle){
    const r=angle*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));
    return {rx:52*c+70*s,ry:52*s+70*c};
  }
  function blocked(x,y,e,wall){
    return wall&&x+e.rx>WALL.left&&x-e.rx<WALL.right&&y-e.ry<WALL.bottom;
  }
  function fits(x,y,a,wall){
    const e=extent(a);
    return x-e.rx>=LIMIT.left-1e-8&&x+e.rx<=LIMIT.right+1e-8&&
      y-e.ry>=LIMIT.top-1e-8&&y+e.ry<=LIMIT.bottom+1e-8&&!blocked(x,y,e,wall);
  }
  function sweep(from,nx,ny,angle,wall){
    const e=extent(angle);
    nx=clamp(nx,LIMIT.left+e.rx,LIMIT.right-e.rx);
    ny=clamp(ny,LIMIT.top+e.ry,LIMIT.bottom-e.ry);
    let {x,y}=from;
    if(!fits(x,y,angle,wall))return {x,y,passed:false};
    let passed=false;
    const len=Math.ceil(Math.max(Math.abs(nx-x),Math.abs(ny-y))/3);
    const dx=len?(nx-x)/len:0,dy=len?(ny-y)/len:0;
    for(let i=0;i<len;i++){
      const prior=x;
      if(!blocked(x,y+dy,e,wall))y+=dy;
      if(!blocked(x+dx,y,e,wall))x+=dx;
      if(wall&&prior<500&&x>=500&&y-e.ry>=WALL.bottom)passed=true;
    }
    return {x,y,passed};
  }
  return {extent,fits,sweep,blocked,WALL,LIMIT};
});
