import {wovenMaps} from './woven-textiles.js?v=2';

export function entranceTextile() {
  // Shared with the weaver's study swatch. Fine, individually dyed warp and
  // weft replace the old wide painted-looking bands; mipmaps average at distance.
  return wovenMaps('coloured',{repeatX:120,repeatY:120}).map;
}
