import { FilesetResolver, HandLandmarker } from './vision_bundle.mjs';
import { MotionBand } from './motion.mjs?v=12';
const clamp=v=>Math.max(0,Math.min(1,v));
export async function createDetector(resources){
  const files=resources?.files||await FilesetResolver.forVisionTasks(new URL('./wasm',import.meta.url).href);
  const modelAssetPath=resources?.model||new URL('./hand_landmarker.task',import.meta.url).href;
  const detector=await HandLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath,delegate:'CPU'},
    runningMode:'VIDEO',numHands:2,
    // Small, partially overlapping palms in a portrait crop are easier
    // to lose. Only relax initial detection. Tracking, presence and the
    // evidence needed to apply pressure are identical on all screens.
    minHandDetectionConfidence:resources?.portrait ? .42 : .48,
    minHandPresenceConfidence:.40,minTrackingConfidence:.40
  });
  const motion=new MotionBand();
  return {
    read(frame,t){
      const {landmarks,handedness}=detector.detectForVideo(frame,t);
      const hands=[],labels=[];
      for(const [i,points] of landmarks.entries()){
        if(points.length!==21)continue;
        // In this Tasks model the original front video returns the physical
        // hand label. Mirror the x coordinates once, never swap the labels.
        hands.push(points.map(({x,y,z})=>({x:clamp(1-x),y:clamp(y),z})));
        const label=handedness?.[i]?.[0];
        labels.push(label&&{categoryName:label.categoryName,score:label.score});
      }
      return {t,hands,labels,motion:motion.sample(frame,t)};
    },
    close(){detector.close()}
  };
}
