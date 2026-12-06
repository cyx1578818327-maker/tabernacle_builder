import * as THREE from './vendor/three.module.js';
// Stands in for RGBELoader: loads a tone-mapped JPG sky instead of the .hdr file.
export class RGBELoader{
  load(url,onLoad,onProgress,onError){
    return new THREE.TextureLoader().load(new URL('assets/sky.jpg',location.href).href,t=>{t.colorSpace=THREE.SRGBColorSpace;onLoad&&onLoad(t);},onProgress,onError);
  }
}
