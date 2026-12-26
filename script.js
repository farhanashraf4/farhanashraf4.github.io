"use strict";
(function(){
  const doc=document.documentElement, toggle=document.getElementById("theme-toggle"), icon=document.getElementById("theme-icon");
  function theme(mode){doc.dataset.theme=mode;const meta=document.querySelector?.('meta[name="theme-color"]');if(meta)meta.setAttribute("content",mode==="dark"?"#101012":"#f5f5f7"); if(toggle){toggle.setAttribute("aria-label",mode==="dark"?"Switch to light theme":"Switch to dark theme");icon.textContent=mode==="dark"?"☀":"☾"}try{localStorage.setItem("fa-theme-studio",mode)}catch(_){}}
  let saved;try{saved=localStorage.getItem("fa-theme-studio")}catch(_){}
  theme(saved==="dark"?"dark":"light");if(toggle)toggle.addEventListener("click",()=>theme(doc.dataset.theme==="dark"?"light":"dark"));
  const menu=document.getElementById("menu-toggle"),nav=document.getElementById("navigation");
  if(menu&&nav){const close=()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")};menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));document.addEventListener("keydown",e=>{if(e.key==="Escape")close()})}
  const copy=document.getElementById("copy-email");if(copy)copy.addEventListener("click",async()=>{const status=document.getElementById("copy-status");try{await navigator.clipboard.writeText("farhanashraf4@gmail.com");copy.textContent="Copied";status.textContent="Email address copied."}catch(_){copy.textContent="Select email";status.textContent="Clipboard unavailable; select the email address."}setTimeout(()=>{copy.textContent="Copy"},2200)});
  const projects=[...document.querySelectorAll("[data-project]")],filters=[...document.querySelectorAll("[data-project-filter]")],projectSearch=document.getElementById("project-search");
  if(projectSearch){let active="all";function filter(){let n=0;const q=projectSearch.value.toLowerCase().trim();projects.forEach(p=>{const match=(active==="all"||p.dataset.category===active)&&(!q||p.dataset.search.includes(q));p.hidden=!match;if(match)n++});document.getElementById("project-count").textContent=n+" project"+(n===1?"":"s");document.getElementById("project-empty").hidden=n!==0}filters.forEach(b=>b.addEventListener("click",()=>{active=b.dataset.projectFilter;filters.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));filter()}));projectSearch.addEventListener("input",filter)}
  const repoList=document.getElementById("repo-list");if(!repoList)return;
  const username="farhanashraf4", endpoint="https://api.github.com/users/"+username+"/repos?type=owner&sort=updated&per_page=100",status=document.getElementById("repo-status"), refresh=document.getElementById("refresh-repos"), search=document.getElementById("repo-search"), lang=document.getElementById("repo-language"),sort=document.getElementById("repo-sort"),empty=document.getElementById("repo-empty");
  // Links and text are derived only from public GitHub API records or local résumé data.
  const fallbackCards=[...repoList.children].map(n=>n.cloneNode(true));let repos=[],live=false,loading=false,loadNote="",requestVersion=0;
  function isSafeRepo(r){try{const u=new URL(r.html_url);return typeof r.name==="string"&&u.protocol==="https:"&&u.hostname==="github.com"&&u.pathname.toLowerCase().startsWith("/"+username.toLowerCase()+"/")&&u.pathname.split("/").filter(Boolean).length===2}catch(_){return false}}
  function el(tag,cls,content){const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=String(content);return n}
  function link(url,label,cls){const n=el("a",cls,label);n.href=url;n.target="_blank";n.rel="noopener noreferrer";return n}
  function card(r){
    const n=el("article","entry repo-card");const title=el("h3");title.append(link(r.html_url,r.name));n.append(title);
    n.append(el("p","",r.description||"No description provided."));
    const info=el("div","repo-info");
    if(r.language)info.append(el("span","",r.language));
    if(live&&Number.isFinite(r.stargazers_count))info.append(el("span","","★ "+r.stargazers_count));
    if(live&&Number.isFinite(r.forks_count))info.append(el("span","",r.forks_count+" forks"));
    if(live&&r.updated_at){const d=new Date(r.updated_at);if(!isNaN(d))info.append(el("span","","Updated "+d.toLocaleDateString("en-IN",{month:"short",year:"numeric"})))}
    if(info.children.length)n.append(info);
    const foot=el("div","repo-footer");foot.append(link(r.html_url,"View on GitHub","plain-link"));n.append(foot);return n
  }
  function setLanguages(){const current=lang.value, languages=[...new Set(repos.map(r=>r.language).filter(Boolean))].sort();lang.replaceChildren(el("option","","All languages"));lang.firstChild.value="all";languages.forEach(l=>{const o=el("option","",l);o.value=l;lang.append(o)});lang.value=languages.includes(current)?current:"all";lang.disabled=languages.length===0;[...sort.options].forEach(o=>{o.disabled=!live&&o.value!=="name"});if(!live)sort.value="name"}
  function render(){
    if(!repos.length&&!live){const query=search.value.toLowerCase().trim();const cards=fallbackCards.filter(c=>c.textContent.toLowerCase().includes(query));repoList.replaceChildren(...cards.map(c=>c.cloneNode(true)));empty.hidden=cards.length>0;status.textContent=loading?"Loading public GitHub repositories…":(loadNote||"Showing featured repository links from my résumé.")+" "+cards.length+" shown.";return}
    const q=search.value.toLowerCase().trim(), language=lang.value;
    const selected=repos.filter(r=>(language==="all"||r.language===language)&&(!q||[r.name,r.description,r.language].join(" ").toLowerCase().includes(q)));
    if(sort.value==="name")selected.sort((a,b)=>a.name.localeCompare(b.name));else if(sort.value==="stars"&&live)selected.sort((a,b)=>(b.stargazers_count||0)-(a.stargazers_count||0));else if(live)selected.sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||"")));
    repoList.replaceChildren(...selected.map(card));empty.hidden=selected.length!==0;
    const label=live?(loadNote||"Live GitHub data"):(loadNote||"Featured repositories from résumé");
    status.textContent=(loading?"Loading public GitHub repositories… ":label+". ")+selected.length+" of "+repos.length+" repositories shown."
  }
  async function load(force=false){
    if(loading)return;const v=++requestVersion;loading=true;refresh.disabled=true;refresh.textContent="Loading…";render();
    try{
      let data=[];
      if(!force){try{const cached=JSON.parse(sessionStorage.getItem("fa-repos")||"null");if(cached&&Date.now()-cached.at<10*60*1000&&Array.isArray(cached.data))data=cached.data}catch(_){}}
      if(!data.length){
        const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),7500);
        try{for(let page=1;page<=5;page++){const response=await fetch(endpoint+"&page="+page,{headers:{Accept:"application/vnd.github+json"},signal:controller.signal});if(!response.ok)throw Error("GitHub response "+response.status);const batch=await response.json();if(!Array.isArray(batch))throw Error("Unexpected GitHub response");data.push(...batch);if(batch.length<100)break;}}finally{clearTimeout(timeout)}
        try{sessionStorage.setItem("fa-repos",JSON.stringify({at:Date.now(),data}))}catch(_){}
      }
      if(v!==requestVersion)return;repos=data.filter(isSafeRepo);live=true;loadNote="";setLanguages();
    }catch(_){
      if(v!==requestVersion)return;
      // Keep last successful live data if refresh fails, otherwise use résumé links.
      if(live){loadNote="Could not refresh. Showing previously loaded GitHub data."}
      else {try{const r=await fetch("assets/featured-repositories.json");if(r.ok){repos=(await r.json()).filter(isSafeRepo);setLanguages()}}catch(_){}
        loadNote="GitHub live data unavailable. Showing featured repository links from résumé.";setLanguages()}
    }finally{if(v===requestVersion){loading=false;refresh.disabled=false;refresh.textContent="Refresh repositories";render();if(live&&loadNote)status.textContent=loadNote+" "+repos.length+" repositories loaded."}}
  }
  search.addEventListener("input",render);lang.addEventListener("change",render);sort.addEventListener("change",render);refresh.addEventListener("click",()=>load(true));load();
})();
