"use strict";
/* ============================================================
   Rádio Tabapuã FM — site v28 (tudo funcional, sem backend)
   ENDEREÇO OFICIAL DO STREAMING:
   Quando o servidor estiver no ar, cole aqui o endereço público
   do áudio (ex.: "https://servidor:8000/radio.mp3") e o player
   passa a tocar direto para todo mundo. Vazio = "em breve".
   NUNCA coloque senha aqui: endereço de ouvinte não leva senha.
   Quem já tem o endereço pode colar no próprio player; fica
   salvo só no navegador da pessoa (localStorage).
   ============================================================ */
var STREAM_URL = "";

/* Número oficial de WhatsApp da rádio para pedidos.
   Vazio = ainda não existe; o site monta o pedido e oferece
   copiar/compartilhar, sem inventar número. Quando existir,
   preencha só os dígitos com DDI+DDD, ex.: "5562999999999". */
var WHATSAPP_RADIO = "";

var GRADE_SEMANA = [
  {start:0,  end:4,  period:"madrugada", name:"Madrugada Modão",        desc:"Modão tranquilo para quem trabalha, viaja ou não consegue dormir.", tags:["Modão","Romântico"]},
  {start:4,  end:7,  period:"manha",     name:"Café com Viola",         desc:"Café passado, viola caipira e o sertanejo de raiz para começar a lida.", tags:["Raiz","Viola"]},
  {start:7,  end:9,  period:"manha",     name:"Bom Dia Tabapuã",        desc:"Hora certa, avisos da comunidade, painel do agro e a primeira moda do dia.", tags:["Hora certa","Agro"]},
  {start:9,  end:12, period:"manha",     name:"Sucessos da Manhã",      desc:"Os sucessos sertanejos, recados e os aniversariantes do dia.", tags:["Sucessos","Recados"]},
  {start:12, end:13, period:"tarde",     name:"Almoço com Moda Boa",    desc:"Os clássicos que todo mundo conhece e canta junto no almoço.", tags:["Clássicos","Família"]},
  {start:13, end:16, period:"tarde",     name:"Tarde Animada",          desc:"Companhia animada para a estrada, o trator, a oficina e a lida da tarde.", tags:["Mais pedidas","Universitário"]},
  {start:16, end:19, period:"tarde",     name:"Volta pra Casa",         desc:"O fim de tarde com o coração apertado e a moda certa para voltar.", tags:["Romântico","Saudade"]},
  {start:19, end:22, period:"noite",     name:"Boteco Sertanejo",       desc:"Moda de boteco, viola e sertanejo de raiz, sem pressa nenhuma.", tags:["Boteco","Viola"]},
  {start:22, end:24, period:"noite",     name:"Coração Sertanejo",      desc:"Declarações, dedicatórias e os românticos da noite.", tags:["Dedicatórias","Romântico"]}
];
var GRADE_FDS = [
  {start:0,  end:5,  period:"madrugada", name:"Madrugada Modão",          desc:"Modão tranquilo para a madrugada do fim de semana.", tags:["Modão","Romântico"]},
  {start:5,  end:9,  period:"manha",     name:"Manhã de Viola",           desc:"Café sem pressa, viola caipira e moda de raiz.", tags:["Raiz","Viola"]},
  {start:9,  end:12, period:"manha",     name:"Sucessos do Fim de Semana",desc:"Os sucessos que o povo pede, com recados e aniversariantes.", tags:["Sucessos","Recados"]},
  {start:12, end:14, period:"tarde",     name:"Almoço em Família",        desc:"Clássicos para o almoço de sábado e domingo com a família toda.", tags:["Clássicos","Família"]},
  {start:14, end:18, period:"tarde",     name:"Tarde de Modão",           desc:"Modão atrás de modão para acompanhar o descanso e a visita.", tags:["Modão","Mais pedidas"]},
  {start:18, end:21, period:"noite",     name:"Boteco Sertanejo",         desc:"O boteco da Tabapuã: viola, raiz e moda que todo mundo canta.", tags:["Boteco","Viola"]},
  {start:21, end:24, period:"noite",     name:"Coração Sertanejo",        desc:"Declarações, dedicatórias e os românticos da noite.", tags:["Dedicatórias","Romântico"]}
];
var TOP_SONGS = [
  ["Evidências","Chitãozinho & Xororó"],["Fio de Cabelo","Chitãozinho & Xororó"],
  ["Boate Azul","Bruno & Marrone"],["Pense em Mim","Leandro & Leonardo"],
  ["Dormi na Praça","Bruno & Marrone"],["Tocando em Frente","Almir Sater"],
  ["Chalana","Almir Sater"],["Majestade, o Sabiá","Roberta Miranda"],
  ["Entre Tapas e Beijos","Leandro & Leonardo"],["Romaria","Renato Teixeira"]
];

/* ---------- utilidades ---------- */
function $(id){return document.getElementById(id)}
function pad(n){return String(n).padStart(2,"0")}
function fmtHour(h){return pad(h%24)+"h"}
function store(key,value){
  try{
    if(value===undefined){var v=localStorage.getItem("tabapua.v28."+key);return v?JSON.parse(v):null}
    if(value===null){localStorage.removeItem("tabapua.v28."+key);return null}
    localStorage.setItem("tabapua.v28."+key,JSON.stringify(value));return value;
  }catch(e){return null}
}
var toastTimer=null;
function toast(text){
  var t=$("toast");t.textContent=text;t.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("show")},3400);
}
function copyText(text,okMsg,msgEl){
  function done(){toast(okMsg);if(msgEl){msgEl.textContent=okMsg;msgEl.className="msg ok"}}
  function fallback(){
    var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");done()}
    catch(e){if(msgEl){msgEl.textContent="Não consegui copiar automaticamente. Selecione o texto e copie na mão.";msgEl.className="msg error"}}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,fallback)}
  else fallback();
}
function shareText(title,text,okMsg,msgEl){
  if(navigator.share){
    navigator.share({title:title,text:text}).then(function(){toast(okMsg)},
      function(err){if(err&&err.name!=="AbortError")copyText(text,okMsg+" (copiado)",msgEl)});
  }else copyText(text,okMsg+" (copiado para você colar onde quiser)",msgEl);
}
function speak(text,fallbackEl){
  if(!("speechSynthesis" in window)){
    if(fallbackEl){fallbackEl.textContent="Este aparelho não tem voz de leitura. Mas o texto está pronto para copiar.";fallbackEl.className="msg error"}
    else toast(text);
    return;
  }
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);u.lang="pt-BR";u.rate=0.96;
  var voices=speechSynthesis.getVoices().filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf("pt")===0});
  if(voices.length)u.voice=voices[0];
  speechSynthesis.speak(u);
}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}

