const $=s=>document.querySelector(s), modal=$("#modal"), detail=$("#detail");
let modalReturnFocus=null, popoverReturnFocus=null;
const emptyState="<p class=\"evidence-note empty-state\">Aramana uygun sonuç bulunamadı. Farklı bir terim deneyebilirsin.</p>";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeHref=value=>{try{const u=new URL(String(value??""),location.href);return ["https:","http:"].includes(u.protocol)?esc(u.href):"#"}catch{return "#"}};
const rich=s=>{
  let out=esc(s);
  [...PC.anatomy].sort((a,b)=>b.name.length-a.name.length).forEach(a=>{
    const safe=esc(a.name);
    const re=new RegExp(safe.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi");
    out=out.replace(re,`<button type="button" class="muscle-ref" data-anatomy="${PC.anatomy.indexOf(a)}">${safe}</button>`);
  });
  return out;
};
const ul=a=>`<ul>${(a||[]).map(v=>`<li>${rich(v)}</li>`).join("")}</ul>`;
const sec=(t,b)=>`<section class="dsec"><h3>${t}</h3>${b}</section>`;
function bindCardActivation(root,selector,handler){
  root.querySelectorAll(selector).forEach(el=>{
    el.setAttribute("role","button");
    el.setAttribute("tabindex","0");
    el.addEventListener("click",()=>handler(el));
    el.addEventListener("keydown",e=>{
      if(e.key==="Enter"||e.key===" "){
        if(e.target!==el)return;
        e.preventDefault();handler(el);
      }
    });
  });
}
function show(title,kicker,lead,parts,returnFocus=document.activeElement){modalReturnFocus=returnFocus;detail.innerHTML=`<div class="detail"><div class="detail-k">${esc(kicker)}</div><h2 id="detail-title">${esc(title)}</h2><p class="detaillead">${rich(lead||"")}</p>${parts.join("")}</div>`;modal.setAttribute("aria-labelledby","detail-title");modal.showModal()}
function sourceLinks(refs){
  return `<ul>${(refs||[]).map(ref=>{
    const match=PC.sources.find(s=>s[0]===ref);
    return match
      ? `<li><a href="${safeHref(match[2])}" target="_blank" rel="noopener">${esc(match[0])} ↗</a> <small>(${esc(match[3]||"Kaynak")})</small></li>`
      : `<li>${esc(ref)} <small class="source-unmatched">— kaynakça kaydıyla eşleşmesi doğrulanmadı</small></li>`;
  }).join("")}</ul>`;
}
function conditionDetail(c){const phases=c.phases.map(p=>`<div class="phase"><small>${esc(p[1])}</small><h4>${esc(p[0])}</h4><p><b>Faz hedefi:</b> ${rich(p[2])}</p><b>Uygulama başlıkları</b>${ul(p[3])}<b>Faz geçiş kriterleri</b>${ul(p[4])}</div>`).join("");const crosswalk=(c.assessmentPlan||[]).map(x=>`<div class="phase"><h4>${esc(x.finding)}</h4><p><b>Klinik karar:</b> ${esc(x.decision)}</p><p><b>Yeniden ölç:</b> ${esc(x.recheck)}</p><p><b>Sınır:</b> ${esc(x.guardrail)}</p></div>`).join("");show(c.title,`${c.region} / ${c.care} / ${c.level}`,c.summary,[sec("Başlangıç klinik değerlendirmesi",ul(c.assessment)),...(crosswalk?[sec("Bulgudan tedavi planına klinik eşleştirme",crosswalk)]:[]),sec("Faz faz rehabilitasyon",phases),sec("Dikkat edilmesi gerekenler",ul(c.cautions)),sec("Önerilen ölçüm araçları",ul(c.measures)),sec("Bilimsel dayanak",sourceLinks(c.source))])}
let conditionArea = "Tümü";
let anatomyArea = "Tümü";
const areaOrder = ["Kalça", "Sırt / Omurga", "Omuz", "Dirsek", "Diz", "Uyluk", "Baldır", "Ayak bileği", "Ayak", "Diğer"];
function conditionAreaOf(region){
  const r=String(region||"").toLocaleLowerCase("tr");
  if(r.includes("kalça")) return "Kalça";
  if(r.includes("omuz")) return "Omuz";
  if(r.includes("dirsek")) return "Dirsek";
  if(r.includes("diz")) return "Diz";
  if(r.includes("omurga")||r.includes("bel")) return "Sırt / Omurga";
  if(r.includes("uyluk")) return "Uyluk";
  if(r.includes("baldır")) return "Baldır";
  if(r.includes("ayak bileği")) return "Ayak bileği";
  if(r.includes("ayak")) return "Ayak";
  return "Diğer";
}
function anatomyAreaOf(a){
  const r=String(a.region||"").toLocaleLowerCase("tr"), n=String(a.name||"").toLocaleLowerCase("tr");
  if(r.includes("kalça")) return "Kalça";
  if(r.includes("omuz")) return "Omuz";
  if(r.includes("dirsek")||r.includes("ön kol")||r.includes("posterior kol")||n.includes("radialis")) return "Dirsek";
  if(r.includes("diz")) return "Diz";
  if(r.includes("lumbal pleksus")) return "Sırt / Omurga";
  if(r.includes("baldır")||n.includes("tibialis")||r.includes("siyatik")) return "Baldır";
  if(r.includes("ayak bileği")) return "Ayak bileği";
  if(r.includes("ayak")) return "Ayak";
  if(r.includes("sakral pleksus")||r.includes("uyluk")) return "Kalça";
  if(r.includes("brakiyal")) return "Omuz";
  return "Diğer";
}
function renderAreaButtons(root,areas,selected,onSelect){
  root.innerHTML=["Tümü",...areas].map(area=>`<button type="button" class="chip ${area===selected?"active":""}" data-area="${esc(area)}" aria-pressed="${area===selected?"true":"false"}">${esc(area)}</button>`).join("");
  root.querySelectorAll("button").forEach(b=>b.onclick=()=>onSelect(b.dataset.area));
}
function renderC(){
  const q=$("#csearch").value.toLocaleLowerCase("tr");
  const areas=[...new Set(PC.conditions.map(c=>conditionAreaOf(c.region)))].sort((a,b)=>areaOrder.indexOf(a)-areaOrder.indexOf(b));
  renderAreaButtons($("#cfilters"),areas,conditionArea,area=>{conditionArea=area;renderC()});
  const filtered=PC.conditions.filter(c=>(conditionArea==="Tümü"||conditionAreaOf(c.region)===conditionArea)&&JSON.stringify(c).toLocaleLowerCase("tr").includes(q));
  $("#clist").innerHTML=filtered.map(c=>`<article class="card" data-id="${esc(c.id)}"><div class="meta">${esc(c.region)} · ${esc(c.care)}</div><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p><div class="tags"><span class="tag">${c.phases.length} faz</span><span class="tag">${esc(c.level)}</span><span class="tag">Kriter temelli</span></div></article>`).join("")||emptyState;
  bindCardActivation($("#clist"),".card",el=>conditionDetail(PC.conditions.find(c=>c.id===el.dataset.id)));
}
function renderA(){
  const q=$("#asearch").value.toLocaleLowerCase("tr");
  const areas=[...new Set(PC.anatomy.map(anatomyAreaOf))].sort((a,b)=>areaOrder.indexOf(a)-areaOrder.indexOf(b));
  renderAreaButtons($("#afilters"),areas,anatomyArea,area=>{anatomyArea=area;renderA()});
  // Preserve original data indices after filtering so each result opens its own anatomy profile.
  const matches=PC.anatomy.map((a,i)=>({a,i})).filter(({a})=>(anatomyArea==="Tümü"||anatomyAreaOf(a)===anatomyArea)&&JSON.stringify(a).toLocaleLowerCase("tr").includes(q));
  $("#alist").innerHTML=matches.map(({a,i})=>`<article class="card" data-i="${i}"><div class="meta">${esc(a.type)} · ${esc(a.region)}</div><h3>${esc(a.name)}</h3><p>${esc(a.function)}</p></article>`).join("")||emptyState;
  bindCardActivation($("#alist"),".card",el=>{
    const a=PC.anatomy[Number(el.dataset.i)]; if(!a)return;
    const refs=a.type==="Sinir"?["StatPearls — Anatomy, Back, Lumbosacral Trunk","StatPearls — Anatomy, Abdomen and Pelvis: Femoral Region"]:
      ["StatPearls — Anatomy, Bony Pelvis and Lower Limb: Femur","StatPearls — Anatomy, Abdomen and Pelvis: Femoral Region","Anatomy and Biomechanics of Lower Extremity Tendons: Imaging Implications (2023)","Overview of Thigh and Leg Anatomical and Sonographic Landmarks in Rheumatic Patients (2024)","Chasing footprints in time – reframing our understanding of human foot function in the context of current evidence and emerging insights (2023)","Role of the intrinsic subtalar ligaments in subtalar instability and consequences for clinical practice (2023)"];
    show(a.name,`${a.type} / ${a.region}`,a.function,[
      sec(a.type==="Sinir"?"Kökler / pleksus bağlantısı":"Origo / köken",`<p>${esc(a.origin)}</p>`),
      sec(a.type==="Sinir"?"Seyir, dallar ve dağılım":"Insertio / tutunma",`<p>${esc(a.insertion)}</p>`),
      sec(a.type==="Sinir"?"Kök değerleri":"İnnervasyon",`<p>${esc(a.nerve)}</p>`),
      sec("Fonksiyon",`<p>${esc(a.function)}</p>`),sec("Klinik biyomekanik",`<p>${esc(a.biomechanics)}</p>`),
      sec("Klinik ilişki",`<p>${esc(a.clinical)}</p>`),sec("Anatomik kaynaklar",sourceLinks(refs))
    ]);
  });
}
function exerciseDetail(g,x){
  const d=PC.exerciseDetails?.[x[0]];
  const parts=[
    sec("Hedef kaslar / sistem",`<p>${esc(d?.target||x[1])}</p>`),
    d?.clinical?sec("Klinik hedef / biyomekanik",`<p>${esc(d.clinical)}</p>`):"",
    d?sec("Başlangıç pozisyonu",`<p>${esc(d.start)}</p>`):"",
    d?sec("Uygulama basamakları",ul(d.steps)):"",
    d?sec("Sık yapılan hatalar",ul(d.errors)):"",
    d?sec("Kolaylaştırma / regresyon",`<p>${esc(d.regress)}</p>`):"",
    d?sec("Zorlaştırma / progresyon",`<p>${esc(d.progress)}</p>`):"",
    d?sec("Klinik dikkat noktası",`<p>${esc(d.caution)}</p>`):sec("Klinik uygulama notu",`<p>${esc(x[2])}</p><p>Başlangıç pozisyonu, hareket aralığı, direnç ve tempo hastanın tanısına, doku iyileşme evresine ve cerrah kısıtlarına göre belirlenmelidir. Bu hareket için ayrıntılı teknik kart henüz hazırlanmadı.</p>`),
    sec("Doz ve progresyon",`<p><b>FITT:</b> sıklık, yoğunluk, süre ve egzersiz türünü hedefe ve başlangıç kapasitesine göre belirle. Set/tekrar sayısı tek başına doz değildir; yük, hareket aralığı, tempo, dinlenme, toplam hacim ve görev özgüllüğü de kaydedilmelidir.</p><ul><li><b>Yoğunluk:</b> uygun olduğunda RPE veya tekrar rezervi (RIR) ile algılanan eforu izle; aynı tekrar sayısı farklı efor düzeyleri oluşturabilir.</li><li><b>Hacim ve sıklık:</b> doku/cerrahi kısıt, toparlanma, seanslar arası yanıt ve kişinin mevcut kapasitesine göre ayarla.</li><li><b>Progresyon:</b> önce teknik ve hedef yanıtı doğrula; mümkünse bir seferde tek ana değişkeni (yük, tekrar/set, ROM, tempo, sıklık veya karmaşıklık) artır ve yeniden değerlendir.</li><li><b>Semptom izlemi:</b> egzersiz sırasındaki ağrı tek başına karar ölçütü değildir. Seans sonrası ve ertesi gün ağrı, efüzyon, sertlik, yorgunluk ve fonksiyonu karşılaştır. 24 saat kuralı bazı bel ağrısı kılavuzlarında kullanılan pratik yaklaşımdır; tüm tanılara evrensel sınır değildir.</li><li><b>Güvenlik:</b> cerrahın ROM/yük kısıtları, doku iyileşme evresi ve alarm bulguları her zaman önceliklidir. Beklenmeyen belirgin ağrı/şişlik, yeni nörolojik veya sistemik bulguda yükü artırma; yeniden değerlendir.</li></ul><p>Bu ilkeler sabit bir 3×10 reçetesi veya her hastaya aynı ağrı toleransı anlamına gelmez.</p>`),
    sec("Görsel / video",`<p><a href="${safeHref(x[3])}" target="_blank" rel="noopener">Hareket örneklerini aç ↗</a></p>`)
  ].filter(Boolean);
  show(x[0],g.name,x[2],parts);
}
let exerciseArea = null;
function exerciseAreaOf(g){
  const n=String(g.name||"").toLocaleLowerCase("tr");
  if(n.includes("omuz")||n.includes("rotator cuff")||n.includes("pectoralis")||n.includes("biceps tenodezi")||n.includes("ac rekonstrüksiyonu")||n.includes("remplissage")) return "Omuz";
  if(n.includes("dirsek")) return "Dirsek";
  if(n.includes("ayak bileği")||n.includes("sindesmoz")||n.includes("talus")||n.includes("peroneal")||n.includes("tibialis posterior")) return "Ayak bileği";
  if(n.includes("plantar")||n.startsWith("ayak —")) return "Ayak";
  if(n.includes("omurga")||n.includes("lomber")||n.includes("bel ağrısı")||n.includes("spondilolizis")) return "Sırt / Omurga";
  if(n.includes("baldır")||n.includes("calf")) return "Baldır";
  if(n.includes("hamstring strain")||n.includes("quadriceps strain")||n.includes("adduktor ilişkili kasık")) return "Uyluk";
  if(n.includes("diz")||n.includes("acl")||n.includes("tka")||n.includes("menisküs")||n.includes("patella")||n.includes("tibial plato")||n.includes("distal femur")) return "Diz";
  if(n.includes("kalça")||n.includes("hip")||n.includes("gluteal")||n.includes("gtps")||n.includes("asetabulum")||n.includes("faıs")||n.includes("fais")||n.includes("iliopsoas")) return "Kalça";
  return "Diğer";
}
function renderE(){
  const q=$("#esearch").value.toLocaleLowerCase("tr");
  const groups=PC.exerciseGroups.map((g,i)=>({g,i,area:exerciseAreaOf(g)}));
  const areas=[...new Set(groups.map(x=>x.area))].sort((a,b)=>areaOrder.indexOf(a)-areaOrder.indexOf(b));
  const areaCounts=areas.map(area=>({area,count:groups.filter(x=>x.area===area).reduce((n,x)=>n+x.g.items.length,0),groupCount:groups.filter(x=>x.area===area).length}));
  if(exerciseArea===null){
    $("#efilters").innerHTML="";
    $("#elist").innerHTML=`<div class="exercise-category-grid">${areaCounts.map(({area,count,groupCount})=>`<button type="button" class="exercise-category" data-exercise-area="${esc(area)}"><span class="exercise-category-kicker">EGZERSİZ KATEGORİSİ</span><strong>${esc(area)}</strong><span>${groupCount} grup · ${count} egzersiz</span><span class="exercise-category-arrow">Kategoriyi aç ↗</span></button>`).join("")}<button type="button" class="exercise-category exercise-category-all" data-exercise-area="Tümü"><span class="exercise-category-kicker">TÜM İÇERİK</span><strong>Tüm egzersizler</strong><span>${groups.length} grup · ${groups.reduce((n,x)=>n+x.g.items.length,0)} egzersiz</span><span class="exercise-category-arrow">Hepsini gör ↗</span></button></div>`;
    $("#elist").querySelectorAll("[data-exercise-area]").forEach(b=>b.onclick=()=>{exerciseArea=b.dataset.exerciseArea;renderE()});
    return;
  }
  $("#efilters").innerHTML=`<button type="button" class="chip exercise-back">← Kategoriler</button><span class="exercise-current-category">${esc(exerciseArea)}</span>`;
  $("#efilters .exercise-back").onclick=()=>{exerciseArea=null;renderE()};
  const filtered=groups.filter(({g,area})=>(exerciseArea==="Tümü"||area===exerciseArea)&&g.items.some(x=>x.join(" ").toLocaleLowerCase("tr").includes(q)));
  $("#elist").innerHTML=filtered.map(({g,i,area})=>{
    const items=g.items.map((x,xi)=>({x,xi})).filter(({x})=>x.join(" ").toLocaleLowerCase("tr").includes(q));
    return `<section class="exercisegroup"><div class="meta">${esc(area)}</div><h3>${esc(g.name)}</h3><div class="exgrid">${items.map(({x,xi})=>`<article class="ex"><b>${esc(x[0])}</b><p><b>Hedef:</b> ${esc(x[1])}</p><p>${esc(x[2])}</p><button type="button" class="exercise-detail" data-group="${i}" data-ex="${xi}">Hareket detayını aç ↗</button></article>`).join("")}</div></section>`;
  }).join("")||emptyState;
  $("#elist").querySelectorAll(".exercise-detail").forEach(b=>b.onclick=()=>{
    const g=PC.exerciseGroups[Number(b.dataset.group)],x=g?.items[Number(b.dataset.ex)];
    if(g&&x)exerciseDetail(g,x);
  });
}

function medicationDetail(m){show(m.title,"İLAÇLAR / KLİNİK GÜVENLİK",m.summary,[sec("Egzersiz ve klinik etkiler",ul(m.effects)),sec("Fizyoterapi seansında yaklaşım",ul(m.practice)),sec("Durdur ve tıbbi değerlendirme gerektiren bulgular",ul(m.stop)),sec("Klinik not",`<p>${esc(m.note)}</p>`),sec("Kaynaklar",sourceLinks(m.sources))])}
function renderM(){let q=$("#msearch").value.toLocaleLowerCase("tr");$("#mlist").innerHTML=PC.medicationSafety.filter(m=>JSON.stringify(m).toLocaleLowerCase("tr").includes(q)).map(m=>`<article class="card" data-med="${esc(m.id)}"><div class="meta">İlaç güvenliği / klinik karar</div><h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p><div class="tags"><span class="tag">Seans öncesi tarama</span><span class="tag">Risk temelli</span></div></article>`).join("")||emptyState;bindCardActivation($("#mlist"),".card",el=>medicationDetail(PC.medicationSafety.find(m=>m.id===el.dataset.med)))}
function modalityDetail(m){show(m.title,"FİZİKSEL AJANLAR / GÜVENLİK",m.summary,[sec("Fizyolojik ve klinik etkiler",ul(m.effects)),sec("Uygulama öncesi tarama ve yaklaşım",ul(m.practice)),sec("Uygulamayı durdurma bulguları",ul(m.stop)),sec("Klinik not",`<p>${esc(m.note)}</p>`),sec("Kaynaklar",sourceLinks(m.sources))])}
function renderP(){let q=$("#psearch").value.toLocaleLowerCase("tr");$("#plist").innerHTML=PC.modalitySafety.filter(m=>JSON.stringify(m).toLocaleLowerCase("tr").includes(q)).map(m=>`<article class="card" data-mod="${esc(m.id)}"><div class="meta">Fiziksel ajan / güvenlik</div><h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p><div class="tags"><span class="tag">Duyu ve cilt</span><span class="tag">Risk temelli</span></div></article>`).join("")||emptyState;bindCardActivation($("#plist"),".card",el=>modalityDetail(PC.modalitySafety.find(m=>m.id===el.dataset.mod)))}

function measurementDetail(m){show(m.title,"KLİNİK ÖLÇÜM / DEĞERLENDİRME",m.summary,[sec("Ne için kullanılır?",ul(m.uses)),sec("Standart uygulama",ul(m.protocol)),sec("Sık ölçüm hataları",ul(m.errors)),sec("Sonucu yorumlama",ul(m.interpretation)),sec("Güvenlik ve dikkat",ul(m.safety)),sec("Kaynaklar",sourceLinks(m.sources))])}
function renderT(){let q=$("#tsearch").value.toLocaleLowerCase("tr");const matches=PC.measurementTools.filter(m=>JSON.stringify(m).toLocaleLowerCase("tr").includes(q));$("#tlist").innerHTML=`<p class="evidence-note">${esc(PC.measurementNote||"")}</p>`+(matches.length?matches.map(m=>`<article class="card" data-tool="${esc(m.id)}"><div class="meta">Klinik ölçüm / standardizasyon</div><h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p><div class="tags"><span class="tag">Protokol</span><span class="tag">Yorumlama</span><span class="tag">Güvenlik</span></div></article>`).join(""):emptyState);bindCardActivation($("#tlist"),".card",el=>measurementDetail(PC.measurementTools.find(m=>m.id===el.dataset.tool)))}
function renderS(){$("#slist").innerHTML=`<p class="evidence-note">${esc(PC.evidenceNote||"Kaynak türü ve kanıt kesinliği ayrı değerlendirilmelidir.")}</p>`+PC.sources.map(s=>`<article class="card"><div class="meta">${esc(s[3]||"Bilimsel kaynak")}</div><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p><a href="${safeHref(s[2])}" target="_blank" rel="noopener">Kaynağı aç ↗</a></article>`).join("")}
document.querySelectorAll(".nav button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".nav button").forEach(x=>{
    const active=x===b;
    x.classList.toggle("active",active);
    x.setAttribute("aria-selected",String(active));
    x.tabIndex=active?0:-1;
  });
  document.querySelectorAll(".tab").forEach(x=>{
    const active=x.id===b.dataset.tab;
    x.classList.toggle("active",active);
    x.hidden=!active;
  });
  const panel=document.getElementById(b.dataset.tab);
  panel?.focus({preventScroll:true});
});
document.querySelectorAll(".tab").forEach((panel,i)=>{panel.hidden=i!==0});
document.querySelectorAll(".nav button").forEach((button,i)=>{button.tabIndex=i===0?0:-1});
document.querySelector(".nav")?.addEventListener("keydown",e=>{
  if(!["ArrowRight","ArrowLeft","Home","End"].includes(e.key))return;
  const tabs=[...document.querySelectorAll(".nav button")];
  const current=tabs.indexOf(document.activeElement); if(current<0)return;
  e.preventDefault();
  const next=e.key==="Home"?0:e.key==="End"?tabs.length-1:(current+(e.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;
  tabs[next].focus();tabs[next].click();
});
$("#csearch").oninput=renderC;$("#asearch").oninput=renderA;$("#esearch").oninput=renderE;$("#msearch").oninput=renderM;$("#psearch").oninput=renderP;$("#tsearch").oninput=renderT;$("#x").onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()};
renderC();renderA();renderE();renderM();renderP();renderT();renderS();
document.addEventListener("click",e=>{
  const ref=e.target.closest(".muscle-ref");
  document.querySelectorAll(".muscle-popover").forEach(x=>x.remove());
  if(!ref)return;
  e.preventDefault();
  const a=PC.anatomy[Number(ref.dataset.anatomy)];
  if(!a)return;
  const pop=document.createElement("aside");
  pop.className="muscle-popover";
  pop.setAttribute("role","dialog");
  pop.setAttribute("aria-label",`${a.name} kısa anatomi bilgisi`);
  pop.innerHTML=`<button class="muscle-pop-close" type="button" aria-label="Kapat">×</button><small>${esc(a.type)} · ${esc(a.region)}</small><h4>${esc(a.name)}</h4><p>${esc(a.function)}</p><p><b>${a.type==="Sinir"?"Kök / pleksus":"İnnervasyon"}:</b> ${esc(a.nerve)}</p><button class="muscle-more" type="button">Detaylı anatomi ↗</button>`;
  document.body.appendChild(pop);
  const r=ref.getBoundingClientRect(),pr=pop.getBoundingClientRect(),gap=8;
  const left=Math.max(12,Math.min(window.innerWidth-pr.width-12,r.left));
  const below=r.bottom+gap,above=r.top-pr.height-gap;
  const top=below+pr.height<=window.innerHeight-12?below:Math.max(12,above);
  pop.style.left=left+"px";
  pop.style.top=top+"px";
  popoverReturnFocus=ref;
  pop.querySelector(".muscle-pop-close").onclick=()=>{pop.remove();if(ref.isConnected)ref.focus()};
  pop.querySelector(".muscle-pop-close").focus();
  pop.querySelector(".muscle-more").onclick=()=>{
    pop.remove();
    const nerve=a.type==="Sinir";
    show(a.name,`${a.type} / ${a.region}`,a.function,[
      sec(nerve?"Kökler / pleksus bağlantısı":"Origo / köken",`<p>${esc(a.origin)}</p>`),
      sec(nerve?"Seyir, dallar ve dağılım":"Insertio / tutunma",`<p>${esc(a.insertion)}</p>`),
      sec(nerve?"Kök değerleri":"İnnervasyon",`<p>${esc(a.nerve)}</p>`),
      sec("Fonksiyon",`<p>${esc(a.function)}</p>`),sec("Klinik biyomekanik",`<p>${esc(a.biomechanics)}</p>`),sec("Klinik ilişki",`<p>${esc(a.clinical)}</p>`)
    ],ref);
  };
});
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape"||modal.open)return;
  const pop=document.querySelector(".muscle-popover");
  if(pop){pop.remove();if(popoverReturnFocus?.isConnected)popoverReturnFocus.focus();}
});
modal.addEventListener("close",()=>{if(modalReturnFocus?.isConnected)modalReturnFocus.focus();modalReturnFocus=null});

