// Minimum radius in CSS pixels, independent of DPR and the size of the 3D model.
export function withinSnackTarget(x,y,centerX,centerY,width,height) {
  const rx=Math.max(48,width*.097), ry=Math.max(43,height*.137);
  return ((x-centerX)/rx)**2+((y-centerY)/ry)**2<=1;
}