/* ---------- relógio + grade automática ---------- */
var gradeMode="auto", gradeFilter="todos";
function isWeekend(d){var day=d.getDay();return day===0||day===6}
function activeGrade(d){
  if(gradeMode==="semana")return GRADE_SEMANA;
  if(gradeMode==="fds")return GRADE_FDS;
  return isWeekend(d)?GRADE_FDS:GRADE_SEMANA;
}
function todayGrade(d){return isWeekend(d)?GRADE_FDS:GRADE_SEMANA}
function programIndex(grade,now){
  var h=now.getHours()+now.getMinutes()/60;
  for(var i=0;i<grade.length;i++){if(h>=grade[i].start&&h<grade[i].end)return i}
  return 0;
}
function renderSchedule(){
  var now=new Date(),grade=todayGrade(now),idx=programIndex(grade,now);
  var cur=grade[idx],nxt=grade[(idx+1)%grade.length],aft=grade[(idx+2)%grade.length];
  var cards=[{when:"Agora na grade",p:cur,cls:"now-card current"},
             {when:"A seguir",p:nxt,cls:"now-card"},
             {when:"Depois",p:aft,cls:"now-card"}];
  $("nowStrip").innerHTML=cards.map(function(c){
    return '<div class="'+c.cls+'"><span class="when">'+c.when+'</span><h3>'+esc(c.p.name)+'</h3><p>'+esc(c.p.desc)+'</p><div class="time">'+fmtHour(c.p.start)+' – '+fmtHour(c.p.end)+'</div></div>';
  }).join("");
  $("gradeKindNote").textContent=isWeekend(now)
    ?"Hoje é fim de semana: vale a grade de sábado e domingo."
    :"Hoje é dia de semana: vale a grade de segunda a sexta.";
  var total=(cur.end-cur.start)*60,done=(now.getHours()-cur.start)*60+now.getMinutes();
  var pct=Math.max(0,Math.min(100,Math.round(done/total*100)));
  $("programProgress").style.width=pct+"%";
  var left=total-done;
  $("progressLeft").textContent=cur.name+" ("+fmtHour(cur.start)+" – "+fmtHour(cur.end)+") · faltam "+
    (left>=60?Math.floor(left/60)+"h"+(left%60?pad(left%60):""):left+" min")+
    " · a seguir: "+nxt.name+" às "+fmtHour(nxt.start)+".";
  renderGrade();
  renderHosts();
  return cur;
}
function renderGrade(){
  var now=new Date(),grade=activeGrade(now);
  var isToday=(gradeMode==="auto")||(gradeMode==="fds")===isWeekend(now);
  var idx=isToday?programIndex(grade,now):-1;
  $("gradeGrid").innerHTML=grade.map(function(p,i){
    if(gradeFilter!=="todos"&&p.period!==gradeFilter)return "";
    return '<article class="program'+(i===idx?" current":"")+'">'
      +'<div class="ptime"><b>'+fmtHour(p.start)+'</b><span>até '+fmtHour(p.end)+'</span></div>'
      +'<div><h3>'+esc(p.name)+'</h3><p>'+esc(p.desc)+'</p><div class="tags">'
      +(i===idx?'<span class="tag now-tag">Agora</span>':"")
      +p.tags.map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join("")
      +'</div></div></article>';
  }).join("")||'<p class="muted">Nenhum programa neste período.</p>';
}
function renderHosts(){
  var grade=activeGrade(new Date());
  $("hostGrid").innerHTML=grade.map(function(pg){
    var initials=pg.name.split(" ").filter(function(w){return w.length>2}).slice(0,2)
      .map(function(w){return w[0]}).join("").toUpperCase();
    return '<article class="card"><div class="host-avatar" aria-hidden="true">'+esc(initials)+'</div>'
      +'<h3>'+esc(pg.name)+'</h3><p class="muted">Locutor(a) a confirmar · '+fmtHour(pg.start)+' – '+fmtHour(pg.end)+'</p>'
      +'<p>'+esc(pg.desc)+'</p><div class="tags">'
      +pg.tags.map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join("")
      +'</div><div class="card-actions"><button class="btn ghost small" type="button" data-host-program="'
      +esc(pg.name)+' ('+fmtHour(pg.start)+'–'+fmtHour(pg.end)+')">Pedir música nesse programa</button></div></article>';
  }).join("");
  var sel=$("pedidoHorario"),current=sel.value;
  var all=GRADE_SEMANA.concat(GRADE_FDS.filter(function(p){
    return !GRADE_SEMANA.some(function(s){return s.name===p.name})}));
  sel.innerHTML='<option value="">Qualquer horário</option>'+all.map(function(p){
    var v=p.name+" ("+fmtHour(p.start)+"–"+fmtHour(p.end)+")";
    return '<option value="'+esc(v)+'">'+esc(v)+'</option>'}).join("");
  if(current)sel.value=current;
}
document.querySelectorAll(".filter-btn").forEach(function(btn){
  btn.addEventListener("click",function(){
    document.querySelectorAll(".filter-btn").forEach(function(b){b.setAttribute("aria-pressed","false")});
    btn.setAttribute("aria-pressed","true");gradeFilter=btn.getAttribute("data-filter");renderGrade();
  });
});
document.querySelectorAll(".grade-kind").forEach(function(btn){
  btn.addEventListener("click",function(){
    document.querySelectorAll(".grade-kind").forEach(function(b){b.setAttribute("aria-pressed","false")});
    btn.setAttribute("aria-pressed","true");gradeMode=btn.getAttribute("data-kind");
    renderGrade();renderHosts();
  });
});
$("hostGrid").addEventListener("click",function(e){
  var btn=e.target.closest("[data-host-program]");if(!btn)return;
  $("pedidoHorario").value=btn.getAttribute("data-host-program");
  document.getElementById("pedidos").scrollIntoView({behavior:"smooth"});
  toast("Programa escolhido no seu pedido: "+btn.getAttribute("data-host-program"));
});
function tickClock(){
  var now=new Date();
  $("clock").textContent=pad(now.getHours())+":"+pad(now.getMinutes());
  $("dateLine").textContent=now.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
  $("horaClock").textContent=pad(now.getHours())+":"+pad(now.getMinutes())+":"+pad(now.getSeconds());
  $("horaText").textContent="Hora certa Tabapuã: "+horaFalada(now)+".";
  var left=60-now.getMinutes();
  $("nextHourText").textContent="Faltam "+left+(left===1?" minuto":" minutos")+" para a próxima hora certa.";
}
function horaFalada(d){
  var h=d.getHours(),m=d.getMinutes();
  var hh=(h===0?"meia-noite":h===12?"meio-dia":h+(h===1?" hora":" horas"));
  if(m===0)return hh+" em ponto";
  return hh+" e "+m+(m===1?" minuto":" minutos");
}
$("speakHourBtn").addEventListener("click",function(){
  speak("Hora certa Tabapuã: "+horaFalada(new Date())+".");
});
var lastProgramName="";
function minuteTick(){
  tickClock();
  var cur=renderSchedule();
  if(cur.name!==lastProgramName){lastProgramName=cur.name;playerProgramChanged(cur)}
}

/* ---------- player de verdade ---------- */
var audio=$("radioAudio"),playBtn=$("playBtn"),miniPlayBtn=$("miniPlayBtn");
var savedStream=store("streamUrl")||"";
var currentUrl=STREAM_URL||savedStream||"";
var usingSaved=!STREAM_URL&&!!savedStream;
var state=currentUrl?"ready":"offline"; /* offline|ready|connecting|playing|paused|error */
var wantPlaying=false,reconnects=0,reconnectTimer=null,sleepTimer=null,stallTimer=null;