// Local-only patient assessment and session log (pseudonymous records; no cloud sync).
const PATIENT_KEY="pc_patient_records_v1";
const readPatients=()=>{
  try{
    const rows=JSON.parse(localStorage.getItem(PATIENT_KEY)||"[]");
    return Array.isArray(rows)?rows.filter(p=>p&&typeof p==="object"&&p.id&&p.code).map(p=>({...p,goals:Array.isArray(p.goals)?p.goals:[],sessions:Array.isArray(p.sessions)?p.sessions:[]})):[];
  }catch{return []}
};
const writePatients=rows=>{
  try{localStorage.setItem(PATIENT_KEY,JSON.stringify(rows));return true}
  catch(error){
    const message=error?.name==="QuotaExceededError"
      ?"Cihaz depolama alanı dolu. Kayıt silmeden veya dışa aktarmadan yeni değişiklik kaydedilemedi."
      :"Tarayıcı yerel depolamaya erişemedi. Gizli gezinme veya site izinlerini kontrol et.";
    alert(message);return false;
  }
};
const field=(label,name,placeholder="",type="text")=>`<label class="pf-field"><span>${label}</span><input name="${name}" type="${type}" placeholder="${placeholder}" ${type==="date"?"":""}></label>`;
const area=(label,name,placeholder="")=>`<label class="pf-field pf-wide"><span>${label}</span><textarea name="${name}" rows="3" placeholder="${placeholder}"></textarea></label>`;
const directionField=(name)=>`<label class="pf-field"><span>Hedef yönü</span><select name="${name}"><option value="increase">Artması hedefleniyor</option><option value="decrease">Azalması hedefleniyor</option></select></label>`;
function renderPatients(){
 const host=$("#patientlist"),rows=readPatients(),mode=$("#patientfilter")?.value||"active",query=String($("#patientsearch")?.value||"").trim().toLocaleLowerCase("tr");
 const activeCount=rows.filter(p=>!p.archivedAt).length,archivedCount=rows.length-activeCount;
 const visible=rows.filter(p=>mode==="all"||(mode==="archived"?Boolean(p.archivedAt):!p.archivedAt)).filter(p=>[p.code,p.diagnosis,p.mainGoal].some(v=>String(v||"").toLocaleLowerCase("tr").includes(query))).sort((a,b)=>String(b.updated||"").localeCompare(String(a.updated||"")));
 const count=$("#patientlistcount");if(count)count.textContent=`${visible.length} dosya gösteriliyor · ${activeCount} aktif · ${archivedCount} arşivde`;
 host.innerHTML=visible.length?visible.map(p=>`<article class="card patient-card ${p.archivedAt?'is-archived':''}" data-patient="${esc(p.id)}"><div class="meta">${esc(p.date)} · ${p.sessions.length} seans ${p.archivedAt?'· ARŞİVDE':''}</div><h3>${esc(p.code)}</h3><p>${esc(p.diagnosis||"Tanı girilmemiş")} · ${esc(p.mainGoal||"Hedef girilmemiş")}</p><div class="tags"><span class="tag">${esc(p.status||"Takipte")}</span><span class="tag">Son güncelleme ${esc(p.updated||"—")}</span></div><button type="button" class="patient-open" data-open="${esc(p.id)}">Dosyayı aç</button> <button type="button" class="patient-archive" data-archive="${esc(p.id)}">${p.archivedAt?'Arşivden çıkar':'Arşivle'}</button> <button type="button" class="patient-delete" data-delete="${esc(p.id)}">Kaydı sil</button></article>`).join(""):`<p class="evidence-note">${query?'Aramana uygun hasta dosyası bulunamadı.':'Bu görünümde hasta dosyası yok.'}</p>`;
 host.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openPatient(b.dataset.open));
 host.querySelectorAll("[data-archive]").forEach(b=>b.onclick=()=>{const id=b.dataset.archive,records=readPatients(),target=records.find(p=>p.id===id);if(!target)return;const archiving=!target.archivedAt;const promptText=archiving?`“${target.code}” dosyası arşive taşınsın mı? Kayıt ve seansları silinmeyecek.`:`“${target.code}” dosyası aktif listeye geri alınsın mı?`;if(!confirm(promptText))return;if(archiving)target.archivedAt=localDateString();else delete target.archivedAt;target.updated=localDateString();if(writePatients(records))renderPatients()});
 host.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("Bu hasta dosyasını ve seans kayıtlarını bu cihazdan kalıcı olarak silmek istiyor musun?")){if(writePatients(readPatients().filter(p=>p.id!==b.dataset.delete))){renderPatients();$("#patientdetail").innerHTML=""}}});
}
$("#patientfilter")?.addEventListener("change",renderPatients);
$("#patientsearch")?.addEventListener("input",renderPatients);

