(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var de={parcelaDoPico:.4,interacoesMinimas:50,quedaAposPico:-.2,altaDeAlcance:.2,seguidorParado:.05,quedaDeAlcance:-.2,altaDeFrequencia:.2,desvios:3,historicoMaximo:8,historicoMinimo:6,diasFaltandoToleraveis:1,diasMinimosParaComparar:4},an=e=>({tipo:`numero`,valor:e}),B=(e,...t)=>({tipo:`funcao`,nome:e,args:t}),V=(e,t,n)=>({tipo:`conta`,op:e,a:t,b:n}),i=e=>({tipo:`nome`,nome:e});function a(e,t,n){let r=[...t].sort((e,t)=>e-t),i=[];for(let t of r){let r=i.at(-1);r&&t===r.ate+1?r.ate=t:i.push({coluna:e,de:t,ate:t,papel:n})}return{tipo:`intervalos`,partes:i}}var o=(e,t,n)=>({tipo:`celula`,coluna:e,linha:t,papel:n}),s=e=>B(`soma`,e),c=e=>B(`maximo`,e),l=(e,t)=>V(`/`,e,t),u=(e,t)=>V(`-`,V(`/`,e,t),an(1)),d=e=>V(`-`,s(e),c(e));function f(e,t,n){let r=e.map((e,t)=>[`sem_${t+1}`,e]),a=r.map(([e])=>i(e)),o=B(`maximo`,V(`*`,an(1.4826),B(`mediana`,...a.map(e=>B(`abs`,V(`-`,e,i(`meio`)))))),B(`raiz`,i(`meio`))),s=V(`*`,an(t),o),c=V(n===1?`+`:`-`,i(`meio`),s);return{tipo:`com`,nomes:[...r,[`meio`,B(`mediana`,...a)]],corpo:n===1?c:B(`maximo`,an(0),c)}}function p(e,t,n=new Map){switch(e.tipo){case`numero`:return e.valor;case`nome`:return n.get(e.nome)??null;case`celula`:{let n=t(e.coluna,e.linha);return typeof n==`number`?n:null}case`intervalos`:{let n=m(e,t);return n.length===1?n[0]??null:null}case`com`:{let r=new Map(n);for(let[n,i]of e.nomes){let e=p(i,t,r);if(e===null)return null;r.set(n,e)}return p(e.corpo,t,r)}case`conta`:{let r=p(e.a,t,n),i=p(e.b,t,n);return r===null||i===null?null:e.op===`+`?r+i:e.op===`-`?r-i:e.op===`*`?r*i:i===0?null:r/i}case`funcao`:{let r=[];for(let i of e.args)if(i.tipo===`intervalos`)r.push(...m(i,t));else{let e=p(i,t,n);if(e===null)return null;r.push(e)}return h(e.nome,r)}}}function m(e,t){let n=[];for(let{coluna:r,de:i,ate:a}of e.partes)for(let e=i;e<=a;e++){let i=t(r,e);typeof i==`number`&&n.push(i)}return n}function h(e,t){if(e===`soma`)return t.reduce((e,t)=>e+t,0);if(t.length===0)return null;if(e===`maximo`)return Math.max(...t);if(e===`mediana`)return function(e){let t=[...e].sort((e,t)=>e-t),n=t.length>>1;return t.length%2?t[n]:(t[n-1]+t[n])/2}(t);let[n]=t;return e===`raiz`?Math.sqrt(n):Math.abs(n)}var g={pt:{soma:`SOMA`,maximo:`MÁXIMO`,mediana:`MED`,raiz:`RAIZ`,abs:`ABS`},en:{soma:`SUM`,maximo:`MAX`,mediana:`MEDIAN`,raiz:`SQRT`,abs:`ABS`},es:{soma:`SUMA`,maximo:`MAX`,mediana:`MEDIANA`,raiz:`RAIZ`,abs:`ABS`},it:{soma:`SOMMA`,maximo:`MAX`,mediana:`MEDIANA`,raiz:`RADQ`,abs:`ASS`},fr:{soma:`SOMME`,maximo:`MAX`,mediana:`MEDIANE`,raiz:`RACINE`,abs:`ABS`}},_={"+":1,"-":1,"*":2,"/":2};function v(e){switch(e.tipo){case`intervalos`:return e.partes;case`celula`:return[{coluna:e.coluna,de:e.linha,ate:e.linha,papel:e.papel}];case`funcao`:return e.args.flatMap(v);case`conta`:return y([...v(e.a),...v(e.b)]);case`com`:return y([...e.nomes.flatMap(([,e])=>v(e)),...v(e.corpo)]);default:return[]}}function y(e){return[...new Map(e.map(e=>[`${e.coluna}${e.de}:${e.ate}${e.papel}`,e])).values()]}var b=864e5;function x(e){let[t,n,r]=e.split(`-`).map(Number);return Math.round(Date.UTC(t,n-1,r)/b)}function S(e){return new Date(e*b).toISOString().slice(0,10)}function C(e,t){return S(x(e)+t)}function w(e,t,n){if(e<2e3||e>2100)return!1;let r=new Date(Date.UTC(e,t-1,n));return r.getUTCFullYear()===e&&r.getUTCMonth()===t-1&&r.getUTCDate()===n}function ee(e,t){return{inicio:C(e.inicio,-7*t),fim:C(e.fim,-7*t)}}function T(e){return Array.from({length:7},(t,n)=>C(e.inicio,n))}var E=[`alcance`,`visualizacoes`,`interacoes`,`visitas_perfil`,`novos_seguidores`];function D(e,t,n=de){var r=C(t,-function(e){return(new Date(x(e)*b).getUTCDay()+6)%7}(t));let i={inicio:C(r,-7),fim:C(r,-1)},m=ee(i,1),h=function(e){return new Map(e.map(e=>[e.data,e]))}(e.dias),g=function(e){let t=new Map(e.dias.map(e=>[e.linha,e])),n=new Map(E.map(t=>[e.colunas[t],t]));return(r,i)=>{let a=t.get(i);if(r===e.colunaData)return a?.data;let o=n.get(r);return o&&a?.valores[o]}}(e),_=new Map,v={},y=(e,t,n)=>{let r=p(n,g);return r!==null&&_.set(e,{id:e,tipo:t,valor:r,formula:n}),r},S=(e,t,n)=>{_.set(e,{id:e,tipo:t,valor:n,formula:null})},w=E.filter(t=>e.colunas[t]),D={},O=0;for(let t of w){let r=e.colunas[t],o=(e,n)=>T(e).flatMap((e,r)=>{let i=h.get(e);return i?.valores[t]!==void 0&&(!n||n.includes(r))?[i.linha]:[]}),c=[0,1,2,3,4,5,6].filter(e=>h.get(T(i)[e])?.valores[t]!==void 0&&h.get(T(m)[e])?.valores[t]!==void 0);t===`interacoes`&&(O=c.length);let l=a(r,o(i,c),`atual`),p=a(r,o(m,c),`anterior`);if(c.length>0){D[t]={atual:s(l),anterior:s(p)},y(`${t}.atual`,`contagem`,s(l)),y(`${t}.anterior`,`contagem`,s(p)),y(`${t}.variacao`,`variacao`,u(s(l),s(p))),y(`${t}.sem_melhor_dia`,`variacao`,u(d(l),d(p)));let e=o(ee(i,2),c);e.length===c.length&&y(`${t}.contra_duas_antes`,`variacao`,u(s(l),s(a(r,e,`historico`))))}let g=o(i),b=o(m);c.length<Math.max(g.length,b.length)&&b.length>0&&y(`${t}.variacao_sem_ajuste`,`variacao`,u(s(a(r,g,`atual`)),s(a(r,b,`anterior`)))),te(t,`${t}.melhor_dia`,i,g,`atual`),te(t,`${t}.melhor_dia_anterior`,m,b,`anterior`),v[t]=`sem_base`;let x=[];for(let e=1;e<=n.historicoMaximo;e++){let t=o(ee(i,e),c);c.length>0&&t.length===c.length&&x.push(s(a(r,t,`historico`)))}if(t===`interacoes`&&S(`historico.semanas`,`contagem`,x.length),x.length>=n.historicoMinimo&&D[t]){let e=y(`${t}.normal_min`,`contagem`,f(x,n.desvios,-1)),r=y(`${t}.normal_max`,`contagem`,f(x,n.desvios,1)),i=_.get(`${t}.atual`)?.valor;v[t]=i>r?`acima`:i<e?`abaixo`:`dentro`}}function te(t,n,r,i,u){let d=T(r).flatMap(e=>h.get(e)??[]).reduce((e,n)=>(n.valores[t]??-1)>(e?.valores[t]??-1)?n:e,null);if(!d?.valores[t])return;let f=a(e.colunas[t],i,u);_.set(n,{id:n,tipo:`data`,valor:d.data,formula:o(e.colunaData,d.linha,u)}),y(`${n}_valor`,`contagem`,c(f)),y(`${n}_parcela`,`parcela`,l(c(f),s(f))),d.nota&&S(`${n}_nota`,`texto`,d.nota)}let k=(e,t,n,r)=>{let[i,a]=[D[n],D[r]];i&&a&&(y(`${e}.atual`,t,l(i.atual,a.atual)),y(`${e}.anterior`,t,l(i.anterior,a.anterior)),y(`${e}.variacao`,`variacao`,u(l(i.atual,a.atual),l(i.anterior,a.anterior))))};k(`repeticao`,`vezes`,`visualizacoes`,`alcance`),k(`taxa_visita`,`taxa`,`visitas_perfil`,`alcance`),k(`taxa_seguir`,`taxa`,`novos_seguidores`,`visitas_perfil`);let ne=e=>T(e).filter(e=>w.some(t=>h.get(e)?.valores[t]===void 0)),A=ne(i),j=ne(m);return A.length>0&&S(`semana.faltando`,`datas`,A.join()),j.length>0&&S(`anterior.faltando`,`datas`,j.join()),S(`historico.minimo`,`contagem`,n.historicoMinimo),T(i).flatMap(e=>h.get(e)??[]).filter(e=>e.nota).forEach((e,t)=>{S(`nota.${t+1}`,`texto`,e.nota),S(`nota.${t+1}_dia`,`data`,e.data)}),{conta:e.conta,semana:i,anterior:m,fatos:_,situacao:v,faltando:A,faltandoAntes:j,diasComparados:O,perda:function(e){let t=e.get(`taxa_visita.variacao`)?.valor,n=e.get(`taxa_seguir.variacao`)?.valor;return typeof t!=`number`||typeof n!=`number`?null:t<n?`visita`:`seguir`}(_)}}var O={pt:`pt-BR`,en:`en-US`,es:`es-ES`,it:`it-IT`,fr:`fr-FR`},te={pt:`a semana inteira`,en:`the whole week`,es:`la semana entera`,it:`la settimana intera`,fr:`la semaine entière`},k=(e,t)=>new Intl.NumberFormat(O[e],t);function ne(e,t){if(typeof e.valor==`string`)return e.tipo===`data`?re(e.valor,t):e.tipo===`datas`?function(e,t){return e.length===7?te[t]:new Intl.ListFormat(O[t]).format(e.map(e=>re(e,t)))}(e.valor.split(`,`),t):e.valor;switch(e.tipo){case`variacao`:return k(t,{style:`percent`,signDisplay:`exceptZero`}).format(e.valor).replace(`-`,`−`);case`parcela`:return k(t,{style:`percent`}).format(e.valor);case`taxa`:return k(t,{style:`percent`,minimumFractionDigits:1,maximumFractionDigits:1}).format(e.valor);case`vezes`:return k(t,{minimumFractionDigits:1,maximumFractionDigits:1}).format(e.valor);default:return k(t,{maximumFractionDigits:0}).format(e.valor)}}var A=(e,t,n)=>new Intl.DateTimeFormat(O[e],{...t,timeZone:`UTC`}).format(x(n)*864e5);function j(e,t){return t===`en`?A(t,{month:`short`,day:`numeric`},e):`${e.slice(8)}/${e.slice(5,7)}`}function re(e,t){return`${A(t,{weekday:`long`},e).replace(`-feira`,``)} (${j(e,t)})`}function ie({inicio:e,fim:t},n){let[r,i]=[j(e,n),j(t,n)],a=e.slice(0,7)===t.slice(0,7);if(n===`en`)return a?`${r}–${Number(t.slice(8))}`:`${r} – ${i}`;let o={pt:`a`,es:`al`,it:`–`,fr:`au`}[n];return`${a?e.slice(8):r} ${o} ${i}`}var ae=/\{([^{}]*)\}/g;function oe(e){return[...e.matchAll(ae)].map(e=>e[1])}function se(e,t,n){let r=[],i=0;for(let a of e.matchAll(ae)){let o=t.get(a[1]);if(!o)throw Error(`O texto cita ${a[0]}, que não existe na análise.`);a.index>i&&r.push({texto:e.slice(i,a.index)}),r.push({texto:ne(o,n),fato:o.id}),i=a.index+a[0].length}i<e.length&&r.push({texto:e.slice(i)});let[a]=r;return a&&(a.texto=a.texto.charAt(0).toUpperCase()+a.texto.slice(1)),r}var M=e=>e.map(e=>e.texto).join(``),ce={mostrar_sem_pico:{impacto:`alto`,esforco:`baixo`},repetir_formato:{impacto:`alto`,esforco:`medio`},anotar_origem:{impacto:`medio`,esforco:`baixo`},comparar_antes_do_pico:{impacto:`alto`,esforco:`baixo`},manter_plano:{impacto:`medio`,esforco:`baixo`},conteudo_para_novos:{impacto:`alto`,esforco:`medio`},rever_anuncio:{impacto:`alto`,esforco:`baixo`},parceria:{impacto:`alto`,esforco:`alto`},convite_ao_perfil:{impacto:`alto`,esforco:`baixo`},arrumar_perfil:{impacto:`alto`,esforco:`baixo`},segurar_verba:{impacto:`medio`,esforco:`baixo`},repetir_mudanca:{impacto:`alto`,esforco:`medio`},conferir_volume:{impacto:`alto`,esforco:`baixo`},conferir_anuncio:{impacto:`alto`,esforco:`baixo`},testar_uma_coisa:{impacto:`medio`,esforco:`medio`},completar_planilha:{impacto:`alto`,esforco:`baixo`},colar_historico:{impacto:`alto`,esforco:`baixo`}},le={sem_dados:[`completar_planilha`],dado_incompleto:[`completar_planilha`],depende_de_um_dia:[`mostrar_sem_pico`,`repetir_formato`,`anotar_origem`],semana_anterior_teve_pico:[`comparar_antes_do_pico`,`repetir_formato`,`manter_plano`],mesmas_pessoas:[`rever_anuncio`,`conteudo_para_novos`,`parceria`],alcance_sem_seguidor:[`convite_ao_perfil`,`arrumar_perfil`,`segurar_verba`],acima_do_normal:[`repetir_mudanca`,`anotar_origem`,`manter_plano`],abaixo_do_normal:[`conferir_volume`,`conferir_anuncio`,`anotar_origem`],sem_historico:[`colar_historico`,`manter_plano`],semana_normal:[`manter_plano`,`testar_uma_coisa`]};function ue(e,t){let n=[...le[e.veredito]];return e.veredito===`alcance_sem_seguidor`&&t.perda?n.filter(e=>e!==(t.perda===`visita`?`arrumar_perfil`:`convite_ao_perfil`)):n}var e=`instagram|meta|facebook|reels?|stories|story|business|suite|google`,et={pt:{metricas:{alcance:`alcance|(?:gente|pessoas?|contas?) alcançadas?|alcanç(?:ou|aram) (?:mais |menos )?(?:gente|pessoas|contas)`,visualizacoes:`visualizaç(?:ão|ões)`,interacoes:`interaç(?:ão|ões)|engajamento`,visitas_perfil:`(?<!taxa de )visitas?(?: ao perfil)?|visit(?:ou|aram)|abr(?:iu|iram|e|em) o perfil|cheg(?:a|am|ou|aram) ao perfil`,novos_seguidores:`seguidor(?:es|as|a)?`,repeticao:`repetiç(?:ão|ões)|frequência|vezes`,taxa_visita:`taxa de visitas?`,taxa_seguir:`taxa de seguir`},cola:`d[aeo]s?|novos|novas|contas|pessoas|mais`,sobe:`sub(?:iu|iram|indo|id[ao]s?|ir)|sobem?|cresc(?:eu|eram|em?|endo|er|ido|imento)|aument(?:ou|aram|am?|ando|ar|ado|os?)|(?:em|a|na|da|uma|leve|pequena) alta|alta d[aoe]|avanç(?:ou|aram|am?|os?)|melhor(?:ou|aram|ando)|mais (?:gente|pessoas|contas|visitas|seguidores|interações|visualizações|alcance|repetição)`,desce:`ca(?:iu|íram|i|em|indo|ir|íd[ao]s?)|quedas?|recu(?:ou|aram|am?|os?)|diminu(?:iu|íram|i|em|indo|ir|ição)|reduz(?:iu|iram|em?|indo)|redução|baix(?:ou|aram)|encolh(?:eu|eram|eu)|pior(?:ou|aram|ando)|menos (?:gente|pessoas|contas|visitas|seguidores|interações|visualizações|alcance|repetição)`,parado:`estáve(?:l|is)|mesmo (?:patamar|nível|lugar)|(?:quase |praticamente )?não mud(?:ou|aram)|mud(?:ou|aram) pouco|praticamente igua(?:l|is)`,neutro:`variaç(?:ão|ões)|vari(?:ou|aram)|diferença|(?:fic|est)(?:ou|aram|á|ão|am?|ava|avam) em|contra|não acompanh(?:ou|aram)`,nega:`não|nem|nunca`,liga:`e|mas|porém|enquanto|já|embora|só que`,antes:`anterior(?:es)?|antes|contra|eram?|tinham?|havia|atrás`,agora:`[nd]?esta semana|hoje|agora`,naAnterior:`(?<!que )na semana anterior`,de:`d[eao]s?`,para:`para`,acima:`acima d[aoe](?: \\p{L}+){0,3} (?:normal|faixa)`,abaixo:`abaixo d[aoe](?: \\p{L}+){0,3} (?:normal|faixa)`,dentro:`dentro d[aoe](?: \\p{L}+){0,3} (?:normal|faixa)`,numeros:`dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|duzent[oa]s|trezent[oa]s|quinhent[oa]s|centenas?|dezenas?|dúzias?|mil|milhares|milhão|milhões|metade|um par d[eao]|dobr(?:o|ou|aram)|duplic(?:ou|aram)|tripl(?:o|icou|icaram)|terços?|segunda-feira|terça(?:-feira)?|quarta(?:-feira)?|quinta(?:-feira)?|sexta(?:-feira)?|sábados?|domingos?|janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro`,livres:`(?:[nd]?as )?duas semanas|os dois|as duas`,causa:`por causa d[aoe]s?|por conta d[aoe]s?|graças [aà]o?s?|devido [aà]o?s?|em razão d[aoe]s?|em função d[aoe]s?|caus(?:ou|aram|ad[oa]s?)|provoc(?:ou|aram|ad[oa]s?)|pux(?:ou|aram|ad[oa]s?)|impulsion(?:ou|aram|ad[oa]s?)|porque|explicam?|se devem?|deve-se|devem-se|(?:é|foi|são|foram) (?:o )?(?:resultado|fruto|efeito|reflexo|consequência) d[aoe]s?|responsáve(?:l|is)|ger(?:ou|aram)|trouxe(?:ram)?|atra(?:iu|íram)|rend(?:eu|eram)|derrub(?:ou|aram)|lev(?:ou|aram) a|result(?:ou|aram) em|f(?:ez|izeram) (?:\\p{L}+ ){1,4}(?:subir|crescer|aumentar|cair|diminuir)(?:em)?`,hipotese:`^\\s*se|pode|podem|poderia|talvez|hipótese|indício|suspeita|prováve(?:l|is)|provavelmente|possíve(?:l|is)|possivelmente|sugerem?|parecem?|vale \\p{L}+r|(?:conferir|confirmar|checar|verificar|perguntar|saber|testar|ver|mostra|mostrar|dizer) se`,relato:`planilha|notas?|anot(?:ad[oa]s?|a|ação|ações)`,exagero:`dispar(?:ou|aram)|explod(?:iu|iram)|bomb(?:ou|aram)|viraliz(?:ou|aram)|despenc(?:ou|aram)|desab(?:ou|aram)|derret(?:eu|eram)|recordes?|incríve(?:l|is)|excelentes?|ótim[oa]s?|péssim[oa]s?|fantástic[oa]s?|sensaciona(?:l|is)|espetacular(?:es)?|impressionantes?|surpreendentes?|extraordinári[oa]s?|preocupantes?|alarmantes?|fenômenos?|fenomena(?:l|is)|sucesso|fracasso|crise|tombo|enormes?|absurd[oa]s?`,vazias:`para|pel[oa]s?|com|sem|sobre|quem|que|mais|menos|nov[oa]s?|dias?|semanas?|fim|como|depois|antes|entre|segue|seguem|começou|parou|público|conteúdos?|posts?|contas?|clientes?|perfil|tod[oa]s?|est[ea]|ess[ea]|isso|foi|uma?|das|dos|nas|nos|anos?|hoje|muit[oa]s?|pouc[oa]s?|mesm[oa]s?|não|por|só`,nomes:e},en:{metricas:{alcance:`reach|(?:people|accounts?) reached|reached (?:more |fewer )?(?:people|accounts)`,visualizacoes:`views?`,interacoes:`interactions?|engagement`,visitas_perfil:`visits?(?! rate)|visited|open(?:s|ed)? (?:the|its) profile`,novos_seguidores:`followers?`,repeticao:`repetition|frequency|times`,taxa_visita:`visit rate`,taxa_seguir:`follow rate`},cola:`of|the|new|profile|more|its|accounts|people|in`,sobe:`rose|rises?|risen|rising|(?<!(?:keep|kept|end|ended|set|follow|made|picked|show|showed|add|adds|added) )up|gr[eo]w(?:s|n|ing|th)?|increas(?:es?|ed|ing)|climb(?:s|ed|ing)?|improv(?:es?|ed|ing|ement)|higher|more (?:people|accounts|visits|followers|interactions|views|reach|repetition)`,desce:`fell|fall(?:s|en|ing)?|down|drop(?:s|ped|ping)?|decreas(?:es?|ed|ing)|declin(?:es?|ed|ing)|shrank|shrunk|lower|(?:fewer|less) (?:people|accounts|visits|followers|interactions|views|reach|repetition)`,parado:`stable|steady|flat|level|unchanged|barely (?:moved|changed)|hardly (?:moved|changed)|didn[’']t (?:move|change)|same (?:level|place)`,neutro:`change|changed|variation|varied|difference|swings?|(?:came in|come in|stands?|stood|is|are|was|were) at|against|alone|didn[’']t (?:follow|keep up)`,nega:`not|never|didn[’']t|don[’']t|doesn[’']t|hasn[’']t|haven[’']t|wasn[’']t|weren[’']t|isn[’']t|aren[’']t`,liga:`and|but|while|whereas|though|although|yet`,antes:`previous|before|earlier|ago|against|versus|vs|from|than`,agora:`this week|today|now`,naAnterior:`(?<!(?:against|than|from|to|with|versus|vs) )(?:the )?previous week|(?<!(?:against|than|from|to|with|versus|vs) )the week before`,de:`from`,para:`to`,acima:`above(?: [\\p{L}’']+){0,4} (?:normal|usual|range)`,abaixo:`below(?: [\\p{L}’']+){0,4} (?:normal|usual|range)`,dentro:`(?:within|inside)(?: [\\p{L}’']+){0,4} (?:normal|usual|range)`,numeros:`two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundreds?|thousands?|millions?|dozens?|a couple of|half|thirds?|quarters?|twice|doubl(?:es?|ed|ing)|tripl(?:es?|ed|ing)|percent|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|january|february|april|june|july|august|september|october|november|december`,livres:`two weeks`,causa:`because|due to|thanks to|caus(?:es?|ed)|driv(?:es?|en)|drove|led to|leads to|as a result of|owing to|fuell?ed|explains?|explained|cost|brought (?:in|about)|attracted|generated|responsible for|(?:is|was|are|were) the (?:result|effect|consequence) of|made (?:[\\p{L}’']+ ){1,4}(?:rise|grow|increase|fall|drop)`,hipotese:`^\\s*if|may|might|could|perhaps|maybe|hypothesis|likely|possibly|possible|probably|suggests?|seems?|hint|worth \\p{L}+ing|whether`,relato:`sheet|spreadsheet|notes?|noted`,exagero:`skyrocket(?:s|ed|ing)?|soar(?:s|ed|ing)?|explod(?:es?|ed|ing)|went viral|viral|plummet(?:s|ed|ing)?|collaps(?:es?|ed|ing)|crash(?:es|ed)?|tank(?:s|ed)?|records?|incredible|excellent|amazing|fantastic|stellar|great|terrible|awful|outstanding|impressive|remarkable|surprising|alarming|worrying|huge|massive|success|failure|crisis|phenomen(?:on|al)`,vazias:`the|and|for|with|without|about|who|that|this|these|those|new|day|days|week|weeks|from|into|only|end|year|already|follow|follows|started|began|stopped|audience|content|posts?|accounts?|clients?|profile|all|our|was|were|are|has|had|not|but|its|before|after|more|less`,nomes:`${e}|i`},es:{metricas:{alcance:`alcance|(?:gente|personas?|cuentas?) alcanzadas?|alcanz(?:ó|aron) (?:más |menos )?(?:gente|personas|cuentas)`,visualizacoes:`visualizaci(?:ón|ones)`,interacoes:`interacci(?:ón|ones)`,visitas_perfil:`(?<!tasa de )visitas?(?: al perfil)?|visit(?:ó|aron)|abr(?:ió|ieron|en?) el perfil`,novos_seguidores:`seguidor(?:es|as|a)?`,repeticao:`repetici(?:ón|ones)|frecuencia|veces`,taxa_visita:`tasa de visitas?`,taxa_seguir:`tasa de seguimiento`},cola:`de|del|las?|los|nuev[oa]s|cuentas|personas|más`,sobe:`sub(?:ió|ieron|en?|iendo|ir|idas?)|crec(?:ió|ieron|en?|iendo|er|imiento)|aument(?:ó|aron|an?|ando|ar|os?)|alza|mejor(?:ó|aron|ando)|más (?:gente|personas|cuentas|visitas|seguidores|interacciones|visualizaciones|alcance|repetición)`,desce:`ca(?:yó|yeron|en?|yendo|er|ídas?)|baj(?:ó|aron|an?|adas?)|disminu(?:yó|yeron|yen?|ción)|descen(?:dió|dieron|sos?)|retroce(?:dió|dieron|sos?)|reduj(?:o|eron)|reducción|empeor(?:ó|aron)|menos (?:gente|personas|cuentas|visitas|seguidores|interacciones|visualizaciones|alcance|repetición)`,parado:`estables?|mismo (?:nivel|lugar|punto)|(?:casi |prácticamente )?no cambi(?:ó|aron)|cambi(?:ó|aron) poco|prácticamente igual(?:es)?`,neutro:`variaci(?:ón|ones)|vari(?:ó|aron)|diferencia|(?:qued|est)(?:ó|aron|án?|aba|aban|an?) en|frente a|contra|no acompañ(?:ó|aron)`,nega:`no|ni|nunca`,liga:`y|e|pero|mientras|aunque|sino`,antes:`anterior(?:es)?|antes|contra|frente a|eran?|tenían?|había|atrás`,agora:`esta semana|hoy|ahora`,naAnterior:`(?<!que )en la semana anterior`,de:`de|del`,para:`a`,acima:`(?:por )?encima del?(?: \\p{L}+){0,3} (?:normal|habitual|rango)`,abaixo:`(?:por )?debajo del?(?: \\p{L}+){0,3} (?:normal|habitual|rango)`,dentro:`dentro del?(?: \\p{L}+){0,3} (?:normal|habitual|rango)`,numeros:`dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|cientos?|decenas?|docenas?|mil|miles|mill(?:ón|ones)|mitad|un par de|doble|duplic(?:ó|aron)|triple|triplic(?:ó|aron)|tercios?|lunes|martes|miércoles|jueves|viernes|sábados?|domingos?|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre`,livres:`(?:las )?dos semanas|los dos|las dos`,causa:`por culpa de|gracias a|debido a|a causa de|caus(?:ó|aron|ad[oa]s?)|provoc(?:ó|aron|ad[oa]s?)|impuls(?:ó|aron|ad[oa]s?)|porque|explican?|se deben?|(?:es|fue|son|fueron) (?:el )?(?:resultado|fruto|efecto|reflejo|consecuencia) del?|responsables?|gener(?:ó|aron)|traj(?:o|eron)|atraj(?:o|eron)|llev(?:ó|aron) a`,hipotese:`^\\s*si|puede|pueden|podrían?|quizás?|tal vez|hipótesis|indicio|probables?|probablemente|posibles?|posiblemente|sugieren?|parecen?|conviene \\p{L}+r|(?:confirmar|comprobar|verificar|preguntar|saber|probar|ver|muestra|mostrar|decir) si`,relato:`hoja|planilla|anot(?:ad[oa]s?|a|ación|aciones)|notas?`,exagero:`se dispar(?:ó|aron)|explot(?:ó|aron)|viral(?:es)?|se desplom(?:ó|aron)|récords?|increíbles?|excelentes?|pésim[oa]s?|fantástic[oa]s?|sensacional(?:es)?|espectacular(?:es)?|impresionantes?|sorprendentes?|extraordinari[oa]s?|preocupantes?|alarmantes?|fenómenos?|éxito|fracaso|crisis|enormes?`,vazias:`para|por|con|sin|sobre|quien|que|más|menos|nuev[oa]s?|días?|semanas?|fin|como|después|antes|entre|sigue|siguen|empezó|paró|público|contenidos?|posts?|cuentas?|clientes?|perfil|tod[oa]s?|est[ea]|es[ea]|eso|fue|una?|las|los|del|años?|hoy|much[oa]s?|poc[oa]s?|mism[oa]s?|solo`,nomes:e},it:{metricas:{alcance:`copertura|raggiunt[oiae]`,visualizacoes:`visualizzazion[ei]`,interacoes:`interazion[ei]`,visitas_perfil:`(?<!tasso di )visit[ae](?: al profilo)?|visitato|aperto il profilo`,novos_seguidores:`follower`,repeticao:`ripetizion[ei]|frequenza|volte`,taxa_visita:`tasso di visit[ae]`,taxa_seguir:`tasso di follow`},cola:`d[aei]l?|dell[ae’']|degli|nuovi|account|persone|più`,sobe:`sal(?:it[oiae]|e|gono|endo|ire)|cresc(?:iut[oiae]|e|ono|endo|ere|ita)|aument(?:at[oiae]|o|a|ano|are|i)|rialzo|miglior(?:at[oiae]|ando)|più (?:gente|persone|account|visite|follower|interazioni|visualizzazioni|copertura|ripetizione)`,desce:`sces[oiae]|scend(?:e|ono|endo|ere)|cal(?:at[oiae]|o|i|a|ano|ando|are)|diminu(?:it[oiae]|isce|iscono|zione|ire)|cadut[oiae]|ridott[oiae]|riduzione|peggiorat[oiae]|meno (?:gente|persone|account|visite|follower|interazioni|visualizzazioni|copertura|ripetizione)`,parado:`stabil[ei]|stesso (?:livello|punto|posto)|(?:quasi |praticamente )?non (?:è|sono) cambiat[oiae]|cambiat[oiae] poco|praticamente ugual[ei]`,neutro:`variazion[ei]|variat[oiae]|differenza|(?:è|sono|resta|restano) (?:a|al)|contro|rispetto|non (?:ha|hanno) seguito`,nega:`non|né|mai`,liga:`e|ed|ma|mentre|però|anche se`,antes:`precedent[ei]|prima|contro|rispetto|era|erano|aveva|avevano|fa`,agora:`questa settimana|oggi|adesso|ora`,naAnterior:`(?<!che )nella settimana precedente`,de:`da|dall[ae’']|dai|dalle`,para:`a`,acima:`(?:sopra|oltre)(?: [\\p{L}’']+){0,4} (?:normale|solito|abituale|norma)`,abaixo:`sotto(?: [\\p{L}’']+){0,4} (?:normale|solito|abituale|norma)`,dentro:`(?:dentro|entro|nel|nella)(?: [\\p{L}’']+){0,4} (?:normale|solito|abituale|norma)`,numeros:`due|tre|quattro|cinque|sette|otto|nove|dieci|undici|dodici|quindici|venti|trenta|quaranta|cinquanta|sessanta|settanta|ottanta|novanta|cento|centinaia|decine|dozzin[ae]|mille|migliaia|milion[ei]|metà|un paio di|doppio|raddoppiat[oiae]|triplo|triplicat[oiae]|un terzo|terzi|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre`,livres:`(?:le |delle )?due settimane|i due|le due`,causa:`a causa d(?:i|el|ella|ei|elle|egli|ell[’'])|grazie a(?:l|lla|i|lle|gli|ll[’'])?|dovut[oiae] a(?:l|lla|i|lle|gli|ll[’'])?|causat[oiae]|provocat[oiae]|trainat[oiae]|spint[oiae] da|perché|spiega(?:no)?|(?:è|sono) (?:il )?(?:risultato|frutto|effetto|conseguenza) d(?:i|el|ella|ei|elle)|responsabil[ei]|generat[oiae]|portato|portati|attirat[oiae]`,hipotese:`^\\s*se|può|possono|potrebbe|potrebbero|forse|ipotesi|indizio|probabil[ei]|probabilmente|possibil[ei]|possibilmente|suggerisc(?:e|ono)|sembra(?:no)?|conviene \\p{L}+re|(?:confermare|verificare|controllare|chiedere|sapere|provare|vedere|mostra|dire) se`,relato:`foglio|annotat[oiae]|annotazion[ei]|not[ae]`,exagero:`esplos[oiae]|viral[ei]|crollat[oiae]|crollo|record|incredibil[ei]|eccellent[ei]|pessim[oiae]|fantastic(?:o|a|i|he)|sensazional[ei]|spettacolar[ei]|impressionant[ei]|sorprendent[ei]|straordinari[oae]?|preoccupant[ei]|allarmant[ei]|fenomen[oi]|successo|fallimento|crisi|enorm[ei]`,vazias:`per|con|senza|sul|sulla|chi|che|più|meno|nuov[oiae]|giorn[oi]|settiman[ae]|fine|come|dopo|prima|tra|segue|seguono|iniziat[oa]|fermat[oa]|pubblico|contenut[oi]|post|account|client[ei]|profilo|tutt[oiae]|quest[oae]|quell[oa]|una|uno|del|della|dei|delle|gli|ann[oi]|oggi|molt[oiae]|poc[oa]|stess[oa]|solo|non|sono`,nomes:e},fr:{metricas:{alcance:`couverture|touchée?s?`,visualizacoes:`vues?`,interacoes:`interactions?`,visitas_perfil:`(?<!taux de )visites?(?: (?:du|au) profil)?|ouvert le profil`,novos_seguidores:`abonnée?s?`,repeticao:`répétitions?|fréquence|fois`,taxa_visita:`taux de visites?`,taxa_seguir:`taux d[’']abonnement`},cola:`de|des|du|la|le|les|nouveaux|comptes|personnes|plus`,sobe:`mont(?:ée?s?|e|ent)|augment(?:ée?s?|e|ent|er|ation)|hausse|progress(?:ée?s?|e|ent|ion)|croît|croissance|amélior(?:ée?s?|ation)|plus de (?:monde|personnes|comptes|visites|abonnés|interactions|vues|couverture|répétition)`,desce:`baiss(?:ée?s?|e|ent|er)|recul(?:ée?s?|e|ent|er)?|chut(?:ée?s?|e|ent|er)|diminu(?:ée?s?|e|ent|er|tion)|descendue?s?|rédui(?:te?s?|sent)|réduction|moins de (?:monde|personnes|comptes|visites|abonnés|interactions|vues|couverture|répétition)`,parado:`stables?|même (?:niveau|point)|n[’'](?:a|ont) (?:presque |pratiquement )?pas (?:bougé|changé)|(?:a|ont) peu (?:bougé|changé)|pratiquement (?:égale?s?|identiques?)`,neutro:`variations?|varié|écart|différence|(?:est|sont|était|étaient|reste|restent|ressort|ressortent) à|contre|par rapport|n[’'](?:a|ont) pas suivi`,nega:`ne|n[’']a|n[’']ont|n[’']est|pas|jamais`,liga:`et|mais|tandis que|alors que|bien que`,antes:`précédente?s?|avant|contre|par rapport|était|étaient|avait|avaient`,agora:`cette semaine|aujourd[’']hui|maintenant`,naAnterior:`(?<!que )(?:la|lors de la|pendant la) semaine précédente`,de:`de|du|des`,para:`à|aux?`,acima:`au[ -]dessus d[eu](?: [\\p{L}’']+){0,4} (?:normale?|habituelle?|fourchette)`,abaixo:`(?:en|au)[ -]dessous d[eu](?: [\\p{L}’']+){0,4} (?:normale?|habituelle?|fourchette)`,dentro:`dans(?: [\\p{L}’']+){0,4} (?:normale?|habituelle?|fourchette)`,numeros:`deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|quarante|cinquante|soixante|cents?|centaines?|dizaines?|douzaines?|mille|milliers|millions?|moitié|doubl(?:e|é|ée|és|ées)|tripl(?:e|é|ée|és|ées)|tiers|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre`,livres:`(?:les |des )?deux semaines|les deux`,causa:`à cause d(?:e|u|es)|grâce (?:à|au|aux)|en raison d(?:e|u|es)|caus(?:ée?s?|e|ent)|provoqu(?:ée?s?|e|ent)|portée?s? par|tirée?s? par|parce qu[e’']|car|expliqu(?:e|ent)|(?:est|sont) (?:le |la )?(?:résultat|fruit|reflet|conséquence) d(?:e|u|es)|responsables?|génér(?:é|ée|és|ées)|apporté|attiré|dues? (?:à|au|aux)`,hipotese:`^\\s*si|peut|peuvent|pourrai(?:t|ent)|peut-être|hypothèse|indice|probables?|probablement|possibles?|suggèr(?:e|ent)|semblent?|(?:confirmer|vérifier|demander|savoir|tester|voir|montre|dire) si`,relato:`feuille|tableur|not(?:e|es|é|ée|és|ées)|annot(?:é|ée|és|ées|ation|ations)`,exagero:`explos(?:é|e)|viral(?:e|es)?|effondrée?s?|records?|incroyables?|excellente?s?|désastreu(?:x|se|ses)|fantastiques?|sensationnel(?:le)?s?|spectaculaires?|impressionnante?s?|surprenante?s?|extraordinaires?|inquiétante?s?|alarmante?s?|phénom(?:ène|énal)|succès|échec|crise|énormes?`,vazias:`pour|par|avec|sans|sur|qui|que|plus|moins|nouve(?:au|aux|lle|lles)|jours?|semaines?|fin|comme|après|avant|entre|suit|suivent|déjà|commencé|arrêtée?|public|contenus?|posts?|comptes?|clients?|profil|tout|toute|tous|cette|ces|cela|une|les|des|aux|ans?|aujourd|beaucoup|peu|même|seulement|pas|est|sont`,nomes:e}},tt={alcance:[`alcance`],visualizacoes:[`visualizacoes`],interacoes:[`interacoes`],visitas_perfil:[`visitas_perfil`],novos_seguidores:[`novos_seguidores`],repeticao:[`repeticao`,`visualizacoes`],taxa_visita:[`taxa_visita`,`visitas_perfil`,`alcance`],taxa_seguir:[`taxa_seguir`,`novos_seguidores`,`visitas_perfil`]};function nt(e,{analise:t,idioma:n},r){var i=rn.get(n)??function(e){let t=e=>RegExp(`(?<![\\p{L}\\p{N}])(?:${e})(?![\\p{L}\\p{N}])`,`giu`);return{metricas:Object.entries(e.metricas).map(([n,r])=>[n,t(r),RegExp(`^\\s*(?:(?:${e.cola})\\s+){0,2}(?:${r})(?!\\p{L})`,`iu`)]),sobe:t(e.sobe),desce:t(e.desce),parado:t(e.parado),neutro:t(e.neutro),nega:t(e.nega),liga:RegExp(`\\s(?:${e.liga})\\s|[:;]\\s`,`giu`),antes:t(e.antes),agora:t(e.agora),naAnterior:t(e.naAnterior),de:RegExp(`(?<!\\p{L})(?:${e.de})\\s+$`,`iu`),paraAntes:RegExp(`(?<!\\p{L})(?:${e.para})\\s+$`,`iu`),paraDepois:RegExp(`^\\s+(?:${e.para})(?!\\p{L})`,`iu`),acima:t(e.acima),abaixo:t(e.abaixo),dentro:t(e.dentro),numeros:t(e.numeros),livres:t(e.livres),causa:t(e.causa),hipotese:t(e.hipotese),relato:t(e.relato),exagero:t(e.exagero),vazias:t(e.vazias),nomes:t(e.nomes)}}(et[n]);let a=(rn.set(n,i),i),{limpo:o,ids:s}=function(e){let t=[];return{limpo:e.normalize(`NFC`).replace(ae,(e,n)=>(t.push(n),String.fromCharCode(en+t.length-1))),ids:t}}(e),c=e=>t.fatos.get(s[e.charCodeAt(0)-en]),l=[],u=(e,t)=>{let n=t.replace(P,e=>`{${s[e.charCodeAt(0)-en]}}`).trim();l.some(t=>t.codigo===e&&t.trecho===n)||l.push({codigo:e,trecho:n})};for(let e of s)t.fatos.has(e)||u(`marcador_desconhecido`,`{${e}}`);/[{}]/.test(o)&&u(`marcador_desconhecido`,o);let d=/[\p{Nd}%‰][\p{Nd}.,%‰]*/u.exec(o)??F(a.numeros,o.replace(a.livres,``));d&&u(`numero_digitado`,d[0]);let f=/[!—*#`<>@]|https?:|www\.|\p{Extended_Pictographic}/u.exec(o);f&&u(`estilo`,f[0]);let p=F(a.exagero,o);p&&u(`exagero`,p[0]);let m=dt(t,a);for(let e of o.split(/[.?!]+(?=\s|$|”|")/u))if(/\p{L}/u.test(e)){if(ct(e,t,a,u),rt(e,c,a,u),ot(e,t,a,u),r===`pergunta`){let t=F(a.causa,e);t&&u(`causa_sem_prova`,t[0])}else e.search(P)<0&&u(`afirmacao_sem_numero`,e),st(e,m,c,a,u)}return l}function rt(e,t,n,r){let i=function(e,t,n){let r=I(e,n),i=[...e.matchAll(P)];return r.length>1&&r.length===i.length&&(r.at(-1)?.index??0)<(i[0]?.index??0)&&i.every((e,n)=>tt[t(e[0])?.id.split(`.`)[0]]?.includes(r[n]?.metrica))}(e,t,n),a=L(e,n),o,s;for(let c of e.split(n.liga)){let e=[...c.matchAll(P)];e.forEach((l,u)=>{let d=t(l[0]),f=d?.id.split(`.`)[0];if(!d||!(f in tt)||d.tipo===`texto`)return;let p=c.slice((e[u-1]?.index??-1)+1,l.index),m=c.slice(l.index+1,e[u+1]?.index);if(at(d,c,l.index,n)||r(`periodo_trocado`,c),d.tipo===`data`)return;let h=n.metricas.find(([,,e])=>e.test(m))?.[0],g=h??I(p,n).at(-1)?.metrica??I(m.split(`,`)[0],n)[0]?.metrica??I(c.slice(0,l.index),n).at(-1)?.metrica??o;if(g?!i&&!tt[f].includes(g)&&r(`metrica_trocada`,c):r(`numero_sem_nome`,c),d.tipo!==`variacao`)return;let _=I(p,n).at(-1),v=_?p.lastIndexOf(`,`,_.index)+1:0,y=L(p.slice(v),n).at(-1)??L(m.split(`,`)[0],n)[0]??(h||/\p{L}/u.test(p)?void 0:s),b=d.valor;if(y){nn(y,b)||r(`direcao_trocada`,c);return}let x=i||h||_&&it.test(p.slice(_.fim)),[S]=a;x&&S&&a.length===1?nn(S,b)||r(`direcao_trocada`,c):x||F(n.neutro,p)||F(n.neutro,m)||r(`direcao_incerta`,c)}),o=I(c,n).at(-1)?.metrica??o,s=L(c,n).at(-1)??s}}var it=/^\s*(?:\p{L}{1,3}\s+)?\(?$/u;function at(e,t,n,r){let[i,a]=[t.slice(0,n),t.slice(n+1)],o=r.de.test(i)&&r.paraDepois.test(a),s=r.paraAntes.test(i),c=`${i.split(`,`).at(-1)} ${a.split(`,`)[0]}`,[l,u]=[F(r.antes,c),F(r.agora,c)];return/\.(?:anterior|melhor_dia_anterior)/.test(e.id)?s||u&&!l?!1:e.tipo===`data`||o||F(r.antes,t)!==null:!/\.(?:atual|melhor_dia\w*)$/.test(e.id)||s||!o&&(u!==null||!F(r.naAnterior,c))}function ot(e,t,n,r){let i=`interacoes`;for(let a of e.split(n.liga)){let e=I(a,n)[0]?.metrica??i;for(let i of[`acima`,`abaixo`,`dentro`]){let o=F(n[i],a),s=t.situacao[e];o&&s&&s!==`sem_base`&&s===i===tn(a,o.index,n)&&r(`direcao_trocada`,a)}i=I(a,n).at(-1)?.metrica??i}}function st(e,t,n,r,i){if(F(r.hipotese,e))return;let a=F(r.causa,e);if(a)return i(`causa_sem_prova`,a[0]);if(F(r.relato,e))return;let o=ut(e).find(e=>t.has(N(e))),s=[...e.matchAll(P)].some(e=>n(e[0])?.tipo===`texto`);(o||s)&&i(`causa_sem_prova`,o??e)}function ct(e,t,n,r){let i=new Set(ut(`${t.conta} ${lt(t)}`).map(N));for(let t of e.matchAll(/\p{Lu}\p{Ll}[\p{L}’'-]*/gu))/^[\s“"'(¿]*$|[:“"]\s*$/u.test(e.slice(0,t.index))||F(n.nomes,t[0])||i.has(N(t[0].toLowerCase()))||r(`fora_da_planilha`,t[0])}var lt=e=>[...e.fatos.values()].flatMap(e=>e.tipo===`texto`?[e.valor]:[]).join(` `),ut=e=>e.toLowerCase().match(/\p{L}{3,}|(?<!\p{L})ads?(?!\p{L})/gu)??[],N=e=>e.normalize(`NFD`).replace(/\p{M}/gu,``).slice(0,5),dt=(e,t)=>new Set(ut(lt(e)).filter(e=>!F(t.vazias,e)&&I(e,t).length===0).map(N)),en=57344,P=/[\ue000-\uf8ff]/gu,F=(e,t)=>(e.lastIndex=0,e.exec(t)),I=(e,t)=>t.metricas.flatMap(([t,n])=>[...e.matchAll(n)].map(e=>({metrica:t,index:e.index,fim:e.index+e[0].length}))).sort((e,t)=>e.index-t.index),tn=(e,t,n)=>F(n.nega,e.slice(0,t).split(/\s+/).slice(-4).join(` `))!==null,L=(e,t)=>[`sobe`,`desce`,`parado`].flatMap(n=>[...e.matchAll(t[n])].map(e=>({dita:n,index:e.index}))).sort((e,t)=>e.index-t.index).map(({dita:n,index:r})=>({dita:n,negada:tn(e,r,t)}));function nn({dita:e,negada:t},n){return(e===`parado`?Math.abs(n)<=.1:Math.abs(n)>=.005&&n>0==(e===`sobe`))!==t}var rn=new Map,t={grandezas:{alcance:`Reach`,visualizacoes:`Views`,interacoes:`Interactions`,visitas_perfil:`Profile visits`,novos_seguidores:`New followers`,repeticao:`Repetition`,taxa_visita:`Profile visit rate`,taxa_seguir:`Follow rate`},finais:{atual:`this week`,anterior:`in the previous week`,variacao:`change against the previous week`,sem_melhor_dia:`change without the best day of each week`,contra_duas_antes:`change against two weeks ago`,variacao_sem_ajuste:`change if the sheet is added up as it is`,normal_min:`start of the usual range`,normal_max:`end of the usual range`,melhor_dia:`best day of the week`,melhor_dia_valor:`total on the best day`,melhor_dia_parcela:`share of the week that came from the best day`,melhor_dia_nota:`sheet note on the best day`,melhor_dia_anterior:`best day of the previous week`,melhor_dia_anterior_valor:`total on the best day of the previous week`,melhor_dia_anterior_parcela:`share of the previous week that came from its best day`,melhor_dia_anterior_nota:`sheet note on the best day of the previous week`},avulsos:{"semana.faltando":`Days without numbers this week`,"anterior.faltando":`Days without numbers in the previous week`,"historico.semanas":`Complete weeks before this one in the sheet`,"historico.minimo":`Weeks the usual range needs`,nota:`Sheet note`,nota_dia:`Day of the note`},vereditos:{depende_de_um_dia:{titulo:`One day made the week`,decisao:`Don’t present this week as a trend.`,resumo:[`The best day was {interacoes.melhor_dia}. On its own, it brought {interacoes.melhor_dia_parcela} of the week’s interactions.`,`Overall, interactions came in at {interacoes.variacao} against the previous week. Without the best day of each week, interactions come in at {interacoes.sem_melhor_dia}.`,`The sheet has a note on that day: “{interacoes.melhor_dia_nota}”.`],pergunta:[`Can whatever went out that day be repeated, or was it a one-off?`],porques:{mostrar_sem_pico:`A client who only sees interactions at {interacoes.variacao} will expect the same next week; without the best day, they come in at {interacoes.sem_melhor_dia}.`,repetir_formato:`If the result comes back with another topic, it was the format. If it doesn’t, it was that day’s subject.`,anotar_origem:`Without a note, a month from now nobody will remember what set that day apart.`}},semana_anterior_teve_pico:{titulo:`The previous week was the outlier`,decisao:`Don’t present this week as a drop.`,resumo:[`Interactions came in at {interacoes.variacao}, but the base was high: in the previous week a single day, {interacoes.melhor_dia_anterior}, brought {interacoes.melhor_dia_anterior_parcela} of the total.`,`Against two weeks ago, the change in interactions is {interacoes.contra_duas_antes}.`,`The sheet has a note on the peak day: “{interacoes.melhor_dia_anterior_nota}”.`],tambem:`The previous week had a peak ({interacoes.melhor_dia_anterior}), so the comparison starts from a high base.`,pergunta:[`Does the client already know the previous week had a peak?`],porques:{comparar_antes_do_pico:`It is the fair comparison: interactions at {interacoes.contra_duas_antes} against the week before the peak.`,repetir_formato:`Another topic in the same format shows where the peak came from.`,manter_plano:`Posting more to make up for it would be reacting to the peak, not to the account.`}},mesmas_pessoas:{titulo:`Talking to the same people`,decisao:`Open the content to people who don’t follow yet.`,resumo:[`Reach fell ({alcance.variacao}) and repetition rose ({repeticao.variacao}): each account reached saw the content {repeticao.atual} times a day on average, against {repeticao.anterior} in the previous week.`,`Looking at views alone ({visualizacoes.variacao}) would hide it.`],tambem:`Reach fell ({alcance.variacao}) and repetition rose ({repeticao.variacao}): the same people are seeing it more often.`,pergunta:[`Did the ad audience or the type of post change this week?`],porques:{rever_anuncio:`If an ad is running, high repetition is a sign that its audience is too small.`,conteudo_para_novos:`High repetition suggests the content is circulating among people who already know the account.`,parceria:`It takes the account to an audience that hasn’t seen it yet.`}},alcance_sem_seguidor:{titulo:`Reach went up, followers didn’t`,decisao:`Fix the path to the follow before chasing more reach.`,resumo:[`Reach rose ({alcance.variacao}) and new followers didn’t keep up ({novos_seguidores.variacao}).`,{perda:`visita`,texto:`The bigger loss happens before the profile: {taxa_visita.atual} of the accounts reached opened it, against {taxa_visita.anterior} in the previous week.`},{perda:`seguir`,texto:`The bigger loss happens on the profile: {taxa_seguir.atual} of visits became followers, against {taxa_seguir.anterior} in the previous week.`}],tambem:`Reach rose ({alcance.variacao}) and new followers didn’t keep up ({novos_seguidores.variacao}).`,pergunta:[{perda:`visita`,texto:`Did this week’s content give anyone a reason to open the profile?`},{perda:`seguir`,texto:`Does someone landing on the profile quickly get what the account offers?`},`What does a person find between seeing the content and following the account?`],porques:{convite_ao_perfil:`People see the content and don’t open the profile.`,arrumar_perfil:`People open the profile and don’t stay.`,segurar_verba:`More reach now repeats the same loss on a larger scale.`}},acima_do_normal:{titulo:`Above the usual range`,decisao:`You can present it as growth.`,resumo:[`Interactions added up to {interacoes.atual}, above this account’s usual range, which runs from {interacoes.normal_min} to {interacoes.normal_max}.`,`It wasn’t a single day: the best one, {interacoes.melhor_dia}, brought {interacoes.melhor_dia_parcela} of the week’s interactions.`],pergunta:[`What changed this week that is worth repeating?`],porques:{repetir_mudanca:`A good week is still a hint. If it happens again, you can defend it.`,anotar_origem:`Without a note, a month from now nobody will remember what was different.`,manter_plano:`Changing everything now would erase the clue about what worked.`}},abaixo_do_normal:{titulo:`Below the usual range`,decisao:`Worth acting on this week.`,resumo:[`Interactions added up to {interacoes.atual}, below this account’s usual range, which runs from {interacoes.normal_min} to {interacoes.normal_max}.`,`Reach came in at {alcance.variacao} against the previous week.`,`Without the best day of each week, interactions come in at {interacoes.sem_melhor_dia}.`],pergunta:[`Did less content go out, or did an ad stop this week?`],porques:{conferir_volume:`It is the simplest explanation, and the quickest to rule out.`,conferir_anuncio:`A stopped ad pulls down reach, which came in at {alcance.variacao}.`,anotar_origem:`If the reason is known, the client should read it in the report, not find out later.`}},semana_normal:{titulo:`A normal week`,decisao:`Don’t change the plan because of this week.`,resumo:[`Interactions added up to {interacoes.atual}, {interacoes.variacao} against the previous week.`,`Interactions on this account usually run from {interacoes.normal_min} to {interacoes.normal_max}, so the week is within the usual range.`],pergunta:[`With the account steady, what is worth testing next week?`],porques:{manter_plano:`Changing the calendar over an ordinary swing makes it harder to know what works.`,testar_uma_coisa:`A steady week is the best time: if something moves, you will know what did it.`}},dado_incompleto:{titulo:`Days are missing from the sheet`,decisao:`Complete the sheet before sending.`,resumo:[`Days without numbers this week: {semana.faltando}.`,`Days without numbers in the previous week: {anterior.faltando}.`,`Added up as it is, the week would look like {interacoes.variacao_sem_ajuste}. On the same days of both weeks, the change in interactions is {interacoes.variacao}.`],pergunta:[`Have the numbers for those days shown up in Meta Business Suite yet?`],porques:{completar_planilha:`Meta takes a while to release the latest numbers, so early on Monday the weekend is often missing.`}},sem_historico:{titulo:`Not enough history to judge`,decisao:`Use it to keep track, without drawing conclusions.`,resumo:[`Interactions added up to {interacoes.atual}, {interacoes.variacao} against the previous week.`,`Complete weeks before this one in the sheet: {historico.semanas}. To say what is usual, the calculation needs {historico.minimo}.`],tambem:`It is too early to say what is usual for this account: the calculation needs {historico.minimo} complete weeks before this one, and the sheet has {historico.semanas}.`,pergunta:[`Can you paste this account’s older weeks into the sheet?`],porques:{colar_historico:`With more weeks, the report starts telling change from ordinary swing.`,manter_plano:`Without knowing what is usual, any change would be a shot in the dark.`}},sem_dados:{titulo:`No numbers to compare`,decisao:`Fill in the sheet and run it again.`,resumo:[`The reading starts from interactions, and no day has them filled in for both weeks.`,`Days without numbers this week: {semana.faltando}.`,`Days without numbers in the previous week: {anterior.faltando}.`],pergunta:[`Did this account move to another tab or spreadsheet?`],porques:{completar_planilha:`Without both weeks filled in, there is nothing to compare.`}}},acoes:{mostrar_sem_pico:`Show the week with and without its best day`,repetir_formato:`Post the peak’s format again, on another topic`,anotar_origem:`Write down in the sheet what was different`,comparar_antes_do_pico:`Compare with the week before the peak`,manter_plano:`Keep the calendar as it is`,conteudo_para_novos:`Post something that makes sense to people who don’t follow yet`,rever_anuncio:`Widen the ad’s audience and cap its frequency`,parceria:`Post in collaboration with another profile`,convite_ao_perfil:`Say in the content itself why the profile is worth opening`,arrumar_perfil:`Rewrite the bio and pin the posts that explain the account`,segurar_verba:`Hold reach spending until the profile converts`,repetir_mudanca:`Repeat next week what changed in this one`,conferir_volume:`Check whether less content went out than usual`,conferir_anuncio:`Check whether an ad stopped`,testar_uma_coisa:`Test a single change next week`,completar_planilha:`Fill in the missing days and run it again`,colar_historico:`Paste the older weeks into the sheet`},avisos:{coluna_ausente:`I couldn’t find the {detalhe} column.`,data_invalida:`Row {linha}: the date “{detalhe}” wasn’t understood, so the row was left out.`,data_repetida:`Row {linha}: repeated date. The last one counts; row {detalhe} was ignored.`,valor_invalido:`Cell {coluna}{linha}: “{detalhe}” isn’t a count, so it was left out.`,valor_impossivel:`Row {linha}: there is more reach or more interactions than views. Please check.`,planilha_vazia:`The sheet has no row with a date.`},problemas:{forma:`The text didn’t come in the agreed format.`,marcador_desconhecido:`It cites a fact that doesn’t exist in this analysis.`,numero_digitado:`It has a typed number. Numbers only come in through markers, from the sheet.`,direcao_trocada:`It says something rose when it fell, or the other way round.`,metrica_trocada:`It credits one metric with another metric’s number.`,afirmacao_sem_numero:`It makes a claim without citing a number or a note from the sheet.`,numero_sem_nome:`It gives a number without saying which metric it belongs to.`,direcao_incerta:`It doesn’t say clearly whether it rose, fell or held steady.`,periodo_trocado:`It puts the number in the wrong week, or doesn’t say it is from the previous one.`,causa_sem_prova:`It treats a reason as fact. The numbers show what changed, not why.`,fora_da_planilha:`It mentions a name that isn’t in the sheet.`,alerta_omitido:`It doesn’t cite the fact that decided the week.`,acao_fora_do_repertorio:`It recommends an action that isn’t in this week’s repertoire.`,exagero:`It uses a word of exaggeration that no fact supports.`,estilo:`It breaks the style: exclamation mark, emoji, em dash, link or markup.`},email:{rascunho:`Draft for review. Nothing was sent to the client.`,colunas:{metrica:`Metric`,semana:`Week`,anterior:`Previous`,variacao:`Change`,normal:`Usual range`},faixa:`{normal_min} to {normal_max}`,semFaixa:`no history yet`,situacao:{dentro:`within`,acima:`above`,abaixo:`below`,sem_base:``},acoes:`What to do`,peso:`{impacto} impact, {esforco} effort`,niveis:{alto:`high`,medio:`medium`,baixo:`low`},pergunta:`To ask in the meeting`,notas:`Noted in the sheet`,ressalva:`No numbers for {semana.faltando}. The two weeks were compared only on the days both of them have.`,avisos:`Check in the sheet`,comoLer:`Usual range: median of the last {historico.semanas} weeks, plus three typical deviations on each side. The mark shows this week.`,abrirCelula:`Every number opens the cells it came from.`,escritoPorModelo:`Text written by {modelo} and approved by the automatic check.`,escritoPorRegra:`Text written by rule, without a language model.`,modeloRecusado:`The model’s text was rejected by the check. This one was written by rule.`}},R={pt:{grandezas:{alcance:`Alcance`,visualizacoes:`Visualizações`,interacoes:`Interações`,visitas_perfil:`Visitas ao perfil`,novos_seguidores:`Novos seguidores`,repeticao:`Repetição`,taxa_visita:`Taxa de visita ao perfil`,taxa_seguir:`Taxa de seguir`},finais:{atual:`nesta semana`,anterior:`na semana anterior`,variacao:`variação contra a semana anterior`,sem_melhor_dia:`variação sem o melhor dia de cada semana`,contra_duas_antes:`variação contra duas semanas atrás`,variacao_sem_ajuste:`variação somando a planilha como está`,normal_min:`começo da faixa do normal`,normal_max:`fim da faixa do normal`,melhor_dia:`melhor dia da semana`,melhor_dia_valor:`total do melhor dia`,melhor_dia_parcela:`parte da semana que veio do melhor dia`,melhor_dia_nota:`nota da planilha no melhor dia`,melhor_dia_anterior:`melhor dia da semana anterior`,melhor_dia_anterior_valor:`total do melhor dia da semana anterior`,melhor_dia_anterior_parcela:`parte da semana anterior que veio do melhor dia`,melhor_dia_anterior_nota:`nota da planilha no melhor dia da semana anterior`},avulsos:{"semana.faltando":`Dias sem número nesta semana`,"anterior.faltando":`Dias sem número na semana anterior`,"historico.semanas":`Semanas completas antes desta na planilha`,"historico.minimo":`Semanas que a faixa do normal exige`,nota:`Nota da planilha`,nota_dia:`Dia da nota`},vereditos:{depende_de_um_dia:{titulo:`Um dia fez a semana`,decisao:`Não apresente esta semana como tendência.`,resumo:[`O melhor dia foi {interacoes.melhor_dia}: sozinho, respondeu por {interacoes.melhor_dia_parcela} das interações da semana.`,`No total, as interações ficaram em {interacoes.variacao} contra a semana anterior. Sem o melhor dia das duas semanas, as interações ficam em {interacoes.sem_melhor_dia}.`,`A planilha anota nesse dia: “{interacoes.melhor_dia_nota}”.`],pergunta:[`O que saiu nesse dia dá para repetir ou foi um caso único?`],porques:{mostrar_sem_pico:`Quem só vê as interações em {interacoes.variacao} espera o mesmo na semana que vem; sem o melhor dia, elas ficam em {interacoes.sem_melhor_dia}.`,repetir_formato:`Se o resultado voltar com outro tema, foi o formato. Se não voltar, foi o assunto daquele dia.`,anotar_origem:`Sem anotação, daqui a um mês ninguém lembra o que esse dia teve de diferente.`}},semana_anterior_teve_pico:{titulo:`A semana anterior é que foi fora da curva`,decisao:`Não apresente esta semana como queda.`,resumo:[`As interações ficaram em {interacoes.variacao}, mas a base estava alta: na semana anterior, um dia só, {interacoes.melhor_dia_anterior}, respondeu por {interacoes.melhor_dia_anterior_parcela} do total.`,`Contra duas semanas atrás, a variação das interações é {interacoes.contra_duas_antes}.`,`A planilha anota no dia do pico: “{interacoes.melhor_dia_anterior_nota}”.`],tambem:`A semana anterior teve um pico ({interacoes.melhor_dia_anterior}), então a comparação parte de uma base alta.`,pergunta:[`O cliente já sabe que a semana anterior teve um pico?`],porques:{comparar_antes_do_pico:`É a comparação justa: interações em {interacoes.contra_duas_antes} contra a semana antes do pico.`,repetir_formato:`Outro tema no mesmo formato mostra de onde veio o pico.`,manter_plano:`Publicar mais para compensar seria reagir ao pico, não à conta.`}},mesmas_pessoas:{titulo:`Falando com as mesmas pessoas`,decisao:`Abra o conteúdo para quem ainda não segue.`,resumo:[`O alcance caiu ({alcance.variacao}) e a repetição subiu ({repeticao.variacao}): cada conta alcançada viu o conteúdo {repeticao.atual} vezes por dia, em média, contra {repeticao.anterior} na semana anterior.`,`Quem olha só as visualizações ({visualizacoes.variacao}) não percebe.`],tambem:`O alcance caiu ({alcance.variacao}) e a repetição subiu ({repeticao.variacao}): são as mesmas pessoas vendo mais vezes.`,pergunta:[`O público do anúncio ou o tipo de post mudou nesta semana?`],porques:{rever_anuncio:`Se houver anúncio no ar, repetição alta é sinal de público pequeno demais.`,conteudo_para_novos:`Repetição alta indica conteúdo rodando entre quem já conhece a conta.`,parceria:`Leva a conta a um público que ainda não a viu.`}},alcance_sem_seguidor:{titulo:`Alcance subiu, seguidor não`,decisao:`Conserte o caminho até o seguidor antes de buscar mais alcance.`,resumo:[`O alcance subiu ({alcance.variacao}) e os novos seguidores não acompanharam ({novos_seguidores.variacao}).`,{perda:`visita`,texto:`A perda maior está antes do perfil: {taxa_visita.atual} das contas alcançadas abriram o perfil, contra {taxa_visita.anterior} na semana anterior.`},{perda:`seguir`,texto:`A perda maior está dentro do perfil: {taxa_seguir.atual} das visitas viraram seguidor, contra {taxa_seguir.anterior} na semana anterior.`}],tambem:`O alcance subiu ({alcance.variacao}) e os novos seguidores não acompanharam ({novos_seguidores.variacao}).`,pergunta:[{perda:`visita`,texto:`O conteúdo da semana deu algum motivo para abrir o perfil?`},{perda:`seguir`,texto:`Quem chega ao perfil entende logo o que a conta entrega?`},`O que a pessoa encontra entre ver o conteúdo e seguir a conta?`],porques:{convite_ao_perfil:`Quem vê o conteúdo não está abrindo o perfil.`,arrumar_perfil:`Quem abre o perfil não está ficando.`,segurar_verba:`Mais alcance agora repete a mesma perda em escala maior.`}},acima_do_normal:{titulo:`Subiu além do normal`,decisao:`Pode apresentar como crescimento.`,resumo:[`As interações somaram {interacoes.atual}, acima da faixa do normal desta conta, que vai de {interacoes.normal_min} a {interacoes.normal_max}.`,`Não foi um dia só: o melhor, {interacoes.melhor_dia}, respondeu por {interacoes.melhor_dia_parcela} das interações da semana.`],pergunta:[`O que mudou nesta semana que vale repetir?`],porques:{repetir_mudanca:`Uma semana boa ainda é indício. Se repetir, dá para defender.`,anotar_origem:`Sem anotação, daqui a um mês ninguém lembra o que foi diferente.`,manter_plano:`Mexer em tudo agora apagaria a pista do que funcionou.`}},abaixo_do_normal:{titulo:`Caiu além do normal`,decisao:`Vale agir nesta semana.`,resumo:[`As interações somaram {interacoes.atual}, abaixo da faixa do normal desta conta, que vai de {interacoes.normal_min} a {interacoes.normal_max}.`,`O alcance ficou em {alcance.variacao} contra a semana anterior.`,`Sem o melhor dia das duas semanas, as interações ficam em {interacoes.sem_melhor_dia}.`],pergunta:[`Saiu menos conteúdo ou algum anúncio parou nesta semana?`],porques:{conferir_volume:`É a explicação mais simples, e a mais rápida de descartar.`,conferir_anuncio:`Anúncio parado derruba o alcance, que ficou em {alcance.variacao}.`,anotar_origem:`Se o motivo for conhecido, o cliente precisa ler no relatório, não descobrir depois.`}},semana_normal:{titulo:`Semana normal`,decisao:`Não mude o plano por causa desta semana.`,resumo:[`As interações somaram {interacoes.atual}, {interacoes.variacao} contra a semana anterior.`,`As interações desta conta costumam ir de {interacoes.normal_min} a {interacoes.normal_max}, então a semana está dentro do normal.`],pergunta:[`Com a conta estável, o que vale testar na próxima semana?`],porques:{manter_plano:`Trocar o calendário por uma oscilação comum atrapalha saber o que funciona.`,testar_uma_coisa:`Semana estável é o melhor momento: se algo mudar, dá para saber o que foi.`}},dado_incompleto:{titulo:`Faltam dias na planilha`,decisao:`Complete a planilha antes de enviar.`,resumo:[`Dias sem número nesta semana: {semana.faltando}.`,`Dias sem número na semana anterior: {anterior.faltando}.`,`Somada como está, a semana pareceria {interacoes.variacao_sem_ajuste}. Nos mesmos dias das duas semanas, a variação das interações é {interacoes.variacao}.`],pergunta:[`Os números desses dias já apareceram no Meta Business Suite?`],porques:{completar_planilha:`A Meta demora a liberar os números mais recentes, então na segunda cedo é comum faltar o fim de semana.`}},sem_historico:{titulo:`Falta histórico para julgar`,decisao:`Use como acompanhamento, sem concluir nada.`,resumo:[`As interações somaram {interacoes.atual}, {interacoes.variacao} contra a semana anterior.`,`Semanas completas antes desta na planilha: {historico.semanas}. Para dizer o que é normal, o cálculo precisa de {historico.minimo}.`],tambem:`Ainda não dá para dizer o que é normal nesta conta: o cálculo precisa de {historico.minimo} semanas completas antes desta, e a planilha tem {historico.semanas}.`,pergunta:[`Dá para colar na planilha as semanas mais antigas desta conta?`],porques:{colar_historico:`Com mais semanas, o relatório passa a separar mudança de oscilação.`,manter_plano:`Sem saber o que é normal, qualquer mudança seria no escuro.`}},sem_dados:{titulo:`Sem número para comparar`,decisao:`Preencha a planilha e rode de novo.`,resumo:[`A leitura parte das interações, e nenhum dia tem interações preenchidas nas duas semanas.`,`Dias sem número nesta semana: {semana.faltando}.`,`Dias sem número na semana anterior: {anterior.faltando}.`],pergunta:[`Esta conta mudou de aba ou de planilha?`],porques:{completar_planilha:`Sem as duas semanas preenchidas, não há o que comparar.`}}},acoes:{mostrar_sem_pico:`Mostrar a semana com e sem o melhor dia`,repetir_formato:`Publicar de novo o formato do pico, com outro tema`,anotar_origem:`Anotar na planilha o que foi diferente`,comparar_antes_do_pico:`Comparar com a semana antes do pico`,manter_plano:`Manter o calendário como está`,conteudo_para_novos:`Publicar algo que faça sentido para quem ainda não segue`,rever_anuncio:`Ampliar o público do anúncio e limitar a frequência`,parceria:`Publicar em parceria com outro perfil`,convite_ao_perfil:`Dizer no próprio conteúdo por que vale abrir o perfil`,arrumar_perfil:`Reescrever a bio e fixar os posts que explicam a conta`,segurar_verba:`Segurar verba de alcance até o perfil converter`,repetir_mudanca:`Repetir na próxima semana o que mudou nesta`,conferir_volume:`Conferir se saiu menos conteúdo que o de costume`,conferir_anuncio:`Conferir se algum anúncio parou`,testar_uma_coisa:`Testar uma mudança só na próxima semana`,completar_planilha:`Preencher os dias que faltam e rodar de novo`,colar_historico:`Colar as semanas antigas na planilha`},avisos:{coluna_ausente:`Não encontrei a coluna {detalhe}.`,data_invalida:`Linha {linha}: a data “{detalhe}” não foi entendida e a linha ficou de fora.`,data_repetida:`Linha {linha}: data repetida. Vale a última; a linha {detalhe} foi ignorada.`,valor_invalido:`Célula {coluna}{linha}: “{detalhe}” não é uma contagem e ficou de fora.`,valor_impossivel:`Linha {linha}: há mais alcance ou interações do que visualizações. Confira.`,planilha_vazia:`A planilha não tem nenhuma linha com data.`},problemas:{forma:`O texto não veio no formato combinado.`,marcador_desconhecido:`Cita um fato que não existe nesta análise.`,numero_digitado:`Tem número digitado. Número só entra por marcador, vindo da planilha.`,direcao_trocada:`Diz que subiu o que caiu, ou o contrário.`,metrica_trocada:`Atribui o número de uma métrica a outra.`,afirmacao_sem_numero:`Afirma sem citar número nem anotação da planilha.`,numero_sem_nome:`Traz um número sem dizer de qual métrica ele é.`,direcao_incerta:`Não diz com clareza se subiu, caiu ou ficou estável.`,periodo_trocado:`Troca a semana do número, ou não avisa que ele é da semana anterior.`,causa_sem_prova:`Trata um motivo como fato. Os números mostram o que mudou, não por quê.`,fora_da_planilha:`Cita um nome que não está na planilha.`,alerta_omitido:`Não cita o fato que decidiu a semana.`,acao_fora_do_repertorio:`Recomenda uma ação que não está no repertório desta semana.`,exagero:`Usa palavra de exagero que nenhum fato sustenta.`,estilo:`Foge do estilo: exclamação, emoji, travessão, link ou marcação.`},email:{rascunho:`Rascunho para revisão. Nada foi enviado ao cliente.`,colunas:{metrica:`Métrica`,semana:`Semana`,anterior:`Anterior`,variacao:`Variação`,normal:`Faixa do normal`},faixa:`{normal_min} a {normal_max}`,semFaixa:`sem histórico`,situacao:{dentro:`dentro`,acima:`acima`,abaixo:`abaixo`,sem_base:``},acoes:`O que fazer`,peso:`Impacto {impacto}, esforço {esforco}`,niveis:{alto:`alto`,medio:`médio`,baixo:`baixo`},pergunta:`Para perguntar na reunião`,notas:`Anotado na planilha`,ressalva:`Sem número em {semana.faltando}. As duas semanas foram comparadas só nos dias que existem nas duas.`,avisos:`Confira na planilha`,comoLer:`Faixa do normal: mediana das últimas {historico.semanas} semanas, com três desvios típicos para cada lado. O traço marca esta semana.`,abrirCelula:`Cada número abre as células de onde saiu.`,escritoPorModelo:`Texto escrito por {modelo} e aprovado na conferência automática.`,escritoPorRegra:`Texto escrito por regra, sem modelo de linguagem.`,modeloRecusado:`O texto do modelo foi recusado na conferência. Este foi escrito por regra.`}},en:t,es:{grandezas:{alcance:`Alcance`,visualizacoes:`Visualizaciones`,interacoes:`Interacciones`,visitas_perfil:`Visitas al perfil`,novos_seguidores:`Nuevos seguidores`,repeticao:`Repetición`,taxa_visita:`Tasa de visita al perfil`,taxa_seguir:`Tasa de seguimiento`},finais:{atual:`en esta semana`,anterior:`en la semana anterior`,variacao:`variación frente a la semana anterior`,sem_melhor_dia:`variación sin el mejor día de cada semana`,contra_duas_antes:`variación frente a hace dos semanas`,variacao_sem_ajuste:`variación sumando la planilla tal como está`,normal_min:`inicio del rango habitual`,normal_max:`fin del rango habitual`,melhor_dia:`mejor día de la semana`,melhor_dia_valor:`total del mejor día`,melhor_dia_parcela:`parte de la semana que vino del mejor día`,melhor_dia_nota:`nota de la planilla en el mejor día`,melhor_dia_anterior:`mejor día de la semana anterior`,melhor_dia_anterior_valor:`total del mejor día de la semana anterior`,melhor_dia_anterior_parcela:`parte de la semana anterior que vino del mejor día`,melhor_dia_anterior_nota:`nota de la planilla en el mejor día de la semana anterior`},avulsos:{"semana.faltando":`Días sin número en esta semana`,"anterior.faltando":`Días sin número en la semana anterior`,"historico.semanas":`Semanas completas antes de esta en la planilla`,"historico.minimo":`Semanas que exige el rango habitual`,nota:`Nota de la planilla`,nota_dia:`Día de la nota`},vereditos:{depende_de_um_dia:{titulo:`Un día hizo la semana`,decisao:`No presentes esta semana como tendencia.`,resumo:[`El mejor día fue {interacoes.melhor_dia}: solo, respondió por {interacoes.melhor_dia_parcela} de las interacciones de la semana.`,`En total, las interacciones quedaron en {interacoes.variacao} frente a la semana anterior. Sin el mejor día de las dos semanas, las interacciones quedan en {interacoes.sem_melhor_dia}.`,`La planilla anota en ese día: “{interacoes.melhor_dia_nota}”.`],pergunta:[`¿Lo que salió ese día se puede repetir o fue un caso único?`],porques:{mostrar_sem_pico:`Quien solo ve las interacciones en {interacoes.variacao} espera lo mismo la semana que viene; sin el mejor día, quedan en {interacoes.sem_melhor_dia}.`,repetir_formato:`Si el resultado vuelve con otro tema, fue el formato. Si no vuelve, fue el asunto de ese día.`,anotar_origem:`Sin anotación, dentro de un mes nadie recuerda qué tuvo de distinto ese día.`}},semana_anterior_teve_pico:{titulo:`La semana anterior fue la que se salió de lo habitual`,decisao:`No presentes esta semana como caída.`,resumo:[`Las interacciones quedaron en {interacoes.variacao}, pero la base estaba alta: en la semana anterior, un solo día, {interacoes.melhor_dia_anterior}, respondió por {interacoes.melhor_dia_anterior_parcela} del total.`,`Frente a hace dos semanas, la variación de las interacciones es {interacoes.contra_duas_antes}.`,`La planilla anota en el día del pico: “{interacoes.melhor_dia_anterior_nota}”.`],tambem:`La semana anterior tuvo un pico ({interacoes.melhor_dia_anterior}), así que la comparación parte de una base alta.`,pergunta:[`¿El cliente ya sabe que la semana anterior tuvo un pico?`],porques:{comparar_antes_do_pico:`Es la comparación justa: interacciones en {interacoes.contra_duas_antes} frente a la semana anterior al pico.`,repetir_formato:`Otro tema en el mismo formato muestra de dónde vino el pico.`,manter_plano:`Publicar más para compensar sería reaccionar al pico, no a la cuenta.`}},mesmas_pessoas:{titulo:`Hablando con las mismas personas`,decisao:`Abre el contenido a quien todavía no sigue.`,resumo:[`El alcance cayó ({alcance.variacao}) y la repetición subió ({repeticao.variacao}): cada cuenta alcanzada vio el contenido {repeticao.atual} veces al día, en promedio, contra {repeticao.anterior} en la semana anterior.`,`Quien mira solo las visualizaciones ({visualizacoes.variacao}) no lo percibe.`],tambem:`El alcance cayó ({alcance.variacao}) y la repetición subió ({repeticao.variacao}): son las mismas personas viéndolo más veces.`,pergunta:[`¿El público del anuncio o el tipo de post cambió esta semana?`],porques:{rever_anuncio:`Si hay un anuncio en marcha, una repetición alta es señal de un público demasiado pequeño.`,conteudo_para_novos:`Una repetición alta indica contenido circulando entre quien ya conoce la cuenta.`,parceria:`Lleva la cuenta a un público que todavía no la vio.`}},alcance_sem_seguidor:{titulo:`El alcance subió, el seguidor no`,decisao:`Arregla el camino hasta el seguidor antes de buscar más alcance.`,resumo:[`El alcance subió ({alcance.variacao}) y los nuevos seguidores no acompañaron ({novos_seguidores.variacao}).`,{perda:`visita`,texto:`La pérdida mayor está antes del perfil: {taxa_visita.atual} de las cuentas alcanzadas abrieron el perfil, contra {taxa_visita.anterior} en la semana anterior.`},{perda:`seguir`,texto:`La pérdida mayor está dentro del perfil: {taxa_seguir.atual} de las visitas se volvieron seguidor, contra {taxa_seguir.anterior} en la semana anterior.`}],tambem:`El alcance subió ({alcance.variacao}) y los nuevos seguidores no acompañaron ({novos_seguidores.variacao}).`,pergunta:[{perda:`visita`,texto:`¿El contenido de la semana dio algún motivo para abrir el perfil?`},{perda:`seguir`,texto:`¿Quien llega al perfil entiende pronto lo que la cuenta entrega?`},`¿Qué encuentra la persona entre ver el contenido y seguir la cuenta?`],porques:{convite_ao_perfil:`Quien ve el contenido no está abriendo el perfil.`,arrumar_perfil:`Quien abre el perfil no se está quedando.`,segurar_verba:`Más alcance ahora repite la misma pérdida a mayor escala.`}},acima_do_normal:{titulo:`Subió más allá de lo habitual`,decisao:`Puedes presentarlo como crecimiento.`,resumo:[`Las interacciones sumaron {interacoes.atual}, por encima del rango habitual de esta cuenta, que va de {interacoes.normal_min} a {interacoes.normal_max}.`,`No fue un solo día: el mejor, {interacoes.melhor_dia}, respondió por {interacoes.melhor_dia_parcela} de las interacciones de la semana.`],pergunta:[`¿Qué cambió esta semana que vale la pena repetir?`],porques:{repetir_mudanca:`Una semana buena sigue siendo un indicio. Si se repite, se puede defender.`,anotar_origem:`Sin anotación, dentro de un mes nadie recuerda qué fue distinto.`,manter_plano:`Cambiarlo todo ahora borraría la pista de lo que funcionó.`}},abaixo_do_normal:{titulo:`Cayó más allá de lo habitual`,decisao:`Vale la pena actuar esta semana.`,resumo:[`Las interacciones sumaron {interacoes.atual}, por debajo del rango habitual de esta cuenta, que va de {interacoes.normal_min} a {interacoes.normal_max}.`,`El alcance quedó en {alcance.variacao} frente a la semana anterior.`,`Sin el mejor día de las dos semanas, las interacciones quedan en {interacoes.sem_melhor_dia}.`],pergunta:[`¿Salió menos contenido o algún anuncio se detuvo esta semana?`],porques:{conferir_volume:`Es la explicación más simple, y la más rápida de descartar.`,conferir_anuncio:`Un anuncio detenido baja el alcance, que quedó en {alcance.variacao}.`,anotar_origem:`Si el motivo se conoce, el cliente necesita leerlo en el informe, no descubrirlo después.`}},semana_normal:{titulo:`Semana habitual`,decisao:`No cambies el plan por esta semana.`,resumo:[`Las interacciones sumaron {interacoes.atual}, {interacoes.variacao} frente a la semana anterior.`,`Las interacciones de esta cuenta suelen ir de {interacoes.normal_min} a {interacoes.normal_max}, así que la semana está dentro del rango habitual.`],pergunta:[`Con la cuenta estable, ¿qué vale la pena probar la próxima semana?`],porques:{manter_plano:`Cambiar el calendario por una oscilación común dificulta saber qué funciona.`,testar_uma_coisa:`Una semana estable es el mejor momento: si algo cambia, se puede saber qué fue.`}},dado_incompleto:{titulo:`Faltan días en la planilla`,decisao:`Completa la planilla antes de enviar.`,resumo:[`Días sin número en esta semana: {semana.faltando}.`,`Días sin número en la semana anterior: {anterior.faltando}.`,`Sumada tal como está, la semana parecería {interacoes.variacao_sem_ajuste}. En los mismos días de las dos semanas, la variación de las interacciones es {interacoes.variacao}.`],pergunta:[`¿Los números de esos días ya aparecieron en Meta Business Suite?`],porques:{completar_planilha:`Meta tarda en liberar los números más recientes, así que al inicio de la semana es común que falte el fin de semana.`}},sem_historico:{titulo:`Falta historial para juzgar`,decisao:`Úsalo como seguimiento, sin concluir nada.`,resumo:[`Las interacciones sumaron {interacoes.atual}, {interacoes.variacao} frente a la semana anterior.`,`Semanas completas antes de esta en la planilla: {historico.semanas}. Para decir qué es habitual, el cálculo necesita {historico.minimo}.`],tambem:`Todavía no se puede decir qué es habitual en esta cuenta: el cálculo necesita {historico.minimo} semanas completas antes de esta, y la planilla tiene {historico.semanas}.`,pergunta:[`¿Se pueden pegar en la planilla las semanas más antiguas de esta cuenta?`],porques:{colar_historico:`Con más semanas, el informe pasa a separar el cambio de la oscilación.`,manter_plano:`Sin saber qué es habitual, cualquier cambio sería a ciegas.`}},sem_dados:{titulo:`Sin números para comparar`,decisao:`Completa la planilla y ejecútalo de nuevo.`,resumo:[`La lectura parte de las interacciones, y ningún día tiene interacciones completas en las dos semanas.`,`Días sin número en esta semana: {semana.faltando}.`,`Días sin número en la semana anterior: {anterior.faltando}.`],pergunta:[`¿Esta cuenta cambió de pestaña o de planilla?`],porques:{completar_planilha:`Sin las dos semanas completas, no hay nada que comparar.`}}},acoes:{mostrar_sem_pico:`Mostrar la semana con y sin el mejor día`,repetir_formato:`Publicar de nuevo el formato del pico, con otro tema`,anotar_origem:`Anotar en la planilla qué fue distinto`,comparar_antes_do_pico:`Comparar con la semana anterior al pico`,manter_plano:`Mantener el calendario como está`,conteudo_para_novos:`Publicar algo que tenga sentido para quien todavía no sigue`,rever_anuncio:`Ampliar el público del anuncio y limitar la frecuencia`,parceria:`Publicar en colaboración con otro perfil`,convite_ao_perfil:`Decir en el propio contenido por qué vale abrir el perfil`,arrumar_perfil:`Reescribir la bio y fijar los posts que explican la cuenta`,segurar_verba:`Retener el gasto de alcance hasta que el perfil convierta`,repetir_mudanca:`Repetir la próxima semana lo que cambió en esta`,conferir_volume:`Comprobar si salió menos contenido que de costumbre`,conferir_anuncio:`Comprobar si algún anuncio se detuvo`,testar_uma_coisa:`Probar un solo cambio la próxima semana`,completar_planilha:`Completar los días que faltan y ejecutarlo de nuevo`,colar_historico:`Pegar las semanas antiguas en la planilla`},avisos:{coluna_ausente:`No encontré la columna {detalhe}.`,data_invalida:`Fila {linha}: la fecha “{detalhe}” no se entendió y la fila quedó fuera.`,data_repetida:`Fila {linha}: fecha repetida. Vale la última; la fila {detalhe} se ignoró.`,valor_invalido:`Celda {coluna}{linha}: “{detalhe}” no es un recuento y quedó fuera.`,valor_impossivel:`Fila {linha}: hay más alcance o más interacciones que visualizaciones. Revísalo.`,planilha_vazia:`La planilla no tiene ninguna fila con fecha.`},problemas:{forma:`El texto no vino en el formato acordado.`,marcador_desconhecido:`Cita un hecho que no existe en este análisis.`,numero_digitado:`Tiene un número escrito. El número solo entra por marcador, desde la planilla.`,direcao_trocada:`Dice que subió lo que cayó, o al contrario.`,metrica_trocada:`Atribuye el número de una métrica a otra.`,afirmacao_sem_numero:`Afirma sin citar un número ni una anotación de la planilla.`,numero_sem_nome:`Trae un número sin decir de qué métrica es.`,direcao_incerta:`No dice con claridad si subió, cayó o se mantuvo estable.`,periodo_trocado:`Cambia la semana del número, o no avisa que es de la semana anterior.`,causa_sem_prova:`Trata un motivo como hecho. Los números muestran qué cambió, no por qué.`,fora_da_planilha:`Cita un nombre que no está en la planilla.`,alerta_omitido:`No cita el hecho que decidió la semana.`,acao_fora_do_repertorio:`Recomienda una acción que no está en el repertorio de esta semana.`,exagero:`Usa una palabra de exagero que ningún hecho sostiene.`,estilo:`Se sale del estilo: exclamación, emoji, raya, enlace o marcado.`},email:{rascunho:`Borrador para revisión. Nada se envió al cliente.`,colunas:{metrica:`Métrica`,semana:`Semana`,anterior:`Anterior`,variacao:`Variación`,normal:`Rango habitual`},faixa:`{normal_min} a {normal_max}`,semFaixa:`sin historial`,situacao:{dentro:`dentro`,acima:`encima`,abaixo:`debajo`,sem_base:``},acoes:`Qué hacer`,peso:`Impacto {impacto}, esfuerzo {esforco}`,niveis:{alto:`alto`,medio:`medio`,baixo:`bajo`},pergunta:`Para preguntar en la reunión`,notas:`Anotado en la planilla`,ressalva:`Sin número en {semana.faltando}. Las dos semanas se compararon solo en los días que existen en ambas.`,avisos:`Revisa en la planilla`,comoLer:`Rango habitual: mediana de las últimas {historico.semanas} semanas, con tres desvíos típicos hacia cada lado. La marca señala esta semana.`,abrirCelula:`Cada número abre las celdas de donde salió.`,escritoPorModelo:`Texto escrito por {modelo} y aprobado en la revisión automática.`,escritoPorRegra:`Texto escrito por regla, sin modelo de lenguaje.`,modeloRecusado:`El texto del modelo fue rechazado en la revisión. Este se escribió por regla.`}},it:t,fr:t},on={texto:`–`};function sn({analise:{fatos:e},rascunho:t}){let n=new Set([...t.resumo,...t.acoes.map(e=>e.porque),t.pergunta].flatMap(oe).map(t=>cn(e,t)));return[...e.keys()].filter(t=>/^nota\.\d+$/.test(t)&&!n.has(cn(e,t))).map(e=>`{${e}_dia}: {${e}}`)}var cn=(e,t)=>{let n=e.get(t);return n?.tipo===`texto`?n.valor:void 0};function ln(e,{idioma:t}){let n=R[t],r=e.detalhe??``,i=E.includes(r)?n.grandezas[r]:r;return n.avisos[e.codigo].replace(`{linha}`,String(e.linha??``)).replace(`{coluna}`,e.coluna??``).replace(`{detalhe}`,()=>i)}var z=e=>Object.entries(e).map(([e,t])=>`${e}:${t}`).join(`;`),n={padding:`0 0 6px 8px`,color:`#59636e`,"font-size":`13px`,"font-weight":400,"text-align":`right`,"vertical-align":`bottom`},r={padding:`9px 0 9px 8px`,"border-top":`1px solid #dfe3e7`,"text-align":`right`,"vertical-align":`top`,"font-variant-numeric":`tabular-nums`},un={"text-align":`left`,"padding-left":0},H={corpo:z({"max-width":`600px`,margin:`0 auto`,padding:`28px 24px 32px`,background:`#ffffff`,color:`#15191d`,"font-family":`'Libre Franklin','Helvetica Neue',Arial,sans-serif`,"font-size":`16px`,"line-height":1.5}),pequeno:z({margin:`0 0 6px`,color:`#59636e`,"font-size":`13px`,"line-height":1.5}),titulo:z({margin:`18px 0 12px`,"font-size":`28px`,"font-weight":700,"line-height":1.15}),decisao:z({display:`inline-block`,margin:`0 0 20px`,padding:`6px 10px`,background:`#ffe04a`,"font-size":`17px`,"font-weight":600,"line-height":1.35}),paragrafo:z({margin:`0 0 12px`}),secao:z({margin:`28px 0 8px`,"font-size":`17px`,"font-weight":700,"line-height":1.3}),tabela:z({width:`100%`,margin:`24px 0 0`,"border-collapse":`collapse`,"font-size":`14px`}),cabeca:z(n),cabecaDaMetrica:z({...n,...un}),celula:z(r),celulaSuave:z({...r,color:`#59636e`}),nomeDaMetrica:z({...r,...un,"font-weight":600}),lista:z({margin:0,padding:`0 0 0 20px`}),item:z({margin:`0 0 12px`}),suave:z({color:`#59636e`}),forte:z({"font-weight":600}),rodape:z({margin:`28px 0 0`,padding:`14px 0 0`,"border-top":`1px solid #dfe3e7`})};function dn(e,t={}){let n=function(e){let t=R[e.idioma],{fatos:n,situacao:r,semana:i}=e.analise,{titulo:a,decisao:o}=t.vereditos[e.decisao.veredito],s=t=>se(t,n,e.idioma),c=t=>{let r=n.get(t);return r?{texto:ne(r,e.idioma),fato:t}:on},l=e=>{let[i,a,o]=[`normal_min`,`normal_max`,`atual`].map(t=>n.get(`${e}.${t}`)?.valor),l=typeof i==`number`&&typeof a==`number`&&typeof o==`number`;return{nome:t.grandezas[e],atual:c(`${e}.atual`),anterior:c(`${e}.anterior`),variacao:c(`${e}.variacao`),...l&&{faixa:{texto:s(t.email.faixa.replaceAll(`{`,`{${e}.`)),limites:[i,a],valor:o,situacao:r[e]??`sem_base`}}}},u=e.decisao.veredito!==`dado_incompleto`&&e.decisao.veredito!==`sem_dados`&&n.has(`semana.faltando`)?[M(s(t.email.ressalva))]:[];return{assunto:`${e.conta}: ${a.charAt(0).toLowerCase()}${a.slice(1)} (${ie(i,e.idioma)})`,titulo:a,decisao:o,resumo:e.rascunho.resumo.map(s),linhas:E.filter(e=>n.has(`${e}.atual`)).map(l),acoes:e.rascunho.acoes.map(({id:e,porque:n})=>({titulo:t.acoes[e],porque:s(n),peso:t.email.peso.replace(`{impacto}`,t.email.niveis[ce[e].impacto]).replace(`{esforco}`,t.email.niveis[ce[e].esforco])})),pergunta:s(e.rascunho.pergunta),notas:sn(e).map(s),avisos:[...u,...e.avisos.map(t=>ln(t,e))]}}(e),r=er(e,t),i=function(e,t,n,r){let i=R[e.idioma].email,a=new Set(e.decisao.provas),o=({texto:t,fato:n})=>{if(!n)return U(t);let{formula:i}=e.analise.fatos.get(n),o=a.has(n)?{background:`#ffe04a`}:{},s=z({color:`#15191d`,"text-decoration":`underline #8d98a3`,"text-underline-offset":`3px`});return i&&r.interativo?`<button type="button" data-fato="${n}" style="${s};${z({background:`none`,padding:0,border:0,font:`inherit`,cursor:`pointer`,...o})}">${U(t)}</button>`:i&&r.planilha?`<a href="${U(rr(e.analise.fatos.get(n),r.planilha))}" style="${s};${z(o)}">${U(t)}</a>`:a.has(n)?`<span style="${z(o)}">${U(t)}</span>`:U(t)},s=e=>e.map(o).join(``),c=e=>`<p style="${H.paragrafo}">${e}</p>`,l=(e,t)=>`<h2 style="${H.secao}">${U(e)}</h2>
${t}`,u=({faixa:e})=>{if(!e)return`<span style="${H.suave}">${U(i.semFaixa)}</span>`;let t=e.situacao===`dentro`?``:`, ${i.situacao[e.situacao]}`;return`${nr(e.limites,e.valor)}<span style="font-size:13px">${s(e.texto)}${t}</span>`},d=t.linhas.map(e=>`<tr>
<th scope="row" style="${H.nomeDaMetrica}">${U(e.nome)}</th>
<td style="${H.celula}">${o(e.atual)}</td>
<td class="pulse-anterior" style="${H.celulaSuave}">${o(e.anterior)}</td>
<td style="${H.celula}">${o(e.variacao)}</td>
<td style="${H.celula}">${u(e)}</td>
</tr>`),f=`<table style="${H.tabela}">
<thead><tr>
<th scope="col" style="${H.cabecaDaMetrica}">${i.colunas.metrica}</th>
<th scope="col" style="${H.cabeca}">${i.colunas.semana}</th>
<th scope="col" class="pulse-anterior" style="${H.cabeca}">${i.colunas.anterior}</th>
<th scope="col" style="${H.cabeca}">${i.colunas.variacao}</th>
<th scope="col" style="${H.cabeca}">${i.colunas.normal}</th>
</tr></thead>
<tbody>
${d.join(`
`)}
</tbody>
</table>`,p=t.acoes.map(e=>`<li style="${H.item}"><strong style="${H.forte}">${U(e.titulo)}.</strong> ${s(e.porque)} <span style="${H.suave}">${U(e.peso)}.</span></li>`);return[`<div lang="${e.idioma}" style="${H.corpo}">`,`<p style="${H.pequeno}">${U(i.rascunho)}</p>`,`<h1 style="${H.titulo}">${U(t.titulo)}</h1>`,`<p style="${H.decisao}">${U(t.decisao)}</p>`,...t.resumo.map(e=>c(s(e))),...d.length>0?[f]:[],l(i.acoes,`<ol style="${H.lista}">
${p.join(`
`)}
</ol>`),l(i.pergunta,c(s(t.pergunta))),...t.notas.length>0?[l(i.notas,t.notas.map(e=>c(s(e))).join(`
`))]:[],...t.avisos.length>0?[l(i.avisos,t.avisos.map(e=>c(U(e))).join(`
`))]:[],`<div style="${H.rodape}">`,...n.map(e=>`<p style="${H.pequeno}">${U(e)}</p>`),`</div>`,`</div>`].join(`
`)}(e,n,r,t);return{assunto:n.assunto,corpo:i,html:`<!doctype html>
<html lang="${e.idioma}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${U(n.assunto)}</title>
<style>@media (max-width:520px){.pulse-anterior{display:none}}</style>
</head>
<body style="margin:0;background:#ffffff">
${i}
</body>
</html>`,texto:function(e,t,n){let r=R[e.idioma].email,i=(e,t)=>t.length>0?[[e,...t].join(`
`)]:[];return[r.rascunho,`${t.titulo}
${t.decisao}`,t.resumo.map(M).join(`
`),...i(`${r.colunas.metrica}: ${r.colunas.semana.toLowerCase()} (${r.colunas.variacao.toLowerCase()})`,t.linhas.map(e=>`${e.nome}: ${e.atual.texto} (${e.variacao.texto})`)),...i(r.acoes,t.acoes.map((e,t)=>`${t+1}. ${e.titulo}. ${M(e.porque)} ${e.peso}.`)),...i(r.pergunta,[M(t.pergunta)]),...i(r.notas,t.notas.map(M)),...i(r.avisos,t.avisos),n.join(`
`)].join(`

`)}(e,n,r)}}var U=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function er(e,{planilha:t,interativo:n,assinatura:r,modelo:i}){let a=R[e.idioma].email,{fatos:o}=e.analise,s={modelo:a.escritoPorModelo.replace(`{modelo}`,function(e){let[,t=``,n=``]=/^claude-([a-z]+)-(\d+(?:-\d+)?)$/.exec(e)??[];return t?`Claude ${t.charAt(0).toUpperCase()}${t.slice(1)} ${n.replace(`-`,`.`)}`:e}(i??``)),regra:e.problemas.length>0?a.modeloRecusado:a.escritoPorRegra};return[...o.has(`interacoes.normal_min`)?[M(se(a.comoLer,o,e.idioma))]:[],...t||n?[a.abrirCelula]:[],r??s[e.autor]]}var tr=104;function nr([e,t],n){let[r,i]=[Math.min(e,n),Math.max(t,n)],a=(i-r)*.1||1,o=e=>Math.round((e-r+a)/(i-r+2*a)*tr),[s,c,l]=[o(e),o(t),o(n)],u=[...new Set([0,s,c,l,l+2,tr])].sort((e,t)=>e-t),d=u.slice(1).map((e,t)=>{let n=u[t],r=n===l?{height:`14px`,background:`#15191d`}:{height:`8px`,background:n>=s&&e<=c?`#cbd3da`:`transparent`};return`<td style="width:${e-n}px;padding:0;vertical-align:middle"><div style="${z({...r,"font-size":0,"line-height":0})}"></div></td>`});return`<table role="presentation" aria-hidden="true" style="${z({width:`${tr}px`,margin:`3px 0 3px auto`,"border-collapse":`collapse`,"table-layout":`fixed`})}"><tr>${d.join(``)}</tr></table>`}function rr(e,{url:t,gid:n}){let r=e.formula?v(e.formula):[],i=r.filter(e=>e.papel!==`historico`),a=i.length>0?i:r,o=a.map(e=>e.coluna).sort((e,t)=>e.length-t.length||e.localeCompare(t)),s=`${o[0]}${Math.min(...a.map(e=>e.de))}`,c=`${o.at(-1)}${Math.max(...a.map(e=>e.ate))}`;return`${t.replace(/\/edit.*$/,``)}/edit#gid=${n}&range=${s===c?s:`${s}:${c}`}`}var ir=new Map(Object.entries({data:[`data`,`dia`,`date`,`day`,`fecha`,`giorno`,`jour`],alcance:[`alcance`,`contas_alcancadas`,`reach`,`accounts_reached`,`copertura`,`couverture`],visualizacoes:[`visualizacoes`,`views`,`visualizaciones`,`visualizzazioni`,`vues`],interacoes:[`interacoes`,`interacoes_com_o_conteudo`,`interactions`,`content_interactions`,`interacciones`,`interazioni`],visitas_perfil:[`visitas_perfil`,`visitas_ao_perfil`,`visitas`,`profile_visits`,`visits`,`visitas_al_perfil`,`visite_al_profilo`,`visites_du_profil`],novos_seguidores:[`novos_seguidores`,`seguidores`,`new_followers`,`followers`,`follows`,`nuevos_seguidores`,`nuovi_follower`,`nouveaux_abonnes`],nota:[`nota`,`notas`,`anotacao`,`observacao`,`observacoes`,`note`,`notes`]}).flatMap(([e,t])=>t.map(t=>[t,e])));function ar(e){let t=e,n=``;do n=String.fromCharCode(65+t%26)+n,t=Math.floor(t/26)-1;while(t>=0);return n}function or(e,t){let[n=[],...r]=function(e){let t=e.slice(0,e.search(/\r?\n|$/)),n=[`;`,`	`,`,`].reduce((e,n)=>t.split(n).length>t.split(e).length?n:e),r=[],i=``,a=[],o=!1;for(let t=0;t<e.length;t++){let s=e[t];o?s===`"`?e[t+1]===`"`?(i+=`"`,t++):o=!1:i+=s:s===`"`?o=!0:s===n?(a.push(i),i=``):s===`
`?(r.push([...a,i]),a=[],i=``):s!==`\r`&&(i+=s)}return(i!==``||a.length>0)&&r.push([...a,i]),r}(e.replace(/^\uFEFF/,``));return function(e,t,n){let r=[],i=new Map;t.forEach((e,t)=>{let n=ir.get(e.normalize(`NFD`).replace(/\p{Diacritic}/gu,``).toLowerCase().replace(/[^a-z0-9]+/g,`_`).replace(/^_|_$/g,``));n&&!i.has(n)&&i.set(n,t)});let a={};for(let e of E){let t=i.get(e);t===void 0?r.push({codigo:`coluna_ausente`,detalhe:e}):a[e]=ar(t)}let o=i.get(`data`),s=i.get(`nota`),c={conta:e,colunas:a,colunaData:ar(o??0)};if(o===void 0)return r.push({codigo:`coluna_ausente`,detalhe:`data`}),{...c,dias:[],avisos:r};let l=n.filter(e=>e.celulas.some(e=>String(e??``).trim()!==``)),u=function(e){for(let t of e){let e=cr.exec(String(t??``).trim());if(e&&Number(e[1])>12)return`dma`;if(e&&Number(e[2])>12)return`mda`}return`dma`}(l.map(e=>e.celulas[o])),d=new Map;for(let{linha:e,celulas:t}of l){let n=ur(t[o],u);if(!n){r.push({codigo:`data_invalida`,linha:e,coluna:c.colunaData,detalhe:String(t[o]??``)});continue}let l={};for(let n of E){let a=i.get(n);if(a===void 0)continue;let o=sr(t[a]);o===`invalido`?r.push({codigo:`valor_invalido`,linha:e,coluna:ar(a),detalhe:String(t[a])}):o!==null&&(l[n]=o)}let{alcance:f,visualizacoes:p,interacoes:m}=l;p!==void 0&&Math.max(f??0,m??0)>p&&r.push({codigo:`valor_impossivel`,linha:e,coluna:a.visualizacoes??``});let h=d.get(n);h&&r.push({codigo:`data_repetida`,linha:e,detalhe:String(h.linha)});let g=s===void 0?``:String(t[s]??``).trim();d.set(n,{data:n,linha:e,valores:l,...g&&{nota:g}})}let f=[...d.values()].sort((e,t)=>e.data.localeCompare(t.data));return f.length===0&&r.push({codigo:`planilha_vazia`}),{...c,dias:f,avisos:r}}(t,n,r.map((e,t)=>({linha:t+2,celulas:e})))}function sr(e){if(typeof e==`number`)return Number.isInteger(e)&&e>=0?e:`invalido`;let t=String(e??``).replace(/[\s\u00A0\u202F]/g,``);return t===``||t===`-`||t===`–`||t===`—`?null:/^\d+$/.test(t)?Number(t):/^\d{1,3}([.,]\d{3})+$/.test(t)?Number(t.replace(/[.,]/g,``)):`invalido`}var cr=/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})$/,lr=25569;function ur(e,t=`dma`){let n=String(e??``).trim(),r=/^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/.exec(n);if(r){let[e,t,i]=[Number(r[1]),Number(r[2]),Number(r[3])];return w(e,t,i)?n.slice(0,10):null}let i=cr.exec(n);if(i){let[e,n]=[Number(i[1]),Number(i[2])],r=Number(i[3])<100?2e3+Number(i[3]):Number(i[3]),[a,o]=t===`dma`?[e,n]:[n,e];return w(r,o,a)?`${r}-${String(o).padStart(2,`0`)}-${String(a).padStart(2,`0`)}`:null}let a=Number(n);return n!==``&&Number.isInteger(a)&&a>36525&&a<73415?S(a-lr):null}var dr=[{veredito:`sem_dados`,provas:[`semana.faltando`,`anterior.faltando`],vale:(e,t,n)=>n.diasComparados===0},{veredito:`dado_incompleto`,provas:[`semana.faltando`,`anterior.faltando`],vale:(e,t,n)=>n.faltando.length>t.diasFaltandoToleraveis||n.faltandoAntes.length>t.diasFaltandoToleraveis||n.diasComparados<t.diasMinimosParaComparar},{veredito:`depende_de_um_dia`,provas:[`interacoes.melhor_dia_parcela`],vale:(e,t)=>e(`interacoes.melhor_dia_parcela`)>t.parcelaDoPico&&e(`interacoes.atual`)>=t.interacoesMinimas},{veredito:`semana_anterior_teve_pico`,provas:[`interacoes.melhor_dia_anterior_parcela`],vale:(e,t)=>e(`interacoes.melhor_dia_anterior_parcela`)>t.parcelaDoPico&&e(`interacoes.anterior`)>=t.interacoesMinimas&&e(`interacoes.variacao`)<t.quedaAposPico},{veredito:`mesmas_pessoas`,provas:[`alcance.variacao`,`repeticao.variacao`],vale:(e,t)=>e(`alcance.variacao`)<t.quedaDeAlcance&&e(`repeticao.variacao`)>t.altaDeFrequencia},{veredito:`alcance_sem_seguidor`,provas:[`alcance.variacao`,`novos_seguidores.variacao`],vale:(e,t)=>e(`alcance.variacao`)>t.altaDeAlcance&&e(`novos_seguidores.variacao`)<=t.seguidorParado},{veredito:`acima_do_normal`,provas:[`interacoes.atual`,`interacoes.normal_max`],vale:(e,t,n)=>n.situacao.interacoes===`acima`},{veredito:`abaixo_do_normal`,provas:[`interacoes.atual`,`interacoes.normal_min`],vale:(e,t,n)=>n.situacao.interacoes===`abaixo`},{veredito:`sem_historico`,provas:[`historico.semanas`],vale:(e,t,n)=>(n.situacao.interacoes??`sem_base`)===`sem_base`},{veredito:`semana_normal`,provas:[`interacoes.atual`,`interacoes.normal_min`,`interacoes.normal_max`],vale:()=>!0}];function ei(e,t=de){let n=t=>{let n=e.fatos.get(t)?.valor;return typeof n==`number`?n:NaN},[r,...i]=dr.filter(r=>r.vale(n,t,e)),{veredito:a}=r;return{veredito:a,alertas:[a,...a===`sem_dados`||a===`dado_incompleto`?[]:i.map(e=>e.veredito).filter(e=>e!==`semana_normal`)],provas:r.provas.filter(t=>e.fatos.has(t))}}var ti=[`semana_anterior_teve_pico`,`mesmas_pessoas`,`alcance_sem_seguidor`,`sem_historico`];function ni(e,t){let{referencia:n,idioma:r,doModelo:i,limiares:a=de}=t,o=D(e,n,a),s=ei(o,a),c=i===void 0?[]:function(e,t){let n=function(e){let t=e=>typeof e==`string`&&e.trim().length>0&&e.length<=420,n=(e,t)=>Array.isArray(e)&&e.length>=1&&e.length<=t,r=[];return n(e?.resumo,4)&&e.resumo.every(t)||r.push(`resumo`),n(e?.acoes,3)&&e.acoes.every(e=>typeof e?.id==`string`&&t(e.porque))||r.push(`acoes`),t(e?.pergunta)&&/^[^.!?]+\?$/.test(e.pergunta.trim())||r.push(`pergunta`),r.map(e=>({codigo:`forma`,onde:e,trecho:``}))}(e);if(n.length>0)return n;let r=e,i=ue(t.decisao,t.analise),a=[],o=(e,n,r)=>{for(let i of nt(e,t,r))a.push({...i,onde:n})};r.resumo.forEach((e,t)=>{o(e,`resumo.${t}`,`afirma`)}),r.acoes.forEach(({id:e,porque:t},n)=>{let s=r.acoes.findIndex(t=>t.id===e)!==n;(!i.includes(e)||s)&&a.push({codigo:`acao_fora_do_repertorio`,onde:`acoes.${n}`,trecho:e}),o(t,`acoes.${n}`,`afirma`)}),o(r.pergunta,`pergunta`,`pergunta`);let s=new Set(r.resumo.flatMap(oe));for(let e of t.decisao.provas)s.has(e)||a.push({codigo:`alerta_omitido`,onde:`resumo`,trecho:`{${e}}`});return a}(i,{analise:o,decisao:s,idioma:r}),l=i!==void 0&&c.length===0;return{conta:e.conta,idioma:r,analise:o,decisao:s,avisos:e.avisos,rascunho:l?i:function(e,t,n){let r=R[n],{resumo:i,pergunta:a,porques:o}=r.vereditos[t.veredito],s=t=>oe(t).every(t=>e.fatos.has(t)),c=t=>t.flatMap(t=>typeof t==`string`?s(t)?[t]:[]:t.perda===e.perda&&s(t.texto)?[t.texto]:[]),l=t.alertas.slice(1).filter(e=>ti.includes(e)).map(e=>r.vereditos[e].tambem??``);return{resumo:[...c(i),...c(l.filter(Boolean))].slice(0,4),acoes:ue(t,e).map(e=>({id:e,porque:o[e]??``})).filter(({porque:e})=>e&&s(e)),pergunta:c(a)[0]??``}}(o,s,r),autor:l?`modelo`:`regra`,problemas:c}}var ri={"Black Friday":{en:`Black Friday`,es:`Black Friday`,it:`Black Friday`,fr:`Black Friday`},Finados:{en:`All Souls’ Day`,es:`Día de los Difuntos`,it:`giorno dei defunti`,fr:`jour des défunts`},"carrossel: cinco estreias do mês":{en:`carousel: five new books this month`,es:`carrusel: cinco estrenos del mes`,it:`carosello: cinque novità del mese`,fr:`carrousel : cinq nouveautés du mois`},"clube de leitura, foto da roda":{en:`book club, group photo`,es:`club de lectura, foto del grupo`,it:`gruppo di lettura, foto di gruppo`,fr:`club de lecture, photo de groupe`},"indicação da equipe":{en:`staff pick`,es:`recomendación del equipo`,it:`consiglio dello staff`,fr:`coup de cœur de l’équipe`},"carrossel: livros para dar de presente":{en:`carousel: books to give as gifts`,es:`carrusel: libros para regalar`,it:`carosello: libri da regalare`,fr:`carrousel : livres à offrir`},"foto da vitrine de Natal":{en:`photo of the Christmas window`,es:`foto del escaparate de Navidad`,it:`foto della vetrina di Natale`,fr:`photo de la vitrine de Noël`},"vídeo da autora lendo um trecho":{en:`video of the author reading an excerpt`,es:`vídeo de la autora leyendo un fragmento`,it:`video dell’autrice che legge un brano`,fr:`vidéo de l’autrice lisant un extrait`},"receita do bolo de fubá":{en:`cornmeal cake recipe`,es:`receta del bizcocho de maíz`,it:`ricetta della torta di mais`,fr:`recette du gâteau de maïs`},"fornada de sábado ao vivo":{en:`Saturday batch, live`,es:`horneada del sábado en directo`,it:`infornata del sabato in diretta`,fr:`fournée du samedi en direct`},"começou o anúncio de encomendas":{en:`order ad started`,es:`empezó el anuncio de encargos`,it:`partito l’annuncio delle ordinazioni`,fr:`lancement de l’annonce des commandes`},"encomendas de Natal abertas":{en:`Christmas orders open`,es:`encargos de Navidad abiertos`,it:`ordini di Natale aperti`,fr:`commandes de Noël ouvertes`},"carrossel: iluminação de cozinha":{en:`carousel: kitchen lighting`,es:`carrusel: iluminación de cocina`,it:`carosello: illuminazione della cucina`,fr:`carrousel : éclairage de cuisine`},"visita à obra":{en:`site walkthrough`,es:`recorrido por la obra`,it:`giro in cantiere`,fr:`tour du chantier`},"antes e depois de uma sala":{en:`living room, before and after`,es:`antes y después de una sala`,it:`prima e dopo di un soggiorno`,fr:`avant-après d’un salon`},"antes e depois de um quarto":{en:`bedroom, before and after`,es:`antes y después de un dormitorio`,it:`prima e dopo di una camera`,fr:`avant-après d’une chambre`},"cardápio de primavera":{en:`spring menu`,es:`carta de primavera`,it:`menù di primavera`,fr:`carte de printemps`},"noite de vinhos":{en:`wine night`,es:`noche de vinos`,it:`serata di vini`,fr:`soirée vins`},"aniversário da casa, vídeo do público":{en:`anniversary party, crowd video`,es:`aniversario del local, vídeo de la fiesta`,it:`compleanno del locale, video della festa`,fr:`anniversaire du bistrot, vidéo de la fête`},"cardápio de fim de ano":{en:`year-end menu`,es:`carta de fin de año`,it:`menù di fine anno`,fr:`carte de fin d’année`},"adoção: três filhotes":{en:`adoption: three puppies`,es:`adopción: tres cachorros`,it:`adozione: tre cuccioli`,fr:`adoption : trois chiots`},"série nova: pergunte à veterinária":{en:`new series: ask the vet`,es:`serie nueva: pregunta a la veterinaria`,it:`nuova serie: chiedi alla veterinaria`,fr:`nouvelle série : demandez à la vétérinaire`},"pergunte à veterinária: banho":{en:`ask the vet: baths`,es:`pregunta a la veterinaria: baño`,it:`chiedi alla veterinaria: bagno`,fr:`demandez à la vétérinaire : le bain`},"pergunte à veterinária: calor":{en:`ask the vet: hot days`,es:`pregunta a la veterinaria: calor`,it:`chiedi alla veterinaria: caldo`,fr:`demandez à la vétérinaire : la chaleur`},"arranjo da semana":{en:`arrangement of the week`,es:`arreglo de la semana`,it:`composizione della settimana`,fr:`bouquet de la semaine`},"guirlandas de Natal":{en:`Christmas wreaths`,es:`coronas de Navidad`,it:`ghirlande di Natale`,fr:`couronnes de Noël`},"como escolher armação":{en:`how to choose frames`,es:`cómo elegir montura`,it:`come scegliere la montatura`,fr:`comment choisir sa monture`},"anúncio só para quem já segue":{en:`ad shown only to followers`,es:`anuncio solo para seguidores`,it:`annuncio solo per i follower`,fr:`annonce réservée aux abonnés`},"aula aberta de funcional":{en:`open functional class`,es:`clase abierta de funcional`,it:`lezione aperta di funzionale`,fr:`cours ouvert de renforcement`},"aluna conta a rotina":{en:`a member shares her routine`,es:`una alumna cuenta su rutina`,it:`un’iscritta racconta la sua routine`,fr:`une adhérente raconte sa routine`},"grade de fim de ano":{en:`year-end schedule`,es:`horario de fin de año`,it:`orari di fine anno`,fr:`horaires de fin d’année`},"anúncio pausado":{en:`ad paused`,es:`anuncio en pausa`,it:`annuncio in pausa`,fr:`annonce en pause`}};function ii(e,t){return t===`pt`?e:{...e,dias:e.dias.map(e=>e.nota?{...e,nota:ri[e.nota]?.[t]??e.nota}:e)}}var ai={pt:{portfolio:`Vitor Guedes`,titulo:`Pulse`,lede:`Relatório semanal de redes sociais em que cada número aponta para as células de onde saiu.`,idioma:`Idioma`,exemplo:`Conta de exemplo`,simulados:`As contas de exemplo são simuladas. Os números saem de um sorteio com semente fixa, e cada conta tem um acontecimento plantado na última semana.`,conta:`Nome da conta`,referencia:`Dia do relatório`,planilha:`Planilha`,colar:`Cole o CSV da planilha, com cabeçalho e uma linha por dia.`,rodar:`Rodar o relatório`,relatorio:`Relatório`,fonte:`Planilha e células`,formula:`Fórmula`,celulas:`Células`,escolha:`Toque em um número para acender as células de onde ele saiu.`,vazio:`Cole uma planilha ou escolha uma conta de exemplo e rode o relatório.`,erro:`Não deu para ler esta planilha.`,regra:`O texto sai por regra. O site não chama modelo de linguagem.`,credito:`Projeto de Vitor Guedes. As contas de exemplo não existem.`},en:{portfolio:`Vitor Guedes`,titulo:`Pulse`,lede:`A weekly social media report in which every number points to the cells it came from.`,idioma:`Language`,exemplo:`Example account`,simulados:`The example accounts are simulated. The numbers come from a draw with a fixed seed, and each account has one event planted in the last week.`,conta:`Account name`,referencia:`Report day`,planilha:`Sheet`,colar:`Paste the sheet as CSV, with a header and one row per day.`,rodar:`Run the report`,relatorio:`Report`,fonte:`Sheet and cells`,formula:`Formula`,celulas:`Cells`,escolha:`Tap a number to light up the cells it came from.`,vazio:`Paste a sheet or pick an example account, then run the report.`,erro:`This sheet could not be read.`,regra:`The text is written by rule. The site does not call a language model.`,credito:`A project by Vitor Guedes. The example accounts do not exist.`},es:{portfolio:`Vitor Guedes`,titulo:`Pulse`,lede:`Informe semanal de redes sociales en el que cada número apunta a las celdas de donde salió.`,idioma:`Idioma`,exemplo:`Cuenta de ejemplo`,simulados:`Las cuentas de ejemplo son simuladas. Los números salen de un sorteo con semilla fija, y cada cuenta tiene un hecho plantado en la última semana.`,conta:`Nombre de la cuenta`,referencia:`Día del informe`,planilha:`Planilla`,colar:`Pega el CSV de la planilla, con encabezado y una fila por día.`,rodar:`Ejecutar el informe`,relatorio:`Informe`,fonte:`Planilla y celdas`,formula:`Fórmula`,celulas:`Celdas`,escolha:`Toca un número para encender las celdas de donde salió.`,vazio:`Pega una planilla o elige una cuenta de ejemplo y ejecuta el informe.`,erro:`No se pudo leer esta planilla.`,regra:`El texto sale por regla. El sitio no llama a un modelo de lenguaje.`,credito:`Proyecto de Vitor Guedes. Las cuentas de ejemplo no existen.`}},W=[{id:`livraria-outono`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,497,973,22,24,3,
2026-10-20,699,1422,49,35,4,
2026-10-21,769,1500,52,41,5,
2026-10-22,779,1801,52,35,4,carrossel: cinco estreias do mês
2026-10-23,881,1941,63,47,5,
2026-10-24,556,1267,42,26,2,
2026-10-25,425,890,26,20,3,
2026-10-26,643,1270,37,38,4,
2026-10-27,729,1421,39,38,5,
2026-10-28,713,1359,51,32,7,
2026-10-29,585,1135,34,37,7,
2026-10-30,689,1322,33,31,4,
2026-10-31,499,1060,28,24,4,
2026-11-01,621,1439,42,30,6,
2026-11-02,498,1057,32,18,3,
2026-11-03,902,1909,47,40,6,
2026-11-04,648,1347,36,29,4,
2026-11-05,699,1411,38,36,6,"clube de leitura, foto da roda"
2026-11-06,753,1536,45,48,7,
2026-11-07,688,1508,34,29,4,
2026-11-08,480,1019,28,24,5,
2026-11-09,689,1416,42,46,4,
2026-11-10,911,1801,64,51,8,
2026-11-11,553,1206,35,32,4,
2026-11-12,654,1406,33,26,3,
2026-11-13,642,1285,34,33,7,
2026-11-14,629,1330,40,28,3,
2026-11-15,601,1244,39,29,5,
2026-11-16,760,1448,37,50,8,
2026-11-17,613,1404,45,32,6,
2026-11-18,801,1702,50,39,5,
2026-11-19,701,1593,46,31,5,indicação da equipe
2026-11-20,677,1377,45,34,6,
2026-11-21,483,987,31,26,5,
2026-11-22,544,1105,41,25,3,
2026-11-23,745,1631,48,41,6,
2026-11-24,651,1507,46,35,7,
2026-11-25,695,1375,43,36,6,
2026-11-26,1294,2722,70,51,6,
2026-11-27,1095,2257,64,65,8,Black Friday
2026-11-28,1033,2119,72,57,5,
2026-11-29,492,1038,28,31,5,
2026-11-30,516,1046,34,29,4,
2026-12-01,634,1262,50,30,4,
2026-12-02,716,1492,42,37,6,
2026-12-03,742,1475,52,36,5,
2026-12-04,828,1746,51,39,6,
2026-12-05,624,1310,46,30,3,
2026-12-06,524,1002,31,24,5,
2026-12-07,595,1319,29,29,3,
2026-12-08,452,1038,25,21,4,carrossel: livros para dar de presente
2026-12-09,714,1453,37,33,6,
2026-12-10,708,1606,42,40,5,
2026-12-11,727,1532,49,38,6,
2026-12-12,524,1091,31,27,4,
2026-12-13,501,1104,36,24,3,
2026-12-14,672,1354,43,41,7,
2026-12-15,548,1152,23,31,3,foto da vitrine de Natal
2026-12-16,725,1501,41,41,8,
2026-12-17,1291,2782,347,70,8,vídeo da autora lendo um trecho
2026-12-18,561,1254,34,29,4,
2026-12-19,590,1234,33,28,4,
2026-12-20,638,1361,33,35,6,
`},{id:`padaria-dona-cida`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,324,598,28,26,5,
2026-10-20,368,716,22,32,4,
2026-10-21,430,828,37,29,3,
2026-10-22,462,977,42,34,4,
2026-10-23,742,1316,70,48,8,
2026-10-24,619,1303,42,37,6,fornada de sábado ao vivo
2026-10-25,326,666,34,25,3,
2026-10-26,281,539,27,24,3,
2026-10-27,360,686,27,39,4,
2026-10-28,416,763,40,32,4,
2026-10-29,363,672,25,25,4,
2026-10-30,661,1291,50,46,6,
2026-10-31,502,1019,42,40,4,
2026-11-01,259,496,18,15,2,
2026-11-02,306,524,26,18,3,
2026-11-03,361,664,32,30,5,
2026-11-04,493,930,42,31,3,
2026-11-05,542,1079,47,46,7,
2026-11-06,507,972,53,33,3,
2026-11-07,509,881,39,33,5,
2026-11-08,277,540,21,20,3,
2026-11-09,276,555,27,15,2,
2026-11-10,381,651,31,30,4,
2026-11-11,399,801,45,24,4,
2026-11-12,458,876,31,30,3,
2026-11-13,490,873,48,41,5,receita do bolo de fubá
2026-11-14,480,977,43,34,4,
2026-11-15,321,640,27,24,4,
2026-11-16,325,597,26,20,3,
2026-11-17,375,659,36,25,3,
2026-11-18,367,684,37,24,3,
2026-11-19,424,823,32,33,4,
2026-11-20,672,1370,77,40,6,
2026-11-21,588,1089,77,39,6,
2026-11-22,284,505,23,17,2,
2026-11-23,275,501,19,18,2,
2026-11-24,384,682,29,24,3,
2026-11-25,269,505,23,16,2,
2026-11-26,331,604,21,31,5,
2026-11-27,495,885,26,24,3,
2026-11-28,341,586,42,28,4,
2026-11-29,279,508,28,19,2,
2026-11-30,351,683,36,20,2,
2026-12-01,369,699,37,28,4,
2026-12-02,333,678,28,24,4,
2026-12-03,421,830,39,31,4,
2026-12-04,520,1126,43,39,4,encomendas de Natal abertas
2026-12-05,555,1150,62,36,4,
2026-12-06,294,524,33,22,2,
2026-12-07,249,510,20,20,2,
2026-12-08,293,570,20,18,2,
2026-12-09,401,858,29,27,5,
2026-12-10,461,955,41,38,2,
2026-12-11,498,977,31,35,5,
2026-12-12,501,889,35,38,6,
2026-12-13,336,655,27,26,4,
2026-12-14,393,744,28,19,3,começou o anúncio de encomendas
2026-12-15,638,1207,46,22,2,
2026-12-16,642,1373,34,27,3,
2026-12-17,647,1131,44,25,5,
2026-12-18,755,1322,46,38,3,
2026-12-19,639,1217,31,30,4,
2026-12-20,489,1013,39,18,3,
`},{id:`estudio-vertice`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,742,1702,44,48,4,
2026-10-20,636,1458,65,40,5,
2026-10-21,519,1168,35,29,3,
2026-10-22,371,806,28,27,3,
2026-10-23,435,1052,27,25,6,
2026-10-24,346,826,18,20,2,
2026-10-25,527,1206,40,25,3,
2026-10-26,797,1712,52,51,6,
2026-10-27,736,1637,52,40,4,
2026-10-28,516,1245,44,33,4,antes e depois de uma sala
2026-10-29,637,1449,36,32,4,
2026-10-30,425,989,33,25,3,
2026-10-31,301,739,19,17,2,
2026-11-01,356,796,24,20,4,
2026-11-02,455,1023,45,25,3,
2026-11-03,442,941,29,26,4,
2026-11-04,755,1788,53,52,8,
2026-11-05,519,1231,31,25,2,
2026-11-06,504,1156,29,33,4,
2026-11-07,267,573,20,14,2,
2026-11-08,465,1159,52,35,4,
2026-11-09,950,2055,48,78,8,
2026-11-10,529,1249,35,28,3,
2026-11-11,483,1152,34,25,3,
2026-11-12,627,1532,32,34,4,
2026-11-13,492,1080,26,31,5,
2026-11-14,362,811,39,20,2,
2026-11-15,826,1824,54,53,7,
2026-11-16,684,1450,50,47,7,
2026-11-17,959,2071,61,50,6,
2026-11-18,338,802,23,21,2,visita à obra
2026-11-19,439,912,24,25,4,
2026-11-20,710,1618,47,50,6,
2026-11-21,475,1212,41,26,2,
2026-11-22,394,900,30,22,2,
2026-11-23,552,1413,32,40,4,
2026-11-24,372,867,35,20,3,
2026-11-25,449,1006,24,35,4,
2026-11-26,431,961,31,22,3,
2026-11-27,442,872,44,28,4,
2026-11-28,440,923,26,31,3,
2026-11-29,391,957,34,23,5,
2026-11-30,449,1005,25,28,4,
2026-12-01,596,1197,64,38,4,
2026-12-02,545,1124,27,27,4,carrossel: iluminação de cozinha
2026-12-03,550,1197,25,40,5,
2026-12-04,632,1427,32,48,6,
2026-12-05,455,1062,37,26,4,
2026-12-06,438,890,39,26,2,
2026-12-07,529,1319,26,27,4,
2026-12-08,697,1569,37,46,6,
2026-12-09,561,1208,27,35,5,
2026-12-10,428,1063,39,28,3,
2026-12-11,356,764,22,21,4,
2026-12-12,351,710,23,25,4,
2026-12-13,407,942,36,20,3,
2026-12-14,600,1400,38,33,4,
2026-12-15,478,1123,64,21,2,
2026-12-16,619,1441,47,36,4,antes e depois de um quarto
2026-12-17,371,843,29,26,5,
2026-12-18,698,1652,40,40,5,
2026-12-19,535,1232,34,31,4,
2026-12-20,355,839,24,19,3,
`},{id:`bistro-da-praca`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,308,566,16,15,2,
2026-10-20,416,875,32,26,3,
2026-10-21,477,924,32,34,5,
2026-10-22,615,1147,48,32,4,
2026-10-23,726,1440,50,52,7,
2026-10-24,773,1630,65,41,7,
2026-10-25,412,920,38,24,2,
2026-10-26,425,772,33,22,3,
2026-10-27,428,875,26,36,4,
2026-10-28,656,1181,43,39,5,
2026-10-29,682,1434,32,48,5,
2026-10-30,757,1582,69,46,6,cardápio de primavera
2026-10-31,633,1163,50,39,3,
2026-11-01,375,797,34,25,4,
2026-11-02,550,1127,40,48,5,
2026-11-03,503,1076,33,36,4,
2026-11-04,451,882,33,30,4,
2026-11-05,570,1137,51,35,4,
2026-11-06,692,1410,51,53,5,
2026-11-07,570,1123,36,32,3,
2026-11-08,289,612,23,19,2,
2026-11-09,545,1093,40,27,3,
2026-11-10,400,815,33,22,3,
2026-11-11,515,1073,33,37,3,
2026-11-12,460,932,28,35,5,
2026-11-13,772,1562,54,44,5,
2026-11-14,658,1466,40,45,4,
2026-11-15,445,843,30,32,4,
2026-11-16,418,872,28,30,3,
2026-11-17,480,992,36,37,5,
2026-11-18,421,791,36,25,3,
2026-11-19,630,1165,43,41,4,
2026-11-20,596,1222,40,35,5,noite de vinhos
2026-11-21,664,1507,54,40,4,
2026-11-22,523,1008,46,31,4,
2026-11-23,451,968,26,36,5,
2026-11-24,447,885,36,30,3,
2026-11-25,449,882,26,31,5,
2026-11-26,547,1184,33,24,4,
2026-11-27,800,1651,71,56,8,
2026-11-28,940,1779,62,73,6,
2026-11-29,514,986,33,38,2,
2026-11-30,476,859,25,27,4,
2026-12-01,550,1142,38,30,2,
2026-12-02,480,981,38,33,3,
2026-12-03,657,1255,44,52,7,
2026-12-04,815,1730,58,52,8,
2026-12-05,688,1533,50,44,5,
2026-12-06,383,760,27,23,3,
2026-12-07,483,993,30,30,6,
2026-12-08,530,1088,38,32,4,
2026-12-09,519,1012,36,25,3,
2026-12-10,625,1286,40,36,8,
2026-12-11,861,1932,177,55,7,"aniversário da casa, vídeo do público"
2026-12-12,966,1797,82,64,7,
2026-12-13,367,716,21,25,3,
2026-12-14,450,910,34,26,4,
2026-12-15,551,1076,32,30,4,
2026-12-16,616,1271,41,41,5,
2026-12-17,581,1219,38,35,5,
2026-12-18,769,1630,58,71,9,cardápio de fim de ano
2026-12-19,660,1324,36,40,5,
2026-12-20,466,993,39,40,5,
`},{id:`pet-shop-bigode`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,442,992,33,26,6,
2026-10-20,557,1284,30,33,5,
2026-10-21,564,1273,43,36,6,
2026-10-22,531,1130,50,33,3,
2026-10-23,530,1206,43,34,8,
2026-10-24,624,1475,45,29,6,
2026-10-25,420,818,37,22,4,
2026-10-26,445,1047,38,25,3,
2026-10-27,410,729,33,33,5,adoção: três filhotes
2026-10-28,468,1048,40,25,4,
2026-10-29,463,1069,39,23,4,
2026-10-30,429,928,29,22,4,
2026-10-31,443,985,32,29,4,
2026-11-01,312,711,26,18,3,
2026-11-02,396,837,29,25,6,
2026-11-03,479,1044,38,25,5,
2026-11-04,413,968,38,27,4,
2026-11-05,538,1333,46,29,5,
2026-11-06,505,982,48,32,7,
2026-11-07,496,1152,45,32,4,
2026-11-08,375,838,38,18,3,
2026-11-09,395,860,32,28,5,
2026-11-10,366,839,27,26,5,
2026-11-11,463,1013,35,26,4,
2026-11-12,478,993,39,33,5,
2026-11-13,638,1487,58,42,6,
2026-11-14,315,702,25,17,4,
2026-11-15,311,681,28,16,3,
2026-11-16,347,766,24,21,4,
2026-11-17,406,933,38,18,5,
2026-11-18,463,1048,38,23,6,
2026-11-19,532,1206,41,33,4,
2026-11-20,674,1396,50,41,6,
2026-11-21,460,989,53,30,6,
2026-11-22,382,858,26,23,2,
2026-11-23,473,1048,37,28,3,
2026-11-24,409,859,25,28,4,
2026-11-25,719,1697,67,42,7,
2026-11-26,711,1639,53,38,7,
2026-11-27,755,1552,69,48,6,Black Friday
2026-11-28,630,1358,49,40,7,
2026-11-29,354,813,29,20,4,
2026-11-30,335,828,22,18,3,
2026-12-01,415,866,26,22,3,
2026-12-02,542,1307,50,36,5,
2026-12-03,529,1222,33,31,8,
2026-12-04,434,947,38,20,5,
2026-12-05,605,1278,45,34,5,
2026-12-06,329,708,35,15,3,
2026-12-07,425,935,27,23,5,
2026-12-08,396,843,33,26,6,
2026-12-09,397,892,29,28,3,
2026-12-10,320,749,25,26,5,
2026-12-11,651,1395,45,30,4,
2026-12-12,619,1282,56,29,4,
2026-12-13,237,553,22,14,2,
2026-12-14,569,1237,57,38,6,série nova: pergunte à veterinária
2026-12-15,682,1579,72,60,8,
2026-12-16,626,1411,73,35,7,pergunte à veterinária: banho
2026-12-17,558,1261,73,41,7,
2026-12-18,688,1481,92,35,5,pergunte à veterinária: calor
2026-12-19,451,938,39,29,4,
2026-12-20,481,1108,49,30,5,
`},{id:`floricultura-jasmim`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,218,363,19,14,2,
2026-10-20,316,546,26,28,3,
2026-10-21,321,562,33,29,5,
2026-10-22,350,653,31,29,6,
2026-10-23,636,1255,70,50,6,
2026-10-24,441,834,51,27,2,
2026-10-25,347,686,39,28,3,
2026-10-26,421,788,55,24,3,
2026-10-27,344,624,40,25,3,
2026-10-28,448,812,44,39,5,
2026-10-29,431,811,43,30,4,
2026-10-30,473,762,54,40,3,
2026-10-31,374,695,31,28,4,
2026-11-01,214,381,22,15,1,
2026-11-02,720,1347,61,55,6,Finados
2026-11-03,373,618,37,28,3,
2026-11-04,347,710,23,25,6,
2026-11-05,388,707,30,32,3,
2026-11-06,501,1014,58,36,4,
2026-11-07,476,924,34,34,3,
2026-11-08,196,340,16,16,2,
2026-11-09,378,666,32,24,3,
2026-11-10,456,865,34,32,4,
2026-11-11,362,652,27,26,3,
2026-11-12,358,661,39,26,6,
2026-11-13,373,565,35,32,4,
2026-11-14,361,577,29,27,3,
2026-11-15,279,509,28,18,2,
2026-11-16,399,718,28,35,7,
2026-11-17,401,730,51,35,5,
2026-11-18,319,675,35,28,4,
2026-11-19,339,585,40,29,2,
2026-11-20,486,829,35,39,8,
2026-11-21,468,786,50,31,6,
2026-11-22,319,578,30,23,2,
2026-11-23,390,749,48,30,5,
2026-11-24,308,560,27,25,3,arranjo da semana
2026-11-25,491,863,34,37,5,
2026-11-26,446,791,37,30,5,
2026-11-27,461,926,46,40,5,
2026-11-28,425,719,30,23,3,
2026-11-29,251,392,23,21,3,
2026-11-30,353,614,20,33,5,
2026-12-01,374,694,36,29,5,
2026-12-02,421,769,23,27,2,
2026-12-03,388,686,54,31,4,
2026-12-04,444,840,38,32,3,
2026-12-05,336,554,26,29,3,
2026-12-06,251,432,36,16,3,
2026-12-07,357,543,26,26,3,
2026-12-08,516,1072,37,36,3,
2026-12-09,343,534,34,33,3,
2026-12-10,428,773,45,28,4,
2026-12-11,594,1103,48,42,5,
2026-12-12,404,681,33,26,3,
2026-12-13,361,623,39,34,4,
2026-12-14,293,491,27,23,3,
2026-12-15,425,714,30,28,3,guirlandas de Natal
2026-12-16,435,790,44,26,4,
2026-12-17,483,880,42,36,3,
2026-12-18,350,589,29,18,3,
`},{id:`otica-horizonte`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,880,1864,48,38,4,
2026-10-20,699,1428,26,22,2,
2026-10-21,972,2039,51,41,5,
2026-10-22,735,1614,38,33,3,
2026-10-23,782,1587,29,37,5,
2026-10-24,512,1112,23,23,3,
2026-10-25,499,1104,27,24,2,
2026-10-26,805,1827,31,34,4,
2026-10-27,828,1773,48,41,5,
2026-10-28,929,2138,54,53,5,
2026-10-29,714,1753,38,41,7,
2026-10-30,590,1334,25,31,4,
2026-10-31,428,937,22,18,3,
2026-11-01,708,1443,28,33,4,
2026-11-02,962,2210,44,51,6,
2026-11-03,717,1707,42,28,4,
2026-11-04,680,1543,24,35,3,
2026-11-05,745,1606,35,31,4,
2026-11-06,972,2047,75,39,4,
2026-11-07,501,1217,27,26,3,
2026-11-08,474,980,30,21,2,
2026-11-09,869,1947,40,46,6,
2026-11-10,921,1882,49,40,4,como escolher armação
2026-11-11,963,2040,53,35,3,
2026-11-12,872,1881,40,39,6,
2026-11-13,569,1212,31,24,3,
2026-11-14,403,781,22,13,2,
2026-11-15,486,1020,20,22,2,
2026-11-16,769,1549,27,39,5,
2026-11-17,747,1859,29,31,2,
2026-11-18,766,1714,46,38,5,
2026-11-19,938,2258,43,51,4,
2026-11-20,560,1243,26,26,3,
2026-11-21,549,1349,31,23,3,
2026-11-22,609,1349,34,24,3,
2026-11-23,684,1360,32,30,5,
2026-11-24,826,1795,38,29,3,
2026-11-25,880,2009,42,45,8,
2026-11-26,1050,2170,76,48,6,
2026-11-27,1216,2586,63,57,6,Black Friday
2026-11-28,849,1825,43,40,3,
2026-11-29,422,964,22,19,2,
2026-11-30,993,2109,40,38,7,
2026-12-01,683,1551,34,36,3,
2026-12-02,764,1718,29,34,3,
2026-12-03,980,2249,65,47,7,
2026-12-04,826,1887,38,34,5,
2026-12-05,462,971,23,22,2,
2026-12-06,540,1329,30,20,3,
2026-12-07,635,1416,41,27,3,
2026-12-08,759,1740,46,34,4,
2026-12-09,869,1919,51,46,5,
2026-12-10,690,1470,35,26,3,
2026-12-11,856,1832,54,42,6,
2026-12-12,368,866,17,15,2,
2026-12-13,517,1032,25,24,2,
2026-12-14,459,1633,37,27,3,anúncio só para quem já segue
2026-12-15,464,1598,34,23,4,
2026-12-16,286,1114,19,19,2,
2026-12-17,374,1395,24,20,3,
2026-12-18,364,1179,30,19,2,
2026-12-19,210,786,15,9,1,
2026-12-20,318,1094,26,17,2,
`},{id:`academia-mare`,csv:`data,alcance,visualizacoes,interacoes,visitas_perfil,novos_seguidores,nota
2026-10-19,892,1999,44,42,6,
2026-10-20,1039,2317,60,43,5,
2026-10-21,854,2254,45,43,5,
2026-10-22,1200,2948,73,57,5,
2026-10-23,880,2185,62,43,7,
2026-10-24,689,1758,38,30,4,
2026-10-25,694,1641,42,44,4,
2026-10-26,1132,2636,80,47,7,aula aberta de funcional
2026-10-27,1014,2390,69,53,6,
2026-10-28,863,1939,55,34,6,
2026-10-29,942,2268,57,52,7,
2026-10-30,707,1733,33,31,6,
2026-10-31,656,1719,35,30,6,
2026-11-01,672,1666,42,29,4,
2026-11-02,1030,2627,70,48,7,
2026-11-03,1024,2644,58,40,5,
2026-11-04,1219,2737,83,67,8,
2026-11-05,997,2303,65,63,11,
2026-11-06,782,1727,53,38,5,
2026-11-07,458,1098,30,24,3,
2026-11-08,744,1732,41,40,5,
2026-11-09,819,2007,41,39,5,
2026-11-10,992,2296,64,38,6,
2026-11-11,842,2013,49,49,7,
2026-11-12,811,1868,51,34,5,
2026-11-13,909,2196,55,52,7,
2026-11-14,606,1485,47,26,3,
2026-11-15,824,1991,42,37,8,
2026-11-16,942,2310,50,47,8,aluna conta a rotina
2026-11-17,1007,2414,50,51,6,
2026-11-18,709,1759,39,44,4,
2026-11-19,786,1846,53,43,6,
2026-11-20,602,1252,41,29,3,
2026-11-21,584,1339,49,35,5,
2026-11-22,535,1327,31,23,3,
2026-11-23,903,2493,60,43,5,
2026-11-24,788,1782,51,34,5,
2026-11-25,1409,3381,67,66,10,
2026-11-26,914,2257,43,33,6,
2026-11-27,786,1905,36,51,6,
2026-11-28,456,1119,32,25,4,
2026-11-29,676,1561,43,33,5,
2026-11-30,730,1733,42,44,9,
2026-12-01,1005,2393,71,51,8,
2026-12-02,1012,2390,66,44,4,
2026-12-03,905,2431,57,38,4,
2026-12-04,732,1853,42,31,5,
2026-12-05,536,1303,27,32,3,
2026-12-06,665,1451,41,33,5,
2026-12-07,957,2343,53,38,6,grade de fim de ano
2026-12-08,1043,2555,46,59,8,
2026-12-09,952,2094,44,49,5,
2026-12-10,898,2200,43,43,4,
2026-12-11,812,2041,41,51,6,
2026-12-12,640,1537,32,35,4,
2026-12-13,823,2158,42,35,8,
2026-12-14,488,1212,23,25,5,anúncio pausado
2026-12-15,611,1365,31,34,5,
2026-12-16,439,1041,26,20,3,
2026-12-17,473,1246,18,25,3,
2026-12-18,500,1199,24,26,3,
2026-12-19,279,759,10,14,3,
2026-12-20,439,1012,23,23,3,
`}],oi=`2026-12-21`;function si(e){return e.split(`-`).map(e=>e.charAt(0).toUpperCase()+e.slice(1)).join(` `)}var ci=new Set([`pt`,`en`,`es`]);function li(e){return e!=null&&ci.has(e)}function ui(e){try{localStorage.setItem(`vg-lang`,e)}catch{}let t=new URL(location.href);t.searchParams.set(`lang`,e),history.replaceState(null,``,t)}var di={pt:`pt-BR`,en:`en`,es:`es`},ea=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function ta(e){let t=[],n=``,r=!1;for(let i=0;i<e.length;i++){let a=e[i];a===`"`?r&&e[i+1]===`"`?(n+=`"`,i++):r=!r:(a===`,`||a===`;`||a===`	`)&&!r?(t.push(n),n=``):n+=a}return t.push(n),t}var na=document.getElementById(`app`);if(!na)throw Error(`app`);var G=na,K=function(e=typeof location>`u`?``:location.search,t=typeof localStorage>`u`?null:localStorage.getItem(`vg-lang`)){let n=new URLSearchParams(e.startsWith(`?`)?e.slice(1):e).get(`lang`);return li(n)?n:li(t)?t:`pt`}();new URLSearchParams(location.search).get(`lang`)===K&&ui(K);var ra=W[0]?.id??``,q=W[0]?.csv??``,ia=si(ra),aa=oi,J=!0,Y,X,Z,Q=``;function oa(){let e=ai[K];if(!Y||!Z)return``;let t=Y.analise.fatos.get(Z);if(!t?.formula)return``;let n=v(t.formula);return`<p><strong>${function(e,t){let n=R[t];if(e in n.avulsos)return n.avulsos[e];if(e.startsWith(`nota.`))return e.endsWith(`_dia`)?n.avulsos.nota_dia:n.avulsos.nota;let[r,i]=e.split(`.`);return`${n.grandezas[r]}: ${n.finais[i]}`}(t.id,K)}</strong></p>
<p>${e.formula}: <code>${$(function(e,t){let n=t===`en`?`, `:`; `,r=e=>t===`en`?String(e):String(e).replace(`.`,`,`),i=(e,a=0,o=!1)=>{switch(e.tipo){case`numero`:return r(e.valor);case`nome`:return e.nome;case`celula`:return`${e.coluna}${e.linha}`;case`intervalos`:return e.partes.map(e=>e.de===e.ate?`${e.coluna}${e.de}`:`${e.coluna}${e.de}:${e.coluna}${e.ate}`).join(n);case`funcao`:return`${g[t][e.nome]}(${e.args.map(e=>i(e)).join(n)})`;case`com`:return`LET(${[...e.nomes.flatMap(([e,t])=>[e,i(t)]),i(e.corpo)].join(n)})`;case`conta`:{let t=_[e.op],n=`${i(e.a,t)}${e.op===`/`||e.op===`*`?e.op:` ${e.op} `}${i(e.b,t,!0)}`;return t<a||t===a&&o?`(${n})`:n}}};return`=${i(e)}`}(t.formula,K))}</code></p>
<p>${e.celulas}: ${$(n.map(e=>e.de===e.ate?`${e.coluna}${e.de}`:`${e.coluna}${e.de}:${e.coluna}${e.ate}`).join(`, `))}</p>`}function sa(){document.documentElement.lang=di[K],document.title=ai[K].titulo,G.innerHTML=function(){let e=ai[K],t=W.map(e=>`<option value="${e.id}"${e.id===ra&&J?` selected`:``}>${si(e.id)}</option>`).join(``);return`<div class="wrap">
<header class="topo">
  <div>
    <p class="marca"><a href="https://vitordbguedes.github.io/vitor-guedes-portfolio/">${e.portfolio}</a></p>
    <h1>${e.titulo}</h1>
    <p>${e.lede}</p>
  </div>
  <div class="lang" role="group" aria-label="${e.idioma}">
    ${[`pt`,`en`,`es`].map(e=>`<button type="button" data-idioma="${e}" aria-pressed="${e===K}">${e.toUpperCase()}</button>`).join(``)}
  </div>
</header>
<p class="aviso">${e.simulados}</p>
<p class="aviso">${e.regra}</p>
<div class="controles">
  <label>${e.exemplo}
    <select id="exemplo">${t}<option value=""${J?``:` selected`}>CSV</option></select>
  </label>
  <label>${e.conta}<input id="conta" value="${ua(ia)}" /></label>
  <label>${e.referencia}<input id="referencia" type="date" value="${aa}" /></label>
  <button type="button" class="rodar" id="rodar">${e.rodar}</button>
</div>
<label>${e.planilha}<textarea id="csv" spellcheck="false">${$(q)}</textarea></label>
<p class="aviso">${e.colar}</p>
${Q?`<p class="erro">${$(Q)}</p>`:``}
${Y&&X?`<div class="quadro">
  <section class="painel" id="relatorio"><h2>${e.relatorio}</h2>${dn(Y,{interativo:!0}).corpo}</section>
  <section class="painel planilha">
    <h2>${e.fonte}</h2>
    <p class="aviso">${e.escolha}</p>
    <div class="prova" id="prova">${oa()}</div>
    <div class="folha-rolagem">${function(e,t){let n=t.replace(/^\uFEFF/,``).split(/\r?\n/).filter(e=>e.length>0),r=ta(n[0]??``),i=Math.max(r.length,1),a=Array.from({length:i},(e,t)=>ar(t)),o=e.dias.map(e=>{let t=ta(n[e.linha-1]??``),r=a.map((n,r)=>{let i=t[r]??``;return`<td data-coluna="${n}" data-linha="${e.linha}">${ea(i)}</td>`});return`<tr><th scope="row">${e.linha}</th>${r.join(``)}</tr>`});return`<table class="folha">
<thead>
<tr><th></th>${a.map(e=>`<th>${e}</th>`).join(``)}</tr>
<tr><th>1</th>${r.map((e,t)=>`<th data-coluna="${a[t]}" data-linha="1">${ea(e)}</th>`).join(``)}</tr>
</thead>
<tbody>
${o.join(`
`)}
</tbody>
</table>`}(X,q)}</div>
  </section>
</div>`:`<p class="vazio">${e.vazio}</p>`}
<p class="credito">${e.credito}</p>
</div>`}(),G.querySelectorAll(`[data-idioma]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.idioma;(t===`pt`||t===`en`||t===`es`)&&(K=t,ui(K),Y&&X?ca():sa())})}),G.querySelector(`#exemplo`)?.addEventListener(`change`,e=>{let t=e.target.value,n=W.find(e=>e.id===t);n?(ra=n.id,q=n.csv,ia=si(n.id),aa=oi,J=!0,Z=X=Y=void 0,Q=``,sa()):J=!1}),G.querySelector(`#csv`)?.addEventListener(`input`,e=>{q=e.target.value,J=W.some(e=>e.csv===q)}),G.querySelector(`#conta`)?.addEventListener(`input`,e=>{ia=e.target.value}),G.querySelector(`#referencia`)?.addEventListener(`input`,e=>{aa=e.target.value}),G.querySelector(`#rodar`)?.addEventListener(`click`,()=>ca()),G.querySelector(`#relatorio`)?.addEventListener(`click`,e=>{let t=e.target.closest(`button[data-fato]`);if(!t?.dataset.fato)return;Z=t.dataset.fato,la(Z);let n=G.querySelector(`#prova`);n&&(n.innerHTML=oa()),n?.scrollIntoView({block:`nearest`})}),Z&&la(Z)}function ca(){let e=ai[K];try{let t=or(q,ia.trim()||`conta`);if(t.dias.length===0)throw Error(e.erro);X=J?ii(t,K):t,Y=ni(X,{referencia:aa,idioma:K}),Z=void 0,Q=``}catch{X=Y=void 0,Q=e.erro}sa()}function la(e){G.querySelectorAll(`.acesa`).forEach(e=>{e.classList.remove(`acesa`)});let t=Y?.analise.fatos.get(e);if(!t?.formula)return;let n=function(e){let t=new Set;for(let{coluna:n,de:r,ate:i}of e)for(let e=r;e<=i;e++)t.add(`${n}${e}`);return t}(v(t.formula));for(let e of n){let t=e.replace(/\d+$/,``),n=e.slice(t.length);G.querySelectorAll(`[data-coluna="${t}"][data-linha="${n}"]`).forEach(e=>{e.classList.add(`acesa`)})}G.querySelector(`.acesa`)?.scrollIntoView({block:`center`,inline:`nearest`})}var $=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),ua=e=>$(e).replace(/`/g,`&#96;`);sa();