var eq=$("eq");
for(var i=0;i<28;i++)eq.appendChild(document.createElement("span"));
var eqBars=eq.children;
function eqTick(){
  for(var j=0;j<eqBars.length;j++){
    eqBars[j].style.height=(state==="playing"?18+Math.random()*78:12+Math.random()*10)+"%";
  }
}
eqTick();setInterval(eqTick,190);

function setPlayerMsg(t,kind){var m=$("playerMsg");m.textContent=t||"";m.className="player-msg"+(kind?" "+kind:"")}
function playerProgramChanged(cur){
  if(state==="offline"){
    $("nowTitle").textContent="Estreia em preparação";
    $("nowSub").textContent="Na grade de agora: "+cur.name+" ("+fmtHour(cur.start)+" – "+fmtHour(cur.end)+"). Assim que o servidor entrar no ar, é só apertar o play aqui.";
  }else if(state!=="playing"){
    $("nowTitle").textContent=cur.name;
    $("nowSub").textContent="Programa da grade: "+fmtHour(cur.start)+" – "+fmtHour(cur.end)+". Aperte o play para ouvir.";
  }
  if("mediaSession" in navigator){
    try{navigator.mediaSession.metadata=new MediaMetadata({
      title:cur.name,artist:"Rádio Tabapuã FM",album:"A voz do campo",
      artwork:[{src:"icon-512.png",sizes:"512x512",type:"image/png"}]});}catch(e){}
  }
}
function renderPlayer(){
  var has=!!currentUrl,playing=state==="playing",connecting=state==="connecting";
  playBtn.disabled=!has;$("muteBtn").disabled=!has;$("volume").disabled=!has;
  $("playIcon").textContent=playing?"❚❚":"▶";
  $("playLabel").textContent=!has?"Fora do ar por enquanto":
    playing?"Pausar":connecting?"Conectando…":"Ouvir a Tabapuã";
  playBtn.setAttribute("aria-label",playing?"Pausar a rádio":"Tocar a rádio");
  miniPlayBtn.textContent=playing?"❚❚":"▶";
  $("miniPlayer").hidden=!has;
  $("miniStatus").textContent=playing?"Tocando agora":connecting?"Conectando…":
    state==="error"?"Falha de conexão — toque para tentar de novo":"Pronta para tocar";
  var pill=$("statusPill");
  pill.textContent=playing?"Ao vivo":connecting?"Conectando":has?"Pronta para tocar":"Em breve";
  pill.className="pill"+(playing?" live":connecting?" connecting":"");
  $("disc").classList.toggle("spinning",playing);
  $("footerStatus").textContent=playing?"Ao vivo agora":has?"Player pronto para tocar":"Em breve — estreia em preparação";
  $("estreiaNotice").textContent=has
    ?(usingSaved?"Endereço do stream salvo neste navegador: o player já toca de verdade aqui. Na estreia, o endereço oficial vem ligado para todo mundo."
                :"A rádio está com o endereço oficial ligado neste player: aperte o play e ouça.")
    :"Estreia em preparação — o servidor de streaming está sendo ligado. O player ao lado já está pronto para tocar assim que o endereço oficial entrar.";
  $("disconnectBtn").hidden=!usingSaved;
  $("streamSavedInfo").textContent=usingSaved
    ?"Endereço salvo neste navegador. Para trocar, cole outro e salve; para voltar ao “em breve”, remova o endereço salvo."
    :"Nenhum endereço salvo neste navegador ainda.";
  if(playing){
    var grade=todayGrade(new Date()),cur=grade[programIndex(grade,new Date())];
    $("nowTitle").textContent=cur.name;
    $("nowSub").textContent="Tocando agora · programa da grade das "+fmtHour(cur.start)+" às "+fmtHour(cur.end)+".";
  }
}
function stopReconnect(){clearTimeout(reconnectTimer);clearTimeout(stallTimer);reconnects=0}
function play(){
  if(!currentUrl)return;
  wantPlaying=true;state="connecting";renderPlayer();
  setPlayerMsg("Conectando ao servidor da rádio…");
  if(audio.src!==currentUrl)audio.src=currentUrl;
  var p=audio.play();
  if(p&&p.catch)p.catch(function(err){
    if(err&&err.name==="NotAllowedError"){
      state="ready";wantPlaying=false;renderPlayer();
      setPlayerMsg("O navegador pediu um toque para liberar o som. Aperte o play de novo.","error");
    }else scheduleReconnect("Não consegui conectar agora.");
  });
}
function pause(){
  wantPlaying=false;stopReconnect();audio.pause();
  audio.removeAttribute("src");audio.load(); /* stream ao vivo: pausar desconecta, voltar pega o ao vivo */
  state=currentUrl?"paused":"offline";renderPlayer();
  setPlayerMsg("Pausado. Quando voltar, você pega a programação ao vivo, sem atraso.");
}
function togglePlay(){(state==="playing"||state==="connecting")?pause():play()}
playBtn.addEventListener("click",togglePlay);
miniPlayBtn.addEventListener("click",togglePlay);
function scheduleReconnect(reason){
  if(!wantPlaying)return;
  if(reconnects>=5){
    state="error";wantPlaying=false;renderPlayer();
    setPlayerMsg(reason+" Tentei reconectar 5 vezes. Confira sua internet e o endereço do stream, depois aperte o play.","error");
    return;
  }
  reconnects++;
  var wait=Math.min(2000*Math.pow(2,reconnects-1),20000);
  state="connecting";renderPlayer();
  setPlayerMsg(reason+" Reconectando em "+Math.round(wait/1000)+"s (tentativa "+reconnects+" de 5)…","error");
  clearTimeout(reconnectTimer);
  reconnectTimer=setTimeout(function(){
    audio.removeAttribute("src");audio.load();audio.src=currentUrl;
    var p=audio.play();if(p&&p.catch)p.catch(function(){scheduleReconnect("Ainda sem conexão.")});
  },wait);
}
audio.addEventListener("playing",function(){
  state="playing";stopReconnect();renderPlayer();
  setPlayerMsg("No ar! Boa moda para você.");
});
audio.addEventListener("waiting",function(){
  if(!wantPlaying)return;
  state="connecting";renderPlayer();setPlayerMsg("Carregando o som…");
  clearTimeout(stallTimer);
  stallTimer=setTimeout(function(){if(wantPlaying&&state!=="playing")scheduleReconnect("O som travou.")},15000);
});
audio.addEventListener("error",function(){
  if(wantPlaying)scheduleReconnect("O servidor não respondeu.");
});
audio.addEventListener("ended",function(){
  if(wantPlaying)scheduleReconnect("A transmissão caiu.");
});
var savedVolume=store("volume");
if(typeof savedVolume==="number")$("volume").value=savedVolume;
audio.volume=$("volume").value/100;
$("volume").addEventListener("input",function(){
  audio.volume=this.value/100;audio.muted=false;store("volume",Number(this.value));
  $("muteBtn").textContent="Silenciar";$("muteBtn").setAttribute("aria-label","Silenciar");
});
$("muteBtn").addEventListener("click",function(){
  audio.muted=!audio.muted;
  this.textContent=audio.muted?"Ativar o som":"Silenciar";
  this.setAttribute("aria-label",audio.muted?"Ativar o som":"Silenciar");
});
if("mediaSession" in navigator){
  try{
    navigator.mediaSession.setActionHandler("play",play);
    navigator.mediaSession.setActionHandler("pause",pause);
  }catch(e){}
}
$("streamForm").addEventListener("submit",function(e){
  e.preventDefault();
  var v=$("streamUrl").value.trim(),parsed=null;
  if(!v){setPlayerMsg("Cole o endereço do streaming para conectar.","error");$("streamUrl").focus();return}
  try{parsed=new URL(v)}catch(err){}
  if(!parsed||(parsed.protocol!=="http:"&&parsed.protocol!=="https:")){
    setPlayerMsg("Esse endereço não parece válido. Ele começa com http:// ou https://.","error");
    $("streamUrl").focus();return;
  }
  if(location.protocol==="https:"&&parsed.protocol==="http:"){
    setPlayerMsg("Atenção: este site é seguro (https) e o endereço colado é http; o navegador pode bloquear o som. Prefira o endereço https do servidor.","error");
  }
  currentUrl=v;usingSaved=true;store("streamUrl",v);
  state="ready";renderPlayer();play();
  toast("Endereço salvo neste navegador. Conectando…");
});
$("disconnectBtn").addEventListener("click",function(){
  pause();store("streamUrl",null);savedStream="";
  currentUrl=STREAM_URL||"";usingSaved=false;
  state=currentUrl?"ready":"offline";
  $("streamUrl").value="";renderPlayer();minuteTick();
  setPlayerMsg("Endereço removido. O player voltou ao estado de estreia.");
});
/* amei essa moda (salvo) */
var love=store("love")||{loved:false,count:0};
function renderLove(){
  $("loveBtn").classList.toggle("loved",love.loved);
  $("loveBtn").setAttribute("aria-pressed",love.loved?"true":"false");
  $("loveLabel").textContent=love.loved?("Amei! ("+love.count+(love.count===1?" vez":" vezes")+" neste aparelho)"):"Amei essa moda";
}
$("loveBtn").addEventListener("click",function(){
  love.loved=!love.loved;if(love.loved)love.count++;
  store("love",love);renderLove();
  if(love.loved)toast("Recado dado: essa moda é das boas.");
});
renderLove();
/* dormir em */
$("sleepSelect").addEventListener("change",function(){
  clearTimeout(sleepTimer);
  var min=Number(this.value);
  if(!min){toast("Timer de dormir desligado.");return}
  toast("A rádio pausa sozinha em "+(min>=60?(min/60)+" hora(s)":min+" minutos")+". Boa noite!");
  sleepTimer=setTimeout(function(){
    if(state==="playing"||state==="connecting")pause();
    $("sleepSelect").value="0";toast("Boa noite! A Tabapuã pausou para você descansar.");
  },min*60000);
});

