import test from "node:test";
import assert from "node:assert/strict";
import {commercialReadiness,portfolioMatch,acceptedEngagement,paymentEvidence,productionGate,settlement} from "./commercial.mjs";
const a="personalized-sample",b="campaign-led",scope="sales:pilot";
const base={businessId:"business-1",identityVerified:true,historyVerified:true,suppressed:false,priorContact:false,unresolvedEffect:false,approachRevision:"r1",selectionScopeVerified:true,selectedApproach:a,selectionExclusive:true,qualified:true,routeCurrent:true,lawfulEligibilityVerified:true,truthfulDraft:true,draftApproach:a};
const pa={active:true,approach:a,revision:"r1"};
const pack=["F1","F2","F3","F4","F5"].map(shot=>({shot,id:shot,version:"v1",approvedVersion:"v1",reviewedVersion:"v1",businessId:base.businessId,rightsVerified:true,privateUseVerified:true,revoked:false}));
const portfolio={id:"film-1",version:"v1",approvedVersion:"v1",publicVersion:"v1",useVersion:"v1",revoked:false,restricted:false,publicAccessVerified:true,current:true,publicUrl:"https://example.com/film",rightsVerified:true,commercialUseVerified:true,useScope:scope,provenance:"fictional-concept",disclosureAccurate:true,claimsSupported:true,objectiveMatchVerified:true,matchedObjective:"product"};
const pb={active:true,approach:b,revision:"r1",pilotAuthorized:true,maxPilotOpportunities:5,useScope:scope};
const fb={...base,approach:b,selectedApproach:b,draftApproach:b,signalCurrent:true,signalRef:"record:signal",objective:"product",portfolio,portfolioLink:portfolio.publicUrl,newPrecontactAssets:0,newPrecontactCredits:0,pilotSelectionCount:1,pilotCountVerified:true};
test("legacy A interpretation preserves exactly ordered independently reviewed approved pack; not send permission",()=>{
  assert.deepEqual(commercialReadiness({...base,pack},pa),{status:"eligible",reason:"preparation-only",approach:a,dispatchAuthorized:false});
  for(const p of [pack.slice(1),[...pack].reverse(),[...pack.slice(0,4),pack[0]],pack.map(x=>({...x,businessId:"other"})),pack.map(x=>({...x,version:"v2"}))])assert.equal(commercialReadiness({...base,pack:p},pa).reason,"exact-pack");
});
test("B needs explicitly active distinct pilot, signal and zero new precontact assets/credits; no A permission",()=>{
  assert.equal(commercialReadiness(fb,pb).status,"eligible");
  assert.equal(commercialReadiness(fb,pb).dispatchAuthorized,false);
  for(const p of [pa,{...pb,active:false},{...pb,revision:"r2"}])assert.equal(commercialReadiness(fb,p).status,"hold");
  assert.equal(commercialReadiness(fb,{...pb,pilotAuthorized:false}).reason,"campaign-signal-or-pilot");
  for(const x of [{signalCurrent:false},{newPrecontactAssets:1},{newPrecontactCredits:1},{newPrecontactCredits:undefined}])assert.equal(commercialReadiness({...fb,...x},pb).status,"hold");
});
test("shared history, suppression and serialized selection are prerequisites for either profile",()=>{
  for(const [f,p] of [[{...base,pack},pa],[fb,pb]])for(const x of [{suppressed:true},{priorContact:true},{unresolvedEffect:true},{historyVerified:false},{selectionExclusive:false},{lawfulEligibilityVerified:false},{draftApproach:"other"}])assert.notEqual(commercialReadiness({...f,...x},p).status,"eligible");
});
test("portfolio match is exact version, permitted use, access, relevance and truthful disclosure, not publication authority",()=>{
  const context={objective:"product",link:portfolio.publicUrl,useScope:scope};
  assert.equal(portfolioMatch(portfolio,context).dispatchAuthorized,false);
  for(const x of [{revoked:true},{restricted:undefined},{version:"v2"},{publicVersion:"v2"},{useVersion:"v2"},{publicAccessVerified:false},{commercialUseVerified:false},{useScope:"other"},{provenance:"unknown"},{claimsSupported:false},{disclosureAccurate:false},{objectiveMatchVerified:false}])assert.equal(portfolioMatch({...portfolio,...x},context).status,"hold");
  assert.equal(portfolioMatch(portfolio,{...context,link:"https://example.com/other"}).reason,"portfolio-access");
});
const e={engagementId:"e1",scopeVersion:"s1",acceptedScopeVersion:"s1",termsVersion:"t1",acceptedTermsVersion:"t1",termsVerified:true,acceptanceVerified:true,accepted:true,cancelled:false,withdrawn:false,rightsVerified:true,feasible:true,termsMode:"fixed",agreedAmount:10000,requiredBeforeProduction:4000,currency:"EUR",productionScopeVerified:true,authorizedScopeVersion:"s1",authorizedTermsVersion:"t1",budgetVerified:true,capacityVerified:true,g2Pass:true,g2Experimental:false,paymentHistoryVerified:true,deliveryVerified:true,approvedExportVersion:"v1",deliveredExportVersion:"v1",engagementCompleted:true,settlementVerified:true};
const receipt=(id,amount,extra={})=>({id,amount,kind:"receipt",engagementId:"e1",currency:"EUR",verified:true,...extra});
const r1=receipt("r1",4000),r2=receipt("r2",6000);
test("interest, stale agreement, cancellation and invalid fixed terms do not authorize production",()=>{
  assert.equal(acceptedEngagement(e).productionAuthorized,false);
  for(const x of [{accepted:false},{cancelled:true},{withdrawn:true},{acceptedScopeVersion:"old"},{acceptedTermsVersion:"old"},{requiredBeforeProduction:10001},{agreedAmount:-1}])assert.equal(acceptedEngagement({...e,...x}).status,"hold");
});
test("prepayment prerequisite is independent of acquisition and does not substitute Film G2 or actual authority",()=>{
  assert.equal(productionGate(e,[]).reason,"payment-prerequisite");
  assert.equal(productionGate(e,[r1]).effectAuthorized,false);
  for(const x of [{g2Pass:false},{g2Experimental:true},{authorizedTermsVersion:"old"},{budgetVerified:false},{capacityVerified:false}])assert.equal(productionGate({...e,...x},[r1]).status,"hold");
  assert.equal(productionGate({...e,termsMode:"voluntary-after-delivery"},[]).status,"eligible");
});
test("actual installments, duplicate and unknown events, cross-currency, refund provenance",()=>{
  assert.equal(paymentEvidence(e,[r1,r2]).netReceived,10000);
  for(const events of [[r1,r1],[receipt("x",100,{verified:false})],[receipt("x",100,{currency:"USD"})],[receipt("x",100,{engagementId:"other"})],[receipt("x",-1)],[receipt("x",5000,{kind:"refund",receiptId:"r1"}),r1]])assert.equal(paymentEvidence(e,events).status,"hold");
  const refund=receipt("f1",1000,{kind:"refund",receiptId:"r1"});
  assert.equal(paymentEvidence(e,[refund,r1,r2]).netReceived,9000);
  assert.equal(paymentEvidence(e,[r1,refund,receipt("f2",3100,{kind:"refund",receiptId:"r1"})]).status,"hold");
});
test("payment before delivery is valid receipt evidence, not completed engagement; partial/refunded settlement stays unresolved",()=>{
  assert.equal(paymentEvidence(e,[r1,r2]).status,"eligible");
  assert.equal(settlement({...e,deliveryVerified:false},[r1,r2]).status,"hold");
  assert.equal(settlement({...e,deliveredExportVersion:"old"},[r1,r2]).status,"hold");
  assert.equal(settlement(e,[r1]).reason,"settlement-unresolved");
  assert.equal(settlement(e,[r1,r2]).reason,"received");
  assert.equal(settlement(e,[r1,r2,receipt("f1",1000,{kind:"refund",receiptId:"r1"})]).status,"hold");
});
test("voluntary after-delivery and explicit zero preserved without invented revenue or debt",()=>{
  const v={...e,termsMode:"voluntary-after-delivery"};
  assert.equal(settlement(v,[]).reason,"zero-not-agreed");
  assert.equal(settlement({...v,zeroAgreed:true},[]).netReceived,0);
  assert.equal(settlement({...v,zeroAgreed:true,paymentHistoryVerified:false},[]).status,"hold");
  assert.equal(settlement(v,[r1]).reason,"received");
});

