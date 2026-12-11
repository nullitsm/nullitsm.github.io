/* NULL Endpoint shared shell v2.
   Used by preview/null-endpoint-threats-patches.html and
   preview/null-endpoint-vulnerabilities.html. Single source for session,
   RBAC, API client, audit, notifications, table sorting and filtering,
   column chooser, area and tab switching, and the cross-module CVE to patch
   link. Do not duplicate these functions in the pages. */
(function(){
'use strict';
var LS_AUDIT='null-endpoint-audit-v1';
var LS_POLICIES='null-endpoint-policies-v1';
var LS_GROUPS='null-endpoint-testgroups-v1';
var LS_NOTES='null-endpoint-vuln-notes-v1';
var LS_COLS='null-endpoint-columns-v1';
var API_BASE='';
try{API_BASE=window.sessionStorage.getItem('null-endpoint-api-base')||'';}catch(e){API_BASE='';}

/* Demo truth. Only the two enrolled endpoints are real records. There are
   no patch records and no CVE records until an agent assessment returns
   them. Never invent patch, CVE or device records here. */
var ENDPOINTS=[
 {id:'EP-001',name:'Mac workstation',os:'macOS 26.6.2',status:'Unassessed',lastScan:'Not available',health:'Unknown'},
 {id:'EP-002',name:'iPhone',os:'iOS 27.3',status:'Unassessed',lastScan:'Not available',health:'Unknown'}
];
var PATCHES=[];
var CVES=[];
var PATCH_DB={synchronized:false,lastSync:'Not available',catalog:'Vendor catalogs: Microsoft, Apple, Adobe, Mozilla'};
var FEEDS=[
 {name:'NIST National Vulnerability Database (NVD)',purpose:'CVE and vulnerability information',status:'Not connected',lastSync:'Not available'},
 {name:'CISA Known Exploited Vulnerabilities (KEV)',purpose:'Confirmed exploitation intelligence and remediation due dates',status:'Not connected',lastSync:'Not available'},
 {name:'FIRST Exploit Prediction Scoring System (EPSS)',purpose:'Exploitation probability in the next 30 days',status:'Not connected',lastSync:'Not available'},
 {name:'Microsoft Security Response Center (MSRC)',purpose:'Microsoft security advisories',status:'Not connected',lastSync:'Not available'},
 {name:'OSV',purpose:'Open-source software vulnerabilities',status:'Not connected',lastSync:'Not available'},
 {name:'Vendor advisories',purpose:'Affected versions, fixes and known issues',status:'Not connected',lastSync:'Not available'},
 {name:'NULL Endpoint Agent',purpose:'Installed software and assessment evidence from enrolled endpoints',status:'Not connected',lastSync:'Not available'}
];

function readJSON(key,fallback){try{var v=window.localStorage.getItem(key);return v?JSON.parse(v):fallback;}catch(e){return fallback;}}
function writeJSON(key,val){try{window.localStorage.setItem(key,JSON.stringify(val));}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function nowISO(){return new Date().toISOString();}

/* Session and RBAC. Identity comes from the authenticated session only.
   In this preview no session exists unless the Endpoint login created one,
   so the default is Viewer, read-only. */
function loadSession(){
  var s=null;
  try{s=JSON.parse(window.sessionStorage.getItem('null-endpoint-session')||'null');}catch(e){s=null;}
  if(s&&s.user){return {user:s.user,role:s.role||'Endpoint Administrator',tenant:s.tenant||'NULL Release Test',authenticated:true};}
  return {user:'Not signed in',role:'Viewer',tenant:'NULL Release Test',authenticated:false};
}
var SESSION=loadSession();
var ROLE_RANK={Viewer:0,Operator:1,'Patch Administrator':2,'Security Administrator':3,'Endpoint Administrator':4};
function can(role){return (ROLE_RANK[SESSION.role]||0)>=(ROLE_RANK[role]||99);}
function applyPermissions(){
  document.querySelectorAll('[data-requires]').forEach(function(el){
    var need=el.getAttribute('data-requires');
    if(!can(need)){
      el.disabled=true;
      el.title='Requires role: '+need+'. Current session role: '+SESSION.role+'. Sign in through the Endpoint login to obtain a role.';
    }
  });
  var ri=document.getElementById('roleIndicator');
  if(ri){ri.textContent=SESSION.authenticated?('Signed in as '+SESSION.user+' ('+SESSION.role+')'):('Viewer (read-only). Not signed in.');}
}

/* Toast and notifications. */
var toastTimer=null;
function toast(msg){
  var t=document.getElementById('toast');if(!t)return;
  t.textContent=msg;t.style.display='block';
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.style.display='none';},4000);
}
function notify(msg){
  var list=readJSON('null-endpoint-notifications-v1',[]);
  list.unshift({time:nowISO(),text:msg});
  writeJSON('null-endpoint-notifications-v1',list.slice(0,20));
  var n=document.getElementById('notifCount');if(n){n.textContent=String(list.length);}
}

/* Audit log. Append-only in this preview, stored in the browser. Every
   action that changes state, or attempts to, writes an entry. */
function audit(action,detail){
  var log=readJSON(LS_AUDIT,[]);
  log.push({time:nowISO(),actor:SESSION.user,role:SESSION.role,action:action,detail:detail||''});
  writeJSON(LS_AUDIT,log.slice(-200));
  renderAudit();
}
function renderAudit(){
  var el=document.getElementById('auditLog');if(!el)return;
  var log=readJSON(LS_AUDIT,[]);
  if(!log.length){el.innerHTML='<p class="empty">No audit events yet in this preview. Policy changes, scan requests, approvals, deployments and sign-out are recorded here.</p>';return;}
  var rows=log.slice(-30).reverse().map(function(e){
    return '<tr><td>'+esc(e.time)+'</td><td>'+esc(e.actor)+'</td><td>'+esc(e.role)+'</td><td>'+esc(e.action)+'</td><td>'+esc(e.detail)+'</td></tr>';
  }).join('');
  el.innerHTML='<table><thead><tr><th>Time</th><th>Actor</th><th>Role</th><th>Action</th><th>Detail</th></tr></thead><tbody>'+rows+'</tbody></table>';
}

/* API client. Tries the configured Endpoint API with a short timeout.
   When no API is reachable it reports unavailable and never invents data. */
function apiFetch(path,options){
  var url=(API_BASE||'')+path;
  if(!API_BASE){return Promise.resolve({ok:false,error:'No API base configured. Endpoint API is not hosted yet.'});}
  var ctrl=null;
  try{ctrl=new AbortController();}catch(e){ctrl=null;}
  var opts=options||{};
  opts.headers=opts.headers||{};
  try{var tok=window.sessionStorage.getItem('null-endpoint-token');if(tok){opts.headers.Authorization='Bearer '+tok;}}catch(e){}
  if(ctrl){opts.signal=ctrl.signal;setTimeout(function(){try{ctrl.abort();}catch(e){}},3000);}
  return fetch(url,opts).then(function(r){return r.json().then(function(b){return {ok:r.ok,status:r.status,body:b};}).catch(function(){return {ok:r.ok,status:r.status,body:null};});}).catch(function(err){return {ok:false,error:String(err&&err.message||err)};});
}
function setApiState(state,detail){
  document.querySelectorAll('[data-api-state]').forEach(function(el){el.textContent=state;});
  var b=document.getElementById('apiBanner');if(!b)return;
  if(state==='unavailable'){
    b.className='err';
    b.innerHTML='<b>Endpoint API unavailable.</b> '+(detail||'No authenticated API responded. Showing the last known demo state. No records were invented.')+' <span data-api-state>Last checked: '+esc(nowISO())+'</span>';
  }else if(state==='loading'){
    b.className='warn';b.textContent='Loading Endpoint records from the authenticated API.';
  }else{
    b.className='ok';b.textContent='Connected to the Endpoint API. '+String(detail||'');
  }
}
function refreshFromApi(){
  setApiState('loading');
  return apiFetch('/v1/patches/missing').then(function(res){
    if(res.ok){setApiState('connected','Patch records returned by the API.');audit('api.refresh','API returned patch records.');}
    else{setApiState('unavailable',res.error||'API did not respond.');audit('api.refresh.failed',res.error||'API did not respond.');}
    var t=document.getElementById('lastSync');if(t){t.textContent='Last checked: '+nowISO();}
    return res;
  });
}

/* Area and tab switching. Sidebar selects a module area. Tabs select a
   view inside that area. They are different controls and are not duplicated. */
function showArea(name){
  document.querySelectorAll('[data-area]').forEach(function(p){p.classList.toggle('hidden',p.getAttribute('data-area')!==name);});
  document.querySelectorAll('aside [data-area-btn]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-area-btn')===name);});
  var first=document.querySelector('[data-area="'+name+'"] [data-tab]');
  if(first){showTab(name,first.getAttribute('data-tab'));}
}
function showTab(area,name){
  var scope=document.querySelector('[data-area="'+area+'"]');if(!scope)return;
  scope.querySelectorAll('[data-tab]').forEach(function(b){var on=b.getAttribute('data-tab')===name;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
  scope.querySelectorAll('[data-tab-panel]').forEach(function(p){p.classList.toggle('hidden',p.getAttribute('data-tab-panel')!==name);});
}
function initNav(defaultArea){
  document.querySelectorAll('aside [data-area-btn]').forEach(function(b){
    b.addEventListener('click',function(){showArea(b.getAttribute('data-area-btn'));});
  });
  document.querySelectorAll('[data-area] [data-tab]').forEach(function(b){
    b.addEventListener('click',function(){
      var area=b.closest('[data-area]').getAttribute('data-area');
      showTab(area,b.getAttribute('data-tab'));
    });
  });
  showArea(defaultArea);
}

/* Tables: sorting, text filtering, column chooser. Works on the records
   actually present in the page, including an empty set. */
function initSortable(){
  document.querySelectorAll('table[data-sortable]').forEach(function(t){
    var asc=true,last=-1;
    t.querySelectorAll('thead th').forEach(function(th,idx){
      th.addEventListener('click',function(){
        var tb=t.querySelector('tbody');if(!tb)return;
        var rows=Array.prototype.slice.call(tb.querySelectorAll('tr'));
        asc=(last===idx)?!asc:true;last=idx;
        rows.sort(function(a,b){
          var x=(a.cells[idx]||{textContent:''}).textContent.trim(),y=(b.cells[idx]||{textContent:''}).textContent.trim();
          var nx=parseFloat(x),ny=parseFloat(y);
          if(!isNaN(nx)&&!isNaN(ny)){return asc?nx-ny:ny-nx;}
          return asc?x.localeCompare(y):y.localeCompare(x);
        });
        rows.forEach(function(r){tb.appendChild(r);});
      });
    });
  });
}
function initFilters(){
  document.querySelectorAll('[data-filter-for]').forEach(function(inp){
    inp.addEventListener('input',function(){applyFilters(inp);});
  });
  document.querySelectorAll('select[data-filter]').forEach(function(sel){
    sel.addEventListener('change',function(){applyFilters(sel);});
  });
}
function applyFilters(changed){
  var tableId=changed.getAttribute('data-filter-for')||changed.getAttribute('data-filter');
  var tb=document.getElementById(tableId);if(!tb)return;
  var q='';
  var search=document.querySelector('[data-filter-for="'+tableId+'"]');
  if(search){q=search.value.toLowerCase();}
  var count=0,total=0;
  tb.querySelectorAll('tbody tr[data-record]').forEach(function(r){
    total++;
    var ok=r.textContent.toLowerCase().indexOf(q)>=0;
    document.querySelectorAll('select[data-filter="'+tableId+'"]').forEach(function(sel){
      var v=sel.value;if(!v||v.indexOf('All ')===0){return;}
      if(r.textContent.indexOf(v)<0){ok=false;}
    });
    r.style.display=ok?'':'none';if(ok){count++;}
  });
  var c=document.getElementById(tableId+'Count');
  if(c){c.textContent=count+' of '+total+' records shown.';}
}
function initColumnChooser(tableId,storageKey){
  var box=document.getElementById(tableId+'Cols');if(!box)return;
  var saved=readJSON(storageKey,{});
  var table=document.getElementById(tableId);if(!table)return;
  var ths=table.querySelectorAll('thead th');
  ths.forEach(function(th,i){
    var name=th.textContent.trim();if(!name){return;}
    var lab=document.createElement('label');
    lab.style.cssText='display:inline-block;font-weight:400;margin:2px 8px 2px 0;';
    var cb=document.createElement('input');
    cb.type='checkbox';cb.checked=saved[name]!==false;cb.style.width='auto';cb.style.marginRight='4px';
    cb.addEventListener('change',function(){
      saved[name]=cb.checked;writeJSON(storageKey,saved);
      table.querySelectorAll('tr').forEach(function(r){var cell=r.cells[i];if(cell){cell.style.display=cb.checked?'':'none';}});
    });
    lab.appendChild(cb);lab.appendChild(document.createTextNode(name));
    box.appendChild(lab);
    if(!cb.checked){table.querySelectorAll('tr').forEach(function(r){var cell=r.cells[i];if(cell){cell.style.display='none';}});}
  });
}
function exportCsv(tableId,filename){
  var table=document.getElementById(tableId);if(!table){return;}
  var lines=[];
  table.querySelectorAll('tr').forEach(function(r){
    var cells=[];
    r.querySelectorAll('th,td').forEach(function(c){cells.push('"'+c.textContent.trim().replace(/"/g,'""')+'"');});
    lines.push(cells.join(','));
  });
  var blob=new Blob([lines.join('\n')],{type:'text/csv'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
  audit('export.csv',filename+' exported. '+lines.length+' rows including header.');
  toast('Export downloaded. '+lines.length+' rows including header.');
}

/* Sign-out: terminate the session and redirect to the Endpoint login. */
function initSessionControls(){
  var so=document.getElementById('signout');
  if(so){so.addEventListener('click',function(){
    try{window.sessionStorage.removeItem('null-endpoint-session');window.sessionStorage.removeItem('null-endpoint-token');}catch(e){}
    audit('session.signout','Session terminated by the signed-in user. Redirecting to the Endpoint login.');
    window.location.href='null-endpoint-home-me.html';
  });}
  var prof=document.getElementById('profileBtn');
  var menu=document.getElementById('profileMenu');
  if(prof&&menu){prof.addEventListener('click',function(){menu.classList.toggle('hidden');});}
  var notif=document.getElementById('notifBtn');
  var npanel=document.getElementById('notifPanel');
  if(notif&&npanel){notif.addEventListener('click',function(){npanel.classList.toggle('hidden');renderNotifications();});}
  var search=document.getElementById('globalSearch');
  if(search){search.addEventListener('input',function(){
    var q=search.value.toLowerCase();if(!q){return;}
    var hits=[];
    ENDPOINTS.forEach(function(d){if((d.name+' '+d.os).toLowerCase().indexOf(q)>=0){hits.push(d.name+' ('+d.os+')');}});
    toast(hits.length?('Found: '+hits.join(', ')):('No endpoint, patch or CVE record matches "'+search.value+'".'));
  });}
}
function renderNotifications(){
  var p=document.getElementById('notifPanel');if(!p)return;
  var list=readJSON('null-endpoint-notifications-v1',[]);
  if(!list.length){p.innerHTML='<p>No notifications. Critical patches, failures and deployment results will appear here when the agent reports them.</p>';return;}
  p.innerHTML=list.map(function(n){return '<p><b>'+esc(n.time)+'</b><br>'+esc(n.text)+'</p>';}).join('');
}

/* Cross-module link: a CVE links to its applicable patch, a patch links to
   its CVEs. With no records, the receiving page says so honestly. */
function handleHash(){
  var h=(window.location.hash||'').replace(/^#/,'');
  if(!h){return;}
  var m=h.match(/^cve-(.+)$/);
  if(m){var cve=decodeURIComponent(m[1]);var el=document.getElementById('cveDetail');
    if(el){el.classList.remove('hidden');}
    toast('No CVE record '+cve+' exists in the current assessment. No assessment results are available yet.');
    audit('cve.open.missing',cve);
    return;
  }
  var p=h.match(/^patch-for-(.+)$/);
  if(p){toast('No patch record for '+decodeURIComponent(p[1])+' exists yet. Awaiting endpoint patch scan.');audit('patch.open.missing',decodeURIComponent(p[1]));}
}

window.NULLThreats={ENDPOINTS:ENDPOINTS,PATCHES:PATCHES,CVES:CVES,PATCH_DB:PATCH_DB,FEEDS:FEEDS,SESSION:SESSION,esc:esc,readJSON:readJSON,writeJSON:writeJSON,toast:toast,notify:notify,audit:audit,renderAudit:renderAudit,apiFetch:apiFetch,setApiState:setApiState,refreshFromApi:refreshFromApi,showArea:showArea,showTab:showTab,initNav:initNav,initSortable:initSortable,initFilters:initFilters,applyFilters:applyFilters,initColumnChooser:initColumnChooser,exportCsv:exportCsv,initSessionControls:initSessionControls,renderNotifications:renderNotifications,handleHash:handleHash,applyPermissions:applyPermissions,can:can,LS_POLICIES:LS_POLICIES,LS_GROUPS:LS_GROUPS,LS_NOTES:LS_NOTES};
})();
