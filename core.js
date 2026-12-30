(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.NutriData=api})(typeof globalThis!=='undefined'?globalThis:this, function(){
'use strict';
const columns=['record_id','month','county','site','screened','referred','followed_up','education_sessions','verified'];
const sites={'Machakos':['Market A','Community B'],'Nakuru':['Centre C','Mobile D'],'Nairobi':['Clinic E','Community F']};
const periods=['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
const trim=x=>String(x??'').trim();
const normalize=r=>Object.fromEntries(columns.map(k=>[k,trim(r[k])]));
const int=x=>/^\d+$/.test(trim(x))&&Number.isSafeInteger(Number(x));
const key=r=>[r.month,r.county.toLowerCase(),r.site.toLowerCase()].join('|');
function seed(){let rows=[];let id=0;periods.forEach((month,m)=>Object.entries(sites).forEach(([county,locs],c)=>locs.forEach((site,s)=>{id++;if(id===27)return;let screened=62+c*17+s*13+m*7, referred=9+c*3+s*2+m, followed_up=6+c*2+s+m;rows.push(normalize({record_id:'NUT-'+String(id).padStart(3,'0'),month,county,site,screened,referred,followed_up,education_sessions:3+m%3+s,verified:'yes'}));})));rows[6].referred='';rows[15].followed_up='99';rows[20].screened='900';rows[28].verified='no';rows.push({...rows[9],record_id:'NUT-037'});return rows}
function assess(rows){const counts={},ids={};for(const r of rows){const k=key(r);counts[k]=(counts[k]||0)+1;const id=r.record_id.toLowerCase();if(id)ids[id]=(ids[id]||0)+1}
return rows.map((r,i)=>{const problems=[],warnings=[];
if(!r.record_id)problems.push('Missing record ID');if(r.record_id&&ids[r.record_id.toLowerCase()]>1)problems.push('Duplicate record ID');
if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(r.month))problems.push('Invalid month');if(!r.county||!r.site)problems.push('Missing geography/site');
if(r.county&&r.site&&r.month&&counts[key(r)]>1)problems.push('Duplicate site/month');
for(const k of ['screened','referred','followed_up','education_sessions'])if(!int(r[k]))problems.push('Missing or invalid '+k.replaceAll('_',' '));
if(int(r.referred)&&int(r.screened)&&+r.referred>+r.screened)problems.push('Referrals exceed screenings');
if(int(r.followed_up)&&int(r.referred)&&+r.followed_up>+r.referred)problems.push('Follow-ups exceed same-month referrals');
if(!['yes','no'].includes(r.verified.toLowerCase()))problems.push('Invalid verification status');
if(r.verified.toLowerCase()!=='yes')warnings.push('Not verified');
if(int(r.screened)&&+r.screened>500)warnings.push('Screenings > 500: check demo threshold');
return {r,i,problems,warnings,ready:!problems.length&&!warnings.length};
})}
function summarize(items){const ready=items.filter(x=>x.ready),sum=k=>ready.reduce((s,x)=>s+Number(x.r[k]),0);return {records:items.length,ready:ready.length,screened:sum('screened'),referred:sum('referred'),followed_up:sum('followed_up'),sessions:sum('education_sessions'),rate:sum('referred')?sum('followed_up')/sum('referred')*100:0}}
function gaps(rows,county='',month=''){const found=new Set(rows.map(key)),out=[];for(const [c,ss] of Object.entries(sites))if(!county||c===county)for(const s of ss)for(const p of periods)if(!month||p===month){if(!found.has(key({county:c,site:s,month:p})))out.push({county:c,site:s,month:p})}return out}
function parseCSV(text){let lines=[],row=[],word='',quoted=false;
for(let i=0;i<text.length;i++){let c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){word+='"';i++}else if(c==='"'){quoted=false}else word+=c}else if(c==='"'&&!word){quoted=true}else if(c===','){row.push(word);word=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(word);if(row.some(v=>trim(v)))lines.push(row);row=[];word=''}else word+=c}if(quoted)throw Error('Unclosed CSV quote');row.push(word);if(row.some(v=>trim(v)))lines.push(row);if(lines.length<2)throw Error('Add a header and at least one data row.');let header=lines.shift().map((x,i)=>trim(i===0?x.replace(/^\uFEFF/,''):x).toLowerCase());if(columns.some(k=>!header.includes(k))||new Set(header).size!==header.length)throw Error('CSV header must contain all nine named fields. Download the template.');return lines.map((l,i)=>{if(l.length!==header.length)throw Error('Row '+(i+2)+' has an unexpected number of cells.');return normalize(Object.fromEntries(header.map((k,j)=>[k,l[j]])))})}
function toCSV(rows,fields=columns){const cell=x=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [fields.map(cell).join(','),...rows.map(r=>fields.map(k=>cell(r[k])).join(','))].join('\r\n')}
return{columns,sites,periods,normalize,seed,assess,summarize,gaps,parseCSV,toCSV,key};});
