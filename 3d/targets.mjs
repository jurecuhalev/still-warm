// Minimum radius in CSS pixels, independent of DPR and the size of the 3D model.
export function withinSnackTarget(x,y,centerX,centerY,width,height,kind='biscuit') {
  if(width<=0||height<=0||x<0||y<0||x>width||y>height) return false;
  const cup=kind==='mug';
  const rx=Math.max(cup?53:48,width*.097), ry=Math.max(cup?47:43,height*.137);
  return ((x-centerX)/rx)**2+((y-centerY)/ry)**2<=1;
}