/* ---------- acessibilidade persistente ---------- */
var a11y=store("a11y")||{};
var fontLevels=["","lg","xl"];
function applyA11y(){
  if(a11y.font)document.documentElement.dataset.font=a11y.font;
  else delete document.documentElement.dataset.font;
  document.documentElement.classList.toggle("contrast",!!a11y.contrast);
  $("contrastBtn").setAttribute("aria-pressed",a11y.contrast?"true":"false");
  store("a11y",a11y);
}
$("fontUp").addEventListener("click",function(){
  var i=fontLevels.indexOf(a11y.font||"");
  if(i<fontLevels.length-1){a11y.font=fontLevels[i+1];applyA11y();toast("Fonte maior. Fica salva neste aparelho.")}
  else toast("A fonte já está no tamanho maior.");
});
$("fontDown").addEventListener("click",function(){
  var i=fontLevels.indexOf(a11y.font||"");
  if(i>0){a11y.font=fontLevels[i-1];applyA11y();toast("Fonte menor. Fica salva neste aparelho.")}
  else toast("A fonte já está no tamanho normal.");
});
$("contrastBtn").addEventListener("click",function(){
  a11y.contrast=!a11y.contrast;applyA11y();
  toast(a11y.contrast?"Alto contraste ligado e salvo.":"Alto contraste desligado.");
});
applyA11y();

/* ---------- painel do agro (sem número inventado) ---------- */
var QUOTES=[
  {id:"boi",label:"Boi gordo",unit:"por arroba"},
  {id:"bezerro",label:"Bezerro",unit:"por cabeça"},
  {id:"soja",label:"Soja",unit:"por saca de 60 kg"},
  {id:"milho",label:"Milho",unit:"por saca de 60 kg"},
  {id:"leite",label:"Leite",unit:"por litro"},
  {id:"cafe",label:"Café",unit:"por saca"}
];
var WEATHER=[
  {id:"hoje",label:"Hoje na região"},
  {id:"amanha",label:"Amanhã na região"},
  {id:"semana",label:"Próximos dias"}
];
function renderAgro(){
  var data=store("agro")||{};
  var srcLine=data.source
    ?"Fonte informada pela equipe: "+data.source+(data.at?" · atualizado em "+data.at:"")
    :"Aguardando fonte oficial";
  $("quoteGrid").innerHTML=QUOTES.map(function(q){
    var v=data.values&&data.values[q.id];
    return '<div class="quote-card"><span class="q-label">'+esc(q.label)+'</span>'
      +'<div class="q-value">'+(v?"R$ "+esc(v):"R$ —,—")+'</div>'
      +'<p class="muted">'+esc(q.unit)+'</p><span class="q-src">'+esc(v?srcLine:"Aguardando fonte oficial")+'</span></div>';
  }).join("");
  $("weatherGrid").innerHTML=WEATHER.map(function(w){
    var v=data.weather&&data.weather[w.id];
    return '<div class="weather-card"><span class="q-label">'+esc(w.label)+'</span>'
      +'<div class="w-temp">'+(v?esc(v):"—° / —°")+'</div>'
      +'<p class="muted">'+(v?"Informado pela equipe neste aparelho.":"Condição e chuva entram com a fonte oficial do tempo.")+'</p>'
      +'<span class="q-src">'+esc(v?srcLine:"Aguardando fonte oficial")+'</span></div>';
  }).join("");
}
$("agroEditGrid").innerHTML=
  QUOTES.map(function(q){
    return '<div class="field"><label for="qe-'+q.id+'">'+esc(q.label)+' ('+esc(q.unit)+')</label>'
      +'<input type="text" id="qe-'+q.id+'" inputmode="decimal" placeholder="Ex.: 000,00" maxlength="14"></div>';
  }).join("")
  +WEATHER.map(function(w){
    return '<div class="field"><label for="we-'+w.id+'">Clima — '+esc(w.label.toLowerCase())+'</label>'
      +'<input type="text" id="we-'+w.id+'" placeholder="Ex.: 33° / 24° · chuva fraca" maxlength="60"></div>';
  }).join("");
