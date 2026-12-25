import test from "node:test";
import assert from "node:assert/strict";
import {qualify,intake,replenishment} from "./qualification.mjs";
const policy={routes:["email","instagram-dm","facebook-dm"]};
const route=(name,overrides={})=>({route:name,firstParty:true,current:true,verified:true,...overrides});
const base={identityVerified:true,historyVerified:true,suppressed:false,priorContact:false,operating:"verified",selection:"eligible",routeSearchComplete:true,routes:[route("email")]};
test("operating evidence and eligible route are distinct; phone-only fails completed current-profile search",()=>{
  assert.equal(qualify({...base,operating:"unknown",routes:[route("phone")]},policy).reason,"operating-unknown");
  assert.deepEqual(qualify({...base,routes:[route("phone")]},policy),{status:"excluded",reason:"no-contact"});
  assert.equal(qualify({...base,routes:[route("phone")],routeSearchComplete:false},policy).status,"hold");
  assert.equal(qualify({...base,operating:"closed"},policy).reason,"no-longer-operational");
});
test("no site, premises or size is not a universal exclusion; configured first-party Facebook is sufficient for qualification only",()=>{
  const q=qualify({...base,routes:[route("facebook-dm")],website:false,premises:false,size:"chain"},policy);
  assert.deepEqual(q,{status:"eligible",reason:"qualification-only",route:"facebook-dm",dispatchAuthorized:false});
  assert.equal(qualify({...base,routes:[route("facebook-dm"),route("email")]},policy).route,"email");
  assert.deepEqual(qualify({...base,website:false,premises:false,size:"chain"},policy),qualify(base,policy));
});
test("guessed, stale, third-party and unknown route evidence cannot pass; alternate route policy must be explicit",()=>{
  for(const field of ["firstParty","current","verified"])assert.equal(qualify({...base,routes:[route("email",{[field]:false})]},policy).status,"excluded");
  assert.equal(qualify({...base,routes:[route("in-person")]},policy).status,"excluded");
  assert.equal(qualify({...base,routes:[route("in-person")]},{routes:["in-person"]}).status,"eligible");
  assert.equal(qualify(base,{}).reason,"route-policy");
  assert.equal(qualify(base,{routes:["email","email"]}).status,"hold");
});
test("suppression, prior contact, uncertain identity and history override otherwise attractive prospects",()=>{
  assert.equal(qualify({...base,suppressed:true},policy).reason,"hard-no");
  assert.equal(qualify({...base,priorContact:true},policy).reason,"prior-contact");
  for(const field of ["identityVerified","historyVerified","suppressed","priorContact"])assert.equal(qualify({...base,[field]:undefined},policy).status,"hold");
  assert.equal(qualify({...base,selection:"excluded"},policy).reason,"profile-exclusion");
});
const capacity={Photography:{verified:true,total:4,committed:2,protected:1,requested:1},Sales:{verified:true,total:3,committed:1,protected:1,requested:1}};
const f={work:"new-research",qualified:true,ownershipVerified:true,waveGap:2,capacity},a={active:true,nextRole:"Photography",maxWaveGap:3},b={active:true,nextRole:"Sales"};
test("wave boundary, verified capacity, shared commitments and protected editorial work",()=>{
  assert.equal(intake(f,a).remaining,0);
  assert.equal(intake({...f,waveGap:3},a).reason,"wave-limit");
  assert.equal(intake({...f,waveGap:4},a).reason,"wave-limit");
  assert.equal(intake({...f,waveGap:undefined},a).reason,"wave-gap-unknown");
  assert.equal(intake({...f,capacity:{Photography:{...capacity.Photography,protected:2}}},a).reason,"capacity");
  assert.equal(intake({...f,capacity:{Photography:{...capacity.Photography,verified:false}}},a).reason,"capacity-unknown");
  for(const total of [-1,NaN,Infinity,1.5])assert.equal(intake({...f,capacity:{Photography:{...capacity.Photography,total}}},a).status,"hold");
});
test("dependent role saturation does not stop another authorized profile; inactive approach and unknown ownership hold",()=>{
  const saturated={...f,waveGap:3,capacity:{...capacity,Photography:{...capacity.Photography,total:0}}};
  assert.equal(intake(saturated,a).status,"hold");
  assert.deepEqual(intake(saturated,b),{status:"eligible",reason:"intake-only",nextRole:"Sales",remaining:0,dispatchAuthorized:false});
  assert.equal(intake(saturated,{...b,active:false}).reason,"profile-inactive");
  assert.equal(intake({...saturated,ownershipVerified:false},b).reason,"selection-ownership");
});
test("actual replies, suppression and reconciliation are prioritized, never granted dispatch authority by intake",()=>{
  for(const work of ["suppression","rights-revocation","actual-reply","reconciliation"])assert.deepEqual(intake({work},{}),{status:"priority",reason:"existing-critical-work"});
  assert.equal(intake({work:"arbitrary-send"},{}).status,"hold");
});
test("configured reserve boundary and unknown history; Boss request is research-only",()=>{
  const q={verifiedUncontacted:3,deduplicated:true,unknownReconciled:true},p={threshold:4};
  assert.equal(replenishment(q,p).status,"eligible");
  assert.equal(replenishment({...q,verifiedUncontacted:4},p).reason,"reserve-sufficient");
  assert.equal(replenishment({...q,deduplicated:false},p).status,"hold");
  assert.equal(replenishment({...q,unknownReconciled:false},p).status,"hold");
  assert.equal(replenishment({bossRequest:true},{}).reason,"boss-request-research-only");
});
