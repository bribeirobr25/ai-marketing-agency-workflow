// Pure reference decisions for qualification and intake simulation.
// Inputs are already evaluated evidence, NOT authentication, consent, dispatch
// authority, operational scheduling or an activated data migration.
const KNOWN_ROUTES=new Set(["email","instagram-dm","facebook-dm","in-person","phone"]);
const outcome=(status,reason,extra={})=>({status,reason,...extra});
export function qualify(facts={},policy={}){
  if(facts.suppressed===true)return outcome("excluded","hard-no");
  if(facts.priorContact===true)return outcome("excluded","prior-contact");
  if(facts.identityVerified!==true||facts.historyVerified!==true||facts.suppressed!==false||facts.priorContact!==false)return outcome("hold","identity-history");
  if(facts.operating==="closed")return outcome("excluded","no-longer-operational");
  if(facts.operating!=="verified")return outcome("hold","operating-unknown");
  if(facts.selection==="excluded")return outcome("excluded","profile-exclusion");
  if(facts.selection!=="eligible")return outcome("hold","selection-unknown");
  if(!Array.isArray(policy.routes)||!policy.routes.length||new Set(policy.routes).size!==policy.routes.length||policy.routes.some(route=>!KNOWN_ROUTES.has(route)))return outcome("hold","route-policy");
  if(!Array.isArray(facts.routes))return outcome("hold","route-evidence");
  const eligible=policy.routes.find(route=>facts.routes.some(x=>x&&x.route===route&&x.firstParty===true&&x.current===true&&x.verified===true));
  if(!eligible)return facts.routeSearchComplete===true?outcome("excluded","no-contact"):outcome("hold","route-unknown");
  return outcome("eligible","qualification-only",{route:eligible,dispatchAuthorized:false});
}
const units=n=>Number.isSafeInteger(n)&&n>=0;
export function intake(facts={},policy={}){
  // This indicates queue priority, not execution permission or infinite capacity.
  if(["suppression","rights-revocation","actual-reply","reconciliation"].includes(facts.work))return outcome("priority","existing-critical-work");
  if(facts.work!=="new-research")return outcome("hold","unclassified-work");
  if(policy.active!==true)return outcome("hold","profile-inactive");
  if(facts.qualified!==true)return outcome("hold","qualification");
  if(!["Photography","Sales","Film","Editorial","Operations"].includes(policy.nextRole))return outcome("hold","role-policy");
  if(facts.ownershipVerified!==true)return outcome("hold","selection-ownership");
  if(policy.maxWaveGap!==undefined){
    if(!units(policy.maxWaveGap)||!units(facts.waveGap))return outcome("hold","wave-gap-unknown");
    if(facts.waveGap>=policy.maxWaveGap)return outcome("hold","wave-limit");
  }
  const cap=facts.capacity?.[policy.nextRole];
  if(!cap||cap.verified!==true||!units(cap.total)||!units(cap.committed)||!units(cap.protected)||!units(cap.requested)||cap.requested===0)return outcome("hold","capacity-unknown");
  // committed and protected are non-overlapping units in the same interval.
  if(cap.committed>cap.total||cap.protected>cap.total-cap.committed||cap.requested>cap.total-cap.committed-cap.protected)return outcome("hold","capacity");
  return outcome("eligible","intake-only",{nextRole:policy.nextRole,remaining:cap.total-cap.committed-cap.protected-cap.requested,dispatchAuthorized:false});
}
export function replenishment(facts={},policy={}){
  if(facts.bossRequest===true)return outcome("eligible","boss-request-research-only");
  if(!units(policy.threshold)||!units(facts.verifiedUncontacted)||facts.deduplicated!==true||facts.unknownReconciled!==true)return outcome("hold","reserve-unknown");
  return facts.verifiedUncontacted<policy.threshold?outcome("eligible","below-threshold-research-only"):outcome("hold","reserve-sufficient");
}
