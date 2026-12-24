/* Trava dos jogos do Espaço da Família (24/12/2026): o jogo só aparece para quem entrou (só assinante do Plano da Família).
   O código chega da vitrine por mensagem entre janelas ou do próprio aplicativo (mesmo endereço) e é conferido na ponte.
   Limite: o jogo é uma página pública; esta trava barra o visitante comum, não quem sabe mexer no navegador. */
(function(){
  var PONTE='https://www.agenciaci.com.br/_functions/catequista', CHAVE='familia.jogos.k', SITE='https://www.aici.com.br/espaco-familia';
  var TX={abrindo:'Abrindo o jogo...',t:'Este jogo faz parte do Plano da Família',p:'Entre no Espaço da Família com o e-mail da compra e abra o jogo por lá.',b:'Ir para o Espaço da Família',st:'Não conseguimos conferir a sua entrada',sp:'Confira a internet e tente de novo.',sb:'Tentar de novo'};
  var css='position:fixed;inset:0;z-index:2147483647;background:#f1e8d8;color:#2b2622;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:28px;text-align:center;font:17px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif';
  var v=document.createElement('div'); v.id='familiaTrava'; v.setAttribute('role','dialog'); v.setAttribute('aria-live','polite'); v.style.cssText=css;
  function pinta(t,p,b,acao){ v.innerHTML=''; var h=document.createElement('h1'); h.textContent=t; h.style.cssText='margin:0;font:600 24px/1.25 Georgia,serif;max-width:22em'; v.appendChild(h);
    if(p){ var e=document.createElement('p'); e.textContent=p; e.style.cssText='margin:0;max-width:26em;color:#5b524a'; v.appendChild(e); }
    if(b){ var k=document.createElement('button'); k.type='button'; k.textContent=b; k.style.cssText='margin-top:6px;border:0;border-radius:999px;padding:14px 26px;background:#b5532a;color:#fff;font:600 17px system-ui,sans-serif;cursor:pointer'; k.onclick=acao; v.appendChild(k); } }
  function poe(){ if(!v.parentNode) (document.body||document.documentElement).appendChild(v); }
  pinta(TX.abrindo); poe(); document.addEventListener('DOMContentLoaded',poe);
  function irEspaco(){ var app=false; try{ app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true; }catch(e){} location.href=app?'../../':SITE; }
  function fechado(){ try{ localStorage.removeItem(CHAVE); }catch(e){} pinta(TX.t,TX.p,TX.b,irEspaco); }
  function semRede(cod){ pinta(TX.st,TX.sp,TX.sb,function(){ pinta(TX.abrindo); confere(cod); }); }
  function abre(cod){ try{ localStorage.setItem(CHAVE,cod); }catch(e){} if(v.parentNode) v.parentNode.removeChild(v); }
  function confere(cod){
    var ass=cod.indexOf('@')>=0||/^FAM-/i.test(cod); if(!ass){ fechado(); return; } var corpo=ass?{acao:'entrarFamilia',entrada:cod}:{acao:'familia',codigo:cod};
    fetch(PONTE,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corpo)}).then(function(r){return r.json()}).then(function(r){
      if(r&&r.ok&&(!ass||r.tipo==='assinante')) abre(ass&&r.token?r.token:cod); else fechado();
    }).catch(function(){ semRede(cod); });
  }
  function guardado(){ var c=''; try{ c=localStorage.getItem(CHAVE)||''; if(!c){ var s=JSON.parse(localStorage.getItem('familia.vitrine')||'{}'); c=s.codigo||''; } }catch(e){} return c; }
  var decidido=false;
  function decide(cod){ if(decidido) return; decidido=true; if(cod) confere(String(cod)); else fechado(); }
  window.addEventListener('message',function(m){ if(m.source===window.opener&&m.data&&typeof m.data.familiaJogo==='string'&&m.data.familiaJogo) decide(m.data.familiaJogo); });
  var tem=guardado();
  if(window.opener){ try{ window.opener.postMessage('familia-jogo-pronto','*'); }catch(e){} setTimeout(function(){ decide(tem); },tem?400:2500); }
  else decide(tem);
})();
