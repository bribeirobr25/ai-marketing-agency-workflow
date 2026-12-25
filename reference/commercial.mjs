// Pure reference decisions for commercial readiness and engagement. Evaluated evidence in, decision out.
// Never authenticates evidence, creates authority, updates stages or effects, or settles real money.
const out=(status,reason,extra={})=>({status,reason,...extra});
const nonempty=s=>typeof s==="string"&&s.trim().length>0;
const units=n=>Number.isSafeInteger(n)&&n>=0;
const approachId=id=>id===undefined||id===""?"personalized-sample":id;
const requiredPack=["F1","F2","F3","F4","F5"];
export function portfolioMatch(asset={},context={}){
  if(!asset||!context||typeof asset!=="object"||typeof context!=="object")return out("hold","portfolio-evidence");
  if(asset.revoked===true||asset.restricted===true)return out("hold","restricted-portfolio");
  if(asset.revoked!==false||asset.restricted!==false)return out("hold","portfolio-restrictions-unknown");
  if(!nonempty(asset.id)||!nonempty(asset.version)||asset.approvedVersion!==asset.version||asset.publicVersion!==asset.version||asset.useVersion!==asset.version)return out("hold","portfolio-version");
  if(asset.publicAccessVerified!==true||asset.current!==true||!nonempty(asset.publicUrl)||asset.publicUrl!==context.link||!/^https:\/\//.test(asset.publicUrl))return out("hold","portfolio-access");
  if(asset.rightsVerified!==true||asset.commercialUseVerified!==true||asset.useScope!==context.useScope||!nonempty(context.useScope))return out("hold","portfolio-use");
  if(!["fictional-concept","documented-client-work"].includes(asset.provenance)||asset.disclosureAccurate!==true||asset.claimsSupported!==true)return out("hold","portfolio-truth");
  if(!nonempty(context.objective)||asset.objectiveMatchVerified!==true||asset.matchedObjective!==context.objective)return out("hold","portfolio-relevance");
  return out("eligible","portfolio-match-only",{assetId:asset.id,version:asset.version,dispatchAuthorized:false});
}
export function commercialReadiness(facts={},policy={}){
  const approach=approachId(facts.approach);
  if(!["personalized-sample","campaign-led"].includes(approach))return out("hold","unknown-approach");
  if(facts.suppressed===true||facts.priorContact===true)return out("excluded","initial-contact-ineligible");
  if(facts.suppressed!==false||facts.priorContact!==false||facts.unresolvedEffect!==false||facts.identityVerified!==true||facts.historyVerified!==true||!nonempty(facts.businessId))return out("hold","identity-history");
  if(policy.active!==true||policy.approach!==approach||!nonempty(policy.revision)||facts.approachRevision!==policy.revision||facts.selectionScopeVerified!==true||facts.selectedApproach!==approach||facts.selectionExclusive!==true)return out("hold","approach-selection");
  if(facts.qualified!==true||facts.routeCurrent!==true||facts.lawfulEligibilityVerified!==true||facts.truthfulDraft!==true||facts.draftApproach!==approach)return out("hold","preparation");
  if(approach==="personalized-sample"){
    const pack=facts.pack;
    if(!Array.isArray(pack)||pack.length!==5||new Set(pack.map(x=>x?.id)).size!==5||!pack.every((x,i)=>x&&x.shot===requiredPack[i]&&nonempty(x.id)&&nonempty(x.version)&&x.approvedVersion===x.version&&x.reviewedVersion===x.version&&x.businessId===facts.businessId&&x.rightsVerified===true&&x.privateUseVerified===true&&x.revoked===false))return out("hold","exact-pack");
  }else{
    if(policy.pilotAuthorized!==true||facts.signalCurrent!==true||!nonempty(facts.signalRef)||!nonempty(facts.objective))return out("hold","campaign-signal-or-pilot");
    if(!units(policy.maxPilotOpportunities)||policy.maxPilotOpportunities===0||!units(facts.pilotSelectionCount)||facts.pilotSelectionCount===0||facts.pilotCountVerified!==true||facts.pilotSelectionCount>policy.maxPilotOpportunities)return out("hold","campaign-capacity");
    if(facts.newPrecontactAssets!==0||facts.newPrecontactCredits!==0)return out("hold","campaign-resource-limit");
    const match=portfolioMatch(facts.portfolio,{objective:facts.objective,link:facts.portfolioLink,useScope:policy.useScope});
    if(match.status!=="eligible")return match;
  }
  return out("eligible","preparation-only",{approach,dispatchAuthorized:false});
}
export function acceptedEngagement(facts={}){
  if(facts.cancelled===true||facts.withdrawn===true)return out("hold","engagement-withdrawn");
  if(facts.cancelled!==false||facts.withdrawn!==false)return out("hold","engagement-state");
  if(facts.accepted!==true||facts.acceptanceVerified!==true)return out("hold","interest-not-agreement");
  if(!nonempty(facts.engagementId)||!nonempty(facts.scopeVersion)||facts.acceptedScopeVersion!==facts.scopeVersion||!nonempty(facts.termsVersion)||facts.acceptedTermsVersion!==facts.termsVersion||facts.termsVerified!==true||facts.rightsVerified!==true||facts.feasible!==true)return out("hold","agreement-evidence");
  if(!["voluntary-after-delivery","fixed"].includes(facts.termsMode))return out("hold","terms-mode");
  if(facts.termsMode==="fixed"&&(!units(facts.agreedAmount)||!units(facts.requiredBeforeProduction)||facts.requiredBeforeProduction>facts.agreedAmount||!nonempty(facts.currency)||!/^[A-Z]{3}$/.test(facts.currency)))return out("hold","fixed-terms");
  return out("eligible","agreement-only",{productionAuthorized:false});
}
// Events are verified receipts/refunds in the same engagement and currency.
// Unknown/duplicate/contradictory inputs hold; no conversion, assumed zero, or debt inference.
export function paymentEvidence(facts={},events=[]){
  if(!nonempty(facts.engagementId)||!nonempty(facts.currency)||!/^[A-Z]{3}$/.test(facts.currency)||!Array.isArray(events)||facts.paymentHistoryVerified!==true)return out("hold","payment-history");
  const seen=new Set(),receipts=new Map(),refunds=new Map();
  let total=0;
  for(const e of events){
    if(!e||!nonempty(e.id)||seen.has(e.id)||e.engagementId!==facts.engagementId||e.currency!==facts.currency||e.verified!==true||!units(e.amount)||e.amount===0||!["receipt","refund"].includes(e.kind))return out("hold","payment-event");
    seen.add(e.id);
    if(e.kind==="receipt"){receipts.set(e.id,e.amount);total+=e.amount;if(!units(total))return out("hold","payment-total");}
  }
  for(const e of events)if(e.kind==="refund"){
    const original=receipts.get(e.receiptId),prior=refunds.get(e.receiptId)||0;
    if(original===undefined||e.amount>original-prior)return out("hold","refund-evidence");
    refunds.set(e.receiptId,prior+e.amount);total-=e.amount;
  }
  return out("eligible","receipt-evidence-only",{netReceived:total});
}
export function productionGate(facts={},events=[]){
  const a=acceptedEngagement(facts);if(a.status!=="eligible")return a;
  if(facts.productionScopeVerified!==true||facts.authorizedScopeVersion!==facts.scopeVersion||facts.authorizedTermsVersion!==facts.termsVersion||facts.budgetVerified!==true||facts.capacityVerified!==true||facts.g2Pass!==true||facts.g2Experimental!==false)return out("hold","production-gates");
  if(facts.termsMode==="fixed"&&facts.requiredBeforeProduction>0){
    const p=paymentEvidence(facts,events);if(p.status!=="eligible"||p.netReceived<facts.requiredBeforeProduction)return out("hold","payment-prerequisite");
  }
  return out("eligible","production-preflight-only",{effectAuthorized:false});
}
export function settlement(facts={},events=[]){
  const a=acceptedEngagement(facts);if(a.status!=="eligible")return a;
  if(facts.deliveryVerified!==true||!nonempty(facts.approvedExportVersion)||facts.deliveredExportVersion!==facts.approvedExportVersion||facts.engagementCompleted!==true)return out("hold","delivery-or-completion");
  const p=paymentEvidence(facts,events);if(p.status!=="eligible")return p;
  if(facts.termsMode==="fixed"){
    if(p.netReceived!==facts.agreedAmount)return out("hold","settlement-unresolved",{netReceived:p.netReceived});
    if(p.netReceived===0&&facts.zeroAgreed!==true)return out("hold","zero-not-agreed");
  }else if(p.netReceived===0&&facts.zeroAgreed!==true)return out("hold","zero-not-agreed");
  if(facts.settlementVerified!==true)return out("hold","settlement-evidence");
  return out("eligible",p.netReceived===0?"zero-agreed":"received",{netReceived:p.netReceived});
}
