"use strict";(()=>{function We(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function z(e){let t=We(e);return t=t.replace(/`([^`\n]+)`/g,"<code>$1</code>"),t=t.replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>"),t=t.replace(/~~([^~\n]+)~~/g,"<del>$1</del>"),t=t.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>"),t=t.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'),t}function be(e){let t=String(e??"").trim();t.startsWith("|")&&(t=t.slice(1)),t.endsWith("|")&&!t.endsWith("\\|")&&(t=t.slice(0,-1));let i=[],s="",r=!1;for(let a=0;a<t.length;a+=1){let l=t[a];if(l==="\\"&&t[a+1]==="|"){s+="|",a+=1;continue}if(l==="`"){r=!r,s+=l;continue}if(l==="|"&&!r){i.push(s.trim()),s="";continue}s+=l}return i.push(s.trim()),i}function hi(e){let t=String(e||"").trim(),i=t.startsWith(":"),s=t.endsWith(":");return i&&s?"center":s?"right":"left"}function gi(e){if(!e||e.indexOf("|")===-1)return!1;let t=be(e);return t.length?t.every(i=>/^:?-+:?$/.test(String(i).replace(/\s+/g,""))):!1}function yi(e,t,i){let s=e.length,r=o=>t[o]||"left",a=e.map((o,c)=>`<th class="ta-${r(c)}">${z(o)||"&nbsp;"}</th>`).join(""),l=i.map(o=>{let c=[];for(let d=0;d<s;d+=1)c.push(`<td class="ta-${r(d)}">${z(o[d]||"")||"&nbsp;"}</td>`);return`<tr>${c.join("")}</tr>`}).join("");return`<div class="table-wrap"><table><thead><tr>${a}</tr></thead>${l?`<tbody>${l}</tbody>`:""}</table></div>`}function Ft(e){let i=String(e??"").replace(/\r\n/g,`
`).split(`
`),s=[],r=0,a=[],l=null,o=()=>{a.length&&(s.push("<p>"+a.map(z).join("<br>")+"</p>"),a=[])},c=()=>{l&&(s.push(`<${l.tag}>`+l.items.map(f=>`<li>${z(f)}</li>`).join("")+`</${l.tag}>`),l=null)},d=()=>{o(),c()};for(;r<i.length;){let f=i[r];if(/^\s*```/.test(f)){d();let w=f.replace(/^\s*```\s*/,"").trim(),M=/^[a-zA-Z0-9_+#.-]+$/.test(w)?w:"",j=[];for(r+=1;r<i.length&&!/^\s*```/.test(i[r]);)j.push(i[r]),r+=1;r<i.length&&(r+=1),s.push(`<pre class="code-block"${M?` data-lang="${We(M)}"`:""}><code>${We(j.join(`
`))}</code></pre>`);continue}if(f.indexOf("|")!==-1&&r+1<i.length&&gi(i[r+1])){d();let w=be(f),M=be(i[r+1]),j=Math.max(w.length,M.length);for(;w.length<j;)w.push("");let St=[];for(let O=0;O<j;O+=1)St.push(hi(M[O]));let Dt=[];for(r+=2;r<i.length;){let O=i[r];if(!O.trim()||O.indexOf("|")===-1||/^\s*```/.test(O))break;let qe=be(O);for(;qe.length<j;)qe.push("");Dt.push(qe.slice(0,j)),r+=1}s.push(yi(w,St,Dt));continue}if(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(f)){d(),s.push("<hr>"),r+=1;continue}let k=f.match(/^(#{1,4})\s+(.+?)\s*#*\s*$/);if(k){d();let w=Math.min(4,Math.max(2,k[1].length+1));s.push(`<h${w}>${z(k[2])}</h${w}>`),r+=1;continue}let h=f.match(/^\s*([-*+]|\d+[.)])\s+(.+)$/);if(h){o();let M=/\d/.test(h[1])?"ol":"ul";(!l||l.tag!==M)&&(c(),l={tag:M,items:[]}),l.items.push(h[2]),r+=1;continue}if(!f.trim()){d(),r+=1;continue}if(/^>\s?/.test(f)){d();let w=[];for(;r<i.length&&/^>\s?/.test(i[r]);)w.push(i[r].replace(/^>\s?/,"")),r+=1;s.push("<blockquote>"+w.map(z).join("<br>")+"</blockquote>");continue}c(),a.push(f),r+=1}return d(),s.join("")}var n=e=>document.getElementById(e),Oe="mykkcode.token",Ut="mykkcode.devices.v1",Nt="mykkcode.activeDevice",st="mykkcode.sessions.v3.",rt="mykkcode.msgs.v3.",mi=3,re=localStorage.getItem(Oe)||"",y=[],p="",we="",Et={},C=[],at="",I="recent",xe=0,v="",$="",ae=!1,F=!1,ke=null,Ce=null,Le=0,Tt=!1,R="",Me=!1,Ie=-1,Zt=0,It=6,vi=15*1024*1024,bi=48*1024*1024,Q=[],wi=0,Se=!1,De=!1,b=null,Qe="",B=null,E=null,L="",m=null,ge="",A=null,oe=0,Fe=!1,_e=!1,T=!0,q="robot",x=null,S=null,Qt=null,$t=!1,Ht="mykkcode.pet.enabled",Ge="mykkcode.pet.character",jt="mykkcode.pet.pos",Rt="mykkcode.theme",le=[{id:"auto",name:"跟随系统",desc:"自动浅色 / 深色",swatch:"linear-gradient(135deg,#f3f5f9 0 49%,#0a1020 51% 100%)",dots:["#0ea5e9","#14b8a6","#f3f5f9"],color:"auto"},{id:"aurora",name:"极光蓝",desc:"清爽明亮",swatch:"linear-gradient(135deg,#e0f2fe,#ccfbf1)",dots:["#0ea5e9","#14b8a6","#ffffff"],color:"#f1f7fc"},{id:"midnight",name:"暗夜极光",desc:"深邃护眼",swatch:"linear-gradient(135deg,#0a1020,#1e1b4b)",dots:["#38bdf8","#a78bfa","#0a1020"],color:"#070c18"},{id:"forest",name:"森屿绿",desc:"自然清新",swatch:"linear-gradient(135deg,#dcfce7,#ccfbf1)",dots:["#16a34a","#0d9488","#fbfefb"],color:"#eef5ef"},{id:"amber",name:"暖阳琥珀",desc:"温暖舒适",swatch:"linear-gradient(135deg,#ffedd5,#fef3c7)",dots:["#ea580c","#f59e0b","#fffdf9"],color:"#faf3e8"},{id:"violet",name:"暮光紫",desc:"梦幻紫调",swatch:"linear-gradient(135deg,#ede9fe,#fae8ff)",dots:["#7c3aed","#d946ef","#fefcff"],color:"#f5f2fc"},{id:"sakura",name:"樱花粉",desc:"浪漫柔和",swatch:"linear-gradient(135deg,#ffe4e6,#fce7f3)",dots:["#e11d48","#fb7185","#fffafc"],color:"#fdf2f6"}],ot="auto";(function(){let t=new URL(location.href),i=location.pathname.match(/^\/pair\/([^/]+)\/?$/),s=i?decodeURIComponent(i[1]):"",r=t.searchParams.get("token")||s;r&&(re=r,localStorage.setItem(Oe,r))})();function xi(e,t){try{let i=JSON.parse(localStorage.getItem(e)||"null");return i??t}catch{return t}}function ki(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}function Ci(){let e=xi(Ut,[]);y=Array.isArray(e)?e.filter(t=>t&&t.baseUrl&&t.token):[],p=localStorage.getItem(Nt)||""}function W(){ki(Ut,y)}function ce(){try{localStorage.setItem(Nt,p||"")}catch{}}function U(e){return String(e||"").replace(/\/+$/,"")}function P(e){try{return new URL(e.baseUrl).host}catch{return e.baseUrl||""}}function Z(){return y.find(e=>e.id===p)||null}function lt(){return y.find(e=>U(e.baseUrl)===location.origin)||null}function u(e,t=2600){let i=n("toast");i.textContent=e,i.classList.remove("hidden"),clearTimeout(u._t),u._t=setTimeout(()=>i.classList.add("hidden"),t)}function Li(e){return le.some(t=>t.id===e)?e:"auto"}function Mi(){try{return!!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)}catch{return!1}}function ct(){let e=n("themeColorMeta");if(!e)return;let t=le.find(s=>s.id===ot)||le[0],i=t.color==="auto"?Mi()?"#0a1020":"#f3f5f9":t.color;e.setAttribute("content",i)}function qt(){let e=n("themeGrid");e&&(e.innerHTML=le.map(t=>{let i=t.id===ot;return`<button class="theme-card${i?" is-active":""}" type="button" data-theme-id="${t.id}" aria-pressed="${i?"true":"false"}">
      <span class="theme-swatch" style="background:${t.swatch}"><i style="background:${t.dots[0]}"></i><i style="background:${t.dots[1]}"></i><i style="background:${t.dots[2]}"></i></span>
      <span class="theme-card-meta"><span class="theme-card-name">${g(t.name)}</span><span class="theme-card-desc">${g(t.desc)}</span></span>
      <span class="theme-card-check" aria-hidden="true">✓</span>
    </button>`}).join(""))}function Wt(e,t={}){let i=Li(e);ot=i,document.documentElement.dataset.theme=i;try{localStorage.setItem(Rt,i)}catch{}ct();let s=n("themeGrid");if(s&&s.querySelectorAll("[data-theme-id]").forEach(r=>{let a=r.dataset.themeId===i;r.classList.toggle("is-active",a),r.setAttribute("aria-pressed",a?"true":"false")}),t.toast){let r=le.find(a=>a.id===i);u("已切换风格："+(r?r.name:i),2e3)}}async function Si(e,t,i={}){if(!e)throw new Error("未选择电脑");let s={...i.headers||{},Authorization:"Bearer "+e.token};i.body&&!s["Content-Type"]&&(s["Content-Type"]="application/json");let r=await fetch(U(e.baseUrl)+t,{...i,headers:s});if(r.status===401)throw U(e.baseUrl)===location.origin&&n("authOverlay").classList.remove("hidden"),new Error("Token 无效或未配置");return r}async function N(e,t,i={}){let s=await Si(e,t,i),r=await s.json().catch(()=>({}));if(!s.ok)throw new Error(r.error||"HTTP "+s.status);return r}function D(e,t={}){return N(Z(),e,t)}function g(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Di(e){if(!e)return"";let t=Date.now()-e;if(t<6e4)return"刚刚";if(t<36e5)return Math.floor(t/6e4)+" 分钟前";if(t<864e5)return Math.floor(t/36e5)+" 小时前";let i=new Date(e),s=new Date,r=String(i.getHours()).padStart(2,"0")+":"+String(i.getMinutes()).padStart(2,"0");return i.getFullYear()===s.getFullYear()?i.getMonth()+1+"月"+i.getDate()+"日 "+r:i.getFullYear()+"/"+(i.getMonth()+1)+"/"+i.getDate()}function ze(e){if(!e)return"";let t=new Date(e);return String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0")}function Fi(e){if(!e)return"";let t=String(e).split(/[\\/]+/).filter(Boolean);return t[t.length-1]||e}function Ei(e){if(!e)return"";let t=String(e).split(/[\\/]+/).filter(Boolean);return t.length<=2?e:"…\\"+t.slice(-2).join("\\")}function Ve(e,t){let i=n("connDot");i.className="conn-dot "+(e?"ok":"err"),n("connLabel").textContent=t,G()}function X(){let e=Z();n("activeDeviceName").textContent=e?e.name||"电脑":"选择电脑",n("activeDeviceHost").textContent=e?P(e)+(y.length>1?` · 共 ${y.length} 台`:""):"",n("deviceInfo").textContent=e?`${e.name||"电脑"} · ${P(e)}`:"未添加电脑",document.title=e?`ICODE · ${e.name||"电脑"}`:"ICODE",G()}function Ee(e){let t=Z();return(t&&t.name?t.name+" · ":"")+Ei(e||"")}function de(){let e=n("deviceList");if(!y.length){e.innerHTML='<div class="setting-desc">还没有添加电脑</div>';return}let t=location.origin;e.innerHTML=y.map(i=>{let s=i.id===p,r=U(i.baseUrl)===t;return`<div class="device-row${s?" active":""}" data-id="${g(i.id)}">
      <div class="device-row-main">
        <div class="device-avatar">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>
        </div>
        <div class="device-meta">
          <div class="device-name-row"><span class="device-name">${g(i.name||"电脑")}</span>${r?'<span class="device-badge">本机</span>':""}</div>
          <div class="device-host">${g(P(i))}</div>
        </div>
      </div>
      <div class="device-row-actions">
        ${s?'<span class="device-check">✓</span>':""}
        <button class="device-edit" data-edit="${g(i.id)}" type="button">改名</button>
        ${r?"":`<button class="device-del" data-del="${g(i.id)}" type="button">删除</button>`}
      </div>
    </div>`}).join("")}function _t(){de(),n("newDeviceLink").value="",n("deviceOverlay").classList.remove("hidden")}function Be(){n("deviceOverlay").classList.add("hidden")}var dt="";function Ti(e){dt=e.id,n("renameInput").value=e.name||"",n("renameOverlay").classList.remove("hidden"),setTimeout(()=>{try{n("renameInput").focus(),n("renameInput").select()}catch{}},120)}function $e(){n("renameOverlay").classList.add("hidden"),dt=""}async function Vt(){let e=n("renameInput").value.trim();if(!e)return u("请输入电脑名称");if(e.length>40)return u("名称最多 40 个字");let t=y.find(s=>s.id===dt);if(!t){$e();return}t.name=e,t.customName=!0,W(),X(),de(),$e();let i=!1;try{await N(t,"/api/device/name",{method:"POST",body:JSON.stringify({name:e})}),i=!0}catch(s){console.warn("sync device name failed:",s.message)}u(i?"已修改为："+e:"已在本机保存，电脑端同步失败",i?2500:4e3)}function Ii(){Ue(),ft(),Le+=1,xe+=1,C=[],at="",I="recent",v="",$="",me(!1),R="",F=!1,E=null,b=null,Qe="",B=null,L="",m=null,A=null,n("searchInput").value="",document.querySelectorAll(".scope-tab").forEach(e=>{let t=e.dataset.scope==="recent";e.classList.toggle("active",t),e.setAttribute("aria-selected",t?"true":"false")}),Je(),ht()}function Je(){Ue(),v="",$="",R="",E=null,He()}function fe(e){return y.some(t=>t.id===e)?(p=e,ce(),Ii(),X(),Ne(),!0):!1}function Qi(e){Be(),e!==p&&fe(e)&&(u("已切换到 "+(Z().name||"电脑")),location.hash==="#/"||location.hash===""?te():location.hash="#/")}async function $i(e){let t=y.find(i=>i.id===e);if(!(!t||U(t.baseUrl)===location.origin)&&confirm(`删除电脑「${t.name||P(t)}」？`)){if(y=y.filter(i=>i.id!==e),W(),p===e){let i=lt()||y[0];i?(fe(i.id),te()):(X(),de(),n("authOverlay").classList.remove("hidden"))}else de();u("已删除电脑")}}async function Ai(e){if(U(e.baseUrl)===location.origin)return;let t=lt();if(!t)return;let i=t.id+">"+e.id,s=Et[i];s||(s=await N(t,"/api/vapid/export")),await N(e,"/api/vapid/import",{method:"POST",body:JSON.stringify(s)}),Et[i]=s}async function ee(e={}){let t={ok:0,total:y.length,errors:[]};if(!("serviceWorker"in navigator)||!("PushManager"in window)||!("Notification"in window)||Notification.permission!=="granted")return t;let i=null;try{i=await(await navigator.serviceWorker.ready).pushManager.getSubscription()}catch(s){return t.errors.push({name:"本机",message:s.message}),t}if(!i)return t;for(let s of y)try{await Pi(s,i),t.ok+=1}catch(r){t.errors.push({name:s.name||P(s),message:r.message}),console.warn("push sync failed:",s.name||P(s),r.message)}return Ie=t.ok,Zt=Date.now(),e.toast&&(t.errors.length?u(`通知同步 ${t.ok}/${t.total} 台，失败：${t.errors.map(s=>s.name).join("、")}`,4500):u(`通知已同步到全部 ${t.total} 台电脑`,3e3)),t}async function Pi(e,t){t&&await Ai(e),t&&await N(e,"/api/push/subscribe",{method:"POST",body:JSON.stringify({subscription:t})})}async function Oi(){let e=n("newDeviceLink").value.trim();if(!e)return u("请粘贴另一台电脑的配对链接");let t;try{t=new URL(e)}catch{return u("配对链接格式不正确")}let i=t.searchParams.get("token");if(!i){let l=t.pathname.match(/\/pair\/([^/]+)/);l&&(i=decodeURIComponent(l[1]))}if(!i)return u("配对链接中缺少 Token");let s=t.origin;if(location.protocol==="https:"&&t.protocol==="http:")return u("电脑地址必须是 HTTPS（Tailscale Funnel）",4e3);let r=n("btnAddDevice"),a=r.textContent;r.disabled=!0,r.textContent="连接中…";try{let l=new AbortController,o=setTimeout(()=>l.abort(),15e3),c;try{c=await fetch(s+"/api/ping",{headers:{Authorization:"Bearer "+i},signal:l.signal})}finally{clearTimeout(o)}if(!c.ok)throw new Error(c.status===401?"Token 无效":"HTTP "+c.status);let d=await c.json();if(!d.ok)throw new Error("对方不是 ICODE Agent");let f={id:d.deviceId||"device-"+Date.now(),name:d.deviceName||t.hostname,baseUrl:s,token:i},k=y.findIndex(h=>h.id===f.id||U(h.baseUrl)===s);k>=0?(y[k].customName&&y[k].name&&(f.name=y[k].name,f.customName=!0),y[k]=f):y.push(f),W();try{if("Notification"in window&&Notification.permission==="granted"){let w=(await ee()).errors.find(M=>M.name===(f.name||P(f)));w&&u("已添加电脑，但通知同步失败："+w.message,4500)}}catch(h){console.warn("push sync to new device failed:",h.message)}n("newDeviceLink").value="",de(),u("已添加电脑："+f.name),Be(),fe(f.id),location.hash==="#/"||location.hash===""?te():location.hash="#/"}catch(l){let o=l.name==="AbortError"?"连接超时，请检查另一台电脑和 Funnel":l.message;u("添加失败："+o,4500)}finally{r.disabled=!1,r.textContent=a}}function te(){let e=location.hash||"",t=e.match(/^#\/device\/([^/?#]+)\/session\/([^/?#]+)/);if(t){let r=decodeURIComponent(t[1]),a=decodeURIComponent(t[2]);r!==p&&y.some(l=>l.id===r)&&fe(r),a!==v?Ot(a):se("chat");return}let i=e.match(/^#\/device\/([^/?#]+)/);if(i){let r=decodeURIComponent(i[1]);r!==p&&y.some(a=>a.id===r)&&fe(r),Je(),se("list");return}let s=e.match(/^#\/session\/([^/?#]+)/);if(s){let r=decodeURIComponent(s[1]);r!==v?Ot(r):se("chat");return}Je(),se("list")}function se(e){for(let t of["listView","chatView"])n(t).classList.toggle("active",t===(e==="list"?"listView":"chatView"));e==="list"?(Ue(),ie(),Gt()):ft()}function Gt(){ft(),Ce=setTimeout(async()=>{document.visibilityState==="visible"&&await ie(!0),n("listView").classList.contains("active")&&Gt()},8e3)}function ft(){Ce&&(clearTimeout(Ce),Ce=null)}function Ue(){ke&&(clearTimeout(ke),ke=null)}async function Ne(){let e=Z();if(!e)return Ve(!1,"未配置电脑"),!1;try{let t=await D("/api/ping");if(e.baseUrl===location.origin&&t.deviceId&&e.id!==t.deviceId){let i=e.id;e.id=t.deviceId,p===i&&(p=e.id),W(),ce(),X()}return t.deviceName&&!e.customName&&e.name!==t.deviceName&&(e.name=t.deviceName,W()),Ve(!0,"已连接 · "+(e.name||"电脑")),!0}catch(t){return Ve(!1,t.message||"连接失败"),!1}}function Bi(){n("sessionList").innerHTML=Array.from({length:5}).map(()=>`
    <div class="session-card skeleton">
      <div class="sk-avatar"></div>
      <div class="sk-lines"><div class="sk-line w70"></div><div class="sk-line w45"></div></div>
    </div>`).join("")}function Ui(e){switch(e){case"session.execution.succeeded":return"任务完成 · 待查看";case"session.execution.failed":return"任务失败 · 待查看";case"permission.asked":case"permission.v2.asked":return"需要权限确认";case"form.created":case"question.v2.asked":return"需要回答问题";default:return"待查看"}}function ue(){let e=n("sessionList");G();let t=at.trim().toLowerCase(),i=C.filter(a=>t?[a.title||"",a.location&&a.location.directory||"",a.id||""].join(" ").toLowerCase().includes(t):!0);if(!i.length){t?e.innerHTML='<div class="empty-state"><div class="empty-icon">⌕</div><div class="empty-title">没有匹配的会话</div><div class="empty-sub">换个关键词试试</div></div>':e.innerHTML='<div class="empty-state"><div class="empty-icon">✦</div><div class="empty-title">还没有会话</div><div class="empty-sub">点右下角 + 开始一个新任务</div></div>';return}let s=i.filter(a=>a.unread&&a.unread.at).length,r=[];r.push(`<div class="section-label">${I==="all"?"全部项目":"最近 10 个"} <span class="section-count">${i.length}</span>${s?`<span class="unread-count">${s} 条待处理</span>`:""}</div>`);for(let a of i){let l=a.title||"未命名任务",o=a.location&&a.location.directory||"",c=a.time&&(a.time.updated||a.time.created)||0,d=a.time&&a.time.busy&&a.time.idle&&a.time.busy>a.time.idle,f=a.unread&&a.unread.at?a.unread:null;r.push(`
      <div class="session-swipe" data-sid="${g(a.id)}">
        <button class="swipe-delete" data-del="${g(a.id)}" data-title="${g(l)}" type="button">删除</button>
        <button class="session-card${d?" is-busy":""}${f?" is-unread":""}" data-sid="${g(a.id)}">
          <span class="session-avatar">${d?'<span class="pulse-dot"></span>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 8h10M7 12h6" stroke-linecap="round"/><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>'}</span>
          <span class="session-body">
            <span class="session-title">${g(l)}</span>
            <span class="session-meta">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
              <span class="session-dir">${g(Fi(o)||a.id)}</span>
            </span>
          </span>
          <span class="session-side">
            ${f?`<span class="unread-pill">${g(Ui(f.type))}</span>`:""}
            <span class="session-time">${g(Di(c))}</span>
          </span>
        </button>
      </div>`)}e.innerHTML=r.join(""),e.querySelectorAll(".session-swipe").forEach(a=>{let l=a.querySelector(".session-card"),o=a.dataset.sid,c=a.querySelector(".session-title").textContent;Ni(a,l,o,c);let d=a.querySelector(".swipe-delete");d&&d.addEventListener("click",f=>{f.stopPropagation(),Hi(o,c)})})}var Ke=null,At=0,Te=null;function Ye(e){if(!e)return;e.classList.remove("is-open");let t=e.querySelector(".session-card");t&&(t.style.transform=""),Ke===e&&(Ke=null)}function Ae(e=null){document.querySelectorAll(".session-swipe.is-open").forEach(t=>{t!==e&&Ye(t)})}function Ni(e,t,i,s){let a=null;t.addEventListener("pointerdown",o=>{if(o.pointerType==="mouse"&&o.button!==0)return;let c=e.classList.contains("is-open")?-92:0;a={id:o.pointerId,x:o.clientX,y:o.clientY,base:c,cur:c,horiz:null,moved:!1,captured:!1},t.style.transition="none"}),t.addEventListener("pointermove",o=>{if(!a||o.pointerId!==a.id)return;let c=o.clientX-a.x,d=o.clientY-a.y;if(a.horiz===null){if(Math.abs(c)<6&&Math.abs(d)<6)return;if(a.horiz=Math.abs(c)>Math.abs(d)*1.15,!a.horiz){t.style.transition="",a=null;return}if(!a.captured)try{t.setPointerCapture(o.pointerId),a.captured=!0}catch{}}if(!a.horiz)return;a.moved=!0;let f=Math.max(-112,Math.min(0,a.base+c));a.cur=f,t.style.transition="none",t.style.transform=`translateX(${f}px)`});let l=o=>{if(!a||o&&o.pointerId!==void 0&&o.pointerId!==a.id)return;let c=a;a=null,t.style.transition="",c.horiz?(c.moved&&(At=Date.now()+350),c.cur<=-92*.45?(Ae(e),e.classList.add("is-open"),t.style.transform="translateX(-92px)",Ke=e):Ye(e)):t.style.transform=c.base?"translateX(-92px)":""};t.addEventListener("pointerup",l),t.addEventListener("pointercancel",l),t.addEventListener("click",o=>{if(Date.now()<At){o.preventDefault(),o.stopPropagation();return}if(e.classList.contains("is-open")){o.preventDefault(),o.stopPropagation(),Ye(e);return}Ae(),location.hash="#/device/"+encodeURIComponent(p)+"/session/"+encodeURIComponent(i)})}function Zi(e,t,i="删除"){return n("confirmTitle").textContent=e,n("confirmDesc").textContent=t||"",n("btnConfirmOk").textContent=i,n("confirmOverlay").classList.remove("hidden"),new Promise(s=>{Te=s})}function ut(e){if(n("confirmOverlay").classList.add("hidden"),Te){let t=Te;Te=null,t(e)}}async function Hi(e,t){if(Ae(),!!await Zi("删除任务？",`确定删除「${t||e}」吗？
会同时从当前电脑的 OpenCode 中删除该会话，无法恢复。`,"删除"))try{await D("/api/session/"+encodeURIComponent(e),{method:"DELETE"});let s=p;C=C.filter(r=>r.id!==e);for(let r of["recent","all"]){let a=st+s+"."+r,l=ye(a);Array.isArray(l)&&_(a,l.filter(o=>o.id!==e))}for(let r of["recent","all"])try{localStorage.removeItem(rt+s+"."+e+"."+r)}catch{}_(Pe(I),C),ue(),u("任务已删除")}catch(s){u("删除失败："+s.message,4e3)}}function zt(){return p||"nodevice"}function Pe(e=I){return st+zt()+"."+e}function pt(e,t){return rt+zt()+"."+e+"."+(t||"recent")}function ye(e){try{return JSON.parse(localStorage.getItem(e)||"null")}catch{return null}}function _(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}function ji(e){try{let t=[];for(let i=0;i<localStorage.length;i++){let s=localStorage.key(i);s&&s.startsWith(rt)&&s!==e&&t.push(s)}for(let i of t.slice(0,Math.max(0,t.length-11)))localStorage.removeItem(i)}catch{}}async function ie(e=!1){let t=++xe,i=I,s=p;if(!e){let r=ye(Pe(i));Array.isArray(r)&&r.length?(C=r,ue()):(C=[],Bi())}try{let r=await D("/api/session?scope="+encodeURIComponent(i));if(t!==xe||i!==I||s!==p)return;C=Array.isArray(r.data)?r.data:[],_(Pe(i),C),ue()}catch(r){if(t!==xe||i!==I||s!==p)return;e||(C=[],n("sessionList").innerHTML=`<div class="empty-state"><div class="empty-icon">!</div><div class="empty-title">加载失败</div><div class="empty-sub">${g(r.message)}</div><button class="retry-btn" onclick="location.reload()">重试</button></div>`)}}var Pt=0;async function Jt(e,t=!1){let i=Z();if(!i||!e)return;let s=Date.now();if(!t&&s-Pt<3e3)return;Pt=s;let r=i.id;try{await N(i,"/api/unread/read",{method:"POST",body:JSON.stringify({sessionId:e})})}catch{return}for(let a of["recent","all"]){let l=st+r+"."+a,o=ye(l);if(Array.isArray(o)){let c=!1;o.forEach(d=>{d.id===e&&d.unread&&(d.unread=null,c=!0)}),c&&_(l,o)}}if(p===r){let a=!1;C.forEach(l=>{l.id===e&&l.unread&&(l.unread=null,a=!0)}),a&&(_(Pe(I),C),n("listView").classList.contains("active")&&ue())}}function Ri(e){e!=="recent"&&e!=="all"||e===I&&C.length||(I=e,document.querySelectorAll(".scope-tab").forEach(t=>{let i=t.dataset.scope===e;t.classList.toggle("active",i),t.setAttribute("aria-selected",i?"true":"false")}),C=[],ie(!1))}function ht(){n("chatModeLabel").textContent=F?"已加载全部对话（最多最近 2000 条）":"仅显示最近 3 轮对话",n("btnToggleTurns").textContent=F?"只看最近 3 轮":"查看全部对话"}function Ot(e){v=e,$="",me(!1),F=!1,E=null,R="",n("chatModelName").textContent="加载中…",ht(),se("chat");let t=C.find(s=>s.id===e);t?($=t.title||"未命名任务",n("chatTitle").textContent=$,n("chatSub").textContent=Ee(t.location&&t.location.directory||"")):(n("chatTitle").textContent="加载中…",n("chatSub").textContent=Ee(""));let i=ye(pt(e,"recent"));i&&Array.isArray(i.rows)?(!t&&i.title&&($=i.title,n("chatTitle").textContent=i.title,n("chatSub").textContent=Ee(i.dir||"")),R="",gt(i.rows,!0)):n("messageList").innerHTML='<div class="chat-loading"><span class="spinner"></span><span>正在加载最近 3 轮…</span></div>',Jt(e,!0),H(!0),b||bt().catch(()=>{})}async function qi(){if(!v)return;F=!F,ht(),R="";let t=ye(pt(v,F?"all":"recent"));t&&Array.isArray(t.rows)?gt(t.rows,!0):n("messageList").innerHTML=`<div class="chat-loading"><span class="spinner"></span><span>${F?"正在加载全部对话…":"正在加载最近 3 轮…"}</span></div>`,H(!0)}function Ze(){if(Ue(),!v)return;ke=setTimeout(async()=>{document.visibilityState==="visible"&&v&&await H(!1),v&&Ze()},ae?F?2500:1500:F?7e3:4e3)}async function H(e){let t=v;if(!t)return;Tt=!0;let i=++Le,s=F,r=p,a=pt(t,s?"all":"recent");try{let[l,o]=await Promise.all([D(`/api/session/${encodeURIComponent(t)}/message?order=asc&turns=${s?"all":mi}`),D(`/api/session/${encodeURIComponent(t)}`).catch(()=>null)]);if(i!==Le||t!==v||s!==F||r!==p)return;if(o&&o.data){let h=o.data;$=h.title||"未命名任务",n("chatTitle").textContent=$;let w=h.location&&h.location.directory||"";n("chatSub").textContent=Ee(w),me(!!(h.time&&h.time.busy&&h.time.idle&&h.time.busy>h.time.idle)),h.model&&h.model.id&&(E={id:String(h.model.id),providerID:String(h.model.providerID||""),variant:String(h.model.variant||"")}),He()}let c=Array.isArray(l.data)?l.data:[],f=c.map(h=>{let w=Array.isArray(h.content)?h.content.map(M=>M.type+":"+(M.text||"").length+":"+(M.name||"")).join(","):"";return[h.id,h.type,h.time&&(h.time.streamed||h.time.created),w,h.text?h.text.length:0,h.outcome||""].join("~")}).join("|");if(!e&&f===R)return;R=f,gt(c,e),document.visibilityState==="visible"&&Jt(t);let k={rows:c,title:$,dir:o&&o.data&&o.data.location&&o.data.location.directory||"",at:Date.now()};s?f.length<5e5&&_(a,k):_(a,k),ji(a),Ze()}catch(l){if(i!==Le||t!==v||r!==p)return;e&&(n("messageList").innerHTML=`<div class="empty-state"><div class="empty-icon">!</div><div class="empty-title">消息加载失败</div><div class="empty-sub">${g(l.message)}</div></div>`)}finally{Tt=!1}}function gt(e,t){let i=n("messageList"),s=i.scrollHeight-i.scrollTop-i.clientHeight<180,r=[];for(let a of e){if(!a||typeof a!="object")continue;let l=a.time&&a.time.created;if(a.type==="user"){let o=a.text||Wi(a.content),c=Array.isArray(a.files)?a.files.filter(f=>f&&typeof f=="object"):[];if(!o&&!c.length)continue;let d=c.length?`<div class="msg-files">${c.map(f=>`<span class="msg-file-chip">📎 ${g(f.name||f.filename||"附件")}</span>`).join("")}</div>`:"";r.push(`<div class="msg user"><div class="bubble user-bubble">${o?`<div class="plain-text">${g(o)}</div>`:""}${d}<div class="msg-time">${g(ze(l))}</div></div></div>`);continue}if(a.type==="assistant"){let o=[],c=[];for(let h of a.content||[])h&&(h.type==="text"&&h.text&&h.text.trim()?o.push(h.text):h.type==="tool"&&h.name&&c.push(h.name));let d=o.join(`

`).trim();if(!d&&!c.length)continue;let f=c.length?`<div class="tool-row"><span class="tool-chip">工具 · ${g([...new Set(c)].join(" / "))}</span></div>`:"",k=d?`<div class="markdown">${Ft(d)}</div>`:'<div class="muted-line">正在调用工具…</div>';r.push(`<div class="msg assistant"><div class="bubble assistant-bubble">${f}${k}<div class="msg-time">${g(ze(l))}</div></div></div>`)}}if(!r.length){i.innerHTML='<div class="empty-state"><div class="empty-icon">✦</div><div class="empty-title">暂无消息</div><div class="empty-sub">在下方输入指令开始对话</div></div>';return}i.innerHTML=r.join(""),(t||s)&&requestAnimationFrame(()=>{i.scrollTop=i.scrollHeight})}function Wi(e){return Array.isArray(e)?e.filter(t=>t&&t.type==="text"&&t.text).map(t=>t.text).join(`
`):""}function Kt(e){let t=Number(e||0);return t<1024?t+" B":t<1024*1024?(t/1024).toFixed(1)+" KB":(t/1024/1024).toFixed(1)+" MB"}function _i(e){return new Promise((t,i)=>{let s=new FileReader;s.onload=()=>t(String(s.result||"")),s.onerror=()=>i(new Error("读取失败")),s.readAsDataURL(e)})}function Vi(e){return new Promise((t,i)=>{let s=new Image;s.onload=()=>t(s),s.onerror=()=>i(new Error("图片解码失败")),s.src=e})}async function Gi(e){let t=URL.createObjectURL(e);try{let i=await Vi(t),s=i.naturalWidth||i.width||0,r=i.naturalHeight||i.height||0;if(!s||!r)throw new Error("图片尺寸无效");let l=Math.min(1,2048/Math.max(s,r));s=Math.max(1,Math.round(s*l)),r=Math.max(1,Math.round(r*l));let o=document.createElement("canvas");o.width=s,o.height=r;let c=o.getContext("2d");if(!c)throw new Error("画布不可用");c.fillStyle="#ffffff",c.fillRect(0,0,s,r),c.drawImage(i,0,0,s,r);let d=await new Promise(f=>o.toBlob(f,"image/jpeg",.86));if(!d)throw new Error("图片压缩失败");return d}finally{try{URL.revokeObjectURL(t)}catch{}}}async function zi(e){let t=String(e&&e.name||"附件"),i=String(e&&e.type||""),s=/^image\//i.test(i)||/\.(heic|heif|jpe?g|png|gif|webp|bmp|avif)$/i.test(t),r=e,a=t;if(s&&!(/^image\/(jpeg|png|gif|webp|avif)$/i.test(i)&&e.size<=2621440))try{let f=await Gi(e);f&&f.size>0&&(r=f,a=t.replace(/\.[^.]+$/,"")+".jpg")}catch{}if(r.size>vi)throw new Error(`文件过大（${Kt(r.size)}），单文件最大约 15MB`);let l=await _i(r);if(l.length>20*1024*1024)throw new Error("转换后的文件超过 20MB 上限");let o=String(r.type||i||"application/octet-stream"),c=/^image\/(jpeg|png|gif|webp|avif|bmp)$/i.test(o);return{id:"att-"+ ++wi,name:a,mime:o,size:r.size,dataUrl:l,isImage:s||/^image\//i.test(o),previewUrl:c?l:""}}function Ji(){return Q.reduce((e,t)=>e+(t.dataUrl?t.dataUrl.length:0),0)}function yt(){let e=n("attachTray");if(e){if(!Q.length){e.innerHTML="",e.classList.add("hidden");return}e.classList.remove("hidden"),e.innerHTML=Q.map(t=>`<div class="attach-item">${t.previewUrl?`<img class="attach-thumb" src="${g(t.previewUrl)}" alt="">`:'<span class="attach-file-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></span>'}<div class="attach-meta"><span class="attach-name">${g(t.name)}</span><span class="attach-size">${g(Kt(t.size))}</span></div><button class="attach-remove" type="button" data-remove="${g(t.id)}" aria-label="移除附件">×</button></div>`).join("")}}function Yt(){Q.length&&(Q=[],yt())}async function Xt(e){let t=Array.from(e||[]);if(!t.length)return;if(Se){u("附件正在处理中，请稍候",2200);return}Se=!0;let i=n("btnAttach");i&&(i.disabled=!0);let s=[],r=0;try{for(let a of t){if(Q.length>=It){s.push(`最多 ${It} 个附件`);break}try{let l=await zi(a);if(Ji()+l.dataUrl.length>bi)throw new Error("附件总大小过大，请减少文件");Q.push(l),r+=1,yt()}catch(l){s.push((a.name||"文件")+"："+l.message)}}}finally{Se=!1,i&&(i.disabled=!1)}s.length?u("部分附件未添加："+s.slice(0,2).join("；"),4500):r>1&&u(`已添加 ${r} 个附件`,1800)}function Xe(e){let t=n("btnCancelTask");t&&(t.disabled=!!e,t.innerHTML=e?'<span class="mini-spinner" aria-hidden="true"></span>正在取消…':'<span class="stop-square" aria-hidden="true"></span>取消任务')}function me(e){ae=!!e;let t=n("typingBar");t&&t.classList.toggle("hidden",!ae),ae||(De=!1,Xe(!1)),G()}async function Ki(){if(!v||De)return;let e=v;De=!0,Xe(!0);try{let t=await D(`/api/session/${encodeURIComponent(e)}/interrupt`,{method:"POST"});if(e!==v)return;t&&t.interrupted?u("已取消当前任务",2800):u("当前没有正在运行的任务",2800),me(!1),Ze(),setTimeout(()=>{e===v&&H(!1)},400)}catch(t){u("取消失败："+t.message,4e3)}finally{e===v&&(De=!1,Xe(!1))}}async function ei(){if(Me||!v)return;if(Se){u("附件正在处理中，请稍候",2400);return}let e=n("promptInput"),t=e.value.trim(),i=Q.slice();if(!t&&!i.length)return;let s=i.some(r=>r.isImage)?"请查看图片。":"请查看附件。";Me=!0,n("btnSend").disabled=!0;try{let r={text:t||s};i.length&&(r.files=i.map(a=>({uri:a.dataUrl,name:a.name}))),await D(`/api/session/${encodeURIComponent(v)}/prompt`,{method:"POST",body:JSON.stringify(r)}),e.value="",i.length&&Yt(),ai(),me(!0),Ze(),setTimeout(()=>H(!1),250)}catch(r){u("发送失败："+r.message,4e3)}finally{Me=!1,n("btnSend").disabled=!1}}function ti(){return"mykkcode.newModel."+(p||"default")}function ii(){return"mykkcode.newDir."+(p||"default")}function ni(){try{let e=JSON.parse(localStorage.getItem(ti())||"null");return e&&e.id&&e.providerID?e:null}catch{return null}}function ve(e){try{e&&e.id&&e.providerID&&localStorage.setItem(ti(),JSON.stringify({id:e.id,providerID:e.providerID,name:e.name||"",providerName:e.providerName||""}))}catch{}}function Yi(){try{return localStorage.getItem(ii())||""}catch{return""}}function mt(e){try{e&&localStorage.setItem(ii(),e)}catch{}}function vt(){Qe!==p&&(b=null,Qe=p,B=null)}async function bt(e=!1){if(vt(),!e&&b&&Array.isArray(b.models)&&b.models.length)return b;if(!e&&B)return B;let t=p,i=(async()=>{let s=await D("/api/models"),r={models:Array.isArray(s.models)?s.models:[],defaultModel:s.defaultModel||null,updatedAt:s.updatedAt||Date.now()};return t===p&&(b=r,Qe=t,He(),n("newSessionOverlay").classList.contains("hidden")||V()),r})();B=i;try{return await i}finally{B===i&&(B=null)}}function et(e){if(!e||!e.id||!e.providerID)return null;let t=b&&Array.isArray(b.models)?b.models:[];return t.length?t.find(i=>i&&i.id===e.id&&i.providerID===e.providerID)||null:e}function wt(e){if(!e)return"";let i=(b&&Array.isArray(b.models)?b.models:[]).find(a=>a&&a.id===e.id&&a.providerID===e.providerID)||e,s=i.name||e.name||i.id||e.id||"",r=i.providerName||e.providerName||i.providerID||e.providerID||"";return s+(r?" · "+r:"")}function He(){let e=n("chatModelName");e&&(E&&E.id?e.textContent=wt(E):e.textContent="点击选择模型")}async function Xi(e){if(!v||!e||!e.id||!e.providerID)return;let t=v;try{let i={id:e.id,providerID:e.providerID};if(await D(`/api/session/${encodeURIComponent(t)}/model`,{method:"POST",body:JSON.stringify({model:i})}),v!==t)return;E={...i,variant:""},m={id:e.id,providerID:e.providerID,name:e.name||"",providerName:e.providerName||""},ve(m),He(),V(),u("已切换模型："+(e.name||e.id),3e3)}catch(i){u("切换模型失败："+i.message,4e3)}}function tt(e,t){let i=n("modelList"),s=n("modelCount");if(!i)return;let r=b&&Array.isArray(b.models)?b.models:[];if(!r.length){i.innerHTML='<div class="model-empty">暂无可用模型</div>',s&&(s.textContent="");return}let a=String(e||"").trim().toLowerCase(),l=a?r.filter(d=>[d.name,d.id,d.modelID,d.providerID,d.providerName].some(f=>String(f||"").toLowerCase().includes(a))):r,c=l.slice(0,200);if(!c.length){i.innerHTML='<div class="model-empty">没有匹配的模型</div>',s&&(s.textContent=`共 ${r.length} 个模型`);return}i.innerHTML=c.map(d=>{let f=r.indexOf(d),k=t&&d.id===t.id&&d.providerID===t.providerID,h=d.context?d.context>=1048576?Math.round(d.context/104857.6)/10+"M":Math.round(d.context/1024)+"K":"",w=[d.providerName||d.providerID,d.id,h?h+" 上下文":""].filter(Boolean).join(" · ");return`<button class="model-row${k?" is-current":""}" type="button" data-model-idx="${f}"><div class="model-row-main"><div class="model-row-name">${g(d.name||d.id)}</div><div class="model-row-sub">${g(w)}</div></div>${k?'<span class="model-row-check">✓</span>':""}</button>`}).join(""),s&&(s.textContent=l.length>c.length?`显示前 ${c.length}/${l.length} 个，请输入关键词搜索`:`共 ${l.length} 个模型`)}function si(e){ge=e,n("modelSearchInput").value="",n("modelPickerOverlay").classList.remove("hidden"),n("modelList").innerHTML='<div class="model-empty">正在加载模型列表…</div>',n("modelCount").textContent="",vt();let t=()=>{b&&Array.isArray(b.models)&&b.models.length&&tt(n("modelSearchInput").value,e==="new"?m:E)};b&&b.models&&t(),bt().then(i=>{n("modelPickerOverlay").classList.contains("hidden")||(e==="new"&&(m?m=et(m)||i.defaultModel||i.models[0]||m:m=et(ni())||i.defaultModel||i.models[0]||null,m&&ve(m),V()),tt(n("modelSearchInput").value,e==="new"?m:E))}).catch(i=>{n("modelList").innerHTML=`<div class="model-empty">模型列表加载失败：${g(i.message)}</div>`,n("modelCount").textContent=""})}function pe(){n("modelPickerOverlay").classList.add("hidden"),ge=""}async function ne(e){let t=++oe;n("dirList").innerHTML='<div class="dir-empty">正在读取目录…</div>',n("btnDirChoose").disabled=!0;try{let i=e?"?path="+encodeURIComponent(e):"",s=await D("/api/fs/list"+i);if(t!==oe)return;A=s,n("dirPathInput").value=s.path||"",n("dirCurrentLabel").textContent=s.path||"",n("btnDirUp").disabled=!s.parent,n("dirQuick").innerHTML=(Array.isArray(s.quick)?s.quick:[]).map(a=>`<button type="button" class="dir-quick-chip" data-dir-quick="${g(a.path)}">${g(a.name)}</button>`).join("");let r=Array.isArray(s.dirs)?s.dirs:[];r.length?n("dirList").innerHTML=r.map(a=>`<button type="button" class="dir-row" data-dir-open="${g(a.path)}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span class="dir-row-name">${g(a.name)}</span></button>`).join("")+(s.truncated?'<div class="dir-empty">子文件夹较多，仅显示前 1000 个，可手动输入路径</div>':""):n("dirList").innerHTML='<div class="dir-empty">当前目录没有子文件夹，可直接选择此文件夹</div>',n("btnDirChoose").disabled=!1}catch(i){if(t!==oe)return;A=null,n("dirList").innerHTML=`<div class="dir-empty">${g(i.message)}</div>`,n("dirCurrentLabel").textContent=e||"无法读取目录",n("btnDirChoose").disabled=!0,u(i.message,3200)}}function en(){n("dirPickerOverlay").classList.remove("hidden"),n("dirQuick").innerHTML="",n("dirPathInput").value=L||"",ne(L||"")}function je(){oe+=1,n("dirPickerOverlay").classList.add("hidden")}function V(){let e=n("newDirText");e&&(e.textContent=L||"使用电脑默认目录");let t=n("newModelText");t&&(m?t.textContent=wt(m):B?t.textContent="加载模型列表…":t.textContent="使用电脑默认模型")}async function tn(){if(!p)return u("请先选择电脑");vt(),Fe=!1,L="",m=ni(),n("newSessionTitle").value="",n("newDirText").textContent="加载默认目录…",n("newModelText").textContent=m?wt(m):"加载模型列表…",n("newSessionOverlay").classList.remove("hidden");let e=p;(async()=>{let t=Yi();try{let i;try{i=await D("/api/fs/list"+(t?"?path="+encodeURIComponent(t):""))}catch(s){if(t)i=await D("/api/fs/list");else throw s}if(e!==p)return;L=i.path||"",L&&mt(L),V()}catch{if(e!==p)return;L="",n("newDirText").textContent="默认目录读取失败，点击选择"}})(),(async()=>{try{let t=await bt();if(e!==p)return;m=et(m)||t.defaultModel||t.models[0]||m,m&&ve(m),V()}catch{if(e!==p)return;n("newModelText").textContent="模型加载失败，点击选择重试"}})()}function xt(){oe+=1,n("newSessionOverlay").classList.add("hidden"),n("dirPickerOverlay").classList.add("hidden"),n("modelPickerOverlay").classList.add("hidden"),ge=""}async function ri(){if(Fe)return;let e=n("btnCreateSession");Fe=!0,e&&(e.disabled=!0,e.textContent="创建中…");let t=p;try{let s={title:String(n("newSessionTitle").value||"").trim()||"手机新任务"};L&&(s.location={directory:L}),m&&m.id&&m.providerID&&(s.model={id:m.id,providerID:m.providerID});let r=await D("/api/session",{method:"POST",body:JSON.stringify(s)}),a=r.data&&r.data.id;if(!a)throw new Error("未返回会话 ID");if(L&&mt(L),m&&ve(m),xt(),t!==p)return;location.hash="#/device/"+encodeURIComponent(p)+"/session/"+encodeURIComponent(a)}catch(i){u("创建失败："+i.message,4e3)}finally{Fe=!1,e&&(e.disabled=!1,e.textContent="创建并进入会话")}}function ai(){let e=n("promptInput");e.style.height="auto",e.style.height=Math.min(130,Math.max(42,e.scrollHeight))+"px"}function nn(e){let t="=".repeat((4-e.length%4)%4),i=(e+t).replace(/-/g,"+").replace(/_/g,"/"),s=atob(i),r=new Uint8Array(s.length);for(let a=0;a<s.length;a++)r[a]=s.charCodeAt(a);return r}async function oi(){try{we=(await(await fetch(location.origin+"/api/push/public-key")).json()).key||""}catch{}}function sn(){return window.navigator.standalone===!0||window.matchMedia("(display-mode: standalone)").matches}async function J(){let e=n("notifyStatus"),t=n("btnTogglePush"),i=sn();if(!("serviceWorker"in navigator)||!("PushManager"in window)||!("Notification"in window)){e.textContent=i?"当前系统不支持 Web Push":"iOS 请先“添加到主屏幕”，再从主屏幕打开（需 iOS 16.4+）",t.disabled=!0;return}if(!i&&/iPhone|iPad|iPod/.test(navigator.userAgent)){e.textContent="请先从主屏幕图标打开 App，再开启通知",t.disabled=!0;return}if(Notification.permission==="denied"){e.textContent="通知权限已被拒绝，请到 iPhone 设置 → 通知中允许",t.textContent="已拒绝",t.disabled=!0;return}try{if(await(await navigator.serviceWorker.ready).pushManager.getSubscription()&&Notification.permission==="granted"){let a=Ie>=0?`已同步 ${Ie}/${y.length} 台电脑`:`待同步到 ${y.length} 台电脑`;e.textContent=`已开启 · ${a}`,t.textContent="关闭通知"}else e.textContent="未开启（点击右侧按钮授权）",t.textContent="开启通知";t.disabled=!1}catch(s){e.textContent="检测失败："+s.message,t.disabled=!1,t.textContent="开启通知"}}async function rn(){if(!("serviceWorker"in navigator)||!("PushManager"in window)){u("当前环境不支持 Web Push");return}let e=n("btnTogglePush");e.disabled=!0;try{let t=await navigator.serviceWorker.ready,i=await t.pushManager.getSubscription();if(i){for(let s of y)await N(s,"/api/push/unsubscribe",{method:"POST",body:JSON.stringify({endpoint:i.endpoint})}).catch(()=>{});await i.unsubscribe(),Ie=-1,u("已关闭通知")}else{if(Notification.permission==="default"&&await Notification.requestPermission()!=="granted"){u("未获得通知权限");return}if(Notification.permission!=="granted"){u("通知权限不可用");return}if(we||await oi(),!we)throw new Error("未获取到 VAPID 公钥");let s=await t.pushManager.subscribe({userVisibleOnly:!0,applicationServerKey:nn(we)}),r=await ee();if(r.ok===0)throw await s.unsubscribe().catch(()=>{}),new Error(r.errors[0]&&r.errors[0].message||"无法连接任何电脑");u(`通知已开启（${r.ok}/${y.length} 台电脑）`,3200)}}catch(t){u("通知设置失败："+t.message,4e3)}finally{e.disabled=!1,await J()}}async function an(){let e=n("btnTestPush");if(!e)return;let t=e.textContent;e.disabled=!0,e.textContent="发送中…";try{let i=0,s=0,r=0,a=[],l=Z();for(let o of y){let c=o.name||P(o);try{let d=l&&o.id===l.id&&v?{sessionId:v}:{},f=await N(o,"/api/push/test",{method:"POST",body:JSON.stringify(d)});i+=Number(f.sent||0),s+=Number(f.total||0),Number(f.sent||0)>0?r+=1:a.push(c+"(未订阅)")}catch(d){a.push(c+"："+d.message)}}if(!r)u("没有电脑订阅通知，请先开启通知再点「重新同步」",4e3);else{let o=a.length?`；异常：${a.join("、")}`:"";u(`测试已发送：${r}/${y.length} 台电脑，共 ${i} 条${o}`,4500)}}catch(i){u("测试通知失败："+i.message,4e3)}finally{e.disabled=!1,e.textContent=t}}async function on(){let e=n("btnResyncPush");if(!("Notification"in window)||Notification.permission!=="granted"){u("请先开启手机通知权限",3200);return}e&&(e.disabled=!0,e.textContent="同步中…");try{let t=await ee();await J(),t.total?t.ok===t.total?u(`通知已同步到全部 ${t.total} 台电脑`,3e3):t.ok?u(`同步完成 ${t.ok}/${t.total} 台，失败：${t.errors.map(i=>i.name).join("、")}`,4500):u("同步失败：未获取到手机推送订阅，请关闭后再开启通知",4200):u("还没有添加任何电脑",2800)}catch(t){u("同步失败："+t.message,4e3)}finally{e&&(e.disabled=!1,e.textContent="重新同步")}}var K={robot:{id:"robot",name:"小 I 机器人",desc:"IC 星环小机器人",svg:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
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
    </svg>`}};function ln(){try{T=localStorage.getItem(Ht)!=="0"}catch{T=!0}try{let e=localStorage.getItem(Ge);if(e&&K[e])q=e;else if(q="robot",e)try{localStorage.removeItem(Ge)}catch{}}catch{}try{let e=JSON.parse(localStorage.getItem(jt)||"null");e&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&(x={x:e.x,y:e.y})}catch{}}function it(){return{x:12,y:Math.max(96,window.innerHeight-275)}}function nt(e,t){let i=window.innerWidth||390,s=window.innerHeight||844;return{x:Math.round(Math.max(6,Math.min(Math.max(6,i-80-6),e))),y:Math.round(Math.max(46,Math.min(Math.max(46,s-98-8),t)))}}function cn(){try{x&&localStorage.setItem(jt,JSON.stringify(x))}catch{}}function li(){let e=n("petWidget");e&&(x||(x=it()),x=nt(x.x,x.y),e.style.left=x.x+"px",e.style.top=x.y+"px",e.classList.toggle("bubble-below",x.y<155),e.classList.toggle("bubble-right",x.x+235>(window.innerWidth||390)))}function ci(){let e=Z(),t=e&&(e.name||P(e))||"电脑",i=n("connDot");if(!!(i&&i.classList.contains("err")))return{state:"offline",emoji:"💤",title:"打盹中",text:t+" 暂时连不上，我先睡一会儿…"};if(Me||ae)return{state:"busy",emoji:"⚡",title:"处理中",text:t+" 正在处理任务，我在旁边加油！"};let r=C.filter(a=>a&&a.unread&&a.unread.at).length;return r>0?{state:"happy",emoji:"✨",title:"有新结果",text:t+" 有 "+r+" 个新结果待查看，点开看看吧～"}:{state:"idle",emoji:"🌟",title:"在线待命",text:t+" 在线，随时可以开始新任务。"}}function di(){let e=n("petBubble");if(!e)return;let t=ci();e.innerHTML=`<div class="pet-bubble-title">${t.emoji} ${g(t.title)}</div>
    <div class="pet-bubble-text">${g(t.text)}</div>
    <div class="pet-bubble-actions">
      <button type="button" class="pet-action" data-pet-action="usage">Go 额度</button>
      <button type="button" class="pet-action" data-pet-action="refresh">刷新</button>
      <button type="button" class="pet-action" data-pet-action="settings">换宠物</button>
    </div>`}function he(e){let t=n("petBubble");if(!t)return;let i=e!==void 0?e:t.classList.contains("hidden");if(clearTimeout(Qt),!i){t.classList.add("hidden");return}di(),t.classList.remove("hidden"),Qt=setTimeout(()=>t.classList.add("hidden"),7500)}function G(){let e=n("petWidget");if(!e)return;let t=ci();e.classList.remove("is-idle","is-busy","is-happy","is-offline"),e.classList.add("is-"+t.state);let i=C.filter(a=>a&&a.unread&&a.unread.at).length,s=n("petBadge");s&&(s.textContent=i>9?"9+":String(i),s.classList.toggle("hidden",!i));let r=n("petBubble");r&&!r.classList.contains("hidden")&&di()}async function dn(){if(!!(v&&n("chatView").classList.contains("active")))await H(!0),u("已刷新当前会话",2200);else{let t=await Ne();t&&await ie(!0),u(t?"已刷新电脑和会话列表":"连接失败，请检查电脑",2600)}G()}function kt(){let e=n("petWidget");if(!e)return;if(e.classList.toggle("hidden",!T),!T){he(!1);return}let t=K[q]||K.robot;e.classList.toggle("is-v2",/pet-v2/.test(t.svg)),n("petCharacter").innerHTML=t.svg,e.setAttribute("aria-label","ICODE 桌面宠物："+t.name),li(),G()}function Re(){let e=n("petGrid"),t=n("btnTogglePet");t&&(t.textContent=T?"隐藏":"显示"),e&&(e.innerHTML=Object.values(K).map(i=>`<button class="pet-card${i.id===q?" is-active":""}" type="button" data-pet-id="${i.id}" title="${g(i.name)}" aria-pressed="${i.id===q?"true":"false"}"><span class="pet-card-art">${i.svg}</span><span class="pet-card-name">${g(i.name)}</span></button>`).join(""))}function fn(e,t={}){T=!!e;try{localStorage.setItem(Ht,T?"1":"0")}catch{}kt(),Re(),t.toast&&u(T?"桌面宠物已显示":"桌面宠物已隐藏",2e3)}function un(e,t={}){if(K[e]){q=e;try{localStorage.setItem(Ge,q)}catch{}kt(),Re(),t.toast&&u("已切换宠物："+K[e].name,2e3),T&&he(!0)}}function pn(){if($t)return;$t=!0;let e=n("petWidget");if(!e)return;e.addEventListener("pointerdown",i=>{if(i.target.closest&&i.target.closest(".pet-bubble")||i.pointerType==="mouse"&&i.button!==0)return;let s=nt((x||it()).x,(x||it()).y);S={id:i.pointerId,sx:i.clientX,sy:i.clientY,ox:s.x,oy:s.y,moved:!1};try{e.setPointerCapture(i.pointerId)}catch{}}),e.addEventListener("pointermove",i=>{if(!S||i.pointerId!==S.id)return;let s=i.clientX-S.sx,r=i.clientY-S.sy;!S.moved&&Math.hypot(s,r)>5&&(S.moved=!0,he(!1)),S.moved&&(i.preventDefault(),x=nt(S.ox+s,S.oy+r),e.style.left=x.x+"px",e.style.top=x.y+"px",e.classList.toggle("bubble-below",x.y<155),e.classList.toggle("bubble-right",x.x+235>(window.innerWidth||390)))});let t=i=>{if(!S||i.pointerId!==S.id)return;let s=S.moved;S=null;try{e.releasePointerCapture(i.pointerId)}catch{}s?cn():(e.classList.remove("is-poked"),e.offsetWidth,e.classList.add("is-poked"),setTimeout(()=>e.classList.remove("is-poked"),650),G(),he())};e.addEventListener("pointerup",t),e.addEventListener("pointercancel",t)}var hn=[{key:"rolling",label:"滚动额度",hint:"约 5 小时"},{key:"weekly",label:"每周额度",hint:"每周"},{key:"monthly",label:"每月额度",hint:"每月"}];function gn(e,t){return t||e>=95?"danger":e>=75?"warn":"ok"}function yn(e){if(!e)return"重置时间未知";let t=new Date(e);if(Number.isNaN(t.getTime()))return String(e);let i=new Date,s=t.getTime()-i.getTime(),r="";if(s<=0)r="即将重置";else{let o=Math.floor(s/6e4);o<60?r=Math.max(1,o)+" 分钟后重置":o<1440?r=Math.floor(o/60)+" 小时 "+o%60+" 分钟后重置":r=Math.floor(o/1440)+" 天 "+Math.floor(o%1440/60)+" 小时后重置"}let a=String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0"),l;return t.toDateString()===i.toDateString()?l="今天 "+a:t.getFullYear()===i.getFullYear()?l=t.getMonth()+1+"月"+t.getDate()+"日 "+a:l=t.getFullYear()+"/"+(t.getMonth()+1)+"/"+t.getDate()+" "+a,l+" · "+r}function mn(e){let t=e&&e.usage||{},i=hn.map(s=>{let r=t[s.key]||{},a=Math.max(0,Math.min(100,Math.round(Number(r.percent)||0))),l=!!r.limited,o=gn(a,l),c=l?"已限流":a>=95?"接近上限":a>=75?"注意用量":"额度充足",d=yn(r.resetsAt);return`<div class="go-meter-row tone-${o}">
      <div class="go-ring" style="--pct:${a}%"><span class="go-ring-val">${a}%</span></div>
      <div class="go-meter-info">
        <div class="go-meter-head"><span class="go-meter-name">${g(s.label)}</span><span class="go-meter-status">${g(c)}</span></div>
        <div class="go-progress"><i style="width:${a}%"></i></div>
        <div class="go-meter-reset">${g(d)}</div>
      </div>
    </div>`}).join("");n("goUsageBody").innerHTML=`<div class="go-meters">${i}</div>`,n("goUsageUpdated").textContent="更新于 "+ze(e&&e.fetchedAt||Date.now())}async function Ct(e=!1){if(_e)return;_e=!0;let t=n("btnGoUsageRefresh");t&&(t.disabled=!0,t.textContent=e?"刷新中…":"读取中…"),(e||!n("goUsageBody").querySelector(".go-meter-row"))&&(n("goUsageBody").innerHTML='<div class="go-usage-loading"><span class="spinner"></span><span>正在读取 OpenCode Go 额度…</span></div>',n("goUsageUpdated").textContent="");try{let i=await D("/api/usage/go"+(e?"?refresh=1":""));mn(i)}catch(i){n("goUsageBody").innerHTML=`<div class="go-usage-empty">
      <div class="go-empty-icon">!</div>
      <div class="go-empty-title">读取额度失败</div>
      <div class="go-empty-sub">${g(i.message)}</div>
      <button id="btnGoUsageRetry" class="secondary-btn go-retry-btn" type="button">重试</button>
    </div>`,n("goUsageUpdated").textContent="";let s=n("btnGoUsageRetry");s&&s.addEventListener("click",()=>Ct(!0))}finally{_e=!1,t&&(t.disabled=!1,t.textContent="刷新额度")}}function Lt(){n("goUsageOverlay").classList.remove("hidden"),Ct(!1)}function fi(){n("goUsageOverlay").classList.add("hidden")}function ui(){qt(),Re(),ct(),n("settingsOverlay").classList.remove("hidden"),X(),J(),"Notification"in window&&Notification.permission==="granted"&&ee().then(()=>J()).catch(()=>{})}function Mt(){n("settingsOverlay").classList.add("hidden")}n("btnConfirmCancel").addEventListener("click",()=>ut(!1));n("btnConfirmOk").addEventListener("click",()=>ut(!0));n("confirmOverlay").addEventListener("click",e=>{e.target===n("confirmOverlay")&&ut(!1)});document.addEventListener("pointerdown",e=>{e.target.closest&&!e.target.closest(".session-swipe")&&Ae()},!0);n("btnRefresh").addEventListener("click",async()=>{await Ne()&&await ie()});n("btnSettings").addEventListener("click",ui);n("btnGoUsage").addEventListener("click",Lt);n("btnGoUsageSettings").addEventListener("click",Lt);n("btnCloseGoUsage").addEventListener("click",fi);n("goUsageOverlay").addEventListener("click",e=>{e.target===n("goUsageOverlay")&&fi()});n("btnGoUsageRefresh").addEventListener("click",()=>Ct(!0));n("btnTogglePet").addEventListener("click",()=>fn(!T,{toast:!0}));n("petGrid").addEventListener("click",e=>{let t=e.target.closest("[data-pet-id]");t&&un(t.dataset.petId,{toast:!0})});n("petBubble").addEventListener("click",e=>{let t=e.target.closest("[data-pet-action]");if(!t)return;e.stopPropagation();let i=t.dataset.petAction;he(!1),i==="usage"?Lt():i==="settings"?(ui(),setTimeout(()=>{let s=n("petGrid");s&&s.scrollIntoView&&s.scrollIntoView({block:"center",behavior:"smooth"})},160)):i==="refresh"&&dn().catch(()=>{})});n("themeGrid").addEventListener("click",e=>{let t=e.target.closest("[data-theme-id]");t&&Wt(t.dataset.themeId,{toast:!0})});n("btnCloseSettings").addEventListener("click",Mt);n("settingsOverlay").addEventListener("click",e=>{e.target===n("settingsOverlay")&&Mt()});n("btnDevices").addEventListener("click",_t);n("btnCloseDevices").addEventListener("click",Be);n("btnManageDevices").addEventListener("click",()=>{Mt(),_t()});n("deviceOverlay").addEventListener("click",e=>{e.target===n("deviceOverlay")&&Be()});n("btnAddDevice").addEventListener("click",Oi);n("deviceList").addEventListener("click",e=>{let t=e.target.closest("[data-edit]");if(t){e.stopPropagation();let r=y.find(a=>a.id===t.dataset.edit);r&&Ti(r);return}let i=e.target.closest("[data-del]");if(i){e.stopPropagation(),$i(i.dataset.del);return}let s=e.target.closest(".device-row");s&&Qi(s.dataset.id)});n("btnRenameCancel").addEventListener("click",$e);n("btnRenameSave").addEventListener("click",Vt);n("renameOverlay").addEventListener("click",e=>{e.target===n("renameOverlay")&&$e()});n("renameInput").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),Vt())});n("btnNewSession").addEventListener("click",tn);n("btnChatModel").addEventListener("click",()=>si("chat"));n("btnCloseNewSession").addEventListener("click",xt);n("newSessionOverlay").addEventListener("click",e=>{e.target===n("newSessionOverlay")&&xt()});n("btnNewDir").addEventListener("click",en);n("btnNewModel").addEventListener("click",()=>si("new"));n("btnCreateSession").addEventListener("click",ri);n("newSessionTitle").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),ri())});n("btnCloseDirPicker").addEventListener("click",je);n("btnDirCancel").addEventListener("click",je);n("dirPickerOverlay").addEventListener("click",e=>{e.target===n("dirPickerOverlay")&&je()});n("btnDirGo").addEventListener("click",()=>ne(n("dirPathInput").value.trim()));n("dirPathInput").addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),ne(n("dirPathInput").value.trim()))});n("btnDirUp").addEventListener("click",()=>{A&&A.parent&&ne(A.parent)});n("dirList").addEventListener("click",e=>{let t=e.target.closest("[data-dir-open]");t&&ne(t.dataset.dirOpen)});n("dirQuick").addEventListener("click",e=>{let t=e.target.closest("[data-dir-quick]");t&&ne(t.dataset.dirQuick)});n("btnDirChoose").addEventListener("click",()=>{!A||!A.path||(L=A.path,mt(L),V(),je(),u("已选择目录："+L,2400))});n("btnCloseModelPicker").addEventListener("click",pe);n("btnModelCancel").addEventListener("click",pe);n("modelPickerOverlay").addEventListener("click",e=>{e.target===n("modelPickerOverlay")&&pe()});n("modelSearchInput").addEventListener("input",e=>{tt(e.target.value,ge==="new"?m:E)});n("modelList").addEventListener("click",e=>{let t=e.target.closest("[data-model-idx]");if(!t)return;let i=Number(t.dataset.modelIdx),s=b&&Array.isArray(b.models)?b.models[i]:null;s&&(ge==="new"?(m={id:s.id,providerID:s.providerID,name:s.name||"",providerName:s.providerName||""},ve(m),V(),pe(),u("已选择模型："+(s.name||s.id),2200)):(pe(),Xi(s)))});n("btnBack").addEventListener("click",()=>{location.hash="#/device/"+encodeURIComponent(p)});n("btnChatRefresh").addEventListener("click",()=>H(!0));n("btnToggleTurns").addEventListener("click",qi);n("btnSend").addEventListener("click",ei);n("btnCancelTask").addEventListener("click",Ki);n("btnAttach").addEventListener("click",()=>n("fileInput").click());n("fileInput").addEventListener("change",async e=>{let t=Array.from(e.target.files||[]);e.target.value="",await Xt(t)});n("attachTray").addEventListener("click",e=>{let t=e.target.closest("[data-remove]");t&&(Q=Q.filter(i=>i.id!==t.dataset.remove),yt())});n("promptInput").addEventListener("paste",e=>{let t=Array.from(e.clipboardData&&e.clipboardData.files||[]);t.length&&(e.preventDefault(),Xt(t))});n("btnResyncPush").addEventListener("click",on);n("scopeTabs").addEventListener("click",e=>{let t=e.target.closest(".scope-tab");t&&Ri(t.dataset.scope)});n("btnTogglePush").addEventListener("click",rn);n("btnTestPush").addEventListener("click",an);n("promptInput").addEventListener("input",ai);n("promptInput").addEventListener("focus",()=>{setTimeout(()=>{try{window.scrollTo(0,0)}catch{}let e=n("messageList");e&&(e.scrollTop=e.scrollHeight),Y()},320)});n("promptInput").addEventListener("keydown",e=>{e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),ei())});n("searchInput").addEventListener("input",e=>{at=e.target.value,ue()});n("btnSaveToken").addEventListener("click",async()=>{let e=n("tokenInput").value.trim();if(!e)return u("请输入 Token");re=e,localStorage.setItem(Oe,e),n("authOverlay").classList.add("hidden"),await pi()});window.addEventListener("hashchange",()=>{Yt(),te()});document.addEventListener("visibilitychange",()=>{document.visibilityState!=="hidden"&&(v?H(!1):n("listView").classList.contains("active")&&ie(!0),"Notification"in window&&Notification.permission==="granted"&&Date.now()-Zt>6e4&&ee().then(()=>J()).catch(()=>{}))});var Bt=!1;function Y(){let e=n("app"),t=window.visualViewport;!e||!t||(e.style.height=Math.round(t.height)+"px",e.style.transform=`translateY(${Math.round(t.offsetTop||0)}px)`)}window.visualViewport&&(window.visualViewport.addEventListener("resize",()=>{Y(),document.activeElement===n("promptInput")&&setTimeout(()=>{let e=n("messageList");e&&(e.scrollTop=e.scrollHeight)},60)}),window.visualViewport.addEventListener("scroll",Y));window.addEventListener("resize",()=>{Y(),T&&li()});window.addEventListener("orientationchange",()=>setTimeout(Y,300));Y();"serviceWorker"in navigator&&(navigator.serviceWorker.addEventListener("controllerchange",()=>{Bt||(Bt=!0,location.reload())}),navigator.serviceWorker.addEventListener("message",e=>{let t=e.data||{};if(t.type==="navigate"&&t.url){let i=String(t.url).indexOf("#"),s=i>=0?String(t.url).slice(i):"#/";location.hash!==s?location.hash=s:te()}}));async function vn(e){let t=location.origin,i=y.find(s=>U(s.baseUrl)===t);if(!(i&&i.token===e&&i.id!=="local"))try{let s=new AbortController,r=setTimeout(()=>s.abort(),12e3),a;try{let c=await fetch(t+"/api/ping",{headers:{Authorization:"Bearer "+e},signal:s.signal});if(!c.ok)throw new Error(c.status===401?"Token 无效":"HTTP "+c.status);a=await c.json()}finally{clearTimeout(r)}let l=i&&i.id,o={id:a.deviceId||l||"local-"+Date.now(),name:a.deviceName||i&&i.name||"本机电脑",baseUrl:t,token:e};i?Object.assign(i,o):y.push(o),(!p||!y.some(c=>c.id===p)||p===l)&&(!p||p===l)&&(p=o.id),W(),ce()}catch(s){if(!i){let r={id:"local-"+Date.now(),name:"本机电脑",baseUrl:t,token:e};y.push(r),p=p||r.id,W(),ce()}console.warn("primary bootstrap ping failed:",s.message)}}async function pi(){if(qt(),Wt(localStorage.getItem(Rt)||document.documentElement.dataset.theme||"auto"),ln(),pn(),Re(),kt(),n("authOverlay").classList.add("hidden"),"serviceWorker"in navigator&&navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).then(e=>{try{e.update()}catch{}}).catch(e=>console.warn("SW register failed",e)),Ci(),re&&(await vn(re),localStorage.removeItem(Oe),re=""),!y.length){n("authOverlay").classList.remove("hidden");return}if(!p||!y.some(e=>e.id===p)){let e=lt();p=e?e.id:y[0].id,ce()}X(),oi(),ee().then(()=>J()).catch(()=>{}),Ne(),te()}try{let e=window.matchMedia("(prefers-color-scheme: dark)");e&&e.addEventListener&&e.addEventListener("change",ct)}catch{}pi();})();
