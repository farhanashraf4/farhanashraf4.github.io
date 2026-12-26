"use strict";
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const tabs = [...document.querySelectorAll("[data-showcase-tab]")];
  const panels = [...document.querySelectorAll("[data-showcase-panel]")];
  if(tabs.length && tabs.length === panels.length){
    document.querySelector("[data-showcase-tabs]").setAttribute("role","tablist");
    const select = (index, focus = false, animate = true) => {
      tabs.forEach((tab,i) => {
        tab.setAttribute("role","tab");
        tab.setAttribute("aria-controls",panels[i].id);
        tab.setAttribute("aria-selected",String(i===index));
        tab.tabIndex=i===index?0:-1;
        panels[i].setAttribute("role","tabpanel");
        panels[i].hidden=i!==index;
        panels[i].classList.remove("is-entering");
        panels[i].querySelectorAll("[data-chart-animate]").forEach(n=>n.classList.remove("chart-active"));
      });
      if(animate&&!reduced.matches){
        panels[index].classList.add("is-entering");
        panels[index].querySelectorAll("[data-chart-animate]").forEach(n=>n.classList.add("chart-active"));
      }
      if(focus)tabs[index].focus();
    };
    tabs.forEach((tab,i)=>{
      tab.addEventListener("click",()=>select(i));
      tab.addEventListener("keydown",e=>{
        let next=i;
        if(e.key==="ArrowRight"||e.key==="ArrowDown")next=(i+1)%tabs.length;
        else if(e.key==="ArrowLeft"||e.key==="ArrowUp")next=(i+tabs.length-1)%tabs.length;
        else if(e.key==="Home")next=0;else if(e.key==="End")next=tabs.length-1;else return;
        e.preventDefault();select(next,true);
      });
    });
    select(0,false,false);
  }

  const dialog=document.getElementById("portfolio-search"), trigger=document.getElementById("site-search-toggle");
  if(dialog && trigger && typeof dialog.showModal==="function"){
    trigger.hidden=false;
    const input=document.getElementById("site-search-input"), results=document.getElementById("site-search-results");
    const links=[...results.querySelectorAll("a")],status=dialog.querySelector(".search-result-status");
    const filter=()=>{
      const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let count=0;
      links.forEach(a=>{a.hidden=!terms.every(t=>a.dataset.searchKey.toLowerCase().includes(t));if(!a.hidden)count++});
      status.textContent=count?count+" result"+(count===1?"":"s"):"No results. Try a different search.";
    };
    const open=()=>{if(dialog.open)return;input.value="";filter();dialog.showModal();input.focus()};
    trigger.addEventListener("click",open);
    input.addEventListener("input",filter);
    dialog.querySelector(".search-close").addEventListener("click",()=>dialog.close());
    dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
    dialog.addEventListener("close",()=>trigger.focus());
    dialog.addEventListener("keydown",e=>{
      const visible=links.filter(a=>!a.hidden);
      if(!visible.length)return;
      if(e.key==="Enter"&&document.activeElement===input){e.preventDefault();visible[0].click();return}
      if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;
      e.preventDefault();
      const current=visible.indexOf(document.activeElement);
      const next=current<0?(e.key==="ArrowDown"?0:visible.length-1):(current+(e.key==="ArrowDown"?1:-1)+visible.length)%visible.length;
      visible[next].focus();
    });
    document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();open()}});
  }
  const skillInput=document.getElementById("skill-search");
  if(skillInput){
    document.querySelector(".skill-controls").hidden=false;
    const groups=[...document.querySelectorAll("[data-skill-group]")],status=document.getElementById("skill-count");
    const filter=()=>{
      const q=skillInput.value.toLowerCase().trim();let n=0;
      groups.forEach(group=>{
        let count=0;
        const groupMatch=group.querySelector("h2").textContent.toLowerCase().includes(q);
        group.querySelectorAll(".tags span").forEach(tag=>{tag.hidden=!groupMatch&&!tag.textContent.toLowerCase().includes(q);if(!tag.hidden)count++});
        group.hidden=count===0;n+=count;
      });
      status.textContent=n+" matching skill"+(n===1?"":"s");
      document.getElementById("skill-empty").hidden=n>0;
    };
    skillInput.addEventListener("input",filter);filter();
  }
  const certInput=document.getElementById("cert-search");
  if(certInput){
    document.querySelector(".cert-controls").hidden=false;
    const category=document.getElementById("cert-category"),cards=[...document.querySelectorAll("[data-credential]")];
    const status=document.getElementById("cert-count");
    function filterCertificates(){
      const q=certInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let n=0;
      cards.forEach(c=>{
        const match=(category.value==="all"||c.dataset.category===category.value)&&q.every(t=>c.dataset.search.includes(t));
        c.hidden=!match;if(match)n++;
      });
      status.textContent=n+" certificate"+(n===1?"":"s");
      document.getElementById("cert-empty").hidden=n!==0;
    }
    certInput.addEventListener("input",filterCertificates);
    category.addEventListener("change",filterCertificates);
    filterCertificates();
  }
  if(!reduced.matches && "IntersectionObserver" in window){
    const charts=document.querySelectorAll("[data-chart-animate]");
    const chartObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        entry.target.classList.add("chart-active");
        chartObserver.unobserve(entry.target);
      });
    },{threshold:.2});
    charts.forEach(n=>chartObserver.observe(n));
  }
  const progress=document.querySelector(".reading-progress"),top=document.getElementById("back-to-top");
  let ticking=false;
  const update=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    if(progress)progress.style.width=(max>0?Math.min(100,Math.max(0,scrollY/max*100)):0)+"%";
    if(top)top.hidden=scrollY<500;ticking=false;
  };
  addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
  addEventListener("resize",update,{passive:true});update();
  if(top)top.addEventListener("click",()=>window.scrollTo({top:0,behavior:reduced.matches?"instant":"smooth"}));
  const hero=document.querySelector(".hero-story");
  if(hero && matchMedia("(pointer:fine)").matches && !reduced.matches){
    hero.addEventListener("pointermove",e=>{
      const r=hero.getBoundingClientRect();
      hero.style.setProperty("--glow-x",((e.clientX-r.left)/r.width-.5)*45+"px");
      hero.style.setProperty("--glow-y",((e.clientY-r.top)/r.height-.5)*35+"px");
    },{passive:true});
    hero.addEventListener("pointerleave",()=>{hero.style.removeProperty("--glow-x");hero.style.removeProperty("--glow-y")});
  }
  // Reported values remain in HTML; a short count-up only enhances the visual.
  if(!reduced.matches && "IntersectionObserver" in window){
    const nums=document.querySelectorAll("[data-count]");
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        const node=entry.target;observer.unobserve(node);
        const final=node.textContent,v=Number(node.dataset.count),dp=Number(node.dataset.decimals),suffix=node.dataset.suffix;
        node.setAttribute("aria-label",final);
        const start=performance.now();
        function tick(now){
          const t=Math.min(1,(now-start)/720);
          node.textContent=t===1?final:(v*(1-Math.pow(1-t,3))).toFixed(dp)+suffix;
          if(t<1)requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    },{threshold:.4});
    nums.forEach(n=>observer.observe(n));
  }
})();
