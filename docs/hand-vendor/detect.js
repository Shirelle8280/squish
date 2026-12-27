// Classic worker: the bundled MediaPipe runtime needs importScripts.
'use strict';
let detector;
const failure=error=>self.postMessage({type:'error',message:error?.message||String(error)});
self.onmessage=({data:{type,portrait,frame,t}})=>{
  if(type==='prepare'){
    import('./model.mjs?v=12.1').then(m=>m.createDetector({portrait})).then(model=>{
      detector=model;
      self.postMessage({type:'ready'});
    }).catch(failure);
    return;
  }
  try{self.postMessage({type:'hands',...detector.read(frame,t)})}
  catch(error){failure(error)}
  finally{frame.close()}
};