$("agroForm").addEventListener("submit",function(e){
  e.preventDefault();
  var values={},weather={},changed=0;
  QUOTES.forEach(function(q){var v=$("qe-"+q.id).value.trim();if(v){values[q.id]=v;changed++}});
  WEATHER.forEach(function(w){var v=$("we-"+w.id).value.trim();if(v){weather[w.id]=v;changed++}});
  var msg=$("agroMsg"),source=$("agroSource").value.trim();
  if(changed&&!source){
    msg.textContent="Para mostrar valor, informe a fonte oficial conferida. Sem fonte, o painel continua “aguardando fonte oficial”.";
    msg.className="msg error";$("agroSource").focus();return;
  }
  if(!changed){msg.textContent="Digite pelo menos um valor conferido para atualizar.";msg.className="msg error";return}
  var now=new Date();
  store("agro",{values:values,weather:weather,source:source,
    at:now.toLocaleDateString("pt-BR")+" às "+pad(now.getHours())+":"+pad(now.getMinutes())});
  renderAgro();
  msg.textContent="Painel atualizado e salvo neste aparelho, com a fonte registrada. Antes de divulgar, confira cada valor na fonte oficial.";
  msg.className="msg ok";toast("Painel do agro atualizado neste aparelho.");
});
$("agroClearBtn").addEventListener("click",function(){
  store("agro",null);renderAgro();$("agroForm").reset();
  var msg=$("agroMsg");msg.textContent="Painel de volta ao estado honesto: aguardando fonte oficial.";msg.className="msg ok";
});
renderAgro();

/* ---------- avisos ---------- */
var NOTICE_EXAMPLES=[
  {kind:"Aviso · exemplo",title:"Feira da comunidade",text:"Espaço reservado para avisos de feira, reunião e mutirão. Na estreia, os avisos reais entram aqui."},
  {kind:"Utilidade pública · exemplo",title:"Campanhas e serviços",text:"Vacinação, matrícula, documentos e serviços da região ganham voz neste quadro."},
  {kind:"Estrada e tempo · exemplo",title:"Condições do caminho",text:"Chuva forte, ponte interditada ou estrada ruim: aviso rápido para quem vai pegar o caminho."}
];
function renderNotices(){
  var mine=store("notices")||[];
  $("noticeList").innerHTML=
    mine.map(function(n,i){
      return '<div class="notice-card"><span class="kind">'+esc(n.kind)+' · salvo neste aparelho</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.text)+'</p>'
        +'<div class="card-actions"><button class="btn ghost small" type="button" data-del-notice="'+i+'">Apagar aviso</button></div></div>';
    }).join("")
    +NOTICE_EXAMPLES.map(function(n){
      return '<div class="notice-card"><span class="kind">'+esc(n.kind)+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.text)+'</p></div>';
    }).join("");
}
$("noticeList").addEventListener("click",function(e){
  var btn=e.target.closest("[data-del-notice]");if(!btn)return;
  var mine=store("notices")||[];mine.splice(Number(btn.getAttribute("data-del-notice")),1);
  store("notices",mine);renderNotices();toast("Aviso apagado deste aparelho.");
});
$("noticeForm").addEventListener("submit",function(e){
  e.preventDefault();
  var title=$("noticeTitle").value.trim(),text=$("noticeText").value.trim(),kind=$("noticeKind").value;
  var msg=$("noticeMsg");
  if(!title||!text){msg.textContent="Preencha o título e o texto do aviso.";msg.className="msg error";return}
  var mine=store("notices")||[];mine.unshift({kind:kind,title:title,text:text});
  store("notices",mine.slice(0,12));renderNotices();this.reset();
  msg.textContent="Aviso salvo neste aparelho. Na estreia, ele vai ao ar na hora certa.";msg.className="msg ok";
  toast("Aviso da comunidade colocado.");
});
renderNotices();

/* ---------- top 10 (exemplo rotulado) ---------- */
function renderTop(){
  $("topList").innerHTML=TOP_SONGS.map(function(s,i){
    return '<li><span class="pos">'+(i+1)+'º</span><span class="song"><strong>'+esc(s[0])+'</strong><small>'+esc(s[1])+'</small></span>'
      +'<button class="btn ghost small" type="button" data-top="'+i+'">Pedir essa</button></li>';
  }).join("");
  var hist=store("pedidos")||[];
  $("myRequestsInfo").textContent=hist.length
    ?"Você já montou "+hist.length+(hist.length===1?" pedido":" pedidos")+" neste aparelho. Na estreia, os pedidos de todos os ouvintes formam o Top 10 de verdade."
    :"Quando você montar um pedido, ele fica contado aqui neste aparelho. Na estreia, os pedidos de todos os ouvintes formam o Top 10 de verdade.";
}
$("topList").addEventListener("click",function(e){
  var btn=e.target.closest("[data-top]");if(!btn)return;
  var s=TOP_SONGS[Number(btn.getAttribute("data-top"))];
  $("pedidoMusica").value=s[0];$("pedidoArtista").value=s[1];
  document.getElementById("pedidos").scrollIntoView({behavior:"smooth"});
  toast("“"+s[0]+"” entrou no seu pedido. Complete seu nome e monte o pedido.");
});
renderTop();

