/** Pure campaign evidence projection. Not an authorization, ledger, or dispatch adapter. */
const fail=(m)=>{throw new TypeError(m)};
const shape=(o,keys,label)=>{if(!o||typeof o!=="object"||Array.isArray(o)||Object.getPrototypeOf(o)!==Object.prototype)fail(label); for(const k of Object.keys(o))if(!keys.includes(k))fail(label+": unknown "+k);return o};
const id=(v,n="id")=>{if(typeof v!=="string"||! /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,119}$/.test(v)||v.includes(".."))fail(n);return v};
const enumv=(v,a,n)=>{if(!a.includes(v))fail(n);return v};
const arr=(v,n)=>{if(!Array.isArray(v))fail(n);return v};
const integer=(v,n)=>{if(!Number.isSafeInteger(v)||v<0)fail(n);return v};
const num=(v,n)=>{if(typeof v!=="number"||!Number.isFinite(v)||v<0)fail(n);return v};
const sum=(a,b)=>{const x=a+b;if(!Number.isSafeInteger(x))fail("unsafe sum");return x};
const date=(v,n)=>{if(typeof v!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString()!==v)fail(n);return v};
const zone=(v)=>{if(typeof v!=="string"||!v||v.length>64)fail("timezone");try{new Intl.DateTimeFormat("en",{timeZone:v})}catch{fail("timezone")}return v};
const range=(o)=>{date(o.start,"start");date(o.end,"end");if(o.start>=o.end)fail("window");zone(o.timezone)};
const nested=(c,p)=>{if(c.start<p.start||c.end>p.end||c.timezone!==p.timezone)fail("window outside parent")};
const unique=(items,key,n)=>{const m=new Map;for(const x of items){const k=key(x);if(m.has(k))fail("duplicate "+n);m.set(k,x)}return m};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const brandRow=(x,b)=>{if(x.brand!==b)fail("foreign brand")};
const flags=["planned","approved","ready","scheduled","uncertain","failed","owner-confirmed","verified"];
const domains=["instagram","facebook","tiktok","linkedin","x","youtube","substack","website","email","other"];
const outcomeClasses=["qualified-inquiry","confirmed-opt-in","sale","validated-intent","declared-proxy"];
const coverage=["complete","partial","unknown"];
const ref=(v,n)=>id(v,n);
const maybeRef=(v,n)=>v===null?null:ref(v,n);
const refs=(v,n)=>arr(v,n).map(x=>ref(x,n));
const assertRef=(m,k,n)=>{if(!m.has(k))fail("unknown "+n);return m.get(k)};
const descriptorKeys=["format","palette","tone","cta","theme"];
const descriptor=(d)=>{shape(d,descriptorKeys,"creative");for(const k of descriptorKeys)id(d[k],k)};
function metric(m){
 shape(m,["id","role","outcomeClass","decisionMappingRef","definitionRef","kind","unit","numeratorRef","denominatorRef","platform","account","traffic","cohortRef","attributionRef","sourceRef","aggregation","direction","threshold","minSample","scope","baseline"],"metric");
 id(m.id);enumv(m.role,["primary","guardrail","diagnostic"],"metric role");
 if(m.role==="primary"){enumv(m.outcomeClass,outcomeClasses,"primary must be useful");ref(m.decisionMappingRef,"decision mapping")}
 else {maybeRef(m.outcomeClass,"outcome class");maybeRef(m.decisionMappingRef,"decision mapping")}
 ref(m.definitionRef,"definition");enumv(m.kind,["count","rate","unique"],"metric kind");id(m.unit);
 if(m.kind==="rate"){ref(m.numeratorRef,"numerator");ref(m.denominatorRef,"denominator");if(m.numeratorRef===m.denominatorRef)fail("rate definitions")}
 else if(m.numeratorRef!==null||m.denominatorRef!==null)fail("not rate");
 enumv(m.platform,domains,"platform");id(m.account);enumv(m.traffic,["organic","paid"],"traffic");
 for(const k of ["cohortRef","attributionRef","sourceRef"])ref(m[k],k);
 enumv(m.aggregation,["single","disjoint-sum"],"aggregation");
 if(m.kind==="unique"&&m.aggregation!=="single")fail("unique cannot sum");
 enumv(m.scope,["account","placement","nonplacement"],"metric scope");shape(m.baseline,["status","value","sourceRef","windowRef"],"baseline");enumv(m.baseline.status,["known","unknown"],"baseline status");if(m.baseline.status==="known"){num(m.baseline.value,"baseline value");ref(m.baseline.sourceRef,"baseline source");ref(m.baseline.windowRef,"baseline window")}else if(m.baseline.value!==null||m.baseline.sourceRef!==null||m.baseline.windowRef!==null)fail("unknown baseline");enumv(m.direction,["at-least","at-most"],"direction");num(m.threshold,"threshold");integer(m.minSample,"minSample");if(m.minSample<1)fail("min sample");
}
function validate(input){
 shape(input,["schema","brand","strategies","campaigns","placements","observations","resources","reviews"],"projection");
 if(input.schema!==1)fail("schema");const brand=id(input.brand,"brand");
 const strategies=unique(arr(input.strategies,"strategies"),x=>id(x.id),"strategy");
 for(const s of strategies.values()){
  shape(s,["id","brand","start","end","timezone","objectives","waves"],"strategy");brandRow(s,brand);range(s);
  unique(arr(s.objectives,"objectives"),x=>{shape(x,["id","goalRef"],"objective");ref(x.goalRef,"goal");return id(x.id)},"objective");
  unique(arr(s.waves,"waves"),x=>{shape(x,["id","start","end","timezone"],"wave");range(x);nested(x,s);return id(x.id)},"wave")
 }
 const campaigns=unique(arr(input.campaigns,"campaigns"),x=>id(x.id),"campaign");
 for(const c of campaigns.values()){
  shape(c,["id","brand","strategyId","objectiveId","waveId","goalRef","kind","start","end","timezone","cutoff","hypothesisRef","audienceRef","metrics","ab","priorLessonIds","costCoverage","cashCoverage","destinations"],"campaign");brandRow(c,brand);range(c);date(c.cutoff,"cutoff");if(c.cutoff<c.end)fail("cutoff before end");
  enumv(c.kind,["campaign","routine","ad-hoc"],"kind");ref(c.goalRef,"goal");ref(c.hypothesisRef,"hypothesis");ref(c.audienceRef,"audience");enumv(c.costCoverage,coverage,"cost coverage");const destinations=unique(arr(c.destinations,"destinations"),d=>{shape(d,["platform","account","scopeRef"],"destination");enumv(d.platform,domains,"platform");id(d.account);ref(d.scopeRef,"declared scope");return d.platform+"|"+d.account},"destination");if(!destinations.size)fail("declared destination required");unique(arr(c.cashCoverage,"cash coverage"),v=>{shape(v,["currency","coverage"],"cash coverage");if(!/^[A-Z]{3}$/.test(v.currency))fail("cash currency");enumv(v.coverage,coverage,"cash coverage status");return v.currency},"cash currency");
  if(c.strategyId!==null){const s=assertRef(strategies,c.strategyId,"strategy");nested(c,s);if(!s.objectives.some(o=>o.id===c.objectiveId&&o.goalRef===c.goalRef))fail("objective goal mismatch");if(c.waveId!==null){const w=s.waves.find(x=>x.id===c.waveId);if(!w)fail("wave");nested(c,w)}}
  else if(c.objectiveId!==null||c.waveId!==null)fail("unlinked objective");
  const ms=unique(arr(c.metrics,"metrics"),m=>{metric(m);if(!destinations.has(m.platform+"|"+m.account))fail("metric destination scope");return m.id},"metric");if([...ms.values()].filter(m=>m.role==="primary").length!==1)fail("one primary");
  if(c.ab!==null){shape(c.ab,["factor","control","treatment","assignment","assignmentRef","uncertaintyRef","confounderRef","minLift"],"ab");enumv(c.ab.factor,descriptorKeys,"factor");descriptor(c.ab.control);descriptor(c.ab.treatment);const differences=descriptorKeys.filter(k=>c.ab.control[k]!==c.ab.treatment[k]);if(differences.length!==1||differences[0]!==c.ab.factor)fail("one factor");enumv(c.ab.assignment,["randomized","observational"],"assignment");ref(c.ab.assignmentRef,"assignment");maybeRef(c.ab.uncertaintyRef,"uncertainty");maybeRef(c.ab.confounderRef,"confounders");num(c.ab.minLift,"min lift")}
  refs(c.priorLessonIds,"prior lessons");unique(c.priorLessonIds,x=>x,"prior lesson");
 }
 const placements=unique(arr(input.placements,"placements"),p=>id(p.id),"placement");
 unique([...placements.values()],p=>[p.brand,p.platform,p.account,p.intent].join("|"),"intent");
 for(const p of placements.values()){
  shape(p,["id","brand","campaignId","platform","account","intent","at","creative","version","manifest","variant","state","reviewRef","approvalRef","permissionRef","effect","repeatOf"],"placement");brandRow(p,brand);
  const c=assertRef(campaigns,p.campaignId,"campaign");enumv(p.platform,domains,"platform");id(p.account);if(!c.destinations.some(d=>d.platform===p.platform&&d.account===p.account))fail("placement destination scope");id(p.intent);date(p.at,"placement time");if(p.at<c.start||p.at>=c.end)fail("placement outside window");
  descriptor(p.creative);id(p.version);arr(p.manifest,"manifest");for(const a of p.manifest){shape(a,["assetId","version"],"asset");id(a.assetId);id(a.version)}
  if(p.manifest.length===0&&p.creative.format!=="text")fail("nontext needs asset");if(p.variant!==null){enumv(p.variant,["control","treatment"],"variant");if(!c.ab||!descriptorKeys.every(k=>c.ab[p.variant][k]===p.creative[k]))fail("variant creative mismatch")}
  enumv(p.state,flags,"state");for(const k of ["reviewRef","approvalRef","permissionRef"])maybeRef(p[k],k);
  if(["approved","ready","scheduled","uncertain","owner-confirmed","verified"].includes(p.state)&&(!p.reviewRef||!p.approvalRef))fail("review/approval evidence required");
  if(["scheduled","uncertain","owner-confirmed","verified"].includes(p.state)&&!p.permissionRef)fail("placement authority evidence required");
  if(["owner-confirmed","verified"].includes(p.state)){
   const e=shape(p.effect,["intent","version","manifest","platform","account","sourceRef","at","kind"],"effect");
   if(e.intent!==p.intent||e.version!==p.version||e.platform!==p.platform||e.account!==p.account||!same(e.manifest,p.manifest)||e.kind!==p.state)fail("effect exact identity mismatch");
   ref(e.sourceRef,"effect source");date(e.at,"effect time");if(e.at<c.start||e.at>=c.end)fail("effect outside campaign");
  }else if(p.effect!==null)fail("nonpublished state cannot claim effect");
  if(p.repeatOf!==null){const prior=assertRef(placements,p.repeatOf,"repeat");if(prior.brand!==p.brand||prior.platform!==p.platform||prior.account!==p.account||prior.state!=="verified"||!prior.effect||prior.effect.at>=p.at||prior.id===p.id)fail("repeat prior not verified")}
 }
 const obs=unique(arr(input.observations,"observations"),x=>id(x.id),"observation");
 for(const o of obs.values()){
  shape(o,["id","brand","campaignId","metricId","variant","start","end","timezone","capture","cohortRef","partitionRef","disjointEvidenceRef","definitionRef","platform","account","traffic","attributionRef","sourceRef","evidenceRef","coverage","status","value","numerator","denominator","sample","placementIds","measurementId","executionEvidenceRef"],"observation");brandRow(o,brand);
  const c=assertRef(campaigns,o.campaignId,"campaign");const m=c.metrics.find(x=>x.id===o.metricId);if(!m)fail("metric");range(o);nested(o,c);date(o.capture,"capture");if(o.capture<o.end)fail("capture before window end");
  for(const k of ["cohortRef","definitionRef","platform","account","traffic","attributionRef","sourceRef"])if(o[k]!==m[k])fail("incomparable "+k);
  ref(o.partitionRef,"partition");refs(o.placementIds,"placement attribution");unique(o.placementIds,v=>v,"attributed placement");if(m.scope!=="placement"&&o.placementIds.length)fail("non-placement scope cannot attribute placements");maybeRef(o.executionEvidenceRef,"non-placement execution evidence");if(m.scope==="nonplacement"&&o.status==="observed"&&!o.executionEvidenceRef)fail("non-placement outcome requires execution evidence");if((m.scope!=="nonplacement"||o.status==="missing")&&o.executionEvidenceRef!==null)fail("unexpected non-placement execution evidence");if(m.scope==="placement"&&o.status==="observed"&&!o.placementIds.length)fail("placement scope requires verified effect");for(const k of o.placementIds){const p=assertRef(placements,k,"attributed placement");if(p.campaignId!==c.id||p.platform!==o.platform||p.account!==o.account||p.variant!==o.variant||p.state!=="verified"||!p.effect||p.effect.at<o.start||p.effect.at>=o.end)fail("attribution requires exact verified placement")}maybeRef(o.disjointEvidenceRef,"disjoint evidence");enumv(o.coverage,coverage,"coverage");enumv(o.status,["observed","missing"],"status");
  if(o.variant!==null){enumv(o.variant,["control","treatment"],"variant");if(!c.ab)fail("unexpected variant")}
  if(o.status==="missing"){if(o.measurementId!==null)fail("missing measurement id");if(o.value!==null||o.numerator!==null||o.denominator!==null||o.sample!==null||o.evidenceRef!==null||o.coverage!=="unknown")fail("missing is not zero")}
  else {ref(o.measurementId,"canonical measurement");ref(o.evidenceRef,"observation evidence");integer(o.sample,"sample");if(m.kind==="rate"){integer(o.numerator,"numerator");integer(o.denominator,"denominator");if(o.value!==null||o.numerator>o.denominator)fail("rate counts")}else{integer(o.value,"value");if(o.numerator!==null||o.denominator!==null)fail("nonrate")}}
 }
 unique([...obs.values()].filter(o=>o.status==="observed"),o=>[o.sourceRef,o.measurementId].join("|"),"canonical measurement");
 unique([...obs.values()],o=>[o.campaignId,o.metricId,o.variant,o.partitionRef,o.start,o.end].join("|"),"observation partition");
 const resources=new Map(),receipts=new Map();
 for(const r of arr(input.resources,"resources")){
  shape(r,["id","receiptRef","brand","resource","unit","costClass","state","quantity","sourceRef","attempt","refundOf","allocations"],"resource");brandRow(r,brand);id(r.id);ref(r.receiptRef,"receipt line");if(receipts.has(r.receiptRef)&&receipts.get(r.receiptRef)!==r.id)fail("receipt line maps to multiple economic events");receipts.set(r.receiptRef,r.id);ref(r.sourceRef,"resource source");
  enumv(r.resource,["human-time","agent-time","compute","credit","cash"],"resource");id(r.unit);if(r.resource==="cash"&&!/^[A-Z]{3}$/.test(r.unit))fail("currency");if(r.resource==="credit"&&!r.unit.startsWith("credit:"))fail("credit provider unit");
  enumv(r.costClass,["fixed","marginal"],"cost class");enumv(r.state,["actual","estimate","reserved","committed","unresolved","refunded"],"cost state");enumv(r.attempt,["completed","failed","rejected","pending"],"attempt");
  if(r.state==="unresolved"){if(r.quantity!==null)fail("unresolved quantity")}else integer(r.quantity,"resource quantity");
  if(r.state==="refunded")ref(r.refundOf,"refund link");else if(r.refundOf!==null)fail("refund link outside refund");
  let ppm=0;const allocations=unique(arr(r.allocations,"allocations"),a=>{shape(a,["campaignId","ppm"],"allocation");assertRef(campaigns,a.campaignId,"allocation campaign");if(integer(a.ppm,"ppm")===0)fail("zero allocation");ppm=sum(ppm,a.ppm);return a.campaignId},"allocation campaign");if(ppm>1000000||!allocations.size)fail("allocation overflow/empty");
  const old=resources.get(r.id);
  const canonical=({receiptRef,...v})=>v;
  if(old&&!same(canonical(old),canonical(r)))fail("economic event conflict");
  if(!old)resources.set(r.id,r)
 }
 const refunds=new Map();
 for(const r of resources.values())if(r.state==="refunded"){
  const x=assertRef(resources,r.refundOf,"refund event");if(x.state!=="actual"||x.resource!==r.resource||x.unit!==r.unit||x.costClass!==r.costClass||!same(x.allocations,r.allocations))fail("refund scope mismatch");const total=sum(refunds.get(x.id)||0,r.quantity);if(total>x.quantity)fail("refund exceeds actual");refunds.set(x.id,total)
 }
 const reviews=unique(arr(input.reviews,"reviews"),x=>id(x.id),"review");
 for(const r of reviews.values()){
  shape(r,["id","brand","campaignId","decision","evidenceRefs","reasonRef","uncertaintyRef","ownerRef","checkpoint","nextCampaignId"],"review");brandRow(r,brand);const c=assertRef(campaigns,r.campaignId,"review campaign");enumv(r.decision,["KEEP","CHANGE","TEST","STOP"],"decision");refs(r.evidenceRefs,"review evidence");if(!r.evidenceRefs.length)fail("decision evidence");for(const k of ["reasonRef","uncertaintyRef","ownerRef"])ref(r[k],k);date(r.checkpoint,"checkpoint");if(r.checkpoint<c.end)fail("premature checkpoint");
  if(r.nextCampaignId!==null){const next=assertRef(campaigns,r.nextCampaignId,"next campaign");if(next.start<c.end||r.checkpoint>next.start||!next.priorLessonIds.includes(r.id))fail("continuation invalid")}
 }
 for(const c of campaigns.values())for(const lesson of c.priorLessonIds){const r=assertRef(reviews,lesson,"prior lesson");if(r.nextCampaignId!==c.id||assertRef(campaigns,r.campaignId,"prior campaign").end>c.start)fail("dangling/cyclic prior lesson")}
 return {campaigns,placements,obs,resources,reviews};
}
function observationSummary(c,m,observations,variant){
 const rows=observations.filter(o=>o.campaignId===c.id&&o.metricId===m.id&&o.variant===variant);
 const result={status:"unknown",value:null,sample:null,reason:"missing"};
 if(!rows.length||rows.some(o=>o.status==="missing"))return result;
 if(rows.some(o=>o.capture>c.cutoff))return {...result,status:"late",reason:"after cutoff"};
 if(rows.some(o=>o.coverage!=="complete"||o.start!==c.start||o.end!==c.end))return {...result,reason:"coverage/window incomplete"};
 if(rows.length>1&&(m.aggregation!=="disjoint-sum"||!rows[0].disjointEvidenceRef||rows.some(o=>o.disjointEvidenceRef!==rows[0].disjointEvidenceRef)||new Set(rows.map(o=>o.partitionRef)).size!==rows.length))return {...result,reason:"overlap/incomparable"};
 const total=key=>rows.reduce((a,o)=>sum(a,o[key]),0);
 const denominator=m.kind==="rate"?total("denominator"):null;
 const sample=m.kind==="rate"?denominator:total("sample");
 if(denominator===0)return {...result,status:"undefined-rate",sample,reason:"zero denominator"};
 const value=m.kind==="rate"?total("numerator")/denominator:total("value");
 return {status:"observed",value,sample,reason:sample<m.minSample?"low sample":"complete"};
}
const meets=(m,v)=>m.direction==="at-least"?v>=m.threshold:v<=m.threshold;
function compareAB(c,primary){
 if(!c.ab)return null;
 const a=primary.control,b=primary.treatment;
 if(!a||!b||a.status!=="observed"||b.status!=="observed"||a.reason!=="complete"||b.reason!=="complete")return {status:"insufficient",lift:null,causalClaim:false};
 const lift=primary.metric.direction==="at-least"?b.value-a.value:a.value-b.value;
 return {status:c.ab.assignment==="randomized"?"randomized-review-required":"observational",lift,thresholdMet:lift>=c.ab.minLift,controlSample:a.sample,treatmentSample:b.sample,uncertaintyRef:c.ab.uncertaintyRef,confounderRef:c.ab.confounderRef,causalClaim:false};
}
function decision(c,metrics,executed){
 const primary=metrics.find(x=>x.role==="primary");
 const relevant=x=>c.ab?[x.control,x.treatment]:[x.result];
 if(metrics.some(x=>x.role==="guardrail"&&relevant(x).some(r=>r?.status==="observed"&&r.reason==="complete"&&!meets(x.metric,r.value))))return {decision:"STOP",reason:"guardrail breached"};
 if(metrics.some(x=>["primary","guardrail"].includes(x.role)&&relevant(x).some(r=>r?.status!=="observed"||r.reason!=="complete")))return {decision:"TEST",reason:"insufficient evidence"};
 if(!executed)return {decision:"TEST",reason:"account aggregate without verified campaign execution"};
 if(c.ab){
  const a=primary.control,b=primary.treatment;
  if(!a||!b||a.reason!=="complete"||b.reason!=="complete"||c.ab.assignment!=="randomized"||!c.ab.uncertaintyRef||!c.ab.confounderRef)return {decision:"TEST",reason:"A/B descriptive only"};
  const lift=primary.metric.direction==="at-least"?b.value-a.value:a.value-b.value;
  if(lift<c.ab.minLift)return {decision:"TEST",reason:"predeclared lift not met"};
  // Evidence reference alone cannot prove statistical significance or causal effect.
  return {decision:"TEST",reason:"matched randomized result requires independent uncertainty review",lift}
 }
 return meets(primary.metric,primary.result.value)?{decision:"KEEP",reason:"observed target met; descriptive only"}:{decision:"CHANGE",reason:"observed target not met; descriptive only"};
}
function resourcesFor(c,resources){
 const totals=new Map();let incomplete=c.costCoverage!=="complete",seenActual=false;
 for(const r of resources.values()) {
  const a=r.allocations.find(a=>a.campaignId===c.id);if(!a)continue;if(r.state==="actual")seenActual=true;
  if(["unresolved","reserved","committed"].includes(r.state)||r.allocations.reduce((n,x)=>n+x.ppm,0)!==1000000){incomplete=true}
  if(r.quantity===null)continue;
  const amount=BigInt(r.quantity)*BigInt(a.ppm); // numerator over one million; exact, no premature rounding
  const key=[r.resource,r.unit,r.costClass,r.state].join("|");
  totals.set(key,(totals.get(key)||0n)+amount)
 }
 if(!seenActual)incomplete=true;
 return {coverage:incomplete?"partial-or-unknown":"complete",cashCoverage:c.cashCoverage.map(v=>({currency:v.currency,declared:v.coverage,effective:v.coverage==="complete"&&[...resources.values()].some(r=>r.resource==="cash"&&r.unit===v.currency&&r.costClass==="marginal"&&r.state==="actual"&&r.allocations.some(a=>a.campaignId===c.id))&&!incomplete?"complete":"partial-or-unknown"})),subtotals:[...totals].map(([key,v])=>({key,quantityMillionths:v.toString()})),costPerResult:null};
}
export function projectCampaigns(input){
 const {campaigns,placements,obs,resources,reviews}=validate(input);
 return [...campaigns.values()].map(c=>{
  const campaignsPlacements=[...placements.values()].filter(p=>p.campaignId===c.id);
  const counts=Object.fromEntries(flags.map(f=>[f,campaignsPlacements.filter(p=>p.state===f).length]));
  const metrics=c.metrics.map(m=>({id:m.id,role:m.role,metric:m,result:observationSummary(c,m,[...obs.values()],null),...(c.ab?{control:observationSummary(c,m,[...obs.values()],"control"),treatment:observationSummary(c,m,[...obs.values()],"treatment")}:{})}));
  const costs=resourcesFor(c,resources);
  const primary=metrics.find(m=>m.role==="primary");
  const executed=primary.metric.scope!=="account"||campaignsPlacements.some(p=>p.state==="verified"&&p.platform===primary.metric.platform&&p.account===primary.metric.account);
  // Exact rational monetary ratio, only when complete with observed positive useful count.
  if(costs.coverage==="complete"&&primary.metric.scope!=="account"&&primary.metric.kind==="count"&&primary.result.status==="observed"&&primary.result.reason==="complete"&&primary.result.value>0){
   const currencies=new Map();
   for(const s of costs.subtotals){const [resource,unit,clas,state]=s.key.split("|");if(resource==="cash"&&clas==="marginal"&&["actual","refunded"].includes(state))currencies.set(unit,(currencies.get(unit)||0n)+(state==="refunded"?-1n:1n)*BigInt(s.quantityMillionths))}
   const complete=[...currencies].filter(([currency])=>costs.cashCoverage.some(v=>v.currency===currency&&v.effective==="complete"));if(complete.length)costs.costPerResult=complete.map(([currency,numerator])=>({currency,numerator:numerator.toString(),denominator:(1000000n*BigInt(primary.result.value)).toString(),unit:"declared cash minor units per outcome"}))
  }
  return {brand:input.brand,campaignId:c.id,counts,metrics,resources:costs,recommendation:decision(c,metrics,executed),accountAggregateOnly:primary.metric.scope==="account",abComparison:compareAB(c,primary),reviews:[...reviews.values()].filter(r=>r.campaignId===c.id),priorLessonIds:c.priorLessonIds,externalEffectsAuthorized:false}
 })
}
export function validateReleaseEvidence(e,expectedHead){
 shape(e,["head","referenceSuite","integrity","independentReviewHead","ownerAuthorizationHead","privacyReviewHead"],"release evidence");
 id(expectedHead);for(const k of ["head","independentReviewHead","ownerAuthorizationHead","privacyReviewHead"])if(e[k]!==expectedHead)return false;
 return e.referenceSuite===true&&e.integrity===true;
}
