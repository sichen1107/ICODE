"use strict";(()=>{function nt(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function X(e){let t=nt(e);return t=t.replace(/`([^`\n]+)`/g,"<code>$1</code>"),t=t.replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>"),t=t.replace(/~~([^~\n]+)~~/g,"<del>$1</del>"),t=t.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>"),t=t.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'),t}function Le(e){let t=String(e??"").trim();t.startsWith("|")&&(t=t.slice(1)),t.endsWith("|")&&!t.endsWith("\\|")&&(t=t.slice(0,-1));let n=[],i="",r=!1;for(let a=0;a<t.length;a+=1){let o=t[a];if(o==="\\"&&t[a+1]==="|"){i+="|",a+=1;continue}if(o==="`"){r=!r,i+=o;continue}if(o==="|"&&!r){n.push(i.trim()),i="";continue}i+=o}return n.push(i.trim()),n}function Un(e){let t=String(e||"").trim(),n=t.startsWith(":"),i=t.endsWith(":");return n&&i?"center":i?"right":"left"}function Hn(e){if(!e||e.indexOf("|")===-1)return!1;let t=Le(e);return t.length?t.every(n=>/^:?-+:?$/.test(String(n).replace(/\s+/g,""))):!1}function jn(e,t,n){let i=e.length,r=l=>t[l]||"left",a=e.map((l,c)=>`<th class="ta-${r(c)}">${X(l)||"&nbsp;"}</th>`).join(""),o=n.map(l=>{let c=[];for(let f=0;f<i;f+=1)c.push(`<td class="ta-${r(f)}">${X(l[f]||"")||"&nbsp;"}</td>`);return`<tr>${c.join("")}</tr>`}).join("");return`<div class="table-wrap"><table><thead><tr>${a}</tr></thead>${o?`<tbody>${o}</tbody>`:""}</table></div>`}function Zt(e){let n=String(e??"").replace(/\r\n/g,`
`).split(`
`),i=[],r=0,a=[],o=null,l=()=>{a.length&&(i.push("<p>"+a.map(X).join("<br>")+"</p>"),a=[])},c=()=>{o&&(i.push(`<${o.tag}>`+o.items.map(u=>`<li>${X(u)}</li>`).join("")+`</${o.tag}>`),o=null)},f=()=>{l(),c()};for(;r<n.length;){let u=n[r];if(/^\s*```/.test(u)){f();let w=u.replace(/^\s*```\s*/,"").trim(),S=/^[a-zA-Z0-9_+#.-]+$/.test(w)?w:"",q=[];for(r+=1;r<n.length&&!/^\s*```/.test(n[r]);)q.push(n[r]),r+=1;r<n.length&&(r+=1),i.push(`<pre class="code-block"${S?` data-lang="${nt(S)}"`:""}><code>${nt(q.join(`
`))}</code></pre>`);continue}if(u.indexOf("|")!==-1&&r+1<n.length&&Hn(n[r+1])){f();let w=Le(u),S=Le(n[r+1]),q=Math.max(w.length,S.length);for(;w.length<q;)w.push("");let Ht=[];for(let H=0;H<q;H+=1)Ht.push(Un(S[H]));let jt=[];for(r+=2;r<n.length;){let H=n[r];if(!H.trim()||H.indexOf("|")===-1||/^\s*```/.test(H))break;let tt=Le(H);for(;tt.length<q;)tt.push("");jt.push(tt.slice(0,q)),r+=1}i.push(jn(w,Ht,jt));continue}if(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(u)){f(),i.push("<hr>"),r+=1;continue}let x=u.match(/^(#{1,4})\s+(.+?)\s*#*\s*$/);if(x){f();let w=Math.min(4,Math.max(2,x[1].length+1));i.push(`<h${w}>${X(x[2])}</h${w}>`),r+=1;continue}let m=u.match(/^\s*([-*+]|\d+[.)])\s+(.+)$/);if(m){l();let S=/\d/.test(m[1])?"ol":"ul";(!o||o.tag!==S)&&(c(),o={tag:S,items:[]}),o.items.push(m[2]),r+=1;continue}if(!u.trim()){f(),r+=1;continue}if(/^>\s?/.test(u)){f();let w=[];for(;r<n.length&&/^>\s?/.test(n[r]);)w.push(n[r].replace(/^>\s?/,"")),r+=1;i.push("<blockquote>"+w.map(X).join("<br>")+"</blockquote>");continue}c(),a.push(u),r+=1}return f(),i.join("")}var s=e=>document.getElementById(e),Re="mykkcode.token",Xt="mykkcode.devices.v1",en="mykkcode.activeDevice",yt="mykkcode.sessions.v3.",gt="mykkcode.msgs.v3.",Zn=3,ce=localStorage.getItem(Re)||"",y=[],h="",Fe="",Rt={},C=[],vt="",A="recent",Se=0,g="",B="",de=!1,D=!1,Ee=null,De=null,$e=0,qt=!1,W="",Te=!1,Z=[],M=null,V=!1,ee=0,Be=-1,tn=0,Vt=6,Rn=15*1024*1024,qn=48*1024*1024,I=[],Vn=0,Ae=!1,Ie=!1,b=null,Ne="",j=null,T=null,L="",v=null,be="",N=null,fe=0,Qe=!1,it=!1,$=!0,_="robot",k=null,E=null,Wt=null,_t=!1,nn="mykkcode.pet.enabled",rt="mykkcode.pet.character",sn="mykkcode.pet.pos",rn="mykkcode.theme",ue=[{id:"auto",name:"跟随系统",desc:"自动浅色 / 深色",swatch:"linear-gradient(135deg,#f3f5f9 0 49%,#0a1020 51% 100%)",dots:["#0ea5e9","#14b8a6","#f3f5f9"],color:"auto"},{id:"aurora",name:"极光蓝",desc:"清爽明亮",swatch:"linear-gradient(135deg,#e0f2fe,#ccfbf1)",dots:["#0ea5e9","#14b8a6","#ffffff"],color:"#f1f7fc"},{id:"midnight",name:"暗夜极光",desc:"深邃护眼",swatch:"linear-gradient(135deg,#0a1020,#1e1b4b)",dots:["#38bdf8","#a78bfa","#0a1020"],color:"#070c18"},{id:"forest",name:"森屿绿",desc:"自然清新",swatch:"linear-gradient(135deg,#dcfce7,#ccfbf1)",dots:["#16a34a","#0d9488","#fbfefb"],color:"#eef5ef"},{id:"amber",name:"暖阳琥珀",desc:"温暖舒适",swatch:"linear-gradient(135deg,#ffedd5,#fef3c7)",dots:["#ea580c","#f59e0b","#fffdf9"],color:"#faf3e8"},{id:"violet",name:"暮光紫",desc:"梦幻紫调",swatch:"linear-gradient(135deg,#ede9fe,#fae8ff)",dots:["#7c3aed","#d946ef","#fefcff"],color:"#f5f2fc"},{id:"sakura",name:"樱花粉",desc:"浪漫柔和",swatch:"linear-gradient(135deg,#ffe4e6,#fce7f3)",dots:["#e11d48","#fb7185","#fffafc"],color:"#fdf2f6"}],bt="auto";(function(){let t=new URL(location.href),n=location.pathname.match(/^\/pair\/([^/]+)\/?$/),i=n?decodeURIComponent(n[1]):"",r=t.searchParams.get("token")||i;r&&(ce=r,localStorage.setItem(Re,r))})();function an(e,t){try{let n=JSON.parse(localStorage.getItem(e)||"null");return n??t}catch{return t}}function on(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}function Wn(){let e=an(Xt,[]);y=Array.isArray(e)?e.filter(t=>t&&t.baseUrl&&t.token):[],h=localStorage.getItem(en)||""}function G(){on(Xt,y)}function pe(){try{localStorage.setItem(en,h||"")}catch{}}var Gt="mykkcode.badgeCounts.v1";function wt(e){let t=Math.max(0,Math.floor(Number(e)||0));try{if(t>0){if(typeof navigator.setAppBadge=="function"){let n=navigator.setAppBadge(t);n&&typeof n.catch=="function"&&n.catch(()=>{})}}else if(typeof navigator.clearAppBadge=="function"){let n=navigator.clearAppBadge();n&&typeof n.catch=="function"&&n.catch(()=>{})}}catch{}}function _n(e){try{if(!("serviceWorker"in navigator))return;let t=navigator.serviceWorker,n=i=>{if(i)try{i.postMessage(e)}catch{}};t.controller?n(t.controller):t.ready&&t.ready.then(i=>n(i.active||t.controller)).catch(()=>{})}catch{}}function qe(e={}){let t=y.map(o=>o.id).filter(Boolean),n=an(Gt,{}),i={};for(let o of t)n&&Object.prototype.hasOwnProperty.call(n,o)&&(i[o]=Math.max(0,Math.floor(Number(n[o])||0)));let r={};for(let[o,l]of Object.entries(e||{})){if(!t.includes(o))continue;let c=Math.max(0,Math.floor(Number(l)||0));i[o]=c,r[o]=c}on(Gt,i);let a=Object.values(i).reduce((o,l)=>o+l,0);wt(a),_n({type:"badge-sync",counts:r,knownIds:t})}async function ln(e){if(!(!e||!e.id))try{let t=await Q(e,"/api/unread"),n=t&&t.data&&typeof t.data=="object"?t.data:{};qe({[e.id]:Object.keys(n).length})}catch{}}async function Ve(){if(!y.length){wt(0);return}let e=await Promise.all(y.map(async n=>{try{let i=await Q(n,"/api/unread"),r=i&&i.data&&typeof i.data=="object"?i.data:{};return[n.id,Object.keys(r).length]}catch{return null}})),t={};for(let n of e)n&&(t[n[0]]=n[1]);qe(t)}function R(e){return String(e||"").replace(/\/+$/,"")}function U(e){try{return new URL(e.baseUrl).host}catch{return e.baseUrl||""}}function P(){return y.find(e=>e.id===h)||null}function kt(){return y.find(e=>R(e.baseUrl)===location.origin)||null}function p(e,t=2600){let n=s("toast");n.textContent=e,n.classList.remove("hidden"),clearTimeout(p._t),p._t=setTimeout(()=>n.classList.add("hidden"),t)}function Gn(e){return ue.some(t=>t.id===e)?e:"auto"}function zn(){try{return!!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)}catch{return!1}}function xt(){let e=s("themeColorMeta");if(!e)return;let t=ue.find(i=>i.id===bt)||ue[0],n=t.color==="auto"?zn()?"#0a1020":"#f3f5f9":t.color;e.setAttribute("content",n)}function cn(){let e=s("themeGrid");e&&(e.innerHTML=ue.map(t=>{let n=t.id===bt;return`<button class="theme-card${n?" is-active":""}" type="button" data-theme-id="${t.id}" aria-pressed="${n?"true":"false"}">
      <span class="theme-swatch" style="background:${t.swatch}"><i style="background:${t.dots[0]}"></i><i style="background:${t.dots[1]}"></i><i style="background:${t.dots[2]}"></i></span>
      <span class="theme-card-meta"><span class="theme-card-name">${d(t.name)}</span><span class="theme-card-desc">${d(t.desc)}</span></span>
      <span class="theme-card-check" aria-hidden="true">✓</span>
    </button>`}).join(""))}function dn(e,t={}){let n=Gn(e);bt=n,document.documentElement.dataset.theme=n;try{localStorage.setItem(rn,n)}catch{}xt();let i=s("themeGrid");if(i&&i.querySelectorAll("[data-theme-id]").forEach(r=>{let a=r.dataset.themeId===n;r.classList.toggle("is-active",a),r.setAttribute("aria-pressed",a?"true":"false")}),t.toast){let r=ue.find(a=>a.id===n);p("已切换风格："+(r?r.name:n),2e3)}}async function fn(e,t,n={}){if(!e)throw new Error("未选择电脑");let i={...n.headers||{},Authorization:"Bearer "+e.token};n.body&&!i["Content-Type"]&&(i["Content-Type"]="application/json");let r=await fetch(R(e.baseUrl)+t,{...n,headers:i});if(r.status===401)throw R(e.baseUrl)===location.origin&&s("authOverlay").classList.remove("hidden"),new Error("Token 无效或未配置");return r}async function Q(e,t,n={}){let i=await fn(e,t,n),r=await i.json().catch(()=>({}));if(!i.ok)throw new Error(r.error||"HTTP "+i.status);return r}function un(e,t={}){return fn(P(),e,t)}function F(e,t={}){return Q(P(),e,t)}function d(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Kn(e){if(!e)return"";let t=Date.now()-e;if(t<6e4)return"刚刚";if(t<36e5)return Math.floor(t/6e4)+" 分钟前";if(t<864e5)return Math.floor(t/36e5)+" 小时前";let n=new Date(e),i=new Date,r=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");return n.getFullYear()===i.getFullYear()?n.getMonth()+1+"月"+n.getDate()+"日 "+r:n.getFullYear()+"/"+(n.getMonth()+1)+"/"+n.getDate()}function at(e){if(!e)return"";let t=new Date(e);return String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0")}function Jn(e){if(!e)return"";let t=String(e).split(/[\\/]+/).filter(Boolean);return t[t.length-1]||e}function Yn(e){if(!e)return"";let t=String(e).split(/[\\/]+/).filter(Boolean);return t.length<=2?e:"…\\"+t.slice(-2).join("\\")}function st(e,t){let n=s("connDot");n.className="conn-dot "+(e?"ok":"err"),s("connLabel").textContent=t,Y()}function ie(){let e=P();s("activeDeviceName").textContent=e?e.name||"电脑":"选择电脑",s("activeDeviceHost").textContent=e?U(e)+(y.length>1?` · 共 ${y.length} 台`:""):"",s("deviceInfo").textContent=e?`${e.name||"电脑"} · ${U(e)}`:"未添加电脑",document.title=e?`ICODE · ${e.name||"电脑"}`:"ICODE",Y()}function Pe(e){let t=P();return(t&&t.name?t.name+" · ":"")+Yn(e||"")}function he(){let e=s("deviceList");if(!y.length){e.innerHTML='<div class="setting-desc">还没有添加电脑</div>';return}let t=location.origin;e.innerHTML=y.map(n=>{let i=n.id===h,r=R(n.baseUrl)===t;return`<div class="device-row${i?" active":""}" data-id="${d(n.id)}">
      <div class="device-row-main">
        <div class="device-avatar">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>
        </div>
        <div class="device-meta">
          <div class="device-name-row"><span class="device-name">${d(n.name||"电脑")}</span>${r?'<span class="device-badge">本机</span>':""}</div>
          <div class="device-host">${d(U(n))}</div>
        </div>
      </div>
      <div class="device-row-actions">
        ${i?'<span class="device-check">✓</span>':""}
        <button class="device-edit" data-edit="${d(n.id)}" type="button">改名</button>
        ${r?"":`<button class="device-del" data-del="${d(n.id)}" type="button">删除</button>`}
      </div>
    </div>`}).join("")}function pn(){he(),s("newDeviceLink").value="",s("deviceOverlay").classList.remove("hidden")}function We(){s("deviceOverlay").classList.add("hidden")}var Ct="";function Xn(e){Ct=e.id,s("renameInput").value=e.name||"",s("renameOverlay").classList.remove("hidden"),setTimeout(()=>{try{s("renameInput").focus(),s("renameInput").select()}catch{}},120)}function Ue(){s("renameOverlay").classList.add("hidden"),Ct=""}async function hn(){let e=s("renameInput").value.trim();if(!e)return p("请输入电脑名称");if(e.length>40)return p("名称最多 40 个字");let t=y.find(i=>i.id===Ct);if(!t){Ue();return}t.name=e,t.customName=!0,G(),ie(),he(),Ue();let n=!1;try{await Q(t,"/api/device/name",{method:"POST",body:JSON.stringify({name:e})}),n=!0}catch(i){console.warn("sync device name failed:",i.message)}p(n?"已修改为："+e:"已在本机保存，电脑端同步失败",n?2500:4e3)}function ei(){_e(),Lt(),J(),Z=[],ee+=1,$e+=1,Se+=1,C=[],vt="",A="recent",g="",B="",ke(!1),W="",D=!1,T=null,b=null,Ne="",j=null,L="",v=null,N=null,s("searchInput").value="",document.querySelectorAll(".scope-tab").forEach(e=>{let t=e.dataset.scope==="recent";e.classList.toggle("active",t),e.setAttribute("aria-selected",t?"true":"false")}),ot(),St()}function ot(){_e(),J(),Z=[],ee+=1,g="",B="",W="",T=null,Ke()}function me(e){return y.some(t=>t.id===e)?(h=e,pe(),ei(),ie(),Ge(),!0):!1}function ti(e){We(),e!==h&&me(e)&&(p("已切换到 "+(P().name||"电脑")),location.hash==="#/"||location.hash===""?re():location.hash="#/")}async function ni(e){let t=y.find(n=>n.id===e);if(!(!t||R(t.baseUrl)===location.origin)&&confirm(`删除电脑「${t.name||U(t)}」？`)){if(y=y.filter(n=>n.id!==e),G(),qe({}),Ve(),h===e){let n=kt()||y[0];n?(me(n.id),re()):(ie(),he(),s("authOverlay").classList.remove("hidden"))}else he();p("已删除电脑")}}async function ii(e){if(R(e.baseUrl)===location.origin)return;let t=kt();if(!t)return;let n=t.id+">"+e.id,i=Rt[n];i||(i=await Q(t,"/api/vapid/export")),await Q(e,"/api/vapid/import",{method:"POST",body:JSON.stringify(i)}),Rt[n]=i}async function se(e={}){let t={ok:0,total:y.length,errors:[]};if(!("serviceWorker"in navigator)||!("PushManager"in window)||!("Notification"in window)||Notification.permission!=="granted")return t;let n=null;try{n=await(await navigator.serviceWorker.ready).pushManager.getSubscription()}catch(i){return t.errors.push({name:"本机",message:i.message}),t}if(!n)return t;for(let i of y)try{await si(i,n),t.ok+=1}catch(r){t.errors.push({name:i.name||U(i),message:r.message}),console.warn("push sync failed:",i.name||U(i),r.message)}return Be=t.ok,tn=Date.now(),e.toast&&(t.errors.length?p(`通知同步 ${t.ok}/${t.total} 台，失败：${t.errors.map(i=>i.name).join("、")}`,4500):p(`通知已同步到全部 ${t.total} 台电脑`,3e3)),t}async function si(e,t){t&&await ii(e),t&&await Q(e,"/api/push/subscribe",{method:"POST",body:JSON.stringify({subscription:t})})}async function ri(){let e=s("newDeviceLink").value.trim();if(!e)return p("请粘贴另一台电脑的配对链接");let t;try{t=new URL(e)}catch{return p("配对链接格式不正确")}let n=t.searchParams.get("token");if(!n){let o=t.pathname.match(/\/pair\/([^/]+)/);o&&(n=decodeURIComponent(o[1]))}if(!n)return p("配对链接中缺少 Token");let i=t.origin;if(location.protocol==="https:"&&t.protocol==="http:")return p("电脑地址必须是 HTTPS（Tailscale Funnel）",4e3);let r=s("btnAddDevice"),a=r.textContent;r.disabled=!0,r.textContent="连接中…";try{let o=new AbortController,l=setTimeout(()=>o.abort(),15e3),c;try{c=await fetch(i+"/api/ping",{headers:{Authorization:"Bearer "+n},signal:o.signal})}finally{clearTimeout(l)}if(!c.ok)throw new Error(c.status===401?"Token 无效":"HTTP "+c.status);let f=await c.json();if(!f.ok)throw new Error("对方不是 ICODE Agent");let u={id:f.deviceId||"device-"+Date.now(),name:f.deviceName||t.hostname,baseUrl:i,token:n},x=y.findIndex(m=>m.id===u.id||R(m.baseUrl)===i);x>=0?(y[x].customName&&y[x].name&&(u.name=y[x].name,u.customName=!0),y[x]=u):y.push(u),G(),Ve();try{if("Notification"in window&&Notification.permission==="granted"){let w=(await se()).errors.find(S=>S.name===(u.name||U(u)));w&&p("已添加电脑，但通知同步失败："+w.message,4500)}}catch(m){console.warn("push sync to new device failed:",m.message)}s("newDeviceLink").value="",he(),p("已添加电脑："+u.name),We(),me(u.id),location.hash==="#/"||location.hash===""?re():location.hash="#/"}catch(o){let l=o.name==="AbortError"?"连接超时，请检查另一台电脑和 Funnel":o.message;p("添加失败："+l,4500)}finally{r.disabled=!1,r.textContent=a}}function re(){let e=location.hash||"",t=e.match(/^#\/device\/([^/?#]+)\/session\/([^/?#]+)/);if(t){let r=decodeURIComponent(t[1]),a=decodeURIComponent(t[2]);r!==h&&y.some(o=>o.id===r)&&me(r),a!==g?Jt(a):le("chat");return}let n=e.match(/^#\/device\/([^/?#]+)/);if(n){let r=decodeURIComponent(n[1]);r!==h&&y.some(a=>a.id===r)&&me(r),ot(),le("list");return}let i=e.match(/^#\/session\/([^/?#]+)/);if(i){let r=decodeURIComponent(i[1]);r!==g?Jt(r):le("chat");return}ot(),le("list")}function le(e){for(let t of["listView","chatView"])s(t).classList.toggle("active",t===(e==="list"?"listView":"chatView"));e==="list"?(_e(),J(),Z=[],ee+=1,ae(),mn()):Lt()}function mn(){Lt(),De=setTimeout(async()=>{document.visibilityState==="visible"&&await ae(!0),s("listView").classList.contains("active")&&mn()},8e3)}function Lt(){De&&(clearTimeout(De),De=null)}function _e(){Ee&&(clearTimeout(Ee),Ee=null)}async function Ge(){let e=P();if(!e)return st(!1,"未配置电脑"),!1;try{let t=await F("/api/ping");if(e.baseUrl===location.origin&&t.deviceId&&e.id!==t.deviceId){let n=e.id;e.id=t.deviceId,h===n&&(h=e.id),G(),pe(),ie()}return t.deviceName&&!e.customName&&e.name!==t.deviceName&&(e.name=t.deviceName,G()),st(!0,"已连接 · "+(e.name||"电脑")),!0}catch(t){return st(!1,t.message||"连接失败"),!1}}function ai(){s("sessionList").innerHTML=Array.from({length:5}).map(()=>`
    <div class="session-card skeleton">
      <div class="sk-avatar"></div>
      <div class="sk-lines"><div class="sk-line w70"></div><div class="sk-line w45"></div></div>
    </div>`).join("")}function oi(e){switch(e){case"session.execution.succeeded":return"任务完成 · 待查看";case"session.execution.failed":return"任务失败 · 待查看";case"permission.asked":case"permission.v2.asked":return"需要权限确认";case"form.created":case"question.v2.asked":return"需要回答问题";default:return"待查看"}}function yn(e){let t=e&&e.time;if(!t)return!1;let n=Number(t.busy);if(!Number.isFinite(n)||n<=0)return!1;let i=Number(t.idle);return!Number.isFinite(i)||i<=0||n>i}function ye(){let e=s("sessionList");Y();let t=vt.trim().toLowerCase(),n=C.filter(a=>t?[a.title||"",a.location&&a.location.directory||"",a.id||""].join(" ").toLowerCase().includes(t):!0);if(!n.length){t?e.innerHTML='<div class="empty-state"><div class="empty-icon">⌕</div><div class="empty-title">没有匹配的会话</div><div class="empty-sub">换个关键词试试</div></div>':e.innerHTML='<div class="empty-state"><div class="empty-icon">✦</div><div class="empty-title">还没有会话</div><div class="empty-sub">点右下角 + 开始一个新任务</div></div>';return}let i=n.filter(a=>a.unread&&a.unread.at).length,r=[];r.push(`<div class="section-label">${A==="all"?"全部项目":"最近 10 个"} <span class="section-count">${n.length}</span>${i?`<span class="unread-count">${i} 条待处理</span>`:""}</div>`);for(let a of n){let o=a.title||"未命名任务",l=a.location&&a.location.directory||"",c=a.time&&(a.time.updated||a.time.created)||0,f=yn(a),u=a.unread&&a.unread.at?a.unread:null;r.push(`
      <div class="session-swipe" data-sid="${d(a.id)}">
        <button class="swipe-delete" data-del="${d(a.id)}" data-title="${d(o)}" type="button">删除</button>
        <button class="session-card${f?" is-busy":""}${u?" is-unread":""}" data-sid="${d(a.id)}">
          <span class="session-avatar">${f?'<span class="pulse-dot"></span>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 8h10M7 12h6" stroke-linecap="round"/><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>'}</span>
          <span class="session-body">
            <span class="session-title">${d(o)}</span>
            <span class="session-meta">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
              <span class="session-dir">${d(Jn(l)||a.id)}</span>
            </span>
          </span>
          <span class="session-side">
            ${u?`<span class="unread-pill">${d(oi(u.type))}</span>`:""}
            <span class="session-time">${d(Kn(c))}</span>
          </span>
        </button>
      </div>`)}e.innerHTML=r.join(""),e.querySelectorAll(".session-swipe").forEach(a=>{let o=a.querySelector(".session-card"),l=a.dataset.sid,c=a.querySelector(".session-title").textContent;li(a,o,l,c);let f=a.querySelector(".swipe-delete");f&&f.addEventListener("click",u=>{u.stopPropagation(),di(l,c)})})}var lt=null,zt=0,Oe=null;function ct(e){if(!e)return;e.classList.remove("is-open");let t=e.querySelector(".session-card");t&&(t.style.transform=""),lt===e&&(lt=null)}function He(e=null){document.querySelectorAll(".session-swipe.is-open").forEach(t=>{t!==e&&ct(t)})}function li(e,t,n,i){let a=null;t.addEventListener("pointerdown",l=>{if(l.pointerType==="mouse"&&l.button!==0)return;let c=e.classList.contains("is-open")?-92:0;a={id:l.pointerId,x:l.clientX,y:l.clientY,base:c,cur:c,horiz:null,moved:!1,captured:!1},t.style.transition="none"}),t.addEventListener("pointermove",l=>{if(!a||l.pointerId!==a.id)return;let c=l.clientX-a.x,f=l.clientY-a.y;if(a.horiz===null){if(Math.abs(c)<6&&Math.abs(f)<6)return;if(a.horiz=Math.abs(c)>Math.abs(f)*1.15,!a.horiz){t.style.transition="",a=null;return}if(!a.captured)try{t.setPointerCapture(l.pointerId),a.captured=!0}catch{}}if(!a.horiz)return;a.moved=!0;let u=Math.max(-112,Math.min(0,a.base+c));a.cur=u,t.style.transition="none",t.style.transform=`translateX(${u}px)`});let o=l=>{if(!a||l&&l.pointerId!==void 0&&l.pointerId!==a.id)return;let c=a;a=null,t.style.transition="",c.horiz?(c.moved&&(zt=Date.now()+350),c.cur<=-92*.45?(He(e),e.classList.add("is-open"),t.style.transform="translateX(-92px)",lt=e):ct(e)):t.style.transform=c.base?"translateX(-92px)":""};t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("click",l=>{if(Date.now()<zt){l.preventDefault(),l.stopPropagation();return}if(e.classList.contains("is-open")){l.preventDefault(),l.stopPropagation(),ct(e);return}He(),location.hash="#/device/"+encodeURIComponent(h)+"/session/"+encodeURIComponent(n)})}function ci(e,t,n="删除"){return s("confirmTitle").textContent=e,s("confirmDesc").textContent=t||"",s("btnConfirmOk").textContent=n,s("confirmOverlay").classList.remove("hidden"),new Promise(i=>{Oe=i})}function Mt(e){if(s("confirmOverlay").classList.add("hidden"),Oe){let t=Oe;Oe=null,t(e)}}async function di(e,t){if(He(),!!await ci("删除任务？",`确定删除「${t||e}」吗？
会同时从当前电脑的 OpenCode 中删除该会话，无法恢复。`,"删除"))try{await F("/api/session/"+encodeURIComponent(e),{method:"DELETE"});let i=h;C=C.filter(r=>r.id!==e);for(let r of["recent","all"]){let a=yt+i+"."+r,o=we(a);Array.isArray(o)&&z(a,o.filter(l=>l.id!==e))}for(let r of["recent","all"])try{localStorage.removeItem(gt+i+"."+e+"."+r)}catch{}z(je(A),C),ye(),p("任务已删除")}catch(i){p("删除失败："+i.message,4e3)}}function gn(){return h||"nodevice"}function je(e=A){return yt+gn()+"."+e}function Ft(e,t){return gt+gn()+"."+e+"."+(t||"recent")}function we(e){try{return JSON.parse(localStorage.getItem(e)||"null")}catch{return null}}function z(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}function fi(e){try{let t=[];for(let n=0;n<localStorage.length;n++){let i=localStorage.key(n);i&&i.startsWith(gt)&&i!==e&&t.push(i)}for(let n of t.slice(0,Math.max(0,t.length-11)))localStorage.removeItem(n)}catch{}}async function ae(e=!1){let t=++Se,n=A,i=h;if(!e){let r=we(je(n));Array.isArray(r)&&r.length?(C=r,ye()):(C=[],ai())}try{let r=await F("/api/session?scope="+encodeURIComponent(n));if(t!==Se||n!==A||i!==h)return;C=Array.isArray(r.data)?r.data:[],z(je(n),C),ye(),h===i&&ln(P())}catch(r){if(t!==Se||n!==A||i!==h)return;e||(C=[],s("sessionList").innerHTML=`<div class="empty-state"><div class="empty-icon">!</div><div class="empty-title">加载失败</div><div class="empty-sub">${d(r.message)}</div><button class="retry-btn" onclick="location.reload()">重试</button></div>`)}}var Kt=0;async function vn(e,t=!1){let n=P();if(!n||!e)return;let i=Date.now();if(!t&&i-Kt<3e3)return;Kt=i;let r=n.id,a=null;try{a=await Q(n,"/api/unread/read",{method:"POST",body:JSON.stringify({sessionId:e})})}catch{return}a&&typeof a.badgeCount=="number"?qe({[n.id]:a.badgeCount}):ln(n);for(let o of["recent","all"]){let l=yt+r+"."+o,c=we(l);if(Array.isArray(c)){let f=!1;c.forEach(u=>{u.id===e&&u.unread&&(u.unread=null,f=!0)}),f&&z(l,c)}}if(h===r){let o=!1;C.forEach(l=>{l.id===e&&l.unread&&(l.unread=null,o=!0)}),o&&(z(je(A),C),s("listView").classList.contains("active")&&ye())}}function ui(e){e!=="recent"&&e!=="all"||e===A&&C.length||(A=e,document.querySelectorAll(".scope-tab").forEach(t=>{let n=t.dataset.scope===e;t.classList.toggle("active",n),t.setAttribute("aria-selected",n?"true":"false")}),C=[],ae(!1))}function St(){s("chatModeLabel").textContent=D?"已加载全部对话（最多最近 2000 条）":"仅显示最近 3 轮对话",s("btnToggleTurns").textContent=D?"只看最近 3 轮":"查看全部对话"}function Jt(e){J(),Z=[],ee+=1,g=e,B="",ke(!1),D=!1,T=null,W="",s("chatModelName").textContent="加载中…",St(),le("chat");let t=C.find(i=>i.id===e);t?(B=t.title||"未命名任务",s("chatTitle").textContent=B,s("chatSub").textContent=Pe(t.location&&t.location.directory||"")):(s("chatTitle").textContent="加载中…",s("chatSub").textContent=Pe(""));let n=we(Ft(e,"recent"));n&&Array.isArray(n.rows)?(!t&&n.title&&(B=n.title,s("chatTitle").textContent=n.title,s("chatSub").textContent=Pe(n.dir||"")),W="",Et(n.rows,!0)):s("messageList").innerHTML='<div class="chat-loading"><span class="spinner"></span><span>正在加载最近 3 轮…</span></div>',vn(e,!0),O(!0),b||At().catch(()=>{})}async function pi(){if(!g)return;D=!D,St(),W="";let t=we(Ft(g,D?"all":"recent"));t&&Array.isArray(t.rows)?Et(t.rows,!0):s("messageList").innerHTML=`<div class="chat-loading"><span class="spinner"></span><span>${D?"正在加载全部对话…":"正在加载最近 3 轮…"}</span></div>`,O(!0)}function ze(){if(_e(),!g)return;Ee=setTimeout(async()=>{document.visibilityState==="visible"&&g&&await O(!1),g&&ze()},de?D?2500:1500:D?7e3:4e3)}async function O(e){let t=g;if(!t)return;qt=!0;let n=++$e,i=D,r=h,a=Ft(t,i?"all":"recent");try{let[o,l]=await Promise.all([F(`/api/session/${encodeURIComponent(t)}/message?order=asc&turns=${i?"all":Zn}`),F(`/api/session/${encodeURIComponent(t)}`).catch(()=>null)]);if(n!==$e||t!==g||i!==D||r!==h)return;if(l&&l.data){let m=l.data;B=m.title||"未命名任务",s("chatTitle").textContent=B;let w=m.location&&m.location.directory||"";s("chatSub").textContent=Pe(w),ke(yn(m)),m.model&&m.model.id&&(T={id:String(m.model.id),providerID:String(m.model.providerID||""),variant:String(m.model.variant||"")}),Ke()}let c=Array.isArray(o.data)?o.data:[],u=c.map(m=>{let w=Array.isArray(m.content)?m.content.map(S=>S.type+":"+(S.text||"").length+":"+(S.name||"")).join(","):"";return[m.id,m.type,m.time&&(m.time.streamed||m.time.created),w,m.text?m.text.length:0,m.outcome||""].join("~")}).join("|");if(!e&&u===W)return;W=u,Et(c,e),document.visibilityState==="visible"&&vn(t);let x={rows:c,title:B,dir:l&&l.data&&l.data.location&&l.data.location.directory||"",at:Date.now()};i?u.length<5e5&&z(a,x):z(a,x),fi(a),ze()}catch(o){if(n!==$e||t!==g||r!==h)return;e&&(s("messageList").innerHTML=`<div class="empty-state"><div class="empty-icon">!</div><div class="empty-title">消息加载失败</div><div class="empty-sub">${d(o.message)}</div></div>`)}finally{t===g&&r===h&&await yi(),qt=!1}}function bn(e,t){return!Array.isArray(e.when)||!e.when.length?!0:e.when.every(n=>{let i=t[n.key];return n.op==="neq"?i!==n.value:i===n.value})}function wn(){let e={};return document.querySelectorAll("#formFields [data-form-key]").forEach(t=>{let n=t.dataset.formKey;if(n){if(t.type==="checkbox"){e[n]=t.checked;return}if(t.type==="number"){e[n]=t.value===""?void 0:t.step==="1"?Number.parseInt(t.value,10):Number(t.value);return}e[n]=t.value}}),e}function Me(){let e=wn();document.querySelectorAll("#formFields [data-field-key]").forEach(t=>{let n=t.dataset.fieldKey,i=M&&Array.isArray(M.fields)?M.fields.find(r=>r.key===n):null;i&&t.classList.toggle("hidden",i.hidden||!bn(i,e))})}function hi(e){let t=e.type||"string",n=Array.isArray(e.options)?e.options:[],i=e.default;if(t==="external")return`
      <a
        class="secondary-btn"
        href="${d(e.url||"")}"
        target="_blank"
        rel="noopener"
      >
        打开链接
      </a>
    `;if(t==="boolean")return`
      <label class="form-check">
        <input
          data-form-key="${d(e.key)}"
          type="checkbox"
          ${i?"checked":""}
        >
        <span>${d(e.placeholder||"启用")}</span>
      </label>
    `;let r="";if(n.length&&(t==="string"||t==="multiselect")&&(r+=`
      <div class="form-options">
        ${n.map(a=>`
          <button
            type="button"
            class="form-option"
            data-opt-key="${d(e.key)}"
            data-opt-value="${d(a.value)}"
          >
            ${d(a.label||a.value)}
            ${a.description?`<small>${d(a.description)}</small>`:""}
          </button>
        `).join("")}
      </div>
    `),t==="string"&&n.length&&!e.custom)return r+=`
      <input
        type="hidden"
        data-form-key="${d(e.key)}"
        value="${d(i??"")}"
      >
    `,r;if(t==="multiselect"){let a=Array.isArray(i)?i.join(", "):i||"";return r+=`
      <input
        class="form-control"
        data-form-key="${d(e.key)}"
        data-form-multi="true"
        type="text"
        value="${d(a)}"
        placeholder="${d(e.placeholder||"可输入逗号分隔的值")}"
      >
    `,r}return t==="number"||t==="integer"?(r+=`
      <input
        class="form-control"
        data-form-key="${d(e.key)}"
        type="number"
        ${t==="integer"?'step="1"':""}
        ${e.minimum!=null?`min="${d(e.minimum)}"`:""}
        ${e.maximum!=null?`max="${d(e.maximum)}"`:""}
        value="${d(i??"")}"
        placeholder="${d(e.placeholder||"")}"
      >
    `,r):(r+=`
    <input
      class="form-control"
      data-form-key="${d(e.key)}"
      type="text"
      value="${d(i??"")}"
      placeholder="${d(e.placeholder||"")}"
      ${e.minLength!=null?`minlength="${d(e.minLength)}"`:""}
      ${e.maxLength!=null?`maxlength="${d(e.maxLength)}"`:""}
      ${e.pattern?`pattern="${d(e.pattern)}"`:""}
    >
  `,r)}function mi(e){M=e,s("formTitle").textContent=e.title||"需要回答问题",s("formDescription").textContent=e.description||"";let t=Array.isArray(e.fields)?e.fields:[];s("formFields").innerHTML=t.filter(n=>!n.hidden).map(n=>`
      <div
        class="form-field"
        data-field-key="${d(n.key)}"
      >
        <div class="form-label">
          ${d(n.title||n.key)}
          ${n.required?" *":""}
        </div>
        ${n.description?`<div class="form-desc">${d(n.description)}</div>`:""}
        ${hi(n)}
      </div>
    `).join(""),s("formError").textContent="",s("formError").classList.add("hidden"),s("formOverlay").classList.remove("hidden"),s("formFields").querySelectorAll("[data-form-key]").forEach(n=>{n.addEventListener("input",Me),n.addEventListener("change",Me)}),s("formFields").querySelectorAll(".form-option").forEach(n=>{n.addEventListener("click",()=>{let i=n.dataset.optKey,r=t.find(a=>a.key===i);if(r){if(r.type==="multiselect")n.classList.toggle("selected");else{n.parentElement.querySelectorAll(".form-option").forEach(o=>o.classList.remove("selected")),n.classList.add("selected");let a=n.parentElement.nextElementSibling;a&&a.dataset.formKey===i&&(a.value=n.dataset.optValue)}Me()}})}),Me()}function J(){M=null,V=!1,s("formOverlay").classList.add("hidden")}async function yi(){if(!g)return;let e=g,t=h,n=++ee;try{let i=await F(`/api/session/${encodeURIComponent(e)}/form`);if(n!==ee||e!==g||t!==h)return;Z=(Array.isArray(i.data)?i.data:[]).filter(a=>!a.status||a.status==="pending"),M&&!Z.some(a=>a.id===M.id)&&J(),!M&&Z.length&&mi(Z[0])}catch{}}function gi(){let e=wn(),t={},n=Array.isArray(M&&M.fields)?M.fields:[];for(let i of n){if(i.hidden||i.type==="external"||!bn(i,e))continue;let r=e[i.key];if(i.type==="multiselect"){let o=Array.from(document.querySelectorAll(`[data-opt-key="${CSS.escape(i.key)}"].selected`)).map(c=>c.dataset.optValue),l=String(r||"").split(",").map(c=>c.trim()).filter(Boolean);r=Array.from(new Set([...l,...o]))}i.type==="integer"&&r!==void 0&&r!==""&&(r=Number.parseInt(r,10)),i.type==="number"&&r!==void 0&&r!==""&&(r=Number(r));let a=r===void 0||r===""||Array.isArray(r)&&r.length===0;if(a&&i.required)throw new Error(`请填写：${i.title||i.key}`);a||(t[i.key]=r)}return t}async function vi(){if(!M||V)return;let e;try{e=gi()}catch(t){s("formError").textContent=t.message,s("formError").classList.remove("hidden");return}V=!0,s("btnSubmitForm").disabled=!0,s("btnCancelForm").disabled=!0,s("btnSubmitForm").textContent="提交中…";try{let t=await un(`/api/session/${encodeURIComponent(g)}/form/${encodeURIComponent(M.id)}/reply`,{method:"POST",body:JSON.stringify({answer:e})});if(!t.ok){let n=await t.json().catch(()=>({}));throw t.status===400?new Error(n.message||n.error||"回答格式不正确"):t.status===404?new Error("表单不存在或已经失效"):t.status===409?new Error("表单已经被处理"):new Error(n.message||n.error||`HTTP ${t.status}`)}p("回答已提交"),J(),await O(!0)}catch(t){s("formError").textContent=`提交失败：${t.message}`,s("formError").classList.remove("hidden")}finally{V=!1,s("btnSubmitForm").disabled=!1,s("btnCancelForm").disabled=!1,s("btnSubmitForm").textContent="提交回答"}}async function bi(){if(!(!M||V||!window.confirm("确定取消这个表单吗？"))){V=!0,s("btnCancelForm").disabled=!0,s("btnSubmitForm").disabled=!0,s("btnCancelForm").textContent="取消中…";try{let t=await un(`/api/session/${encodeURIComponent(g)}/form/${encodeURIComponent(M.id)}?message=${encodeURIComponent("手机端用户取消")}`,{method:"DELETE"});if(!t.ok){let n=await t.json().catch(()=>({}));throw t.status===404?new Error("表单不存在或已经失效"):t.status===409?new Error("表单已经被处理"):new Error(n.message||n.error||`HTTP ${t.status}`)}p("表单已取消"),J(),await O(!0)}catch(t){p(`取消失败：${t.message}`,4e3)}finally{V=!1,s("btnCancelForm").disabled=!1,s("btnSubmitForm").disabled=!1,s("btnCancelForm").textContent="取消表单"}}}function Et(e,t){let n=s("messageList"),i=n.scrollHeight-n.scrollTop-n.clientHeight<180,r=[];for(let a of e){if(!a||typeof a!="object")continue;let o=a.time&&a.time.created;if(a.type==="user"){let l=a.text||wi(a.content),c=Array.isArray(a.files)?a.files.filter(u=>u&&typeof u=="object"):[];if(!l&&!c.length)continue;let f=c.length?`<div class="msg-files">${c.map(u=>`<span class="msg-file-chip">📎 ${d(u.name||u.filename||"附件")}</span>`).join("")}</div>`:"";r.push(`<div class="msg user"><div class="bubble user-bubble">${l?`<div class="plain-text">${d(l)}</div>`:""}${f}<div class="msg-time">${d(at(o))}</div></div></div>`);continue}if(a.type==="assistant"){let l=[],c=[];for(let m of a.content||[])m&&(m.type==="text"&&m.text&&m.text.trim()?l.push(m.text):m.type==="tool"&&m.name&&c.push(m.name));let f=l.join(`

`).trim();if(!f&&!c.length)continue;let u=c.length?`<div class="tool-row"><span class="tool-chip">工具 · ${d([...new Set(c)].join(" / "))}</span></div>`:"",x=f?`<div class="markdown">${Zt(f)}</div>`:'<div class="muted-line">正在调用工具…</div>';r.push(`<div class="msg assistant"><div class="bubble assistant-bubble">${u}${x}<div class="msg-time">${d(at(o))}</div></div></div>`)}}if(!r.length){n.innerHTML='<div class="empty-state"><div class="empty-icon">✦</div><div class="empty-title">暂无消息</div><div class="empty-sub">在下方输入指令开始对话</div></div>';return}n.innerHTML=r.join(""),(t||i)&&requestAnimationFrame(()=>{n.scrollTop=n.scrollHeight})}function wi(e){return Array.isArray(e)?e.filter(t=>t&&t.type==="text"&&t.text).map(t=>t.text).join(`
`):""}function kn(e){let t=Number(e||0);return t<1024?t+" B":t<1024*1024?(t/1024).toFixed(1)+" KB":(t/1024/1024).toFixed(1)+" MB"}function ki(e){return new Promise((t,n)=>{let i=new FileReader;i.onload=()=>t(String(i.result||"")),i.onerror=()=>n(new Error("读取失败")),i.readAsDataURL(e)})}function xi(e){return new Promise((t,n)=>{let i=new Image;i.onload=()=>t(i),i.onerror=()=>n(new Error("图片解码失败")),i.src=e})}async function Ci(e){let t=URL.createObjectURL(e);try{let n=await xi(t),i=n.naturalWidth||n.width||0,r=n.naturalHeight||n.height||0;if(!i||!r)throw new Error("图片尺寸无效");let o=Math.min(1,2048/Math.max(i,r));i=Math.max(1,Math.round(i*o)),r=Math.max(1,Math.round(r*o));let l=document.createElement("canvas");l.width=i,l.height=r;let c=l.getContext("2d");if(!c)throw new Error("画布不可用");c.fillStyle="#ffffff",c.fillRect(0,0,i,r),c.drawImage(n,0,0,i,r);let f=await new Promise(u=>l.toBlob(u,"image/jpeg",.86));if(!f)throw new Error("图片压缩失败");return f}finally{try{URL.revokeObjectURL(t)}catch{}}}async function Li(e){let t=String(e&&e.name||"附件"),n=String(e&&e.type||""),i=/^image\//i.test(n)||/\.(heic|heif|jpe?g|png|gif|webp|bmp|avif)$/i.test(t),r=e,a=t;if(i&&!(/^image\/(jpeg|png|gif|webp|avif)$/i.test(n)&&e.size<=2621440))try{let u=await Ci(e);u&&u.size>0&&(r=u,a=t.replace(/\.[^.]+$/,"")+".jpg")}catch{}if(r.size>Rn)throw new Error(`文件过大（${kn(r.size)}），单文件最大约 15MB`);let o=await ki(r);if(o.length>20*1024*1024)throw new Error("转换后的文件超过 20MB 上限");let l=String(r.type||n||"application/octet-stream"),c=/^image\/(jpeg|png|gif|webp|avif|bmp)$/i.test(l);return{id:"att-"+ ++Vn,name:a,mime:l,size:r.size,dataUrl:o,isImage:i||/^image\//i.test(l),previewUrl:c?o:""}}function Mi(){return I.reduce((e,t)=>e+(t.dataUrl?t.dataUrl.length:0),0)}function Dt(){let e=s("attachTray");if(e){if(!I.length){e.innerHTML="",e.classList.add("hidden");return}e.classList.remove("hidden"),e.innerHTML=I.map(t=>`<div class="attach-item">${t.previewUrl?`<img class="attach-thumb" src="${d(t.previewUrl)}" alt="">`:'<span class="attach-file-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></span>'}<div class="attach-meta"><span class="attach-name">${d(t.name)}</span><span class="attach-size">${d(kn(t.size))}</span></div><button class="attach-remove" type="button" data-remove="${d(t.id)}" aria-label="移除附件">×</button></div>`).join("")}}function xn(){I.length&&(I=[],Dt())}async function Cn(e){let t=Array.from(e||[]);if(!t.length)return;if(Ae){p("附件正在处理中，请稍候",2200);return}Ae=!0;let n=s("btnAttach");n&&(n.disabled=!0);let i=[],r=0;try{for(let a of t){if(I.length>=Vt){i.push(`最多 ${Vt} 个附件`);break}try{let o=await Li(a);if(Mi()+o.dataUrl.length>qn)throw new Error("附件总大小过大，请减少文件");I.push(o),r+=1,Dt()}catch(o){i.push((a.name||"文件")+"："+o.message)}}}finally{Ae=!1,n&&(n.disabled=!1)}i.length?p("部分附件未添加："+i.slice(0,2).join("；"),4500):r>1&&p(`已添加 ${r} 个附件`,1800)}function dt(e){let t=s("btnCancelTask");t&&(t.disabled=!!e,t.innerHTML=e?'<span class="mini-spinner" aria-hidden="true"></span>正在取消…':'<span class="stop-square" aria-hidden="true"></span>取消任务')}function ke(e){de=!!e;let t=s("typingBar");t&&t.classList.toggle("hidden",!de),de||(Ie=!1,dt(!1)),Y()}async function Fi(){if(!g||Ie)return;let e=g;Ie=!0,dt(!0);try{let t=await F(`/api/session/${encodeURIComponent(e)}/interrupt`,{method:"POST"});if(e!==g)return;t&&t.interrupted?p("已取消当前任务",2800):p("当前没有正在运行的任务",2800),ke(!1),ze(),setTimeout(()=>{e===g&&O(!1)},400)}catch(t){p("取消失败："+t.message,4e3)}finally{e===g&&(Ie=!1,dt(!1))}}async function Ln(){if(Te||!g)return;if(Ae){p("附件正在处理中，请稍候",2400);return}let e=s("promptInput"),t=e.value.trim(),n=I.slice();if(!t&&!n.length)return;let i=n.some(r=>r.isImage)?"请查看图片。":"请查看附件。";Te=!0,s("btnSend").disabled=!0;try{let r={text:t||i};n.length&&(r.files=n.map(a=>({uri:a.dataUrl,name:a.name}))),await F(`/api/session/${encodeURIComponent(g)}/prompt`,{method:"POST",body:JSON.stringify(r)}),e.value="",n.length&&xn(),$n(),ke(!0),ze(),setTimeout(()=>O(!1),250)}catch(r){p("发送失败："+r.message,4e3)}finally{Te=!1,s("btnSend").disabled=!1}}function Mn(){return"mykkcode.newModel."+(h||"default")}function Fn(){return"mykkcode.newDir."+(h||"default")}function Sn(){try{let e=JSON.parse(localStorage.getItem(Mn())||"null");return e&&e.id&&e.providerID?e:null}catch{return null}}function xe(e){try{e&&e.id&&e.providerID&&localStorage.setItem(Mn(),JSON.stringify({id:e.id,providerID:e.providerID,name:e.name||"",providerName:e.providerName||""}))}catch{}}function Si(){try{return localStorage.getItem(Fn())||""}catch{return""}}function $t(e){try{e&&localStorage.setItem(Fn(),e)}catch{}}function Tt(){Ne!==h&&(b=null,Ne=h,j=null)}async function At(e=!1){if(Tt(),!e&&b&&Array.isArray(b.models)&&b.models.length)return b;if(!e&&j)return j;let t=h,n=(async()=>{let i=await F("/api/models"),r={models:Array.isArray(i.models)?i.models:[],defaultModel:i.defaultModel||null,updatedAt:i.updatedAt||Date.now()};return t===h&&(b=r,Ne=t,Ke(),s("newSessionOverlay").classList.contains("hidden")||K()),r})();j=n;try{return await n}finally{j===n&&(j=null)}}function ft(e){if(!e||!e.id||!e.providerID)return null;let t=b&&Array.isArray(b.models)?b.models:[];return t.length?t.find(n=>n&&n.id===e.id&&n.providerID===e.providerID)||null:e}function It(e){if(!e)return"";let n=(b&&Array.isArray(b.models)?b.models:[]).find(a=>a&&a.id===e.id&&a.providerID===e.providerID)||e,i=n.name||e.name||n.id||e.id||"",r=n.providerName||e.providerName||n.providerID||e.providerID||"";return i+(r?" · "+r:"")}function Ke(){let e=s("chatModelName");e&&(T&&T.id?e.textContent=It(T):e.textContent="点击选择模型")}async function Ei(e){if(!g||!e||!e.id||!e.providerID)return;let t=g;try{let n={id:e.id,providerID:e.providerID};if(await F(`/api/session/${encodeURIComponent(t)}/model`,{method:"POST",body:JSON.stringify({model:n})}),g!==t)return;T={...n,variant:""},v={id:e.id,providerID:e.providerID,name:e.name||"",providerName:e.providerName||""},xe(v),Ke(),K(),p("已切换模型："+(e.name||e.id),3e3)}catch(n){p("切换模型失败："+n.message,4e3)}}function ut(e,t){let n=s("modelList"),i=s("modelCount");if(!n)return;let r=b&&Array.isArray(b.models)?b.models:[];if(!r.length){n.innerHTML='<div class="model-empty">暂无可用模型</div>',i&&(i.textContent="");return}let a=String(e||"").trim().toLowerCase(),o=a?r.filter(f=>[f.name,f.id,f.modelID,f.providerID,f.providerName].some(u=>String(u||"").toLowerCase().includes(a))):r,c=o.slice(0,200);if(!c.length){n.innerHTML='<div class="model-empty">没有匹配的模型</div>',i&&(i.textContent=`共 ${r.length} 个模型`);return}n.innerHTML=c.map(f=>{let u=r.indexOf(f),x=t&&f.id===t.id&&f.providerID===t.providerID,m=f.context?f.context>=1048576?Math.round(f.context/104857.6)/10+"M":Math.round(f.context/1024)+"K":"",w=[f.providerName||f.providerID,f.id,m?m+" 上下文":""].filter(Boolean).join(" · ");return`<button class="model-row${x?" is-current":""}" type="button" data-model-idx="${u}"><div class="model-row-main"><div class="model-row-name">${d(f.name||f.id)}</div><div class="model-row-sub">${d(w)}</div></div>${x?'<span class="model-row-check">✓</span>':""}</button>`}).join(""),i&&(i.textContent=o.length>c.length?`显示前 ${c.length}/${o.length} 个，请输入关键词搜索`:`共 ${o.length} 个模型`)}function En(e){be=e,s("modelSearchInput").value="",s("modelPickerOverlay").classList.remove("hidden"),s("modelList").innerHTML='<div class="model-empty">正在加载模型列表…</div>',s("modelCount").textContent="",Tt();let t=()=>{b&&Array.isArray(b.models)&&b.models.length&&ut(s("modelSearchInput").value,e==="new"?v:T)};b&&b.models&&t(),At().then(n=>{s("modelPickerOverlay").classList.contains("hidden")||(e==="new"&&(v?v=ft(v)||n.defaultModel||n.models[0]||v:v=ft(Sn())||n.defaultModel||n.models[0]||null,v&&xe(v),K()),ut(s("modelSearchInput").value,e==="new"?v:T))}).catch(n=>{s("modelList").innerHTML=`<div class="model-empty">模型列表加载失败：${d(n.message)}</div>`,s("modelCount").textContent=""})}function ge(){s("modelPickerOverlay").classList.add("hidden"),be=""}async function oe(e){let t=++fe;s("dirList").innerHTML='<div class="dir-empty">正在读取目录…</div>',s("btnDirChoose").disabled=!0;try{let n=e?"?path="+encodeURIComponent(e):"",i=await F("/api/fs/list"+n);if(t!==fe)return;N=i,s("dirPathInput").value=i.path||"",s("dirCurrentLabel").textContent=i.path||"",s("btnDirUp").disabled=!i.parent,s("dirQuick").innerHTML=(Array.isArray(i.quick)?i.quick:[]).map(a=>`<button type="button" class="dir-quick-chip" data-dir-quick="${d(a.path)}">${d(a.name)}</button>`).join("");let r=Array.isArray(i.dirs)?i.dirs:[];r.length?s("dirList").innerHTML=r.map(a=>`<button type="button" class="dir-row" data-dir-open="${d(a.path)}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span class="dir-row-name">${d(a.name)}</span></button>`).join("")+(i.truncated?'<div class="dir-empty">子文件夹较多，仅显示前 1000 个，可手动输入路径</div>':""):s("dirList").innerHTML='<div class="dir-empty">当前目录没有子文件夹，可直接选择此文件夹</div>',s("btnDirChoose").disabled=!1}catch(n){if(t!==fe)return;N=null,s("dirList").innerHTML=`<div class="dir-empty">${d(n.message)}</div>`,s("dirCurrentLabel").textContent=e||"无法读取目录",s("btnDirChoose").disabled=!0,p(n.message,3200)}}function Di(){s("dirPickerOverlay").classList.remove("hidden"),s("dirQuick").innerHTML="",s("dirPathInput").value=L||"",oe(L||"")}function Je(){fe+=1,s("dirPickerOverlay").classList.add("hidden")}function K(){let e=s("newDirText");e&&(e.textContent=L||"使用电脑默认目录");let t=s("newModelText");t&&(v?t.textContent=It(v):j?t.textContent="加载模型列表…":t.textContent="使用电脑默认模型")}async function $i(){if(!h)return p("请先选择电脑");Tt(),Qe=!1,L="",v=Sn(),s("newSessionTitle").value="",s("newDirText").textContent="加载默认目录…",s("newModelText").textContent=v?It(v):"加载模型列表…",s("newSessionOverlay").classList.remove("hidden");let e=h;(async()=>{let t=Si();try{let n;try{n=await F("/api/fs/list"+(t?"?path="+encodeURIComponent(t):""))}catch(i){if(t)n=await F("/api/fs/list");else throw i}if(e!==h)return;L=n.path||"",L&&$t(L),K()}catch{if(e!==h)return;L="",s("newDirText").textContent="默认目录读取失败，点击选择"}})(),(async()=>{try{let t=await At();if(e!==h)return;v=ft(v)||t.defaultModel||t.models[0]||v,v&&xe(v),K()}catch{if(e!==h)return;s("newModelText").textContent="模型加载失败，点击选择重试"}})()}function Qt(){fe+=1,s("newSessionOverlay").classList.add("hidden"),s("dirPickerOverlay").classList.add("hidden"),s("modelPickerOverlay").classList.add("hidden"),be=""}async function Dn(){if(Qe)return;let e=s("btnCreateSession");Qe=!0,e&&(e.disabled=!0,e.textContent="创建中…");let t=h;try{let i={title:String(s("newSessionTitle").value||"").trim()||"手机新任务"};L&&(i.location={directory:L}),v&&v.id&&v.providerID&&(i.model={id:v.id,providerID:v.providerID});let r=await F("/api/session",{method:"POST",body:JSON.stringify(i)}),a=r.data&&r.data.id;if(!a)throw new Error("未返回会话 ID");if(L&&$t(L),v&&xe(v),Qt(),t!==h)return;location.hash="#/device/"+encodeURIComponent(h)+"/session/"+encodeURIComponent(a)}catch(n){p("创建失败："+n.message,4e3)}finally{Qe=!1,e&&(e.disabled=!1,e.textContent="创建并进入会话")}}function $n(){let e=s("promptInput");e.style.height="auto",e.style.height=Math.min(130,Math.max(42,e.scrollHeight))+"px"}function Ti(e){let t="=".repeat((4-e.length%4)%4),n=(e+t).replace(/-/g,"+").replace(/_/g,"/"),i=atob(n),r=new Uint8Array(i.length);for(let a=0;a<i.length;a++)r[a]=i.charCodeAt(a);return r}async function Tn(){try{Fe=(await(await fetch(location.origin+"/api/push/public-key")).json()).key||""}catch{}}function Ai(){return window.navigator.standalone===!0||window.matchMedia("(display-mode: standalone)").matches}async function te(){let e=s("notifyStatus"),t=s("btnTogglePush"),n=Ai();if(!("serviceWorker"in navigator)||!("PushManager"in window)||!("Notification"in window)){e.textContent=n?"当前系统不支持 Web Push":"iOS 请先“添加到主屏幕”，再从主屏幕打开（需 iOS 16.4+）",t.disabled=!0;return}if(!n&&/iPhone|iPad|iPod/.test(navigator.userAgent)){e.textContent="请先从主屏幕图标打开 App，再开启通知",t.disabled=!0;return}if(Notification.permission==="denied"){e.textContent="通知权限已被拒绝，请到 iPhone 设置 → 通知中允许",t.textContent="已拒绝",t.disabled=!0;return}try{if(await(await navigator.serviceWorker.ready).pushManager.getSubscription()&&Notification.permission==="granted"){let a=Be>=0?`已同步 ${Be}/${y.length} 台电脑`:`待同步到 ${y.length} 台电脑`;e.textContent=`已开启 · ${a}`,t.textContent="关闭通知"}else e.textContent="未开启（点击右侧按钮授权）",t.textContent="开启通知";t.disabled=!1}catch(i){e.textContent="检测失败："+i.message,t.disabled=!1,t.textContent="开启通知"}}async function Ii(){if(!("serviceWorker"in navigator)||!("PushManager"in window)){p("当前环境不支持 Web Push");return}let e=s("btnTogglePush");e.disabled=!0;try{let t=await navigator.serviceWorker.ready,n=await t.pushManager.getSubscription();if(n){for(let i of y)await Q(i,"/api/push/unsubscribe",{method:"POST",body:JSON.stringify({endpoint:n.endpoint})}).catch(()=>{});await n.unsubscribe(),Be=-1,p("已关闭通知")}else{if(Notification.permission==="default"&&await Notification.requestPermission()!=="granted"){p("未获得通知权限");return}if(Notification.permission!=="granted"){p("通知权限不可用");return}if(Fe||await Tn(),!Fe)throw new Error("未获取到 VAPID 公钥");let i=await t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:Ti(Fe)}),r=await se();if(r.ok===0)throw await i.unsubscribe().catch(()=>{}),new Error(r.errors[0]&&r.errors[0].message||"无法连接任何电脑");p(`通知已开启（${r.ok}/${y.length} 台电脑）`,3200)}}catch(t){p("通知设置失败："+t.message,4e3)}finally{e.disabled=!1,await te()}}async function Qi(){let e=s("btnTestPush");if(!e)return;let t=e.textContent;e.disabled=!0,e.textContent="发送中…";try{let n=0,i=0,r=0,a=[],o=P();for(let l of y){let c=l.name||U(l);try{let f=o&&l.id===o.id&&g?{sessionId:g}:{},u=await Q(l,"/api/push/test",{method:"POST",body:JSON.stringify(f)});n+=Number(u.sent||0),i+=Number(u.total||0),Number(u.sent||0)>0?r+=1:a.push(c+"(未订阅)")}catch(f){a.push(c+"："+f.message)}}if(!r)p("没有电脑订阅通知，请先开启通知再点「重新同步」",4e3);else{let l=a.length?`；异常：${a.join("、")}`:"";p(`测试已发送：${r}/${y.length} 台电脑，共 ${n} 条${l}`,4500)}}catch(n){p("测试通知失败："+n.message,4e3)}finally{e.disabled=!1,e.textContent=t}}async function Pi(){let e=s("btnResyncPush");if(!("Notification"in window)||Notification.permission!=="granted"){p("请先开启手机通知权限",3200);return}e&&(e.disabled=!0,e.textContent="同步中…");try{let t=await se();await te(),t.total?t.ok===t.total?p(`通知已同步到全部 ${t.total} 台电脑`,3e3):t.ok?p(`同步完成 ${t.ok}/${t.total} 台，失败：${t.errors.map(n=>n.name).join("、")}`,4500):p("同步失败：未获取到手机推送订阅，请关闭后再开启通知",4200):p("还没有添加任何电脑",2800)}catch(t){p("同步失败："+t.message,4e3)}finally{e&&(e.disabled=!1,e.textContent="重新同步")}}var ne={robot:{id:"robot",name:"小 I 机器人",desc:"IC 星环小机器人",svg:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <rect x="38" y="91" width="17" height="17" rx="8.5" fill="#0f172a"/>
      <rect x="65" y="91" width="17" height="17" rx="8.5" fill="#0f172a"/>
      <rect x="30" y="66" width="60" height="38" rx="18" fill="#bae6fd"/>
      <rect x="42" y="77" width="36" height="15" rx="7.5" fill="#0ea5e9" opacity=".55"/>
      <rect x="12" y="35" width="13" height="24" rx="6.5" fill="#0ea5e9"/>
      <rect x="95" y="35" width="13" height="24" rx="6.5" fill="#0ea5e9"/>
      <rect x="23" y="18" width="74" height="56" rx="25" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5"/>
      <rect x="33" y="30" width="54" height="31" rx="15.5" fill="#0f172a"/>
      <g class="pet-eye"><circle cx="48" cy="45.5" r="5.5" fill="#38bdf8"/><circle cx="46.5" cy="43.8" r="1.8" fill="#e0f2fe"/></g>
      <g class="pet-eye"><circle cx="72" cy="45.5" r="5.5" fill="#38bdf8"/><circle cx="70.5" cy="43.8" r="1.8" fill="#e0f2fe"/></g>
      <path class="pet-mouth" d="M53 54 q7 5 14 0" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M60 18V9" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="8" r="5.5" fill="#fbbf24"/>
    </svg>`},doraemon:{id:"doraemon",name:"哆啦爱梦",desc:"竹蜻蜓启动！陪你飞过每一个任务",svg:`<svg
      class="pet-doraemon pet-v2"
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g class="pet-ground">
        <ellipse cx="60" cy="113" rx="34" ry="4.5" fill="#172C46" opacity=".07"/>
        <ellipse cx="60" cy="112.5" rx="25" ry="3" fill="#172C46" opacity=".12"/>
      </g>
      <g class="pet-body">
        <g class="pet-react">
          <path d="M29 99 C25 102 25 108 30 110 C36 113 49 112 54 109 C58 106 55 100 50 98 Z" fill="#FFFEF9" stroke="#23618D" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M29 106 Q42 111 54 106 Q54 112 40 112 Q29 112 29 106" fill="#CDE5F1"/>
          <path d="M70 98 C65 100 62 106 66 109 C71 112 84 113 90 110 C95 108 95 102 91 99 Z" fill="#FFFEF9" stroke="#23618D" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M66 106 Q78 111 91 106 Q91 112 80 112 Q66 112 66 106" fill="#CDE5F1"/>
          <path d="M36 67 C28 75 27 88 32 99 C39 109 81 109 88 99 C93 88 92 75 84 67 Z" fill="#159CE6" stroke="#23618D" stroke-width="2"/>
          <path d="M32 91 C43 103 77 103 88 91 L88 99 C80 109 40 109 32 99 Z" fill="#087FC5"/>
          <ellipse cx="60" cy="87" rx="23.5" ry="18" fill="#D7EAF3"/>
          <ellipse cx="60" cy="85.5" rx="22" ry="16.5" fill="#FFFEF9"/>
          <path d="M44 86 H76 C75 97 69 101 60 101 C51 101 45 97 44 86 Z" fill="#E1EEF5" stroke="#7CACC8" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M46 86 H74 C72 94 68 98 60 98 C52 98 48 94 46 86 Z" fill="#FFFFFF"/>
          <path d="M44 86 H76" fill="none" stroke="#719CB8" stroke-width="1.8" stroke-linecap="round"/>
          <g class="dora-arm dora-arm-l">
            <path d="M34 73 C23 71 15 78 17 87 C20 95 30 94 36 85 Z" fill="#29B6F6" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="20" cy="87" r="9" fill="#D4E7F1" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="19" cy="85" r="7.2" fill="#FFFEF9"/>
            <ellipse cx="16.5" cy="82.5" rx="2.8" ry="1.8" fill="#FFFFFF"/>
          </g>
          <g class="dora-arm dora-arm-r">
            <path d="M86 73 C97 71 105 78 103 87 C100 95 90 94 84 85 Z" fill="#29B6F6" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="100" cy="87" r="9" fill="#D4E7F1" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="99" cy="85" r="7.2" fill="#FFFEF9"/>
            <ellipse cx="96.5" cy="82.5" rx="2.8" ry="1.8" fill="#FFFFFF"/>
          </g>
          <path d="M60 18 C34 18 18 33 18 52 C18 72 35 81 60 81 C85 81 102 72 102 52 C102 33 86 18 60 18 Z" fill="#087FC5" stroke="#205C88" stroke-width="2.2"/>
          <path d="M60 19 C36 19 20 33 20 51 C20 68 37 76 60 76 C83 76 100 68 100 51 C100 33 84 19 60 19 Z" fill="#29B6F6"/>
          <path d="M26 40 C31 27 45 21 60 22 C69 22 77 24 82 28 C59 22 39 30 26 40 Z" fill="#8CDEFF" opacity=".8"/>
          <ellipse cx="34" cy="32" rx="5.5" ry="2.5" transform="rotate(-35 34 32)" fill="#D0F2FF" opacity=".75"/>
          <path d="M60 37 C44 27 26 40 26 56 C26 70 40 77 60 77 C80 77 94 70 94 56 C94 40 76 27 60 37 Z" fill="#D4E8F2"/>
          <path d="M60 37 C45 28 28 40 28 55 C28 67 41 73.5 60 73.5 C79 73.5 92 67 92 55 C92 40 75 28 60 37 Z" fill="#FFFEF9"/>
          <g fill="#FF9BAA">
            <ellipse cx="37" cy="59" rx="7" ry="4" opacity=".32"/>
            <ellipse cx="83" cy="59" rx="7" ry="4" opacity=".32"/>
          </g>
          <g class="pet-eye">
            <ellipse cx="51.5" cy="39" rx="10.2" ry="13" fill="#FFFFFF" stroke="#28516C" stroke-width="1.7"/>
            <ellipse cx="54" cy="41.5" rx="4.5" ry="6.3" fill="#18364C"/>
            <ellipse cx="52.7" cy="39.3" rx="1.9" ry="2.4" fill="#FFFFFF"/>
            <circle cx="55.5" cy="44.5" r="1" fill="#85D9F8"/>
          </g>
          <g class="pet-eye">
            <ellipse cx="68.5" cy="39" rx="10.2" ry="13" fill="#FFFFFF" stroke="#28516C" stroke-width="1.7"/>
            <ellipse cx="66" cy="41.5" rx="4.5" ry="6.3" fill="#18364C"/>
            <ellipse cx="64.7" cy="39.3" rx="1.9" ry="2.4" fill="#FFFFFF"/>
            <circle cx="67.5" cy="44.5" r="1" fill="#85D9F8"/>
          </g>
          <g class="pet-happy-eyes" fill="none" stroke="#25475E" stroke-width="3.2" stroke-linecap="round">
            <path d="M44 42 Q51 33 58 42"/>
            <path d="M62 42 Q69 33 76 42"/>
          </g>
          <g class="pet-sleep-eyes" fill="none" stroke="#42647A" stroke-width="2.8" stroke-linecap="round">
            <path d="M44 40 Q51 45 58 40"/>
            <path d="M62 40 Q69 45 76 40"/>
          </g>
          <circle cx="60" cy="50" r="6.6" fill="#C72D45" stroke="#A82C40" stroke-width="1.2"/>
          <circle cx="59.5" cy="48.5" r="5.5" fill="#F04455"/>
          <ellipse cx="57.7" cy="46.7" rx="2.5" ry="1.8" fill="#FFC5CA"/>
          <g class="pet-mouth pet-mouth-idle" fill="none" stroke="#294B62" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M60 56 V61"/>
            <path d="M43 59 Q60 77 77 59"/>
          </g>
          <g class="pet-mouth pet-mouth-happy">
            <path d="M43 59 Q60 65 77 59 Q74 72 60 72 Q46 72 43 59 Z" fill="#783746" stroke="#51374B" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M51 68 Q60 62 69 68 Q66 72 60 72 Q54 72 51 68 Z" fill="#FF91A1"/>
            <path d="M60 56 V61" stroke="#294B62" stroke-width="1.8" stroke-linecap="round"/>
          </g>
          <g class="pet-mouth pet-mouth-sleep">
            <path d="M60 56 V59" stroke="#42647A" stroke-width="1.8" stroke-linecap="round"/>
            <ellipse cx="60" cy="63" rx="3.8" ry="2.8" fill="#BD8290"/>
          </g>
          <g fill="none" stroke="#35576D" stroke-width="1.7" stroke-linecap="round">
            <path d="M25 49 L38 52"/>
            <path d="M24 55 L37 56"/>
            <path d="M27 62 L39 60"/>
            <path d="M95 49 L82 52"/>
            <path d="M96 55 L83 56"/>
            <path d="M93 62 L81 60"/>
          </g>
          <path d="M34 73 Q60 82 86 73 L85 80 Q60 89 35 80 Z" fill="#C62E43" stroke="#A82C40" stroke-width="1.3" stroke-linejoin="round"/>
          <path d="M35 74 Q60 82 85 74 L84 77 Q60 85 36 77 Z" fill="#F04455"/>
          <path d="M40 76 Q60 82 80 76" fill="none" stroke="#FF8D95" stroke-width="1.5" stroke-linecap="round"/>
          <g class="dora-bell">
            <circle cx="60" cy="83" r="7.5" fill="#D58A24" stroke="#A46B23" stroke-width="1.3"/>
            <circle cx="59.5" cy="81.5" r="6.5" fill="#FFD45C"/>
            <ellipse cx="57.5" cy="78.5" rx="3.2" ry="1.8" fill="#FFF2B1"/>
            <path d="M53.5 82 H66.5" stroke="#B77825" stroke-width="1.7" stroke-linecap="round"/>
            <circle cx="60" cy="85" r="1.7" fill="#875320"/>
            <path d="M60 86 V89" stroke="#875320" stroke-width="1.5" stroke-linecap="round"/>
          </g>
          <g class="copter">
            <ellipse cx="60" cy="19" rx="7" ry="3.2" fill="#C18B32"/>
            <ellipse cx="60" cy="18" rx="6.2" ry="2.6" fill="#FFE08A"/>
            <path d="M60 18 V8" stroke="#AC772B" stroke-width="5" stroke-linecap="round"/>
            <path d="M59 17 V8" stroke="#FFE29A" stroke-width="2" stroke-linecap="round"/>
            <g class="copter-trail">
              <ellipse cx="60" cy="8" rx="27" ry="4.5" fill="#FFE38C" opacity=".22"/>
              <path d="M35 7 Q60 1 85 7" fill="none" stroke="#F6C34E" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>
              <path d="M40 11 Q60 15 80 11" fill="none" stroke="#F6C34E" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
            </g>
            <g class="copter-blades">
              <path d="M60 8 C53 3 40 2 34 5 C30 8 36 11 43 11 Q52 11 60 8 Z" fill="#EAB64B" stroke="#A97729" stroke-width="1.2" stroke-linejoin="round"/>
              <path d="M36 5.8 Q46 4 56 8 Q45 8 36 7.5 Z" fill="#FFF0A9"/>
              <path d="M60 8 C67 3 80 2 86 5 C90 8 84 11 77 11 Q68 11 60 8 Z" fill="#EAB64B" stroke="#A97729" stroke-width="1.2" stroke-linejoin="round"/>
              <path d="M84 5.8 Q74 4 64 8 Q75 8 84 7.5 Z" fill="#FFF0A9"/>
            </g>
            <circle cx="60" cy="8" r="3.3" fill="#B9822E"/>
            <circle cx="59.5" cy="7.2" r="2.4" fill="#FFE69A"/>
          </g>
        </g>
      </g>
    </svg>`},bully:{id:"bully",name:"恶霸犬",desc:"一身小肌肉，满心都是你",svg:`<svg class="pet-bully pet-v2" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g class="pet-ground">
      <ellipse cx="60" cy="109" rx="43" ry="7" fill="#35445D" opacity=".10"/>
      <ellipse cx="60" cy="109" rx="34" ry="4.5" fill="#35445D" opacity=".13"/>
    </g>
    <g class="pet-body">
      <g class="pet-react" stroke-linecap="round" stroke-linejoin="round">
        <g class="bully-tail">
          <path d="M86 87C98 88 104 83 105 76C106 71 111 70 113 75C117 86 109 98 94 99L86 96Z" fill="#8495AD" stroke="#35445D" stroke-width="2.8"/>
          <path d="M93 94C104 94 111 87 112 80C113 90 106 97 95 97Z" fill="#4B5C74"/>
          <path d="M104 84Q108 81 108 76" fill="none" stroke="#B4C1D1" stroke-width="2.5"/>
        </g>
        <g fill="#8495AD" stroke="#35445D" stroke-width="2.8">
          <path d="M35 72C23 71 13 80 13 92C13 101 19 107 30 107H43L47 88Z"/>
          <path d="M85 72C97 71 107 80 107 92C107 101 101 107 90 107H77L73 88Z"/>
        </g>
        <g fill="#4B5C74">
          <path d="M16 91Q20 101 32 98L40 89L39 105H28Q16 104 16 91Z"/>
          <path d="M104 91Q100 101 88 98L80 89L81 105H92Q104 104 104 91Z"/>
        </g>
        <g fill="#FFF1DF" stroke="#35445D" stroke-width="2.4">
          <path d="M16 98C20 94 30 95 35 99L36 106H23C17 106 14 103 16 98Z"/>
          <path d="M104 98C100 94 90 95 85 99L84 106H97C103 106 106 103 104 98Z"/>
        </g>
        <path d="M32 59C21 64 17 74 20 84C23 94 34 101 44 104Q60 109 76 104C86 101 97 94 100 84C103 74 99 64 88 59Z" fill="#8495AD" stroke="#35445D" stroke-width="2.8"/>
        <path d="M24 78C25 89 33 94 44 95H76C87 94 95 89 96 78L96 88Q88 105 60 106Q32 105 24 88Z" fill="#4B5C74"/>
        <g class="bully-chest">
          <path d="M39 67Q48 72 60 70Q72 72 81 67L78 83Q76 95 66 101Q60 105 54 101Q44 95 42 83Z" fill="#FFF1DF"/>
          <path d="M45 79Q51 85 60 82Q69 85 75 79Q73 89 66 94L60 99L54 94Q47 89 45 79Z" fill="#FFFAF2"/>
          <path d="M47 86Q54 91 60 89Q66 91 73 86" fill="none" stroke="#E6D3BD" stroke-width="1.8"/>
        </g>
        <g stroke="#35445D" stroke-width="2.8">
          <path d="M35 67C24 67 18 76 21 84Q23 90 26 93L24 101C22 108 27 112 36 112H43C51 112 55 108 53 101L50 94Q51 83 47 77" fill="#8495AD"/>
          <path d="M85 67C96 67 102 76 99 84Q97 90 94 93L96 101C98 108 93 112 84 112H77C69 112 65 108 67 101L70 94Q69 83 73 77" fill="#8495AD"/>
        </g>
        <g fill="#4B5C74">
          <path d="M43 81Q50 85 48 94L51 102L45 102Q41 95 43 89Z"/>
          <path d="M77 81Q70 85 72 94L69 102L75 102Q79 95 77 89Z"/>
        </g>
        <g fill="#B4C1D1">
          <path d="M25 81Q25 73 34 72Q39 72 40 76Q31 75 28 84Z"/>
          <path d="M95 81Q95 73 86 72Q81 72 80 76Q89 75 92 84Z"/>
        </g>
        <g fill="none" stroke="#4B5C74" stroke-width="2.2">
          <path d="M27 87Q34 91 40 87"/>
          <path d="M93 87Q86 91 80 87"/>
        </g>
        <g fill="#FFF1DF" stroke="#35445D" stroke-width="2.6">
          <path d="M25 100Q28 96 35 97Q40 94 45 98Q52 98 53 104Q54 112 44 112H34Q20 112 25 100Z"/>
          <path d="M95 100Q92 96 85 97Q80 94 75 98Q68 98 67 104Q66 112 76 112H86Q100 112 95 100Z"/>
        </g>
        <g fill="none" stroke="#C9B5A5" stroke-width="2.1">
          <path d="M33 105Q31 108 33 110M42 105Q40 108 42 110"/>
          <path d="M87 105Q89 108 87 110M78 105Q80 108 78 110"/>
        </g>
        <g class="bully-chain">
          <path d="M25 62Q60 86 95 62L92 72Q60 94 28 72Z" fill="#35445D"/>
          <g fill="none" stroke="#35445D" stroke-width="6.6">
            <ellipse cx="29" cy="68" rx="7" ry="4.3" transform="rotate(32 29 68)"/>
            <ellipse cx="39" cy="73.5" rx="7" ry="4.3" transform="rotate(22 39 73.5)"/>
            <ellipse cx="49.5" cy="77" rx="7" ry="4.3" transform="rotate(12 49.5 77)"/>
            <ellipse cx="60" cy="78.5" rx="7" ry="4.5"/>
            <ellipse cx="70.5" cy="77" rx="7" ry="4.3" transform="rotate(-12 70.5 77)"/>
            <ellipse cx="81" cy="73.5" rx="7" ry="4.3" transform="rotate(-22 81 73.5)"/>
            <ellipse cx="91" cy="68" rx="7" ry="4.3" transform="rotate(-32 91 68)"/>
          </g>
          <g fill="none" stroke="#C5CFDC" stroke-width="3.8">
            <ellipse cx="29" cy="68" rx="7" ry="4.3" transform="rotate(32 29 68)"/>
            <ellipse cx="49.5" cy="77" rx="7" ry="4.3" transform="rotate(12 49.5 77)"/>
            <ellipse cx="70.5" cy="77" rx="7" ry="4.3" transform="rotate(-12 70.5 77)"/>
            <ellipse cx="91" cy="68" rx="7" ry="4.3" transform="rotate(-32 91 68)"/>
          </g>
          <g fill="none" stroke="#35445D" stroke-width="6.2">
            <ellipse cx="39" cy="73.5" rx="7" ry="4.3" transform="rotate(22 39 73.5)"/>
            <ellipse cx="60" cy="78.5" rx="7" ry="4.5"/>
            <ellipse cx="81" cy="73.5" rx="7" ry="4.3" transform="rotate(-22 81 73.5)"/>
          </g>
          <g fill="none" stroke="#E1E7EF" stroke-width="3.8">
            <ellipse cx="39" cy="73.5" rx="7" ry="4.3" transform="rotate(22 39 73.5)"/>
            <ellipse cx="60" cy="78.5" rx="7" ry="4.5"/>
            <ellipse cx="81" cy="73.5" rx="7" ry="4.3" transform="rotate(-22 81 73.5)"/>
          </g>
          <g fill="none" stroke="#C5CFDC" stroke-width="3.8">
            <path d="M32 73Q36 74 36 70"/>
            <path d="M44 79Q47 82 51 81"/>
            <path d="M69 81Q73 82 76 79"/>
            <path d="M84 70Q84 74 88 73"/>
          </g>
          <g fill="none" stroke="#FFFFFF" stroke-width="1.5">
            <path d="M25 63L30 65M36 69L40 70M47 73L51 73.5M57 74.5H63M69 73.5L73 73M80 70L84 69M90 65L95 63"/>
          </g>
        </g>
        <g class="bully-ear">
          <path d="M36 24C32 14 24 8 15 10Q9 11 11 19L15 33Q17 39 24 35Z" fill="#8495AD" stroke="#35445D" stroke-width="3"/>
          <path d="M84 24C88 14 96 8 105 10Q111 11 109 19L105 33Q103 39 96 35Z" fill="#8495AD" stroke="#35445D" stroke-width="3"/>
          <path d="M16 15Q26 16 29 25L20 32Q17 27 16 15Z" fill="#4B5C74"/>
          <path d="M104 15Q94 16 91 25L100 32Q103 27 104 15Z" fill="#4B5C74"/>
          <path d="M18 18Q25 19 26 25L21 28Z" fill="#C98691"/>
          <path d="M102 18Q95 19 94 25L99 28Z" fill="#C98691"/>
          <path d="M14 14Q22 10 29 18" fill="none" stroke="#B4C1D1" stroke-width="2.5"/>
          <path d="M106 14Q98 10 91 18" fill="none" stroke="#B4C1D1" stroke-width="2.5"/>
        </g>
        <path d="M60 13C47 10 34 13 25 21C18 27 16 35 16 43C11 49 12 59 18 65C25 73 37 75 48 74Q60 78 72 74C83 75 95 73 102 65C108 59 109 49 104 43C104 35 102 27 95 21C86 13 73 10 60 13Z" fill="#8495AD" stroke="#35445D" stroke-width="3.2"/>
        <path d="M17 46C16 58 25 66 39 66L49 72Q34 74 23 67Q12 60 17 46Z" fill="#4B5C74"/>
        <path d="M103 46C104 58 95 66 81 66L71 72Q86 74 97 67Q108 60 103 46Z" fill="#4B5C74"/>
        <path d="M25 31C30 19 45 15 55 17Q39 19 32 30Q29 34 25 31Z" fill="#B4C1D1"/>
        <path d="M65 17Q84 15 94 29Q88 25 84 25Q76 19 65 17Z" fill="#B4C1D1"/>
        <path d="M56 15Q60 17 64 15Q61 23 64 30L69 43L60 49L51 43L56 30Q59 23 56 15Z" fill="#B4C1D1"/>
        <path d="M57 19Q60 21 63 19L62 28Q61 35 66 43L60 47L54 43Q59 35 58 28Z" fill="#FFF1DF"/>
        <g fill="none" stroke="#4B5C74" stroke-width="2.2">
          <path d="M48 25Q52 23 55 26"/>
          <path d="M65 26Q68 23 72 25"/>
        </g>
        <g fill="#B4C1D1">
          <path d="M25 34Q30 27 40 28Q45 28 46 32Q37 30 30 35Q26 37 25 34Z"/>
          <path d="M95 34Q90 27 80 28Q75 28 74 32Q83 30 90 35Q94 37 95 34Z"/>
        </g>
        <g class="pet-eye">
          <ellipse cx="37" cy="42.5" rx="10.5" ry="10.8" fill="#35445D"/>
          <ellipse cx="37.5" cy="43" rx="8.2" ry="8.7" fill="#D99A39"/>
          <path d="M30 44Q37 52 45 44Q44 51 37.5 51.5Q31 51 30 44Z" fill="#F6C66B"/>
          <ellipse cx="38.5" cy="41.8" rx="5.9" ry="7.1" fill="#252C3C"/>
          <circle cx="34.8" cy="38.5" r="3.2" fill="#FFFFFF"/>
          <circle cx="41.5" cy="45.5" r="1.55" fill="#FFFFFF"/>
        </g>
        <g class="pet-eye">
          <ellipse cx="83" cy="42.5" rx="10.5" ry="10.8" fill="#35445D"/>
          <ellipse cx="82.5" cy="43" rx="8.2" ry="8.7" fill="#D99A39"/>
          <path d="M75 44Q83 52 90 44Q89 51 82.5 51.5Q76 51 75 44Z" fill="#F6C66B"/>
          <ellipse cx="81.5" cy="41.8" rx="5.9" ry="7.1" fill="#252C3C"/>
          <circle cx="78.2" cy="38.5" r="3.2" fill="#FFFFFF"/>
          <circle cx="84.5" cy="45.5" r="1.55" fill="#FFFFFF"/>
        </g>
        <g fill="#E5A3A7" opacity=".72">
          <ellipse cx="25" cy="54" rx="6" ry="3.3"/>
          <ellipse cx="95" cy="54" rx="6" ry="3.3"/>
        </g>
        <path d="M35 56C34 48 41 44 49 44Q60 40 71 44C79 44 86 48 85 56C88 65 79 72 69 71Q60 76 51 71C41 72 32 65 35 56Z" fill="#FFF1DF" stroke="#4B5C74" stroke-width="2.4"/>
        <path d="M38 59Q40 68 51 68Q60 72 69 68Q80 68 82 59Q84 69 69 70Q60 74 51 70Q36 69 38 59Z" fill="#E9D6C0"/>
        <g class="pet-mouth">
          <path d="M46 58Q53 61 60 57Q67 61 74 58C73 66 67 70 60 70C53 70 47 66 46 58Z" fill="#493748" stroke="#35445D" stroke-width="2.1"/>
          <path d="M53 66Q60 61 67 66Q65 69 60 69Q55 69 53 66Z" fill="#E6939F"/>
          <path d="M60 65V67.5" fill="none" stroke="#B9697B" stroke-width="1.3"/>
          <path d="M47 58L53 59Q53 63 50 65Q48 64 47 58Z" fill="#FFFFFF" stroke="#35445D" stroke-width="1.4"/>
          <path d="M73 58L67 59Q67 63 70 65Q72 64 73 58Z" fill="#FFFFFF" stroke="#35445D" stroke-width="1.4"/>
          <path d="M60 53V57C56 62 48 62 43 57M60 57C64 62 72 62 77 57" fill="none" stroke="#35445D" stroke-width="2.5"/>
        </g>
        <g fill="#B9A494">
          <circle cx="42" cy="53" r="1.15"/>
          <circle cx="46" cy="50.5" r="1.05"/>
          <circle cx="47.5" cy="54.5" r="1"/>
          <circle cx="78" cy="53" r="1.15"/>
          <circle cx="74" cy="50.5" r="1.05"/>
          <circle cx="72.5" cy="54.5" r="1"/>
        </g>
        <path d="M49 46C49 42 54 41 60 41C66 41 71 42 71 46Q71 51 64 54Q60 56 56 54Q49 51 49 46Z" fill="#C98691" stroke="#35445D" stroke-width="2.5"/>
        <path d="M51 47Q54 51 60 51Q66 51 69 47Q68 52 60 54Q52 52 51 47Z" fill="#A75F72"/>
        <path d="M53 47Q56 46 57 49M67 47Q64 46 63 49" fill="none" stroke="#754557" stroke-width="2.2"/>
        <path d="M54 44.5Q59 43 63 44" fill="none" stroke="#F4C2C8" stroke-width="2.2"/>
        <g class="bully-steam" fill="none" stroke="#DCE7F1" stroke-linecap="round">
          <path d="M12 54Q8 55 6 52M13 59Q9 62 6 60" stroke-width="2.5"/>
          <path d="M108 54Q112 55 114 52M107 59Q111 62 114 60" stroke-width="2.5"/>
        </g>
      </g>
    </g>
  </svg>`},cat:{id:"cat",name:"奶油猫",desc:"软乎乎的奶油猫",svg:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <path d="M86 86 q18 -2 14 -18" fill="none" stroke="#f2c38c" stroke-width="9" stroke-linecap="round"/>
      <rect x="31" y="64" width="58" height="42" rx="21" fill="#f6d4a6"/>
      <ellipse cx="60" cy="83" rx="17" ry="18" fill="#fff4e3"/>
      <ellipse cx="42" cy="103" rx="9" ry="5" fill="#f6d4a6"/>
      <ellipse cx="78" cy="103" rx="9" ry="5" fill="#f6d4a6"/>
      <path d="M28 35 L31 12 L48 27 Z" fill="#f2c38c"/><path d="M31.5 29 L33 18.5 L42 26.5 Z" fill="#f9a8b8"/>
      <path d="M92 35 L89 12 L72 27 Z" fill="#f2c38c"/><path d="M88.5 29 L87 18.5 L78 26.5 Z" fill="#f9a8b8"/>
      <ellipse cx="60" cy="46" rx="34" ry="30" fill="#f6d4a6"/>
      <path d="M52 25 l4 7 M60 22 v8 M68 25 l-4 7" stroke="#df9a56" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <g class="pet-eye"><ellipse cx="47" cy="46" rx="4.8" ry="6" fill="#3b2412"/><circle cx="45.5" cy="43.8" r="1.6" fill="#fff"/></g>
      <g class="pet-eye"><ellipse cx="73" cy="46" rx="4.8" ry="6" fill="#3b2412"/><circle cx="71.5" cy="43.8" r="1.6" fill="#fff"/></g>
      <path d="M57 53 L63 53 L60 57 Z" fill="#f472b6"/>
      <path class="pet-mouth" d="M60 57 q-4 5 -8 2 M60 57 q4 5 8 2" fill="none" stroke="#7c4a2d" stroke-width="2" stroke-linecap="round"/>
      <path d="M25 49 l10 2 M24 57 l11 -1 M95 49 l-10 2 M96 57 l-11 -1" stroke="#b8865c" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="38" cy="56" rx="5" ry="3" fill="#fb7185" opacity=".33"/><ellipse cx="82" cy="56" rx="5" ry="3" fill="#fb7185" opacity=".33"/>
      <path d="M32 65 q28 10 56 0" stroke="#0ea5e9" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="69" r="3.2" fill="#fbbf24"/>
    </svg>`},dog:{id:"dog",name:"柴犬",desc:"元气满满的小柴",svg:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <rect x="30" y="65" width="60" height="41" rx="20" fill="#f59e0b"/>
      <ellipse cx="60" cy="84" rx="19" ry="18" fill="#fff7ed"/>
      <ellipse cx="41" cy="103" rx="9" ry="5" fill="#fbbf24"/>
      <ellipse cx="79" cy="103" rx="9" ry="5" fill="#fbbf24"/>
      <path d="M28 38 L31 10 L50 27 Z" fill="#d97706"/><path d="M92 38 L89 10 L70 27 Z" fill="#d97706"/>
      <path d="M32 30 L34 18 L44 27 Z" fill="#fcd34d"/><path d="M88 30 L86 18 L76 27 Z" fill="#fcd34d"/>
      <ellipse cx="60" cy="46" rx="34" ry="29" fill="#fbbf24"/>
      <ellipse cx="60" cy="56" rx="21" ry="15" fill="#fff7ed"/>
      <ellipse cx="47" cy="49" rx="4.5" ry="3" fill="#fff7ed"/><ellipse cx="73" cy="49" rx="4.5" ry="3" fill="#fff7ed"/>
      <g class="pet-eye"><circle cx="47" cy="43" r="4.6" fill="#3b2412"/><circle cx="45.6" cy="41.6" r="1.5" fill="#fff"/></g>
      <g class="pet-eye"><circle cx="73" cy="43" r="4.6" fill="#3b2412"/><circle cx="71.6" cy="41.6" r="1.5" fill="#fff"/></g>
      <ellipse cx="60" cy="51" rx="5.5" ry="4" fill="#3b2412"/>
      <path class="pet-mouth" d="M60 55 v4 M60 59 q-6 5 -11 1 M60 59 q6 5 11 1" fill="none" stroke="#5b3a1f" stroke-width="2" stroke-linecap="round"/>
      <path d="M57 64 q3 6 6 0 v-5 h-6 z" fill="#fb7185"/>
      <ellipse cx="35" cy="55" rx="5" ry="3" fill="#fb7185" opacity=".3"/><ellipse cx="85" cy="55" rx="5" ry="3" fill="#fb7185" opacity=".3"/>
    </svg>`},dino:{id:"dino",name:"小恐龙",desc:"奶凶奶凶的小恐龙",svg:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <path d="M88 86 q19 0 19 -17 q0 -8 -8 -8" fill="none" stroke="#34d399" stroke-width="11" stroke-linecap="round"/>
      <path d="M28 58 l7 -15 l7 15 Z M43 44 l8 -16 l8 16 Z M60 42 l8 -17 l8 17 Z M78 48 l7 -15 l7 15 Z" fill="#059669"/>
      <ellipse cx="60" cy="78" rx="31" ry="31" fill="#34d399"/>
      <ellipse cx="60" cy="84" rx="19" ry="21" fill="#d1fae5"/>
      <ellipse cx="60" cy="45" rx="32" ry="28" fill="#6ee7b7"/>
      <g class="pet-eye"><circle cx="47" cy="44" r="5" fill="#064e3b"/><circle cx="45.5" cy="42.5" r="1.7" fill="#ecfdf5"/></g>
      <g class="pet-eye"><circle cx="73" cy="44" r="5" fill="#064e3b"/><circle cx="71.5" cy="42.5" r="1.7" fill="#ecfdf5"/></g>
      <circle cx="56" cy="53" r="1.6" fill="#047857"/><circle cx="64" cy="53" r="1.6" fill="#047857"/>
      <path class="pet-mouth" d="M53 58 q7 6 14 0" fill="none" stroke="#047857" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="36" cy="53" r="4" fill="#fb7185" opacity=".3"/><circle cx="84" cy="53" r="4" fill="#fb7185" opacity=".3"/>
      <ellipse cx="43" cy="104" rx="9" ry="5" fill="#10b981"/><ellipse cx="77" cy="104" rx="9" ry="5" fill="#10b981"/>
    </svg>`},star:{id:"star",name:"星灵",desc:"会发光的小星灵",svg:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="23" ry="5" fill="rgba(2,6,23,.14)"/>
      <path d="M60 12 L72 39 L101 42 L79 62 L86 91 L60 77 L34 91 L41 62 L19 42 L48 39 Z" fill="#8b5cf6" stroke="#8b5cf6" stroke-width="10" stroke-linejoin="round"/>
      <path d="M60 20 L69 42 L93 44 L75 60 L80 82 L60 72 L40 82 L45 60 L27 44 L51 42 Z" fill="#a78bfa"/>
      <g class="pet-eye"><ellipse cx="50" cy="53" rx="4.5" ry="6" fill="#1e1b4b"/><circle cx="48.7" cy="51.2" r="1.6" fill="#fff"/></g>
      <g class="pet-eye"><ellipse cx="70" cy="53" rx="4.5" ry="6" fill="#1e1b4b"/><circle cx="68.7" cy="51.2" r="1.6" fill="#fff"/></g>
      <path class="pet-mouth" d="M55 62 q5 5 10 0" fill="none" stroke="#1e1b4b" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="40" cy="59" r="3.5" fill="#f0abfc" opacity=".65"/><circle cx="80" cy="59" r="3.5" fill="#f0abfc" opacity=".65"/>
      <path d="M97 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fde68a"/>
      <circle cx="18" cy="72" r="2.5" fill="#fef3c7"/><circle cx="103" cy="70" r="2" fill="#fef3c7"/>
    </svg>`},penguin:{id:"penguin",name:"小企鹅",desc:"圆滚滚的小企鹅",svg:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <ellipse cx="46" cy="104" rx="10" ry="5" fill="#f59e0b"/>
      <ellipse cx="74" cy="104" rx="10" ry="5" fill="#f59e0b"/>
      <ellipse cx="60" cy="72" rx="31" ry="37" fill="#1e293b"/>
      <ellipse cx="60" cy="79" rx="20" ry="27" fill="#f8fafc"/>
      <path d="M30 65 q-15 8 -6 24 q6 4 12 -6" fill="#1e293b"/>
      <path d="M90 65 q15 8 6 24 q-6 4 -12 -6" fill="#1e293b"/>
      <ellipse cx="60" cy="44" rx="27" ry="24" fill="#1e293b"/>
      <ellipse cx="60" cy="53" rx="20" ry="17" fill="#f8fafc"/>
      <path d="M60 21 q-6 -9 2 -11 q3 3 0 8 q5 -6 8 0 q1 4 -7 8" fill="#1e293b"/>
      <g class="pet-eye"><circle cx="50" cy="50" r="4.3" fill="#0f172a"/><circle cx="48.8" cy="48.6" r="1.5" fill="#fff"/></g>
      <g class="pet-eye"><circle cx="70" cy="50" r="4.3" fill="#0f172a"/><circle cx="68.8" cy="48.6" r="1.5" fill="#fff"/></g>
      <path d="M54 55 L66 55 L60 63 Z" fill="#f59e0b"/>
      <path class="pet-mouth" d="M60 63 q0 3 0 3" stroke="#b45309" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="42" cy="58" r="3.5" fill="#fb7185" opacity=".35"/><circle cx="78" cy="58" r="3.5" fill="#fb7185" opacity=".35"/>
    </svg>`}};function Oi(){try{$=localStorage.getItem(nn)!=="0"}catch{$=!0}try{let e=localStorage.getItem(rt);if(e&&ne[e])_=e;else if(_="robot",e)try{localStorage.removeItem(rt)}catch{}}catch{}try{let e=JSON.parse(localStorage.getItem(sn)||"null");e&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&(k={x:e.x,y:e.y})}catch{}}function pt(){return{x:12,y:Math.max(96,window.innerHeight-275)}}function ht(e,t){let n=window.innerWidth||390,i=window.innerHeight||844;return{x:Math.round(Math.max(6,Math.min(Math.max(6,n-80-6),e))),y:Math.round(Math.max(46,Math.min(Math.max(46,i-98-8),t)))}}function Bi(){try{k&&localStorage.setItem(sn,JSON.stringify(k))}catch{}}function Pt(){let e=s("petWidget");e&&(k||(k=pt()),k=ht(k.x,k.y),e.style.left=k.x+"px",e.style.top=k.y+"px",e.classList.toggle("bubble-below",k.y<155),e.classList.toggle("bubble-right",k.x+235>(window.innerWidth||390)))}function An(){let e=P(),t=e&&(e.name||U(e))||"电脑",n=s("connDot");if(!!(n&&n.classList.contains("err")))return{state:"offline",emoji:"💤",title:"打盹中",text:t+" 暂时连不上，我先睡一会儿…"};if(Te||de)return{state:"busy",emoji:"⚡",title:"处理中",text:t+" 正在处理任务，我在旁边加油！"};let r=C.filter(a=>a&&a.unread&&a.unread.at).length;return r>0?{state:"happy",emoji:"✨",title:"有新结果",text:t+" 有 "+r+" 个新结果待查看，点开看看吧～"}:{state:"idle",emoji:"🌟",title:"在线待命",text:t+" 在线，随时可以开始新任务。"}}function In(){let e=s("petBubble");if(!e)return;let t=An();e.innerHTML=`<div class="pet-bubble-title">${t.emoji} ${d(t.title)}</div>
    <div class="pet-bubble-text">${d(t.text)}</div>
    <div class="pet-bubble-actions">
      <button type="button" class="pet-action" data-pet-action="usage">Go 额度</button>
      <button type="button" class="pet-action" data-pet-action="refresh">刷新</button>
      <button type="button" class="pet-action" data-pet-action="settings">换宠物</button>
    </div>`}function ve(e){let t=s("petBubble");if(!t)return;let n=e!==void 0?e:t.classList.contains("hidden");if(clearTimeout(Wt),!n){t.classList.add("hidden");return}In(),t.classList.remove("hidden"),Wt=setTimeout(()=>t.classList.add("hidden"),7500)}function Y(){let e=s("petWidget");if(!e)return;let t=An();e.classList.remove("is-idle","is-busy","is-happy","is-offline"),e.classList.add("is-"+t.state);let n=C.filter(a=>a&&a.unread&&a.unread.at).length,i=s("petBadge");i&&(i.textContent=n>9?"9+":String(n),i.classList.toggle("hidden",!n));let r=s("petBubble");r&&!r.classList.contains("hidden")&&In()}async function Ni(){if(!!(g&&s("chatView").classList.contains("active")))await O(!0),p("已刷新当前会话",2200);else{let t=await Ge();t&&await ae(!0),p(t?"已刷新电脑和会话列表":"连接失败，请检查电脑",2600)}Y()}function Ot(){let e=s("petWidget");if(!e)return;if(e.classList.toggle("hidden",!$),!$){ve(!1);return}let t=ne[_]||ne.robot;e.classList.toggle("is-v2",/pet-v2/.test(t.svg)),s("petCharacter").innerHTML=t.svg,e.setAttribute("aria-label","ICODE 桌面宠物："+t.name),Pt(),Y()}function Ye(){let e=s("petGrid"),t=s("btnTogglePet");t&&(t.textContent=$?"隐藏":"显示"),e&&(e.innerHTML=Object.values(ne).map(n=>`<button class="pet-card${n.id===_?" is-active":""}" type="button" data-pet-id="${n.id}" title="${d(n.name)}" aria-pressed="${n.id===_?"true":"false"}"><span class="pet-card-art">${n.svg}</span><span class="pet-card-name">${d(n.name)}</span></button>`).join(""))}function Ui(e,t={}){$=!!e;try{localStorage.setItem(nn,$?"1":"0")}catch{}Ot(),Ye(),t.toast&&p($?"桌面宠物已显示":"桌面宠物已隐藏",2e3)}function Hi(e,t={}){if(ne[e]){_=e;try{localStorage.setItem(rt,_)}catch{}Ot(),Ye(),t.toast&&p("已切换宠物："+ne[e].name,2e3),$&&ve(!0)}}function ji(){if(_t)return;_t=!0;let e=s("petWidget");if(!e)return;e.addEventListener("pointerdown",n=>{if(n.target.closest&&n.target.closest(".pet-bubble")||n.pointerType==="mouse"&&n.button!==0)return;let i=ht((k||pt()).x,(k||pt()).y);E={id:n.pointerId,sx:n.clientX,sy:n.clientY,ox:i.x,oy:i.y,moved:!1};try{e.setPointerCapture(n.pointerId)}catch{}}),e.addEventListener("pointermove",n=>{if(!E||n.pointerId!==E.id)return;let i=n.clientX-E.sx,r=n.clientY-E.sy;!E.moved&&Math.hypot(i,r)>5&&(E.moved=!0,ve(!1)),E.moved&&(n.preventDefault(),k=ht(E.ox+i,E.oy+r),e.style.left=k.x+"px",e.style.top=k.y+"px",e.classList.toggle("bubble-below",k.y<155),e.classList.toggle("bubble-right",k.x+235>(window.innerWidth||390)))});let t=n=>{if(!E||n.pointerId!==E.id)return;let i=E.moved;E=null;try{e.releasePointerCapture(n.pointerId)}catch{}i?Bi():(e.classList.remove("is-poked"),e.offsetWidth,e.classList.add("is-poked"),setTimeout(()=>e.classList.remove("is-poked"),650),Y(),ve())};e.addEventListener("pointerup",t),e.addEventListener("pointercancel",t)}var Zi=[{key:"rolling",label:"滚动额度",hint:"约 5 小时"},{key:"weekly",label:"每周额度",hint:"每周"},{key:"monthly",label:"每月额度",hint:"每月"}];function Ri(e,t){return t||e>=95?"danger":e>=75?"warn":"ok"}function qi(e){if(!e)return"重置时间未知";let t=new Date(e);if(Number.isNaN(t.getTime()))return String(e);let n=new Date,i=t.getTime()-n.getTime(),r="";if(i<=0)r="即将重置";else{let l=Math.floor(i/6e4);l<60?r=Math.max(1,l)+" 分钟后重置":l<1440?r=Math.floor(l/60)+" 小时 "+l%60+" 分钟后重置":r=Math.floor(l/1440)+" 天 "+Math.floor(l%1440/60)+" 小时后重置"}let a=String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0"),o;return t.toDateString()===n.toDateString()?o="今天 "+a:t.getFullYear()===n.getFullYear()?o=t.getMonth()+1+"月"+t.getDate()+"日 "+a:o=t.getFullYear()+"/"+(t.getMonth()+1)+"/"+t.getDate()+" "+a,o+" · "+r}function Vi(e){let t=e&&e.usage||{},n=Zi.map(i=>{let r=t[i.key]||{},a=Math.max(0,Math.min(100,Math.round(Number(r.percent)||0))),o=!!r.limited,l=Ri(a,o),c=o?"已限流":a>=95?"接近上限":a>=75?"注意用量":"额度充足",f=qi(r.resetsAt);return`<div class="go-meter-row tone-${l}">
      <div class="go-ring" style="--pct:${a}%"><span class="go-ring-val">${a}%</span></div>
      <div class="go-meter-info">
        <div class="go-meter-head"><span class="go-meter-name">${d(i.label)}</span><span class="go-meter-status">${d(c)}</span></div>
        <div class="go-progress"><i style="width:${a}%"></i></div>
        <div class="go-meter-reset">${d(f)}</div>
      </div>
    </div>`}).join("");s("goUsageBody").innerHTML=`<div class="go-meters">${n}</div>`,s("goUsageUpdated").textContent="更新于 "+at(e&&e.fetchedAt||Date.now())}async function Bt(e=!1){if(it)return;it=!0;let t=s("btnGoUsageRefresh");t&&(t.disabled=!0,t.textContent=e?"刷新中…":"读取中…"),(e||!s("goUsageBody").querySelector(".go-meter-row"))&&(s("goUsageBody").innerHTML='<div class="go-usage-loading"><span class="spinner"></span><span>正在读取 OpenCode Go 额度…</span></div>',s("goUsageUpdated").textContent="");try{let n=await F("/api/usage/go"+(e?"?refresh=1":""));Vi(n)}catch(n){s("goUsageBody").innerHTML=`<div class="go-usage-empty">
      <div class="go-empty-icon">!</div>
      <div class="go-empty-title">读取额度失败</div>
      <div class="go-empty-sub">${d(n.message)}</div>
      <button id="btnGoUsageRetry" class="secondary-btn go-retry-btn" type="button">重试</button>
    </div>`,s("goUsageUpdated").textContent="";let i=s("btnGoUsageRetry");i&&i.addEventListener("click",()=>Bt(!0))}finally{it=!1,t&&(t.disabled=!1,t.textContent="刷新额度")}}function Nt(){s("goUsageOverlay").classList.remove("hidden"),Bt(!1)}function Qn(){s("goUsageOverlay").classList.add("hidden")}function Pn(){cn(),Ye(),xt(),s("settingsOverlay").classList.remove("hidden"),ie(),te(),"Notification"in window&&Notification.permission==="granted"&&se().then(()=>te()).catch(()=>{})}function Ut(){s("settingsOverlay").classList.add("hidden")}s("btnConfirmCancel").addEventListener("click",()=>Mt(!1));s("btnConfirmOk").addEventListener("click",()=>Mt(!0));s("confirmOverlay").addEventListener("click",e=>{e.target===s("confirmOverlay")&&Mt(!1)});document.addEventListener("pointerdown",e=>{e.target.closest&&!e.target.closest(".session-swipe")&&He()},!0);s("btnRefresh").addEventListener("click",async()=>{await Ge()&&await ae()});s("btnSettings").addEventListener("click",Pn);s("btnGoUsage").addEventListener("click",Nt);s("btnGoUsageSettings").addEventListener("click",Nt);s("btnCloseGoUsage").addEventListener("click",Qn);s("goUsageOverlay").addEventListener("click",e=>{e.target===s("goUsageOverlay")&&Qn()});s("btnGoUsageRefresh").addEventListener("click",()=>Bt(!0));s("btnTogglePet").addEventListener("click",()=>Ui(!$,{toast:!0}));s("petGrid").addEventListener("click",e=>{let t=e.target.closest("[data-pet-id]");t&&Hi(t.dataset.petId,{toast:!0})});s("petBubble").addEventListener("click",e=>{let t=e.target.closest("[data-pet-action]");if(!t)return;e.stopPropagation();let n=t.dataset.petAction;ve(!1),n==="usage"?Nt():n==="settings"?(Pn(),setTimeout(()=>{let i=s("petGrid");i&&i.scrollIntoView&&i.scrollIntoView({block:"center",behavior:"smooth"})},160)):n==="refresh"&&Ni().catch(()=>{})});s("themeGrid").addEventListener("click",e=>{let t=e.target.closest("[data-theme-id]");t&&dn(t.dataset.themeId,{toast:!0})});s("btnCloseSettings").addEventListener("click",Ut);s("settingsOverlay").addEventListener("click",e=>{e.target===s("settingsOverlay")&&Ut()});s("btnDevices").addEventListener("click",pn);s("btnCloseDevices").addEventListener("click",We);s("btnManageDevices").addEventListener("click",()=>{Ut(),pn()});s("deviceOverlay").addEventListener("click",e=>{e.target===s("deviceOverlay")&&We()});s("btnAddDevice").addEventListener("click",ri);s("deviceList").addEventListener("click",e=>{let t=e.target.closest("[data-edit]");if(t){e.stopPropagation();let r=y.find(a=>a.id===t.dataset.edit);r&&Xn(r);return}let n=e.target.closest("[data-del]");if(n){e.stopPropagation(),ni(n.dataset.del);return}let i=e.target.closest(".device-row");i&&ti(i.dataset.id)});s("btnRenameCancel").addEventListener("click",Ue);s("btnRenameSave").addEventListener("click",hn);s("renameOverlay").addEventListener("click",e=>{e.target===s("renameOverlay")&&Ue()});s("renameInput").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),hn())});s("btnNewSession").addEventListener("click",$i);s("btnChatModel").addEventListener("click",()=>En("chat"));s("btnCloseNewSession").addEventListener("click",Qt);s("newSessionOverlay").addEventListener("click",e=>{e.target===s("newSessionOverlay")&&Qt()});s("btnNewDir").addEventListener("click",Di);s("btnNewModel").addEventListener("click",()=>En("new"));s("btnCreateSession").addEventListener("click",Dn);s("newSessionTitle").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),Dn())});s("btnCloseDirPicker").addEventListener("click",Je);s("btnDirCancel").addEventListener("click",Je);s("dirPickerOverlay").addEventListener("click",e=>{e.target===s("dirPickerOverlay")&&Je()});s("btnDirGo").addEventListener("click",()=>oe(s("dirPathInput").value.trim()));s("dirPathInput").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),oe(s("dirPathInput").value.trim()))});s("btnDirUp").addEventListener("click",()=>{N&&N.parent&&oe(N.parent)});s("dirList").addEventListener("click",e=>{let t=e.target.closest("[data-dir-open]");t&&oe(t.dataset.dirOpen)});s("dirQuick").addEventListener("click",e=>{let t=e.target.closest("[data-dir-quick]");t&&oe(t.dataset.dirQuick)});s("btnDirChoose").addEventListener("click",()=>{!N||!N.path||(L=N.path,$t(L),K(),Je(),p("已选择目录："+L,2400))});s("btnCloseModelPicker").addEventListener("click",ge);s("btnModelCancel").addEventListener("click",ge);s("modelPickerOverlay").addEventListener("click",e=>{e.target===s("modelPickerOverlay")&&ge()});s("modelSearchInput").addEventListener("input",e=>{ut(e.target.value,be==="new"?v:T)});s("modelList").addEventListener("click",e=>{let t=e.target.closest("[data-model-idx]");if(!t)return;let n=Number(t.dataset.modelIdx),i=b&&Array.isArray(b.models)?b.models[n]:null;i&&(be==="new"?(v={id:i.id,providerID:i.providerID,name:i.name||"",providerName:i.providerName||""},xe(v),K(),ge(),p("已选择模型："+(i.name||i.id),2200)):(ge(),Ei(i)))});s("btnBack").addEventListener("click",()=>{location.hash="#/device/"+encodeURIComponent(h)});s("btnChatRefresh").addEventListener("click",()=>O(!0));s("btnToggleTurns").addEventListener("click",pi);s("btnSend").addEventListener("click",Ln);s("btnSubmitForm").addEventListener("click",vi);s("btnCancelForm").addEventListener("click",bi);s("btnCancelTask").addEventListener("click",Fi);s("btnAttach").addEventListener("click",()=>s("fileInput").click());s("fileInput").addEventListener("change",async e=>{let t=Array.from(e.target.files||[]);e.target.value="",await Cn(t)});s("attachTray").addEventListener("click",e=>{let t=e.target.closest("[data-remove]");t&&(I=I.filter(n=>n.id!==t.dataset.remove),Dt())});s("promptInput").addEventListener("paste",e=>{let t=Array.from(e.clipboardData&&e.clipboardData.files||[]);t.length&&(e.preventDefault(),Cn(t))});s("btnResyncPush").addEventListener("click",Pi);s("scopeTabs").addEventListener("click",e=>{let t=e.target.closest(".scope-tab");t&&ui(t.dataset.scope)});s("btnTogglePush").addEventListener("click",Ii);s("btnTestPush").addEventListener("click",Qi);s("promptInput").addEventListener("input",$n);s("promptInput").addEventListener("keydown",e=>{e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),Ln())});s("searchInput").addEventListener("input",e=>{vt=e.target.value,ye()});s("btnSaveToken").addEventListener("click",async()=>{let e=s("tokenInput").value.trim();if(!e)return p("请输入 Token");ce=e,localStorage.setItem(Re,e),s("authOverlay").classList.add("hidden"),await Nn()});window.addEventListener("hashchange",()=>{xn(),re()});document.addEventListener("visibilitychange",()=>{document.visibilityState!=="hidden"&&(g?O(!1):s("listView").classList.contains("active")&&ae(!0),Ve(),"Notification"in window&&Notification.permission==="granted"&&Date.now()-tn>6e4&&se().then(()=>te()).catch(()=>{}))});var Yt=!1,mt=0,Ze=0;function Xe(e){return!!(e&&(e.tagName==="INPUT"||e.tagName==="TEXTAREA"||e.isContentEditable))}function Ce(){let e=window.visualViewport,t=document.documentElement,n=Math.max(260,Math.round(e&&e.height?e.height:window.innerHeight)),i=Math.max(0,Math.round(e&&e.offsetTop||0));t.style.setProperty("--app-height",n+"px"),t.style.setProperty("--app-top",i+"px");let r=s("app");r&&(r.style.removeProperty("height"),r.style.removeProperty("transform"))}function On(){let e=document.activeElement;if(!Xe(e))return;let t=window.visualViewport,i=(t&&t.offsetTop||0)+(t&&t.height||window.innerHeight),r;try{r=e.getBoundingClientRect()}catch{return}if(r.bottom>i-10){let a=e.closest(".sheet, .dir-list, .model-list, .message-list");a&&a.scrollHeight>a.clientHeight+2&&(a.scrollTop+=Math.min(140,r.bottom-i+24))}if(e.id==="promptInput"){let a=s("messageList");a&&(a.scrollTop=a.scrollHeight)}}function Bn(){Ze=0,Ce(),Date.now()<mt&&(Ze=requestAnimationFrame(Bn))}function et(e=900){mt=Math.max(mt,Date.now()+e),Ze||(Ze=requestAnimationFrame(Bn))}function Wi(){Ce(),On()}document.addEventListener("focusin",e=>{Xe(e.target)&&(document.body.classList.add("kb-open"),et(1600),[50,180,360,620,950,1300].forEach(t=>setTimeout(Wi,t)))});document.addEventListener("focusout",()=>{setTimeout(()=>{Xe(document.activeElement)||(document.body.classList.remove("kb-open"),et(650))},100)});if(window.visualViewport){let e=()=>{Ce(),Xe(document.activeElement)&&(et(420),requestAnimationFrame(On))};window.visualViewport.addEventListener("resize",e),window.visualViewport.addEventListener("scroll",e)}window.addEventListener("resize",()=>{Ce(),$&&Pt()});window.addEventListener("orientationchange",()=>{et(800),$&&setTimeout(Pt,320)});Ce();document.addEventListener("gesturestart",e=>e.preventDefault());"serviceWorker"in navigator&&(navigator.serviceWorker.addEventListener("controllerchange",()=>{Yt||(Yt=!0,location.reload())}),navigator.serviceWorker.addEventListener("message",e=>{let t=e.data||{};if(t.type==="navigate"&&t.url){let n=String(t.url).indexOf("#"),i=n>=0?String(t.url).slice(n):"#/";location.hash!==i?location.hash=i:re()}else t.type==="badge-count"&&wt(Number(t.count)||0)}));async function _i(e){let t=location.origin,n=y.find(i=>R(i.baseUrl)===t);if(!(n&&n.token===e&&n.id!=="local"))try{let i=new AbortController,r=setTimeout(()=>i.abort(),12e3),a;try{let c=await fetch(t+"/api/ping",{headers:{Authorization:"Bearer "+e},signal:i.signal});if(!c.ok)throw new Error(c.status===401?"Token 无效":"HTTP "+c.status);a=await c.json()}finally{clearTimeout(r)}let o=n&&n.id,l={id:a.deviceId||o||"local-"+Date.now(),name:a.deviceName||n&&n.name||"本机电脑",baseUrl:t,token:e};n?Object.assign(n,l):y.push(l),(!h||!y.some(c=>c.id===h)||h===o)&&(!h||h===o)&&(h=l.id),G(),pe()}catch(i){if(!n){let r={id:"local-"+Date.now(),name:"本机电脑",baseUrl:t,token:e};y.push(r),h=h||r.id,G(),pe()}console.warn("primary bootstrap ping failed:",i.message)}}async function Nn(){if(cn(),dn(localStorage.getItem(rn)||document.documentElement.dataset.theme||"auto"),Oi(),ji(),Ye(),Ot(),s("authOverlay").classList.add("hidden"),"serviceWorker"in navigator&&navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).then(e=>{try{e.update()}catch{}}).catch(e=>console.warn("SW register failed",e)),Wn(),ce&&(await _i(ce),localStorage.removeItem(Re),ce=""),!y.length){s("authOverlay").classList.remove("hidden");return}if(!h||!y.some(e=>e.id===h)){let e=kt();h=e?e.id:y[0].id,pe()}ie(),Tn(),se().then(()=>te()).catch(()=>{}),Ge(),re(),Ve()}try{let e=window.matchMedia("(prefers-color-scheme: dark)");e&&e.addEventListener&&e.addEventListener("change",xt)}catch{}Nn();})();