test("pilot cap is verified and configurable; fifth selection passes and sixth holds",()=>{
  assert.equal(commercialReadiness({...fb,pilotSelectionCount:5},pb).status,"eligible");
  for(const f of [{pilotSelectionCount:6},{pilotSelectionCount:0},{pilotSelectionCount:undefined},{pilotCountVerified:false}])assert.equal(commercialReadiness({...fb,...f},pb).reason,"campaign-capacity");
  assert.equal(commercialReadiness({...fb,pilotSelectionCount:2},{...pb,maxPilotOpportunities:1}).reason,"campaign-capacity");
  assert.equal(commercialReadiness({...fb,portfolio:null},pb).status,"hold");
  assert.equal(productionGate({...e,g2Experimental:undefined},[r1]).status,"hold");
});

test("agreed fixed terms: no deposit, partial installments and full prepayment use existing gates",()=>{
 for(const required of [0,4000,10000]){
  const terms={...e,requiredBeforeProduction:required};
  const sufficient=required===0?[]:required===4000?[receipt("p1",1500),receipt("p2",2500)]:[r1,r2];
  assert.equal(acceptedEngagement(terms).status,"eligible");
  assert.equal(productionGate(terms,sufficient).status,"eligible");
  assert.equal(productionGate({...terms,g2Pass:false},sufficient).status,"hold");
  if(required>0)assert.equal(productionGate(terms,[receipt("short",required-1)]).reason,"payment-prerequisite");
  assert.equal(settlement({...terms,deliveryVerified:false},[r1,r2]).status,"hold");
  assert.equal(settlement(terms,[r1,r2]).reason,"received");
 }
 assert.equal(productionGate({...e,requiredBeforeProduction:0,accepted:false},[]).status,"hold");
 assert.equal(productionGate({...e,requiredBeforeProduction:0,authorizedTermsVersion:"obsolete"},[]).status,"hold");
 assert.equal(productionGate({...e,requiredBeforeProduction:10000},[r1,r2,receipt("refund",1000,{kind:"refund",receiptId:"r1"})]).status,"hold");
});