/* ---------- enquete do dia (voto salvo) ---------- */
var POLLS=[
  {q:"Qual moda não pode faltar na Tabapuã?",options:["Modão de raiz","Viola caipira","Sertanejo universitário","Romântico para dedicar"]},
  {q:"O que você mais quer ouvir de manhã?",options:["Café com viola","Hora certa e avisos","Painel do agro","Sucessos sertanejos"]},
  {q:"Qual horário combina mais com a sua lida?",options:["Madrugada","Manhã cedo","Tarde na estrada","Noite de boteco"]},
  {q:"Na estreia, qual quadro é o mais importante?",options:["Pedidos com dedicatória","Mural de aniversariantes","Notícias da região","Top 10 da semana"]},
  {q:"Sertanejo bom para você é…",options:["Modão antigo","Viola caipira","Universitário","Romântico"]},
  {q:"O que a Tabapuã deve anunciar primeiro?",options:["Feira e leilão","Estrada e tempo","Campanhas de saúde","Futebol amador"]},
  {q:"Para dedicar uma moda, você prefere…",options:["Aniversário","Declaração de amor","Saudade","Agradecimento"]}
];
function pollKey(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function renderPoll(){
  var now=new Date(),key=pollKey(now);
  var poll=POLLS[Math.floor(now.getTime()/86400000)%POLLS.length];
  var saved=store("poll")||{};
  var mine=(saved.date===key)?saved.vote:-1;
  var votes=poll.options.map(function(_,i){return mine===i?1:0});
  $("pollQuestion").textContent=poll.q;
  $("pollOptions").innerHTML=poll.options.map(function(o,i){
    return '<button class="poll-opt" type="button" data-poll="'+i+'" aria-pressed="'+(mine===i)+'">'
      +(mine===i?"✓ ":"")+esc(o)+'</button>';
  }).join("");
  var total=votes.reduce(function(a,b){return a+b},0);
  $("pollResults").innerHTML=total?poll.options.map(function(o,i){
    var pct=Math.round(votes[i]/total*100);
    return '<div class="poll-result"><div>'+esc(o)+' — <strong>'+pct+'%</strong></div>'
      +'<div class="bar"><div class="fill" style="width:'+pct+'%"></div></div></div>';
  }).join("")+'<p class="muted">Resultado deste aparelho: 1 voto (o seu). Na estreia, entra a contagem de todos os ouvintes.</p>'
  :'<p class="muted">Toque numa opção para votar. Amanhã tem pergunta nova.</p>';
}
$("pollOptions").addEventListener("click",function(e){
  var btn=e.target.closest("[data-poll]");if(!btn)return;
  store("poll",{date:pollKey(new Date()),vote:Number(btn.getAttribute("data-poll"))});
  renderPoll();toast("Voto registrado neste aparelho. Obrigado por participar!");
});
renderPoll();

/* ---------- sorteio (cupom salvo) ---------- */
var coupon=store("coupon");
function renderCoupon(){
  if(!coupon)return;
  $("couponCode").textContent=coupon.code;
  $("couponText").textContent=coupon.name+(coupon.city?", de "+coupon.city:"")+" · moda da estreia: "+coupon.answer;
  $("couponBox").hidden=false;
}
$("raffleForm").addEventListener("submit",function(e){
  e.preventDefault();
  var name=$("raffleName").value.trim(),city=$("raffleCity").value.trim(),answer=$("raffleAnswer").value.trim();
  var msg=$("raffleMsg");
  if(!name||!answer){
    msg.textContent="Preencha seu nome e a moda que você quer ouvir na estreia.";msg.className="msg error";
    (name?$("raffleAnswer"):$("raffleName")).focus();return;
  }
  var code=(coupon&&coupon.name.toLowerCase()===name.toLowerCase())?coupon.code
    :"TAB-"+String(Math.floor(1000+Math.random()*9000));
  coupon={code:code,name:name,city:city,answer:answer};
  store("coupon",coupon);renderCoupon();
  msg.textContent="Cupom gerado e salvo neste aparelho! Guarde o código "+code+". Prêmio e data serão anunciados antes da estreia.";
  msg.className="msg ok";toast("Cupom "+code+" gerado.");
});
$("copyCouponBtn").addEventListener("click",function(){
  if(!coupon){toast("Gere seu cupom primeiro.");return}
  copyText("Quero participar do sorteio de estreia da Rádio Tabapuã FM!\nNome: "+coupon.name
    +(coupon.city?"\nCidade/bairro: "+coupon.city:"")
    +"\nModa que quero na estreia: "+coupon.answer+"\nMeu cupom: "+coupon.code,
    "Participação copiada. Guarde seu cupom "+coupon.code+".",$("raffleMsg"));
});
renderCoupon();

/* ---------- notícias (exemplo) + pauta ---------- */
var NEWS=[
  {cat:"Campo · exemplo",title:"Produtor se prepara para a próxima safra",text:"Manchete de exemplo: aqui entra a notícia real do campo, com fonte conferida e nome de quem informou, antes de ir ao ar."},
  {cat:"Cidade · exemplo",title:"Comunidade se organiza para melhorar a estrada vicinal",text:"Manchete de exemplo: mutirão, reunião de associação e cobrança por melhoria ganham espaço no jornal da Tabapuã."},
  {cat:"Esporte · exemplo",title:"Futebol amador movimenta o fim de semana",text:"Manchete de exemplo: resultado, artilheiro e próximo jogo dos times da região, contados por quem estava lá."},
  {cat:"Cultura · exemplo",title:"Viola e tradição: festa da comunidade vem aí",text:"Manchete de exemplo: festa, leilão beneficente e encontro de violeiros entram na agenda cultural da rádio."}
];
$("newsGrid").innerHTML=NEWS.map(function(n){
  return '<article class="news-card"><span class="cat">'+esc(n.cat)+'</span><h3>'+esc(n.title)+'</h3>'
    +'<details><summary>Ler o resumo</summary><p>'+esc(n.text)+'</p></details></article>';
}).join("");
var pautaText="";
$("pautaForm").addEventListener("submit",function(e){
  e.preventDefault();
  var title=$("pautaTitle").value.trim(),text=$("pautaText").value.trim(),msg=$("pautaMsg");
  if(!title||!text){
    msg.textContent="Preencha o assunto e conte o que aconteceu.";msg.className="msg error";
    (title?$("pautaText"):$("pautaTitle")).focus();return;
  }
  pautaText="Sugestão de pauta para a Rádio Tabapuã FM:\nAssunto: "+title+"\nRelato: "+text;
  $("pautaPreview").textContent=pautaText;
  msg.textContent="Pauta montada! Copie ou compartilhe para enviar à rádio.";msg.className="msg ok";
});
$("copyPautaBtn").addEventListener("click",function(){
  if(!pautaText){toast("Monte a pauta primeiro.");return}
  copyText(pautaText,"Pauta copiada.",$("pautaMsg"));
});
$("sharePautaBtn").addEventListener("click",function(){
  if(!pautaText){toast("Monte a pauta primeiro.");return}
  shareText("Pauta para a Rádio Tabapuã FM",pautaText,"Pauta compartilhada.",$("pautaMsg"));
});

/* ---------- agenda (exemplo + eventos salvos) ---------- */
var EVENT_EXAMPLES=[
  {when:"Data a confirmar",title:"Noite de viola da comunidade",where:"Local a confirmar",desc:"Exemplo de evento: moda de raiz com os violeiros da terra."},
  {when:"Data a confirmar",title:"Futebol amador — rodada do fim de semana",where:"Campo da comunidade",desc:"Exemplo de evento: os times da região em campo, com torcida da família inteira."}
];
function renderEvents(){
  var mine=store("events")||[];
  $("eventGrid").innerHTML=
    mine.map(function(ev,i){
      return '<article class="event-card"><span class="cat">Evento · salvo neste aparelho</span><h3>'+esc(ev.title)+'</h3>'
        +'<div class="when">'+esc(ev.when)+'</div><p>'+esc(ev.where)+' — '+esc(ev.desc)+'</p>'
        +'<div class="card-actions"><button class="btn ghost small" type="button" data-del-event="'+i+'">Apagar evento</button></div></article>';
    }).join("")
    +EVENT_EXAMPLES.map(function(ev){
      return '<article class="event-card"><span class="cat">Evento · exemplo</span><h3>'+esc(ev.title)+'</h3>'
        +'<div class="when">'+esc(ev.when)+'</div><p>'+esc(ev.where)+' — '+esc(ev.desc)+'</p></article>';
    }).join("");
}
$("eventGrid").addEventListener("click",function(e){
  var btn=e.target.closest("[data-del-event]");if(!btn)return;
  var mine=store("events")||[];mine.splice(Number(btn.getAttribute("data-del-event")),1);
  store("events",mine);renderEvents();toast("Evento apagado deste aparelho.");
});
$("eventForm").addEventListener("submit",function(e){
  e.preventDefault();
  var title=$("eventTitle").value.trim(),when=$("eventWhen").value.trim(),
      where=$("eventWhere").value.trim(),desc=$("eventDesc").value.trim(),msg=$("eventMsg");
  if(!title||!when){
    msg.textContent="Preencha o nome do evento e quando ele acontece.";msg.className="msg error";
    (title?$("eventWhen"):$("eventTitle")).focus();return;
  }
  var mine=store("events")||[];
  mine.unshift({title:title,when:when,where:where||"Local a confirmar",desc:desc||"Detalhes em breve."});
  store("events",mine.slice(0,12));renderEvents();this.reset();
  msg.textContent="Evento salvo na agenda deste aparelho.";msg.className="msg ok";
  toast("Evento colocado na agenda.");
});
renderEvents();

/* ---------- pedidos com dedicatória ---------- */
var TEMPLATES={
  aniversario:"Feliz aniversário! Que Deus te dê saúde, paz e muitos anos de vida. Essa moda é para você, com todo o carinho da família.",
  saudade:"A saudade apertou e eu lembrei de você. Onde você estiver, recebe esse abraço em forma de moda.",
  agradecimento:"Quero agradecer de coração por tudo que você fez por mim. Essa moda é o meu muito obrigado.",
  declaracao:"Essa moda diz o que o meu coração sente: você é a melhor parte dos meus dias. Te amo."
};
document.querySelectorAll(".template-btn").forEach(function(btn){
  btn.addEventListener("click",function(){
    $("pedidoRecado").value=TEMPLATES[btn.getAttribute("data-template")]||"";
    syncRecadoCount();toast("Modelo colocado no recado. Ajuste do seu jeito.");
  });
});
function syncRecadoCount(){$("recadoCount").textContent=$("pedidoRecado").value.length}
$("pedidoRecado").addEventListener("input",syncRecadoCount);
$("surpriseBtn").addEventListener("click",function(){
  var s=TOP_SONGS[Math.floor(Math.random()*TOP_SONGS.length)];
  $("pedidoMusica").value=s[0];$("pedidoArtista").value=s[1];
  toast("Surpresa da Tabapuã: “"+s[0]+"”, de "+s[1]+".");
});
var pedidoText="";
function buildPedido(){
  var nome=$("pedidoNome").value.trim(),cidade=$("pedidoCidade").value.trim(),
      musica=$("pedidoMusica").value.trim(),artista=$("pedidoArtista").value.trim(),
      para=$("pedidoPara").value.trim(),ocasiao=$("pedidoOcasiao").value,
      tipo=$("pedidoTipo").value,horario=$("pedidoHorario").value,
      recado=$("pedidoRecado").value.trim(),contato=$("pedidoContato").value.trim();
  var msg=$("pedidoMsg");
  if(!nome||!musica){
    msg.textContent="Preencha seu nome e a música para montar o pedido.";msg.className="msg error";
    (nome?$("pedidoMusica"):$("pedidoNome")).focus();return "";
  }
  var t="Pedido para a Rádio Tabapuã FM\n";
  t+="Tipo: "+tipo+"\n";
  t+="Quem pede: "+nome+(cidade?", de "+cidade:"")+"\n";
  t+="Música: "+musica+(artista?" — "+artista:"")+"\n";
  if(para)t+="Oferecer para: "+para+"\n";
  t+="Ocasião: "+ocasiao+"\n";
  if(horario)t+="Se der, toca no programa "+horario+".\n";
  if(recado)t+="Recado: "+recado+"\n";
  if(contato)t+="Meu WhatsApp para retorno: "+contato+"\n";
  t+="Obrigado, Tabapuã!";
  return t;
}
function renderPedidoHistory(){
  var hist=store("pedidos")||[];
  $("pedidoHistory").innerHTML=hist.length?hist.map(function(h,i){
    return '<div class="notice-card"><span class="kind">'+esc(h.at)+'</span><p>'+esc(h.resumo)+'</p>'
      +'<div class="card-actions"><button class="btn ghost small" type="button" data-copy-pedido="'+i+'">Copiar de novo</button>'
      +'<button class="btn ghost small" type="button" data-del-pedido="'+i+'">Apagar</button></div></div>';
  }).join(""):'<p class="muted">Nenhum pedido montado ainda neste aparelho.</p>';
  renderTop();
}
$("pedidoHistory").addEventListener("click",function(e){
  var copy=e.target.closest("[data-copy-pedido]"),del=e.target.closest("[data-del-pedido]");
  var hist=store("pedidos")||[];
  if(copy){var h=hist[Number(copy.getAttribute("data-copy-pedido"))];if(h)copyText(h.texto,"Pedido copiado de novo.",$("pedidoMsg"))}
  if(del){hist.splice(Number(del.getAttribute("data-del-pedido")),1);store("pedidos",hist);renderPedidoHistory();toast("Pedido apagado deste aparelho.")}
});
$("pedidoForm").addEventListener("submit",function(e){
  e.preventDefault();
  var t=buildPedido();if(!t)return;
  pedidoText=t;
  $("pedidoPreview").textContent=t;
  var now=new Date();
  var hist=store("pedidos")||[];
  hist.unshift({texto:t,
    resumo:$("pedidoMusica").value.trim()+" — pedido de "+$("pedidoNome").value.trim(),
    at:now.toLocaleDateString("pt-BR")+" às "+pad(now.getHours())+":"+pad(now.getMinutes())});
  store("pedidos",hist.slice(0,20));renderPedidoHistory();
  var msg=$("pedidoMsg");
  if(WHATSAPP_RADIO){
    msg.innerHTML='Pedido montado e salvo! <a href="https://wa.me/'+WHATSAPP_RADIO+'?text='
      +encodeURIComponent(t)+'" target="_blank" rel="noopener">Enviar agora pelo WhatsApp da rádio</a>.';
    msg.className="msg ok";
  }else{
    msg.textContent="Pedido montado e salvo neste aparelho! O envio direto abre quando o número oficial de WhatsApp da rádio entrar [PREENCHER]. Por enquanto, copie ou compartilhe.";
    msg.className="msg ok";
  }
  toast("Pedido pronto, do jeitinho que o locutor lê.");
});
$("copyPedidoBtn").addEventListener("click",function(){
  var t=pedidoText||buildPedido();if(!t)return;pedidoText=t;
  $("pedidoPreview").textContent=t;
  copyText(t,"Pedido copiado. É só colar onde quiser enviar.",$("pedidoMsg"));
});
$("sharePedidoBtn").addEventListener("click",function(){
  var t=pedidoText||buildPedido();if(!t)return;pedidoText=t;
  $("pedidoPreview").textContent=t;
  shareText("Meu pedido para a Rádio Tabapuã FM",t,"Pedido compartilhado.",$("pedidoMsg"));
});
$("listenPedidoBtn").addEventListener("click",function(){
  var t=pedidoText||buildPedido();if(!t)return;pedidoText=t;
  $("pedidoPreview").textContent=t;
  speak(t.replace(/\n/g,". "),$("pedidoMsg"));
});
$("clearPedidoBtn").addEventListener("click",function(){
  $("pedidoForm").reset();pedidoText="";syncRecadoCount();
  $("pedidoPreview").textContent="Preencha nome e música ao lado. O pedido pronto aparece aqui, palavra por palavra.";
  $("pedidoMsg").textContent="";toast("Formulário limpo. Seus pedidos salvos continuam abaixo.");
});
renderPedidoHistory();

/* ---------- mural da comunidade ---------- */
var muralFilter="todos";
function renderMural(){
  var mine=store("mural")||[];
  var list=mine.filter(function(m){return muralFilter==="todos"||m.tipo===muralFilter});
  $("muralGrid").innerHTML=list.length?list.map(function(m){
    var i=mine.indexOf(m);
    return '<article class="mural-card"><span class="kind">'+esc(m.tipo)+' · salvo neste aparelho</span>'
      +'<h3>Para '+esc(m.nome)+'</h3><p>'+esc(m.texto)+'</p>'
      +(m.assina?'<p class="muted">— '+esc(m.assina)+'</p>':"")
      +'<div class="card-actions"><button class="btn ghost small" type="button" data-del-mural="'+i+'">Apagar recado</button></div></article>';
  }).join("")
  :'<div class="mural-card"><h3>Este mural está esperando a estreia.</h3><p>Monte o primeiro recado ao lado e veja como ele vai aparecer aqui. Fica salvo neste aparelho.</p></div>';
}
document.querySelectorAll(".mural-filter").forEach(function(btn){
  btn.addEventListener("click",function(){
    document.querySelectorAll(".mural-filter").forEach(function(b){b.setAttribute("aria-pressed","false")});
    btn.setAttribute("aria-pressed","true");muralFilter=btn.getAttribute("data-filter");renderMural();
  });
});
$("muralGrid").addEventListener("click",function(e){
  var btn=e.target.closest("[data-del-mural]");if(!btn)return;
  var mine=store("mural")||[];mine.splice(Number(btn.getAttribute("data-del-mural")),1);
  store("mural",mine);renderMural();toast("Recado apagado deste aparelho.");
});
$("muralForm").addEventListener("submit",function(e){
  e.preventDefault();
  var tipo=$("muralTipo").value,nome=$("muralNome").value.trim(),
      texto=$("muralTexto").value.trim(),assina=$("muralAssina").value.trim(),msg=$("muralMsg");
  if(!nome||!texto){
    msg.textContent="Preencha o nome de quem recebe e a mensagem.";msg.className="msg error";
    (nome?$("muralTexto"):$("muralNome")).focus();return;
  }
  var mine=store("mural")||[];
  mine.unshift({tipo:tipo,nome:nome,texto:texto,assina:assina});
  store("mural",mine.slice(0,30));renderMural();this.reset();
  msg.textContent="Recado colocado no mural deste aparelho. Na estreia, o mural público abre para todo mundo.";
  msg.className="msg ok";toast("Recado no mural!");
});
renderMural();

/* ---------- anuncie ---------- */
var SPONSORS=[
  {kind:"Agro e pecuária",text:"Ração, sal mineral, insumos, leilões e serviços do campo."},
  {kind:"Comércio local",text:"Mercado, loja, farmácia, material de construção e utilidades."},
  {kind:"Oficina e peças",text:"Moto, carro, trator e implemento: quem vive na estrada ouve aqui."},
  {kind:"Serviços da região",text:"Saúde, beleza, transporte, festas e tudo que a comunidade procura."}
];
$("sponsorGrid").innerHTML=SPONSORS.map(function(s){
  return '<article class="sponsor-card"><span class="kind">'+esc(s.kind)+'</span><p>'+esc(s.text)+'</p>'
    +'<p><strong>Espaço disponível</strong> — sua empresa aqui na estreia.</p>'
    +'<div class="card-actions"><button class="btn ghost small" type="button" data-sponsor-kind="'+esc(s.kind)+'">Quero este espaço</button></div></article>';
}).join("");
$("sponsorGrid").addEventListener("click",function(e){
  var btn=e.target.closest("[data-sponsor-kind]");if(!btn)return;
  $("sponsorKind").value=btn.getAttribute("data-sponsor-kind");
  $("sponsorName").focus();toast("Ramo escolhido: "+btn.getAttribute("data-sponsor-kind")+". Complete os dados da empresa.");
});
var sponsorText="";
$("sponsorForm").addEventListener("submit",function(e){
  e.preventDefault();
  var name=$("sponsorName").value.trim(),kind=$("sponsorKind").value,
      text=$("sponsorText").value.trim(),msg=$("sponsorMsg");
  if(!name||!text){
    msg.textContent="Preencha o nome da empresa e o que você quer divulgar.";msg.className="msg error";
    (name?$("sponsorText"):$("sponsorName")).focus();return;
  }
  sponsorText="Quero anunciar na Rádio Tabapuã FM!\nEmpresa: "+name+"\nRamo: "+kind+"\nO que quero divulgar: "+text;
  store("sponsorDraft",sponsorText);
  $("sponsorPreview").textContent=sponsorText;
  msg.textContent="Proposta montada e salva neste aparelho! Copie ou compartilhe para enviar à rádio.";
  msg.className="msg ok";
});
$("copySponsorBtn").addEventListener("click",function(){
  if(!sponsorText){toast("Monte a proposta primeiro.");return}
  copyText(sponsorText,"Proposta copiada.",$("sponsorMsg"));
});
$("shareSponsorBtn").addEventListener("click",function(){
  if(!sponsorText){toast("Monte a proposta primeiro.");return}
  shareText("Proposta de anúncio — Rádio Tabapuã FM",sponsorText,"Proposta compartilhada.",$("sponsorMsg"));
});
var sponsorDraft=store("sponsorDraft");
if(sponsorDraft){sponsorText=sponsorDraft;$("sponsorPreview").textContent=sponsorDraft}

/* ---------- compartilhar / instalar (PWA) ---------- */
$("shareSiteBtn").addEventListener("click",function(){
  var url=location.href.split("#")[0];
  if(navigator.share){
    navigator.share({title:"Rádio Tabapuã FM",text:"A voz do campo: sertanejo, agro e comunidade do Pará. Ouça a Tabapuã:",url:url})
      .catch(function(err){if(err&&err.name!=="AbortError")copyText(url,"Link da rádio copiado.")});
  }else copyText(url,"Link da rádio copiado. Cole onde quiser divulgar.");
});
var deferredInstall=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferredInstall=e});
window.addEventListener("appinstalled",function(){
  deferredInstall=null;
  $("installMsg").textContent="Pronto! A Tabapuã ficou na tela inicial, a um toque do play.";
  $("installMsg").className="msg ok";
});
$("installBtn").addEventListener("click",function(){
  var msg=$("installMsg");
  if(deferredInstall){
    deferredInstall.prompt();
    deferredInstall.userChoice.then(function(choice){
      msg.textContent=choice.outcome==="accepted"
        ?"Instalando… o ícone da Tabapuã vai aparecer na tela inicial."
        :"Sem problema: dá para instalar depois pelo menu do navegador, nos passos abaixo.";
      msg.className="msg ok";deferredInstall=null;
    });
  }else if(window.matchMedia("(display-mode: standalone)").matches){
    msg.textContent="Você já está usando a Tabapuã como aplicativo. É só apertar o play!";
    msg.className="msg ok";
  }else{
    msg.textContent="Neste navegador, use os passos abaixo: menu do navegador → “Adicionar à tela inicial”.";
    msg.className="msg ok";
  }
});
if("serviceWorker" in navigator){
  window.addEventListener("load",function(){
    navigator.serviceWorker.register("sw.js").catch(function(){/* sem PWA, o site continua funcionando */});
  });
}

/* ---------- versão do programa (versao.json de verdade) ---------- */
fetch("versao.json",{cache:"no-store"}).then(function(r){
  if(!r.ok)throw new Error("sem versao");
  return r.json();
}).then(function(v){
  $("versionInfo").textContent="Programa de automação da rádio: versão "+v.versao+". "+(v.novidades||"");
}).catch(function(){
  $("versionInfo").textContent="Programa de automação da rádio: versão não consultada agora (sem conexão?).";
});

/* ---------- partida ---------- */
minuteTick();
renderPlayer();
setInterval(tickClock,1000);
setInterval(minuteTick,20000);