function goalRows(p){return (p.goals||[]).map((g,i)=>{const base=Number(g.baseline),target=Number(g.target),current=Number(g.current);const valid=[g.baseline,g.target,g.current].every(v=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v)))&&target!==base;const direction=g.direction||"increase";const raw=valid?(direction==="decrease"?(base-current)/(base-target):(current-base)/(target-base))*100:null;const pct=raw===null?null:Math.max(0,Math.min(100,raw));const currentValue=g.current!==''&&g.current!==null&&g.current!==undefined?g.current:g.baseline;return `<div class="goal-row"><div><b>${esc(g.name)}</b><small>Başlangıç: ${esc(g.baseline)} ${esc(g.unit)} · Hedef: ${esc(g.target)} ${esc(g.unit)} · ${direction==="decrease"?"Azalması hedefleniyor":"Artması hedefleniyor"}</small></div><div class="goal-current">Güncel: <b>${esc(currentValue)} ${esc(g.unit)}</b>${pct===null?'<small>İlerleme yüzdesi hesaplanmadı</small>':`<div class="progress-track"><span style="width:${pct.toFixed(0)}%"></span></div><small>%${pct.toFixed(0)} hedefe ilerleme</small>`}</div><button type="button" class="goal-edit" data-goal="${i}">Güncelle</button></div>`}).join('')||'<p>Henüz ölçülebilir hedef tanımlanmamış.</p>'}
function assessmentSummary(p){const bits=[];if(p.diagnosis)bits.push(`Tanı/cerrahi: ${p.diagnosis}.`);if(p.history)bits.push(`Öykü: ${p.history}`);if(p.objective)bits.push(`Objektif bulgular: ${p.objective}`);if(p.measures)bits.push(`Başlangıç ölçümleri: ${p.measures}`);if(p.mainGoal)bits.push(`Öncelikli hedef: ${p.mainGoal}.`);if(p.precautions)bits.push(`Önlemler: ${p.precautions}`);if(p.plan)bits.push(`Başlangıç planı: ${p.plan}`);return bits.join(' ')}
const localDateString=()=>{const d=new Date(),y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");return `${y}-${m}-${day}`};
function printPatientReport(id){
 const p=readPatients().find(x=>x.id===id);if(!p)return;
 const win=window.open("","_blank");
 if(!win){alert("Rapor penceresi açılamadı. Tarayıcıda açılır pencere izni verip tekrar dene.");return;}
 const goals=(p.goals||[]).map(g=>`<tr><td>${esc(g.name)}</td><td>${esc(g.baseline??"—")} ${esc(g.unit||"")}</td><td>${esc(g.current??"—")} ${esc(g.unit||"")}</td><td>${esc(g.target??"—")} ${esc(g.unit||"")}</td><td>${g.direction==="decrease"?"Azalması":"Artması"}</td></tr>`).join("")||'<tr><td colspan="5">Hedef kaydı yok.</td></tr>';
 const sessions=(p.sessions||[]).map((x,i)=>({...x,_i:i})).sort((a,b)=>String(a.date||"").localeCompare(String(b.date||""))||a._i-b._i).map(x=>`<article class="session"><h3>Seans · ${esc(x.date||"Tarih yok")} <small>RPE: ${esc(x.rpe??"—")}</small></h3><p><b>Öznel yanıt:</b> ${esc(x.subjective||"—")}</p><p><b>Müdahale ve doz:</b> ${esc(x.intervention||"—")}</p><p><b>Seans yanıtı:</b> ${esc(x.response||"—")}</p><p><b>Ölçüm:</b> ${esc(x.metricName||"—")} ${esc(x.metricValue??"")} ${esc(x.metricUnit||"")}</p><p><b>Sonraki plan:</b> ${esc(x.nextPlan||"—")}</p></article>`).join("")||'<p>Henüz seans kaydı yok.</p>';
 const report=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hasta Klinik Raporu - ${esc(p.code)}</title><style>
 *{box-sizing:border-box}body{font:14px/1.55 Arial,sans-serif;color:#18231d;max-width:900px;margin:32px auto;padding:0 24px}h1{font-size:25px;margin:4px 0}h2{font-size:18px;border-bottom:1px solid #cbd5ce;padding-bottom:6px;margin:26px 0 10px}h3{font-size:15px;margin:0 0 8px}p{margin:6px 0}.muted,small{color:#58665d}.toolbar{display:flex;gap:10px;margin:0 0 24px}.toolbar button{border:0;border-radius:8px;padding:11px 16px;background:#244d3b;color:white;font-weight:700}.toolbar button:last-child{background:#e8eee9;color:#244d3b}.meta{color:#58665d;font-size:12px;text-transform:uppercase;letter-spacing:.06em}.box{background:#f4f7f4;border:1px solid #dce5de;padding:12px;border-radius:8px;margin:12px 0}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #d6ded8;padding:8px;text-align:left;vertical-align:top}th{background:#f0f4f1}.session{border:1px solid #d6ded8;border-radius:8px;padding:12px;margin:10px 0;break-inside:avoid}.session h3 small{font-weight:400;margin-left:8px}.footer{margin-top:28px;padding-top:10px;border-top:1px solid #ddd;font-size:11px;color:#58665d}@media print{body{margin:0 auto;padding:0 8mm}.toolbar{display:none}h2{break-after:avoid}.session{break-inside:avoid}a{color:inherit;text-decoration:none}}@page{size:A4;margin:14mm}
 </style></head><body><div class="toolbar"><button onclick="window.print()">Yazdır / PDF olarak kaydet</button><button onclick="window.close()">Kapat</button></div><div class="meta">Physio Companion · Klinik hasta raporu</div><h1>${esc(p.code)}</h1><p class="muted">Rapor oluşturulma tarihi: ${esc(localDateString())}</p><div class="box"><p><b>Değerlendirme tarihi:</b> ${esc(p.date||"—")}</p><p><b>Yaş:</b> ${esc(p.age||"—")}</p><p><b>Tanı / cerrahi / taraf:</b> ${esc(p.diagnosis||"—")}</p><p><b>Durum:</b> ${esc(p.status||"Takipte")}</p></div><h2>Öykü ve değerlendirme</h2><p><b>Öykü / semptom davranışı:</b> ${esc(p.history||"—")}</p><p><b>Objektif bulgular:</b> ${esc(p.objective||"—")}</p><p><b>Başlangıç ölçümleri:</b> ${esc(p.measures||"—")}</p><p><b>Önlemler / cerrahi kısıtlar:</b> ${esc(p.precautions||"—")}</p><p><b>Başlangıç planı:</b> ${esc(p.plan||"—")}</p><h2>Hedef takibi</h2><table><thead><tr><th>Hedef</th><th>Başlangıç</th><th>Güncel</th><th>Hedef değer</th><th>Yön</th></tr></thead><tbody>${goals}</tbody></table><h2>Seans geçmişi (${(p.sessions||[]).length})</h2>${sessions}<div class="footer">Bu rapor, bu tarayıcıda tutulan kullanıcı girişlerinden oluşturulmuştur. Otomatik tanı veya klinik karar içermez. Gizlilik için yalnızca hasta kodu/rumuz kullanın; paylaşmadan önce rapor içeriğini kontrol edin.</div></body></html>`;
 win.document.open();win.document.write(report);win.document.close();
}
function openPatient(id){const p=readPatients().find(x=>x.id===id);if(!p)return;const d=$("#patientdetail"),sessions=(p.sessions||[]).map((s,i)=>({...s,_order:i})).sort((a,b)=>String(a.date||"").localeCompare(String(b.date||""))||a._order-b._order),last=sessions[sessions.length-1],prev=sessions[sessions.length-2];
 const normMetric=s=>String(s?.metricName||"").trim().toLocaleLowerCase("tr"),normUnit=s=>String(s?.metricUnit||"").trim().toLocaleLowerCase("tr");
 const sameMetric=last&&prev&&normMetric(last)&&normMetric(last)===normMetric(prev)&&normUnit(last)===normUnit(prev);
 const numericComparable=s=>s&&s.metricValue!==""&&s.metricValue!==null&&s.metricValue!==undefined&&Number.isFinite(Number(s.metricValue));
 const metricComparison=sameMetric&&numericComparable(last)&&numericComparable(prev);
 const delta=last&&prev?`<div class="comparison"><b>Son iki seansın karşılaştırması (tarihe göre)</b><p>Tarih: ${esc(prev.date||'—')} → ${esc(last.date||'—')} · RPE: ${esc(prev.rpe??'—')} → ${esc(last.rpe??'—')}</p><p><b>Öznel yanıt:</b> ${esc(prev.subjective||'—')} → ${esc(last.subjective||'—')}</p><p><b>Objektif yanıt:</b> ${esc(prev.response||'—')} → ${esc(last.response||'—')}</p>${metricComparison?`<p><b>Aynı ölçüm (${esc(last.metricName)}):</b> ${esc(prev.metricValue)} ${esc(prev.metricUnit||'')} → ${esc(last.metricValue)} ${esc(last.metricUnit||'')} <small>(değişim: ${(Number(last.metricValue)-Number(prev.metricValue)).toLocaleString('tr-TR')})</small></p>`:last.metricName?`<p><b>Son ölçüm:</b> ${esc(last.metricName)} ${esc(last.metricValue??'—')} ${esc(last.metricUnit||'')}. Önceki seans aynı ölçüm adını, birimini ve sayısal değeri içermediğinden sayısal karşılaştırma yapılmadı.</p>`:''}</div>`:'<p class="evidence-note">Seans karşılaştırması için en az iki seans kaydı gerekir.</p>';
 d.innerHTML=`<article class="patient-sheet"><div class="patient-report-action"><button type="button" class="secondary-btn" id="printPatientReport">Raporu yazdır / PDF kaydet</button></div><div class="meta">HASTA DEĞERLENDİRME DOSYASI</div><h3>${esc(p.code)}</h3><p><b>Tanı / cerrahi:</b> ${esc(p.diagnosis||'—')} · <b>Tarih:</b> ${esc(p.date)}</p><section class="summary-box"><h4>Otomatik klinik değerlendirme özeti</h4><p>${esc(assessmentSummary(p)||'Henüz değerlendirme bilgisi girilmemiş.')}</p><small>Bu özet girilen verileri bir araya getirir; tanı koymaz veya klinik karar üretmez.</small></section><h4>Ölçülebilir hedefler</h4><div class="goal-list">${goalRows(p)}</div><p><b>Öykü ve irritabilite:</b> ${esc(p.history||'—')}</p><p><b>Objektif bulgular:</b> ${esc(p.objective||'—')}</p><p><b>Ölçümler:</b> ${esc(p.measures||'—')}</p><p><b>Önlemler / cerrahi kısıtlar:</b> ${esc(p.precautions||'—')}</p><p><b>Plan:</b> ${esc(p.plan||'—')}</p><h4>Yeni seans kaydı</h4><form id="sessionform" class="patient-form"><input type="hidden" name="patientId" value="${esc(p.id)}">${field('Seans tarihi','sessionDate','','date')}${field('RPE (0–10)','rpe','Örn. 5','number')}${area('Öznel yanıt / ağrı / 24 saat yanıtı','subjective','Hastanın bildirdiği değişiklikler…')}${area('Uygulanan müdahale ve doz','intervention','Egzersiz, set/tekrar, süre, yük…')}${area('Seans içi yanıt / objektif değişim','response','Semptom, efüzyon, ROM, kuvvet, fonksiyon…')}${field('Takip edilen ölçüm adı','metricName','Örn. diz fleksiyonu / HHD')}${field('Ölçüm değeri','metricValue','Örn. 118','number')}${field('Birim','metricUnit','Örn. derece / kg / sn')}${area('Sonraki seans planı','nextPlan','Progresyon, regresyon veya yeniden değerlendirme…')}<button class="primary-btn" type="submit">Seansı kaydet</button></form><h4>Önceki seansla karşılaştırma</h4>${delta}<h4>Seans geçmişi (${sessions.length})</h4>${sessions.slice().reverse().map(s=>`<div class="session-row"><b>${esc(s.date)} · RPE ${esc(s.rpe??'—')}</b><p><b>Öznel:</b> ${esc(s.subjective||'—')}</p><p><b>Müdahale:</b> ${esc(s.intervention||'—')}</p><p><b>Yanıt:</b> ${esc(s.response||'—')}</p>${s.metricName?`<p><b>Ölçüm:</b> ${esc(s.metricName)} ${esc(s.metricValue??'—')} ${esc(s.metricUnit||'')}</p>`:''}<p><b>Plan:</b> ${esc(s.nextPlan||'—')}</p><div class="session-actions"><button type="button" class="session-edit" data-session-edit="${s._order}">Seansı düzenle</button><button type="button" class="session-delete" data-session-delete="${s._order}">Seansı sil</button></div></div>`).join('')||'<p>Henüz seans kaydı yok.</p>'}</article>`;
 d.querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.goal),g=p.goals[i],v=prompt(`${g.name} için güncel değer (${g.unit})`,(g.current!==''&&g.current!==null&&g.current!==undefined?g.current:g.baseline));if(v===null||v.trim()===''||!Number.isFinite(Number(v)))return;const rows=readPatients(),t=rows.find(x=>x.id===id);t.goals[i].current=v.trim();t.updated=localDateString();if(writePatients(rows)){renderPatients();openPatient(id)}});
 $("#printPatientReport")?.addEventListener("click",()=>printPatientReport(id));
 const f=$("#sessionform");f.insertAdjacentHTML("beforeend",'<input type="hidden" name="editingSessionIndex" value=""><button type="button" class="secondary-btn" id="cancelSessionEdit" hidden>Düzenlemeyi iptal et</button>');f.sessionDate.value=localDateString();f.querySelector('[name="rpe"]').min="0";f.querySelector('[name="rpe"]').max="10";f.querySelector('[name="rpe"]').step="1";
 const resetSessionForm=()=>{f.reset();f.sessionDate.value=localDateString();f.querySelector('[name="editingSessionIndex"]').value="";f.querySelector('[type="submit"]').textContent="Seansı kaydet";f.querySelector('#cancelSessionEdit').hidden=true};
 f.querySelector('#cancelSessionEdit').onclick=resetSessionForm;
 d.querySelectorAll('[data-session-edit]').forEach(b=>b.onclick=()=>{const index=Number(b.dataset.sessionEdit),s=p.sessions[index];if(!s)return;for(const key of ['date','rpe','subjective','intervention','response','metricName','metricValue','metricUnit','nextPlan']){const input=f.elements[key==='date'?'sessionDate':key];if(input)input.value=s[key]??''}f.elements.editingSessionIndex.value=String(index);f.querySelector('[type="submit"]').textContent="Seans değişikliklerini kaydet";f.querySelector('#cancelSessionEdit').hidden=false;f.scrollIntoView({behavior:'smooth',block:'center'});f.elements.sessionDate.focus()});
 d.querySelectorAll('[data-session-delete]').forEach(b=>b.onclick=()=>{const index=Number(b.dataset.sessionDelete);if(!Number.isInteger(index)||!confirm("Bu seans kaydını kalıcı olarak silmek istiyor musun?"))return;const rows=readPatients(),target=rows.find(x=>x.id===id);if(!target||!target.sessions[index])return;target.sessions.splice(index,1);target.updated=localDateString();if(writePatients(rows)){renderPatients();openPatient(id)}});
 f.onsubmit=e=>{e.preventDefault();const fd=new FormData(f),rpe=String(fd.get('rpe')||'');if(rpe!==''&&(!Number.isFinite(Number(rpe))||Number(rpe)<0||Number(rpe)>10)){alert("RPE değeri 0–10 arasında olmalı.");return}const rows=readPatients(),target=rows.find(x=>x.id===id);if(!target)return;const session={date:fd.get('sessionDate'),rpe:fd.get('rpe'),subjective:fd.get('subjective'),intervention:fd.get('intervention'),response:fd.get('response'),metricName:fd.get('metricName'),metricValue:fd.get('metricValue'),metricUnit:fd.get('metricUnit'),nextPlan:fd.get('nextPlan')};const editIndex=fd.get('editingSessionIndex');if(editIndex!==''){const index=Number(editIndex);if(!Number.isInteger(index)||!target.sessions[index]){alert("Düzenlenecek seans bulunamadı. Dosyayı yenileyip tekrar dene.");return}target.sessions[index]=session}else target.sessions.push(session);if(fd.get('metricName')&&fd.get('metricValue')){const enteredName=String(fd.get('metricName')||'').trim().toLocaleLowerCase('tr'),enteredUnit=String(fd.get('metricUnit')||'').trim().toLocaleLowerCase('tr');const g=(target.goals||[]).find(x=>String(x.name||'').trim().toLocaleLowerCase('tr')===enteredName&&String(x.unit||'').trim().toLocaleLowerCase('tr')===enteredUnit);if(g)g.current=fd.get('metricValue')}target.updated=localDateString();if(writePatients(rows)){renderPatients();openPatient(id)}};
}
const pf=$("#patientform");
if(pf){pf.innerHTML=`${field("Hasta kodu / rumuz (kimlik bilgisi girmeyin)","code","Örn. ORT-024")}${field("Değerlendirme tarihi","date","","date")}${field("Yaş (isteğe bağlı)","age","Örn. 42","number")}${field("Tanı / cerrahi / taraf","diagnosis","Örn. ACLR sağ diz")}${area("Öykü, semptom davranışı ve irritabilite","history","Başlangıç, mekanizma, semptom, 24 saat yanıtı…")}${area("Objektif değerlendirme","objective","ROM, kuvvet, ödem, özel testler, fonksiyon…")}${area("Ölçümler ve başlangıç değerleri","measures","Örn. ROM, HHD, PROM, TUG, hop…")}${field("Öncelikli fonksiyonel hedef","mainGoal","Örn. merdiven inişinde kontrol")}${area("Diğer hedefler","otherGoals","Kısa ve ölçülebilir hedefler…")}${field("Hedef 1 adı","goal1Name","Örn. diz fleksiyonu")}${field("Başlangıç değeri","goal1Base","Örn. 90","number")}${field("Hedef değer","goal1Target","Örn. 120","number")}${field("Birim","goal1Unit","Örn. derece")}${directionField("goal1Direction")}${field("Hedef 2 adı","goal2Name","Örn. tek ayak denge")}${field("Başlangıç değeri","goal2Base","Örn. 10","number")}${field("Hedef değer","goal2Target","Örn. 30","number")}${field("Birim","goal2Unit","Örn. sn")}${directionField("goal2Direction")}${field("Hedef 3 adı","goal3Name","Örn. quadriceps kuvveti")}${field("Başlangıç değeri","goal3Base","Örn. 12","number")}${field("Hedef değer","goal3Target","Örn. 20","number")}${field("Birim","goal3Unit","Örn. kg")}${directionField("goal3Direction")}${area("Cerrahi kısıtlar, önlemler ve kırmızı bayraklar","precautions","Ameliyat notu, WB/ROM sınırı, riskler…")}${area("Başlangıç tedavi planı","plan","Müdahale, dozlama ve yeniden değerlendirme zamanı…")}<button class="primary-btn" type="submit">Hasta dosyasını oluştur</button>`;pf.querySelector('[name="date"]').value=localDateString();pf.onsubmit=e=>{e.preventDefault();const fd=new FormData(pf),code=String(fd.get("code")||"").trim();if(!code){alert("Lütfen hasta kodu veya rumuz gir.");return}const rows=readPatients();if(rows.some(p=>p.code.toLocaleLowerCase("tr")===code.toLocaleLowerCase("tr"))){alert("Bu hasta kodu zaten kayıtlı. Farklı bir rumuz kullan.");return}const p={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),code,date:fd.get("date"),age:fd.get("age"),diagnosis:fd.get("diagnosis"),history:fd.get("history"),objective:fd.get("objective"),measures:fd.get("measures"),mainGoal:fd.get("mainGoal"),otherGoals:fd.get("otherGoals"),goals:[1,2,3].map(i=>({name:String(fd.get(`goal${i}Name`)||"").trim(),baseline:fd.get(`goal${i}Base`)||"",target:fd.get(`goal${i}Target`)||"",current:fd.get(`goal${i}Base`)||"",unit:String(fd.get(`goal${i}Unit`)||"").trim(),direction:fd.get(`goal${i}Direction`)==="decrease"?"decrease":"increase"})).filter(g=>g.name),precautions:fd.get("precautions"),plan:fd.get("plan"),sessions:[],updated:localDateString()};rows.push(p);if(!writePatients(rows))return;pf.reset();pf.querySelector('[name="date"]').value=localDateString();renderPatients();openPatient(p.id)}};
$("#exportpatients")?.addEventListener("click",()=>{const blob=new Blob([JSON.stringify(readPatients(),null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="physio-companion-hasta-kayitlari.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
// Restore a local backup without overwriting records already on this device.
$("#importpatients")?.addEventListener("click",()=>$("#importpatientfile")?.click());
$("#importpatientfile")?.addEventListener("change",async e=>{
  const file=e.target.files?.[0]; e.target.value=""; if(!file)return;
  if(file.size>5*1024*1024){alert("Yedek dosyası 5 MB sınırını aşıyor.");return;}
  let payload;
  try{payload=JSON.parse(await file.text())}catch{alert("Dosya geçerli bir JSON değil.");return;}
  const incoming=Array.isArray(payload)?payload:payload?.patients;
  if(!Array.isArray(incoming)||incoming.length>1000){alert("Yedek biçimi tanınmadı. Hasta kayıtları bir JSON dizisi veya { patients: [...] } olmalı (en fazla 1000 kayıt).");return;}
  const valid=incoming.filter(p=>p&&typeof p==="object"&&!Array.isArray(p)&&typeof p.code==="string"&&p.code.trim()&&typeof p.id==="string"&&Array.isArray(p.sessions||[])&&Array.isArray(p.goals||[]));
  const current=readPatients(),known=new Set(current.flatMap(p=>[String(p.id||""),String(p.code||"").trim().toLocaleLowerCase("tr")]).filter(Boolean));
  const unique=valid.filter(p=>{const id=String(p.id),code=String(p.code).trim().toLocaleLowerCase("tr");if(known.has(id)||known.has(code))return false;known.add(id);known.add(code);return true;});
  const skipped=incoming.length-valid.length+valid.length-unique.length;
  if(!unique.length){alert(`İçe aktarılacak yeni kayıt bulunamadı. ${skipped} kayıt biçim hatası veya mevcut kayıtla çakışma nedeniyle atlandı.`);return;}
  const ok=confirm(`${unique.length} yeni hasta dosyası eklenecek. ${skipped} kayıt geçersiz veya aynı kod/ID ile mevcut olduğu için atlanacak. Mevcut kayıtların üzerine yazılmayacak. Devam edilsin mi?`);
  if(!ok)return;
  if(writePatients([...current,...unique])){renderPatients();alert(`${unique.length} kayıt içe aktarıldı. ${skipped} kayıt atlandı.`)}
});
$("#clearpatients")?.addEventListener("click",()=>{if(confirm("Bu cihazdaki tüm hasta dosyaları ve seans kayıtları kalıcı olarak silinsin mi?")){if(writePatients([])){renderPatients();$("#patientdetail").innerHTML=""}}});
renderPatients();
