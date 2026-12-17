/* SIDMAR (Estudo Náutico), adaptado para a Rei dos Mares: dados no Firebase via SIDLS */

/* ===== Modelos da Capitania dos Portos do Paraná (copiados dos modelos usados pela escola) =====
   Ficha de inscrição de amador, Requerimento (Anexo 5-H) e Declaração de residência (Anexo 2-I).
   Os campos deste bloco ficam no cadastro do cliente (valem para as duas abas, 211 e 212). */
const PR=(()=>{
const SERV=["1 - CONCESSÃO DE CHA POR CORRESPONDÊNCIA/ EQUIVALÊNCIA PROFISSIONAL","2 – EMISSÃO/RENOVAÇÃO","3 - RENOVAÇÃO DE CHA DE ARA, MSA OU CPA COM AGREGAÇÃO DA CATEGORIA DE MTA) (SERÁ COBRADO APENAS UMA TAXA DE GRU RELATIVO AO SERVIÇO DE RENOVAÇÃO)","4 – EMISSÃO DE CERTIFICADO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES DESPORTIVAS NÁUTICAS","5 - RENOVAÇÃO DO CERTIFICADO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES DESPORTIVAS NÁUTICAS","6 - CANCELAMENTO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES DESPORTIVAS NÁUTICAS","7 - CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA ARA","8 - CREDENCIAMENTO DE ÓRGÃO DO ESCOTEIRO DO MAR","9 - CREDENCIAMENTO DE ESTABELECIMENTOS NÁUTICOS PARA CURSO NA CATEGORIA DE VELEIRO","10 - RENOVAÇÃO DO CREDENCIAMENTO: (ASSINALAR A OPÇÃO ABAIXO)","11 - DESCREDENCIAMENTO VOLUNTÁRIO DE ETN-A/PF, ETN-VLA E ÓRGÃO DO ESCOTEIRO DO MAR","12 - PEDIDO DE REVISÃO DE PROVA DE CAPITÃO-AMADOR"];
const REN=["A) DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA ARA","B) DE ÓRGÃO DO ESCOTEIRO DO MAR","C) DE ESTABELECIMENTOS NÁUTICOS PARA CURSO NA CATEGORIA DE VELEIRO"];
const MTA=["1 - EMISSÃO/RENOVAÇÃO/2a VIA DE CHA NA CATEGORIA DE MTA","2 - EMISSÃO DE CHA-MTA-E (HABILITAÇÃO TEMPORÁRIA PARA ALUGUEL DE MA)","3 - RENOVAÇÃO COM AGREGAÇÃO DE CATEGORIA (MTA) NA CHA","4 - CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA MTA","5 - CREDENCIAMENTO DE ESTABELECIMENTO DE ALUGUEL DE MOTO AQUÁTICA","6 - RENOVAÇÃO DO CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA MTA","7 – RENOVAÇÃO DE CREDENCIAMENTO DE ESTABELECIMENTO DE ALUGUEL DE MOTO AQUÁTICA","8 - DESCREDENCIAMENTO VOLUNTÁRIO DE ETN-M/PF","9 - DESCREDENCIAMENTO VOLUNTÁRIO DE EAMA"];
const ALT=["NÃO HOUVE ALTERAÇÃO NOS DADOS APRESENTADOS NO CREDENCIAMENTO ANTERIOR","HOUVE ALTERAÇÃO NOS DADOS APRESENTADOS NO CREDENCIAMENTO ANTERIOR. A DOCUMENTAÇÃO EXIGIDA NO CREDENCIAMENTO INICIAL DEVERÁ SER APRESENTADA PARA A EFETIVA RENOVAÇÃO."];
const CAT=["Motonauta","Arrais Amador","Mestre Amador","Capitão Amador","Arrais-Amador e Motonauta","Mestre-Amador e Motonauta","Capitão-Amador e Motonauta"];
const FS=["PROVA","RENOVAÇÃO","CONCESSÃO","INCLUSÃO DE CATEGORIA"];
const FSD=["PROVA DE","RENOVAÇÃO DE","CONCESSÃO DE","INCLUSÃO DA CATEGORIA"];
const F=["Ficha de inscrição e requerimento (modelos do Paraná)",[
 ["prCat","Ficha: categoria",3,"sel",CAT],["prEscola","Ficha: escola náutica da aula prática",3],
 ["prFicha","Ficha: serviço a ser prestado",6,"chk",FS],
 ["prReq","Requerimento 5-H: serviços (pode marcar mais de um)",6,"chk",SERV],
 ["prRen","Requerimento 5-H, item 10: renovação de",6,"chk",REN],
 ["prMta","Requerimento do motonauta 3-A (só motonauta): serviço",6,"chk",MTA],
 ["prMtaCond","3-A, item 3: declara que conduz ou já conduziu moto aquática?",3,"sel",["Sim","Não"]],["prMtaAlt","3-A, itens 6 e 7: dados do credenciamento",3,"sel",["Não houve alteração","Houve alteração"]],
 ["prDesc","Descrição do pedido nos requerimentos (em branco = montada pela categoria e serviço da ficha, ex.: PROVA DE ARRAIS AMADOR E MOTONAUTA)",6]]];
const KEYS=F[1].map(x=>x[0]);
const DEF={prEscola:"REI DOS MARES"};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const has=(v,i)=>(","+(v||"")+",").includes(","+i+",");
const dt=v=>{if(!v)return"";const p=String(v).split("-");return p.length==3?p[2]+"/"+p[1]+"/"+p[0]:esc(v)};
const SEXO=["MASCULINO","FEMININO"];
return{F,KEYS,DEF,docs:get=>{
 const D=()=>({...DEF,...get()});
 const U=(d,k)=>esc(String(d[k]==null?"":d[k]).toUpperCase());
 const E=(d,k)=>esc(d[k]);
 const b=v=>v?`<b>${v}</b>`:"";
 const lin=w=>`<span class="pr-ln" style="min-width:${w}mm"></span>`;
 const dataBr=d=>d.dd?dt(d.dd):`${lin(9)}/${lin(9)}/${lin(14)}`;
 const cu=d=>{const l=String(d.loc||"").split(",").map(s=>s.trim()).filter(Boolean);return[(l[0]||d.cidade||"").toUpperCase(),(l[1]||d.uf||"").toUpperCase()]};
 const cidUf=(d,sep)=>{const[c,u]=cu(d);return esc(c+(u?sep+u:""))};
 const cidPar=d=>{const[c,u]=cu(d);return esc(c+(u?" ("+u+")":""))};
 const ender=d=>[U(d,"rua")+(d.num?", "+U(d,"num"):""),U(d,"compl")].filter(Boolean).join(" - ");
 const box=on=>`<span class="ck pr-ck" title="Clique para marcar ou desmarcar">${on?"X":""}</span>`;
 const par=on=>`(<span class="pr-pk" title="Clique para marcar ou desmarcar">${on?"X":"&nbsp;&nbsp;"}</span>)`;
 const sexo=d=>d.sexo===""||d.sexo==null?"":(SEXO[+d.sexo]||U(d,"sexo"));
 const desc=d=>{if(String(d.prDesc||"").trim())return U(d,"prDesc");const c=d.prCat===""||d.prCat==null?"":CAT[+d.prCat];if(!c)return"";const s=FS.map((x,i)=>has(d.prFicha,i)?FSD[i]+" "+c:"").filter(Boolean);return esc((s.length?s.join(" E "):"PROVA DE "+c).replace(/-/g," ").toUpperCase())};
 const ficha=()=>{const d=D(),cat=d.prCat===""||d.prCat==null?-1:+d.prCat,cb=i=>`${par(cat==i)} ${CAT[i]}`,fv=(l,v,w)=>`<span class="pr-f"${w?` style="flex:${w}"`:""}><i>${l}</i><u>${v||"&nbsp;"}</u></span>`;return`<div class="page pr pr-ficha">
<div class="pr-c pr-u"><b>MARINHA DO BRASIL</b></div><div class="pr-c pr-u"><b>CAPITANIA DOS PORTOS DO PARANÁ</b></div>
<div class="pr-c pr-u" style="margin-top:2.5mm">FICHA DE INSCRIÇÃO DE AMADOR</div><div class="pr-c pr-u" style="margin-top:2.5mm">(Preencher em letra de forma)</div>
<div class="pr-fl" style="margin-top:6mm">${fv("NOME:",U(d,"nome"))}</div>
<div class="pr-fl">${fv("NACIONALIDADE:",U(d,"nac"),1)}${fv("NATURALIDADE &nbsp;UF:",U(d,"nat"),1.4)}</div>
<p class="pr-fl"><b>CATEGORIA:</b></p>
<div class="pr-cat4"><span>${cb(0)}</span><span>${cb(1)}</span><span>${cb(2)}</span><span>${cb(3)}</span></div>
<div class="pr-cat3"><span>${cb(4)}</span><span>${cb(5)}</span><span>${cb(6)}</span></div>
<p class="pr-fl"><b>SERVIÇO A SER PRESTADO:</b></p>
<div class="pr-cat4 pr-sv">${FS.map((t,i)=>`<span>${par(has(d.prFicha,i))} ${t}</span>`).join("")}</div>
<div class="pr-fl">${fv("NOME DA ESCOLA NÁUTICA QUE OBTEVE AULA PRÁTICA:",U(d,"prEscola"))}<span style="flex:.25"></span></div>
<div class="pr-fl">${fv("CPF:",E(d,"cpf"),1.1)}${fv("RG:",U(d,"ident"),1)}${fv("ÓRGÃO EXPEDIDOR:",U(d,"orgao"),1.3)}</div>
<div class="pr-fl">${fv("DATA DE NASC:",dt(d.nasc),.8)}${fv("DATA DE EMISSÃO DO RG:",dt(d.dataEm),1.3)}<span style="flex:.6"></span></div>
<div class="pr-fl">${fv("ENDEREÇO:",U(d,"rua"),3)}${fv("Nº:",U(d,"num"),.6)}${fv("APT:",U(d,"compl"),.7)}</div>
<div class="pr-fl">${fv("BAIRRO:",U(d,"bairro"),1)}${fv("CIDADE:",U(d,"cidade"),1)}${fv("ESTADO:",U(d,"uf"),.6)}${fv("CEP:",E(d,"cep"),1)}</div>
<div class="pr-fl">${fv("TELEFONE RESIDENCIAL:",E(d,"tel"),1)}${fv("CELULAR:",E(d,"cel"),1)}</div>
<div class="pr-fl">${fv("N° DE REGISTRO DA CNH:",E(d,"cnhNum"),1)}${fv("DATA DE VALIDADE DA CNH:",dt(d.cnhVal),1)}</div>
<div class="pr-fl">${fv("E-MAIL:",`<span class="pr-mail">${E(d,"email")}</span>`)}</div>
<div class="pr-fl">${fv("LOCAL:",cidPar(d),1)}${fv("DATA:",d.dd?dt(d.dd)+".":"____/_____/_____.",.8)}<span style="flex:.7"></span></div>
<div class="pr-assin" style="margin-top:22mm"><span>ASSINATURA DO CANDIDATO</span></div>
<div class="pr-rod"><b>A documentação necessária pode ser verificada em <i>https://www.marinha.mil.br/cppr/habilitacao_amadores</i></b><b>Os valores das taxas podem ser verificados em <i>https://www.marinha.mil.br/cppr/indenizacoes</i></b></div>
</div>`};
 const medico=()=>{const d=D(),lim=["ACOMPANHADO – Acompanhado de outra pessoa.","COLETE – Estar vestindo colete salva-vidas em qualquer situação.","AUDITIVA – Uso obrigatório de aparelho de correção auditiva.","VISUAL – Uso obrigatório de lentes de correção visual.","NENHUMA – Sem restrições."];return`<div class="page pr pr-med">
<div class="pr-c" style="margin-top:8mm;font-size:14pt"><b>ATESTADO MÉDICO</b></div>
<p class="pr-txt" style="margin-top:12mm">Atesto que o(a) Sr(a) ${d.nome?b(U(d,"nome")):lin(110)}, CPF ${d.cpf?b(E(d,"cpf")):lin(45)}, encontra-se em bom estado de saúde física e mental, podendo para tanto habilitar-se à NAVEGAÇÃO AMADORA.</p>
<p style="margin-top:8mm"><b>COM AS SEGUINTES LIMITAÇÕES:</b></p>
<div style="margin:4mm 0 0 8mm">${lim.map(t=>`<div class="pr-o">${box(0)}<span>${t}</span></div>`).join("")}</div>
<div class="pr-medlocal"><span class="at-cap"><span>${lin(62)}-${lin(14)}</span><small>LOCAL</small></span><span>, em&nbsp;</span><span class="at-cap"><span>${lin(12)}/${lin(12)}/${lin(16)}</span><small>Data</small></span><span>.</span></div>
<div class="pr-assin" style="margin-top:22mm;justify-content:center"><span style="min-width:90mm">Assinatura e carimbo do médico (legível e com CRM)</span></div>
</div>`};
 const req=()=>{const d=D(),o=(on,t,c="")=>`<div class="pr-o ${c}">${box(on)}<span>${t}</span></div>`;return`<div class="page pr pr-req5h">
<div class="pr-nm"><b>NORMAM-211/DPC</b></div><div class="pr-c"><b>ANEXO 5-H</b></div>
<p class="pr-in">Ao: Sr. Capitão dos Portos, Delegado ou Agente</p>
<div class="pr-c"><b>REQUERIMENTO</b></div>
<div class="pr-in pr-cad"><div>Eu ${b(U(d,"nome"))}</div>
<div>CPF : ${b(E(d,"cpf"))} &nbsp;Identidade nº ${b(U(d,"ident"))} &nbsp; Órgão &nbsp;expedidor ${b(U(d,"orgao"))}</div>
<div>Residente: ${b(ender(d))} &nbsp;Bairro: ${b(U(d,"bairro"))}</div>
<div>Cidade: ${b(U(d,"cidade"))} UF ${b(U(d,"uf"))} &nbsp; &nbsp; &nbsp; CEP ${b(E(d,"cep"))}</div>
<div>${d.tel?`Tel: ${b(E(d,"tel"))} &nbsp; `:""}Celular: ${b(E(d,"cel"))}</div>
<div>email: <b class="pr-mail">${E(d,"email")}</b></div></div>
<p style="margin-top:5mm">Vem requerer a V. Sª &nbsp;a realização do seguinte serviço:</p>
<div class="pr-lista">${SERV.map((t,i)=>o(has(d.prReq,i),t)+(i==9?REN.map((u,j)=>o(has(d.prRen,j),u,"pr-sub")).join(""):"")).join("")}</div>
<p class="pr-desc">DESCRIÇÃO DO PEDIDO: &nbsp;<b class="pr-ed" contenteditable="true" spellcheck="false" title="Clique para escrever">${desc(d)}</b><span class="pr-ln pr-fill"></span></p>
<p style="margin:3mm 0 0">Observações:</p>
<p style="margin:0">1) O requerente poderá requerer mais de uma opção de serviço no requerimento; e</p>
<p style="margin:0;text-align:justify">2) Deverá ser apensada ao presente requerimento toda a documentação pertinente e exigida na NORMAM-211/DPC, para os serviços solicitados.</p>
<p style="margin-top:6mm"><b>${cidUf(d," - ")}, ${dataBr(d)}</b></p>
<div class="pr-ass2"><div><b>${E(d,"cpf")||"&nbsp;"}</b><span>CPF</span></div><div><b>&nbsp;</b><span class="pr-top">assinatura do requerente</span></div></div>
<div class="pg">- 5-H-1 -</div></div>`};
 const mta=()=>{const d=D(),o=(on,t,c="")=>`<div class="pr-o ${c}">${box(on)}<span>${t}</span></div>`,alt=d.prMtaAlt===""||d.prMtaAlt==null?-1:+d.prMtaAlt;return`<div class="page pr pr-req5h">
<div class="pr-nm"><b>NORMAM-212/DPC</b></div><div class="pr-c"><b>ANEXO 3-A</b></div>
<p class="pr-in">Ao: Sr. Capitão dos Portos, Delegado ou Agente</p>
<div class="pr-c"><b>REQUERIMENTO</b></div>
<div class="pr-in pr-cad"><div>Eu ${b(U(d,"nome"))}</div>
<div>CPF : ${b(E(d,"cpf"))} &nbsp;Identidade nº ${b(U(d,"ident"))} &nbsp; Órgão &nbsp;expedidor ${b(U(d,"orgao"))}</div>
<div>Residente: ${b(ender(d))} &nbsp;Bairro: ${b(U(d,"bairro"))}</div>
<div>Cidade: ${b(U(d,"cidade"))} UF ${b(U(d,"uf"))} &nbsp; &nbsp; &nbsp; CEP ${b(E(d,"cep"))}</div>
<div>${d.tel?`Telefone: ${b(E(d,"tel"))} &nbsp; `:""}Celular: ${b(E(d,"cel"))}</div>
<div>email: <b class="pr-mail">${E(d,"email")}</b></div></div>
<p style="margin-top:5mm">Venho requerer a V. Sª &nbsp;a realização do seguinte serviço:</p>
<div class="pr-lista">${MTA.map((t,i)=>o(has(d.prMta,i),t)+(i==2?o(has(d.prMta,2)&&d.prMtaCond==="0","Declaro que conduzo ou já conduzi Moto Aquática","pr-sub"):"")+(i==5||i==6?ALT.map((u,j)=>o(has(d.prMta,i)&&alt==j,u,"pr-sub")).join(""):"")).join("")}</div>
<p class="pr-desc">DESCRIÇÃO DO PEDIDO: &nbsp;<b class="pr-ed" contenteditable="true" spellcheck="false" title="Clique para escrever">${desc(d)}</b><span class="pr-ln pr-fill"></span></p>
<p style="margin:3mm 0 0">Observações:</p>
<p style="margin:0;text-align:justify">1) O requerente deverá marcar apenas uma opção por requerimento. Caso deseje requerer outro serviço, o interessado deverá apresentar novo requerimento; e</p>
<p style="margin:0;text-align:justify">2) Deverá ser apensada ao presente requerimento toda a documentação pertinente e exigida nas Normas da Autoridade Marítima (NORMAM-212/DPC), para os serviços solicitados.</p>
<p style="margin-top:6mm"><b>${cidUf(d," - ")}, ${dataBr(d)}</b></p>
<div class="pr-ass2"><div><b>${E(d,"cpf")||"&nbsp;"}</b><span>CPF</span></div><div><b>&nbsp;</b><span class="pr-top">assinatura do requerente</span></div></div>
<div class="pg">- 3-A-1 -</div></div>`};
 const res=()=>{const d=D(),endc=[ender(d),U(d,"bairro"),cidUf(d," - ")].filter(Boolean).join(" – ")+(d.cep?" &nbsp;CEP: "+E(d,"cep"):"");return`<div class="page pr pr-res2i">
<div class="pr-nm"><b>NORMAM-211/DPC</b></div>
<div class="pr-c" style="margin-top:7mm"><b>ANEXO 2-I</b></div><div class="pr-c"><b>DECLARAÇÃO DE RESIDÊNCIA</b></div>
<p style="margin-top:8mm">Sr. Capitão dos Portos/Delegado/Agente ${d.del?b(U(d,"del")):"...................................."}</p>
<p class="pr-txt" style="margin-top:9mm">Eu ${b(U(d,"nome"))} CPF ${b(E(d,"cpf"))} nacionalidade ${b(U(d,"nac"))}, naturalidade ${b(U(d,"nat"))} &nbsp;Celular ${b(E(d,"cel")||E(d,"tel"))} email: <b class="pr-mail">${E(d,"email")}</b> &nbsp;Na falta de documentos para comprovação de residência, em conformidade com o disposto na Lei nº 7.115, de 29 de agosto de 1983, <b>DECLARO</b> para os devidos fins, sob as penas da Lei, ser residente e domiciliado no endereço ${b(endc?endc+".":"")}</p>
<p class="pr-just" style="margin-top:7mm">Declaro ainda, estar ciente de que a falsidade da presente declaração pode implicar na sanção penal prevista no Art. 299 do Código Penal, conforme transcrição abaixo:</p>
<p class="pr-just" style="margin-top:5mm">“Art. 299 - Omitir, em documento público ou particular, declaração que nele deveria constar, ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser escrita, com o fim de prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante”</p>
<p class="pr-just" style="margin-top:0">“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão de 1 (um) a 3 (três) anos, se o documento é particular”.</p>
<p style="text-align:right;margin-top:6mm">(Cidade), <b>${cidUf(d," ")} ${dataBr(d)}.</b></p>
<div class="pr-assin pr-assin-d" style="margin-top:20mm"><span>Assinatura do Requerente</span></div>
<div class="pg">- 2-I-1 -</div></div>`};
 return[["prFicha","Ficha de inscrição de amador (Capitania do Paraná)",ficha],["prMedico","Atestado médico (modelo da Capitania do Paraná)",medico],["prReq","Requerimento de amador (Anexo 5-H · NORMAM-211)",req],["prMtaDoc","Requerimento só de motonauta (Anexo 3-A · NORMAM-212)",mta],["prRes","Declaração de residência (Anexo 2-I)",res]];
}}})();

const S212=(()=>{let D={};
const NAT=["Inscrição","Transferência de proprietário","Atualização de dados","Cancelamento de Inscrição","Transferência de jurisdição"];
const TIE=["Inscrição","Cancelamento de Inscrição da Moto Aquática - MA","Transferência de Propriedade","Transferência de Jurisdição","Transferência de Propriedade e Jurisdição","Mudança de Nome da Embarcação para:","Renovação de TIE - Houve alteração de características da embarcação?","2a Via de TIE – Motivo:","Alteração de dados cadastrais da embarcação","Alteração dados cadastrais do proprietário","Outros serviços (especificar)"];
const MOT=["perda","roubo","extravio","mau estado de conservação"];
const CHS=["1 - EMISSÃO/RENOVAÇÃO/2a VIA DE CHA NA CATEGORIA DE MTA","2 - EMISSÃO DE CHA-MTA-E (HABILITAÇÃO TEMPORÁRIA PARA ALUGUEL DE MA)","3 - RENOVAÇÃO COM AGREGAÇÃO DE CATEGORIA (MTA) NA CHA","4 - CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA MTA","5 - CREDENCIAMENTO DE ESTABELECIMENTO DE ALUGUEL DE MOTO AQUÁTICA","6 - RENOVAÇÃO DO CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA MTA","7 – RENOVAÇÃO DE CREDENCIAMENTO DE ESTABELECIMENTO DE ALUGUEL DE MOTO AQUÁTICA","8 - DESCREDENCIAMENTO VOLUNTÁRIO DE ETN-M/PF","9 - DESCREDENCIAMENTO VOLUNTÁRIO DE EAMA"];
const PC=["EXTRAVIADA","ROUBADA","FURTADA","DANIFICADA"];
const SN=["Sim","Não"];
// [chave, rótulo, colunas, tipo, opções]
const F=[
["Proprietário / requerente",[["nome","Nome completo",6],["ident","Identidade nº",2],["orgao","Órgão emissor",2],["dataEm","Data de emissão",2,"date"],["cpf","CPF/CNPJ",2],["nac","Nacionalidade",2],["nat","Naturalidade",2],["tel","Telefone",3],["cel","Celular",3],["email","E-mail",3],["repr","Representante legal (se houver)",3]]],
["Endereço",[["rua","Rua / avenida",4],["num","Nº",1],["compl","Complemento",1],["bairro","Bairro",2],["cidade","Cidade",2],["uf","UF",1],["cep","CEP",1]]],
["CHA e CNH (se houver)",[["chaNum","CHA nº",2],["chaEm","CHA emitida em",2,"date"],["chaVal","CHA válida até",2,"date"],["cnhNum","CNH nº de registro",2],["cnhCat","Categoria da CNH",2],["cnhVal","Validade da CNH",2,"date"]]],
["Moto aquática e motor",[["nomeM","Nome da moto aquática",2],["insc","Nº de inscrição",2],["ano","Ano de construção",2],["comp","Comprimento (m)",2],["casco","Nº casco/chassi",2],["lot","Lotação",2],["marca","Motor/marca",2],["pot","Potência (HP)",2],["serie","Nº de série do motor",2],["tieVal","TIE válido até",2,"date"],["piroVal","Pirotécnicos válidos até",2,"date"],["apol","Seguro obrigatório: apólice nº",2],["apolV","Seguro obrigatório: validade",2,"date"]]],
["Venda",[["nf","Nota fiscal nº",2],["dv","Data da venda",2,"date"],["lv","Local da venda",2],["vend","Vendedor",4],["cnpjV","CPF/CNPJ do vendedor",2]]],
["Atendimento",[["del","Capitania, Delegacia ou Agência (cidade)",3],["loc","Local da assinatura (cidade, UF)",3],["dd","Data do documento (opcional)",3,"date"]]],
["Autorização de transferência (Anexo 2-D): co-proprietário, comprador e valor",[["coNome","Co-proprietário: nome",3],["coCpf","CPF/CNPJ",1],["coTel","Telefone",2],["coEmail","E-mail",6],["cNome","Comprador: nome",4],["cCpf","CPF/CNPJ",2],["cTel","Telefone",2],["cEmail","E-mail",4],["cRua","Rua",3],["cNum","Número",1],["cCompl","Complemento",2],["cBairro","Bairro",2],["cCidade","Cidade",2],["cCep","CEP",2],["valor","Valor da venda",3]]],
["Natureza e serviços",[["nat1","BDMOTO: natureza do requerimento",3,"sel",NAT],["tie","TIE: serviço requerido",3,"sel",TIE],["tn1","Novo nome · 1ª opção",2],["tn2","2ª opção",2],["tn3","3ª opção",2],["tAlt","Renovação: houve alteração de características?",2,"sel",SN],["tMot","2ª via: motivo",2,"sel",MOT],["tOut","Outros serviços (especificar)",2],["tObs","2ª linha de “Outros serviços”",6],["pCha","Perda da CHA: situação",3,"sel",PC]]]
];
const DEF={};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const V=k=>esc(D[k]);
const dt=v=>{if(!v)return"";const p=v.split("-");return p[2]+"/"+p[1]+"/"+p[0]};
const DT=k=>dt(D[k]);
// blocos de documento
const f=(l,v,c="")=>`<span class="f ${c}"><i>${l}</i><u>${v||"&nbsp;"}</u></span>`;
const ck=on=>`<span class="ck">${on?"X":""}</span>`;
const sel=k=>D[k]===undefined||D[k]===""?-1:+D[k];
const o=(on,t)=>`<div class="o">${ck(on)} ${t}</div>`;
const cid=()=>esc((D.loc||"").split(",")[0]);
const data=()=>`${cid()}, ${dl("dd")}`;
const tels=()=>f("TEL",V("tel"))+f("CELULAR",V("cel"));
const ART=`<div class="ar">“Art. 299 - Omitir, em documento público ou particular, declaração que nele deveria constar, ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser escrita, com o fim de prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante”.</div><div class="ar">“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão de 1 (um) a 3 (três) anos, se o documento é particular”.</div>`;
const CIENTE=`<p class="pp">Declaro ainda, estar ciente de que a falsidade da presente declaração pode implicar na sanção penal prevista no art. 299 do Código Penal, conforme transcrição abaixo:</p>`;
const cab=(a,t)=>`<div class="nm">NORMAM-212/DPC</div><div class="an">${a}</div><h2>${t}</h2><p><b>SR. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</b></p>`;
const eu=()=>`<div class="r"><b>Eu&nbsp;</b>${f("",V("nome"))}</div><div class="c" style="font-size:8pt">(NOME)</div>`;
const end=()=>`<div class="r">${f("Nº",V("num"),"n")}${f("COMPLEMENTO",V("compl"))}${f("BAIRRO",V("bairro"))}</div><div class="r">${f("CIDADE",V("cidade"))}${f("UF",V("uf"),"n")}${f("CEP",V("cep"),"n")}</div>`;
const ass=()=>`<div class="sg"><div class="t">${data()}</div><div>ASSINATURA DO REQUERENTE</div></div>`;
const pr=on=>`(&nbsp;${on?"<b>X</b>":"&nbsp;&nbsp;"}&nbsp;)`;
const ckb=on=>`<span class="ck b">${on?"X":""}</span>`;
const dl=k=>D[k]?DT(k):`<u class="l" style="min-width:9mm"></u>/<u class="l" style="min-width:9mm"></u>/<u class="l" style="min-width:13mm"></u>`;
const jn=a=>esc(a.filter(x=>x&&String(x).trim()).join(", "));
const ENDER=()=>jn([D.rua&&(D.rua+(D.num?", nº "+D.num:"")),D.compl,D.bairro,(D.cidade||"")+(D.uf?"/"+D.uf:""),D.cep&&("CEP "+D.cep)]);
const MES=["JANEIRO","FEVEREIRO","MARÇO","ABRIL","MAIO","JUNHO","JULHO","AGOSTO","SETEMBRO","OUTUBRO","NOVEMBRO","DEZEMBRO"];
const longDt=()=>{const L=esc((D.loc||"").toUpperCase().replace(/,\s*/g,"-"));if(!D.dd)return`${L}, EM <u class="l" style="min-width:10mm"></u> DE <u class="l" style="min-width:32mm"></u> DE <u class="l" style="min-width:14mm"></u>.`;const p=D.dd.split("-");return`${L}, EM ${p[2]} DE ${MES[+p[1]-1]} DE ${p[0]}.`};
const tdc=(l,v,c=2)=>`<td colspan="${c}"><small>${l}</small> <b>${v||""}</b></td>`;
const pg=t=>`<div class="pg">- ${t} -</div>`;
const cab2=(an,t)=>`<div class="nm"><span class="bx">NORMAM-212/DPC</span></div><h2 class="a">${an}</h2><h2>${t}</h2>`;
const sigR=(t)=>`<div class="sg" style="justify-content:flex-end"><div style="flex:0 0 78mm">${t}</div></div>`;
const NOTA=(n)=>`<tr><td colspan="2" class="c"><small>${n}</small></td></tr>`;
const DOCS=[...PR.docs(()=>D),
["tie","Requerimento TIE (Anexo 2-A)",()=>{const s=sel("tie"),P=i=>`${pr(s==i)} ${TIE[i]}`;return`<div class="page m">${cab2("ANEXO 2-A","REQUERIMENTO PARA INSCRIÇÃO OU TRANSFERÊNCIA DE PROPRIEDADE E/OU JURISDIÇÃO DE MOTO AQUÁTICA OU DO SEU PROPRIETÁRIO")}<p style="margin:12px 0 26px">SR. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</p>
<p style="margin:0 0 4px">REQUERENTE</p><div class="r">${f("NOME",V("nome"))}</div>
<div class="r">${f("ENDEREÇO",V("rua"))}${f("Nº",V("num"),"n")}${f("APTO/SALA",V("compl"))}</div>
<div class="r">${f("CIDADE",V("cidade"))}${f("UF",V("uf"),"n")}${f("IDENT Nº",V("ident"))}</div>
<div class="r">${f("ORG EXP",V("orgao"))}${f("CEP",V("cep"))}${f("TEL",V("tel")||V("cel"))}${f("FAX","","n")}${f("CPF/CNPJ",V("cpf"))}</div>
<p style="margin:22px 0 4px">EMBARCAÇÃO</p><div class="r">${f("INSCRIÇÃO Nº",V("insc"))}</div><div class="r">${f("NOME",V("nomeM"))}</div><div class="r">${f("COMPRIMENTO",V("comp"))}</div><div class="r">${f("Nº DO CASCO",V("casco"))}</div>
<p style="margin:22px 0 10px">VEM REQUERER A V. Sa.:</p>
<p>${P(0)} &nbsp; ${P(1)}</p><p>${P(2)} &nbsp; ${P(3)} &nbsp; ${P(4)}</p>
<div class="r" style="margin:8px 0">${pr(s==5)}&nbsp;Mudança de Nome da Embarcação para:&nbsp;${f("1ª opção",V("tn1"))}${f("2ª opção",V("tn2"))}${f("3ª opção",V("tn3"))}</div>
<p>${P(6)} &nbsp; ${pr(sel("tAlt")==0)} sim &nbsp; ${pr(sel("tAlt")==1)} não</p>
<p>${P(7)} ${MOT.map((m,i)=>`${pr(s==7&&sel("tMot")==i)} ${m}`).join(" &nbsp;")}</p>
<p>${P(8)} &nbsp; ${P(9)}</p><p>${P(10)}</p><div class="r">${f("",V("tOut"))}</div><div class="r">${f("",V("tObs"))}</div>
<div class="sg" style="margin-top:46px"><div><span class="above">${data()}</span>Local e Data</div><div>Assinatura e CPF/CNPJ do Requerente</div></div>${pg("2-A-1")}</div>`}],
["bd","BDMOTO (Anexo 2-B) — 2 páginas",()=>{const s=sel("nat1"),cb=i=>`<td class="cb">${ckb(s==i)}</td><td>${NAT[i]}</td>`,cg='<colgroup><col width="6%"><col width="27%"><col width="6%"><col width="27%"><col width="6%"><col width="28%"></colgroup>';return`<div class="page sm m">${cab2("ANEXO 2-B","BOLETIM DE DADOS DE MOTO AQUÁTICA (BDMOTO)")}
<table class="tb">${cg}<tr><td colspan="6" class="c"><b>MARINHA DO BRASIL DIRETORIA<br>DE PORTOS E COSTAS</b><br><br><b>BOLETIM DE DADOS DE MOTO AQUÁTICA (BDMOTO)</b></td></tr>
<tr><td colspan="6">À Capitania dos Portos, Delegacia ou Agência de <b>${V("del")}</b></td></tr><tr><td colspan="6"><b>NATUREZA DO REQUERIMENTO</b></td></tr>
<tr>${cb(0)}${cb(1)}${cb(2)}</tr><tr>${cb(3)}${cb(4)}<td class="cb">${ckb(0)}</td><td></td></tr>
<tr><td colspan="6" class="c"><b>DADOS PESSOAIS DO REQUERENTE</b></td></tr>
<tr>${tdc("NOME DO PROPRIETÁRIO",V("nome"),6)}</tr><tr>${tdc("ENDEREÇO",jn([D.rua,D.num&&("nº "+D.num),D.compl]),6)}</tr>
<tr>${tdc("CIDADE",V("cidade")+(D.uf?"/"+V("uf"):""))}${tdc("BAIRRO",V("bairro"))}${tdc("CEP",V("cep"))}</tr>
<tr>${tdc("IDENTIDADE",V("ident"))}${tdc("ÓRGÃO EMISSOR",V("orgao"))}${tdc("DATA DE EMISSÃO",DT("dataEm"))}</tr>
<tr>${tdc("CPF/CNPJ",V("cpf"))}${tdc("TEL",V("tel"))}${tdc("CEL",V("cel"))}</tr>
<tr>${tdc("E-mail:",V("email"),3)}${tdc("Representante Legal",V("repr"),3)}</tr>
<tr><td colspan="6" class="tm"><div class="c"><b>TERMO DE RESPONSABILIDADE</b></div>
<p>1. A citada Moto Aquática (MA) apresenta perfeito estado de integridade, manutenção e segurança, atendendo a todos os requisitos exigidos pelas normas em vigor.</p>
<p>2. Estou ciente de que caso venha a delegar atribuições de zelar pela manutenção do bom estado da MA e de seu material de segurança a prepostos ou a terceiros, profissionais ou não, não me exime da responsabilidade pessoal que estou assumindo por este Termo de Responsabilidade, sem prejuízo da responsabilidade que couber a tais prepostos ou terceiros, em caso da utilização da MA em condições impróprias de manutenção e ou oferecendo risco à segurança da navegação, a pessoas, tanto a passageiros como a terceiros.</p>
<p>3. Estou ciente de que responderei administrativa, civil ou penalmente pelas consequências do uso da MA, por mim, por prepostos ou por terceiros a quem vier a ceder seu uso, em desacordo ou violação às leis e normas em vigor, em particular das Normas da Autoridade Marítima, nos aspectos referentes à segurança da navegação, à salvaguarda da vida humana nas águas e à prevenção da poluição hídrica, as quais declaro conhecer, e pelo não cumprimento das obrigações formalmente assumidas por este Termo de Responsabilidade.</p></td></tr>
<tr>${tdc("Nota Fiscal Nº",V("nf"))}${tdc("Data da Venda",DT("dv"))}${tdc("Local",V("lv"))}</tr><tr>${tdc("Vendedor",V("vend"),4)}${tdc("CPF/CNPJ",V("cnpjV"))}</tr></table>${pg("2-B-1")}</div>
<div class="page sm m"><table class="tb">${cg}<tr><td colspan="6" class="c"><b>DADOS DA MOTO AQUÁTICA</b></td></tr>
<tr>${tdc("Nome",V("nomeM"))}${tdc("Inscrição",V("insc"))}${tdc("Ano de Construção",V("ano"))}</tr><tr>${tdc("Comprimento",V("comp"))}${tdc("Nº Casco",V("casco"))}${tdc("Lotação<sup>(3)</sup>",V("lot"))}</tr>
<tr><td colspan="6"><b>MOTORIZAÇÃO</b></td></tr><tr>${tdc("Motor/Marca",V("marca"))}${tdc("Potência HP",V("pot"))}${tdc("Nº Série",V("serie"))}</tr>
<tr><td colspan="2" class="tall" style="text-align:left;vertical-align:top;height:22mm">Local e data<br><b>${data()}</b></td><td colspan="2" style="vertical-align:top">Assinatura do Requerente</td><td colspan="2" style="vertical-align:top">Carimbo e Assinatura do Atendente</td></tr>
<tr><td colspan="6">Protocolo:</td></tr></table>
<p style="margin:6px 0 2px"><b>Observações</b></p><p style="margin:2px 0">1) Este formulário é aplicável exclusivamente para moto aquática.</p><p style="margin:2px 0">2) Deve ser emitido em duas vias, sendo uma entregue na CP/DL/AG e outra contendo o número do protocolo de recebimento, entregue ao requerente. Após assinado e datado pela CP/DL/AG, permite a utilização da moto aquática por um período máximo de 60 dias.</p><p style="margin:2px 0">3) Lotação é a quantidade de pessoas que a moto aquática pode transportar, segundo o fabricante (piloto + passageiros).</p>${pg("2-B-2")}</div>`}],
["bd1","BDMOTO (Anexo 2-B) — 1 página",()=>{const s=sel("nat1"),cb=i=>`<td class="cb">${ckb(s==i)}</td><td>${NAT[i]}</td>`,cg='<colgroup><col width="6%"><col width="27%"><col width="6%"><col width="27%"><col width="6%"><col width="28%"></colgroup>';return`<div class="page m p1"><div class="nm"><span class="bx">NORMAM-212/DPC</span></div><h2>ANEXO 2-B</h2><h2>BOLETIM DE DADOS DE MOTO AQUÁTICA (BDMOTO)</h2>
<table class="tb">${cg}<tr><td colspan="6" class="c"><b>MARINHA DO BRASIL — DIRETORIA DE PORTOS E COSTAS</b><br><b>BOLETIM DE DADOS DE MOTO AQUÁTICA (BDMOTO)</b></td></tr>
<tr><td colspan="6">À Capitania dos Portos, Delegacia ou Agência de <b>${V("del")}</b></td></tr><tr><td colspan="6"><b>NATUREZA DO REQUERIMENTO</b></td></tr>
<tr>${cb(0)}${cb(1)}${cb(2)}</tr><tr>${cb(3)}${cb(4)}<td class="cb">${ckb(0)}</td><td></td></tr>
<tr><td colspan="6" class="c"><b>DADOS PESSOAIS DO REQUERENTE</b></td></tr>
<tr>${tdc("NOME DO PROPRIETÁRIO",V("nome"),6)}</tr><tr>${tdc("ENDEREÇO",jn([D.rua,D.num&&("nº "+D.num),D.compl]),6)}</tr>
<tr>${tdc("CIDADE",V("cidade")+(D.uf?"/"+V("uf"):""))}${tdc("BAIRRO",V("bairro"))}${tdc("CEP",V("cep"))}</tr>
<tr>${tdc("IDENTIDADE",V("ident"))}${tdc("ÓRGÃO EMISSOR",V("orgao"))}${tdc("DATA DE EMISSÃO",DT("dataEm"))}</tr>
<tr>${tdc("CPF/CNPJ",V("cpf"))}${tdc("TEL",V("tel"))}${tdc("CEL",V("cel"))}</tr>
<tr>${tdc("E-mail:",V("email"),3)}${tdc("Representante Legal",V("repr"),3)}</tr>
<tr><td colspan="6" class="tm"><div class="c"><b>TERMO DE RESPONSABILIDADE</b></div>
<p>1. A citada Moto Aquática (MA) apresenta perfeito estado de integridade, manutenção e segurança, atendendo a todos os requisitos exigidos pelas normas em vigor.</p>
<p>2. Estou ciente de que caso venha a delegar atribuições de zelar pela manutenção do bom estado da MA e de seu material de segurança a prepostos ou a terceiros, profissionais ou não, não me exime da responsabilidade pessoal que estou assumindo por este Termo de Responsabilidade, sem prejuízo da responsabilidade que couber a tais prepostos ou terceiros, em caso da utilização da MA em condições impróprias de manutenção e ou oferecendo risco à segurança da navegação, a pessoas, tanto a passageiros como a terceiros.</p>
<p>3. Estou ciente de que responderei administrativa, civil ou penalmente pelas consequências do uso da MA, por mim, por prepostos ou por terceiros a quem vier a ceder seu uso, em desacordo ou violação às leis e normas em vigor, em particular das Normas da Autoridade Marítima, nos aspectos referentes à segurança da navegação, à salvaguarda da vida humana nas águas e à prevenção da poluição hídrica, as quais declaro conhecer, e pelo não cumprimento das obrigações formalmente assumidas por este Termo de Responsabilidade.</p></td></tr>
<tr>${tdc("Nota Fiscal Nº",V("nf"))}${tdc("Data da Venda",DT("dv"))}${tdc("Local",V("lv"))}</tr><tr>${tdc("Vendedor",V("vend"),4)}${tdc("CPF/CNPJ",V("cnpjV"))}</tr>
<tr><td colspan="6" class="c"><b>DADOS DA MOTO AQUÁTICA</b></td></tr>
<tr>${tdc("Nome",V("nomeM"))}${tdc("Inscrição",V("insc"))}${tdc("Ano de Construção",V("ano"))}</tr><tr>${tdc("Comprimento",V("comp"))}${tdc("Nº Casco",V("casco"))}${tdc("Lotação<sup>(3)</sup>",V("lot"))}</tr>
<tr><td colspan="6"><b>MOTORIZAÇÃO</b></td></tr><tr>${tdc("Motor/Marca",V("marca"))}${tdc("Potência HP",V("pot"))}${tdc("Nº Série",V("serie"))}</tr>
<tr><td colspan="2" class="sgn">Local e data<br><b>${data()}</b></td><td colspan="2" class="sgn">Assinatura do Requerente</td><td colspan="2" class="sgn">Carimbo e Assinatura do Atendente</td></tr>
<tr><td colspan="6">Protocolo:</td></tr></table>
<div class="obs"><b>Observações</b><br>1) Este formulário é aplicável exclusivamente para moto aquática.<br>2) Deve ser emitido em duas vias, sendo uma entregue na CP/DL/AG e outra contendo o número do protocolo de recebimento, entregue ao requerente. Após assinado e datado pela CP/DL/AG, permite a utilização da moto aquática por um período máximo de 60 dias.<br>3) Lotação é a quantidade de pessoas que a moto aquática pode transportar, segundo o fabricante (piloto + passageiros).</div>${pg("2-B")}</div>`}],
["perdaTie212","Perda do TIE (Anexo 2-C)",()=>`<div class="page m">
<div class="nm">NORMAM-212/DPC</div>
<h2 class="a" style="text-align:center">ANEXO 2-C</h2>
<h2 style="text-align:center">DECLARAÇÃO DE PERDA, ROUBO OU EXTRAVIO DE TÍTULO DE INSCRIÇÃO DE EMBARCAÇÃO</h2>
<p style="margin:12mm 0 8mm">Sr. Capitão dos Portos/Delegado/Agente <u class="l" style="min-width:85mm"></u></p>
<p style="margin:7mm 0 2mm">Eu <u class="l" style="min-width:155mm">${V("nome")}</u></p>
<p>Identidade Nº <u class="l" style="min-width:28mm">${V("ident")}</u> Expedida em <u class="l" style="min-width:22mm">${DT("dataEm")}</u> CPF <u class="l" style="min-width:38mm">${V("cpf")}</u></p>
<p>nacionalidade <u class="l" style="min-width:48mm">${V("nac")}</u> naturalidade <u class="l" style="min-width:48mm">${V("nat")}</u></p>
<p>Telefone (DDD e nº) <u class="l" style="min-width:48mm">${V("tel")}</u> celular <u class="l" style="min-width:48mm">${V("cel")}</u></p>
<p>e-mail <u class="l" style="min-width:145mm">${V("email")}</u></p>
<p style="margin-top:9mm">DECLARO para os devidos fins, sob as penas da Lei, a perda / extravio do Título de Inscrição de Embarcação (TIE) <u class="l" style="min-width:145mm">${V("nomeM")} ${V("insc")}</u><br><small>(Nome e Nº de Inscrição da embarcação)</small></p>
<p style="margin-top:8mm">Declaro ainda, estar ciente de que a falsidade da presente declaração pode implicar na sanção penal prevista no Art. 299 do Código Penal, conforme transcrição abaixo:</p>
<div style="margin:4mm 8mm;font-size:9.5pt;line-height:1.35">“Art. 299 – Omitir, em documento público ou particular, declaração que nele deveria constar, ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser escrita, com o fim de prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante”<br><br>“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão de 1 (um) a 3 (três) anos, se o documento é particular”.</div>
<p style="margin-top:12mm">${V("loc")||V("cidade")||"(Cidade)"}, <u class="l" style="min-width:12mm">${new Date().toLocaleDateString("pt-BR").split("/")[0]}</u> / <u class="l" style="min-width:12mm">${new Date().toLocaleDateString("pt-BR").split("/")[1]}</u> / <u class="l" style="min-width:22mm">${new Date().getFullYear()}</u></p>
<div style="margin:20mm auto 0;text-align:center;width:100mm;border-top:1px solid #222;padding-top:2mm">Assinatura do Vendedor/Proprietário ou seu<br>Representante Legal</div>
${pg("2-C-1")}</div>`],
["aut","Autorização de transferência (Anexo 2-D)",()=>{const m=!!(D.marca||D.pot||D.serie),lb=(l,v)=>`<small>${l}</small> <b>${v||""}</b>`,mt=(n,on)=>`<td class="c"><small>Motor ${n} &nbsp; ${pr(on==1)} SIM &nbsp; ${pr(on==0)} NÃO</small></td>`,r=(a,b,c="")=>`<tr><td class="${c}">${a}</td><td class="${c}">${b}</td></tr>`,mb=(x)=>r(lb("Marca:",x&&V("marca")),lb("Marca:",""))+r(lb("Potência:",x&&V("pot")),lb("Potência:",""))+r(lb("Nº de Série:",x&&V("serie")),lb("Nº de Série:",""));
return`<div class="page m"><div class="nm">NORMAM-212/DPC</div><h2 class="a" style="text-align:center">ANEXO 2-D</h2>
<table class="tb"><tr><td colspan="2" class="c"><b>AUTORIZAÇÃO DE TRANSFERÊNCIA DE PROPRIEDADE</b></td></tr>
${r(lb("Nome da embarcação:",V("nomeM")),lb("Inscrição:",V("insc")))}<tr>${mt(1,m?1:9)}${mt(2,9)}</tr>${mb(1)}<tr>${mt(3,9)}${mt(4,9)}</tr>${mb(0)}
${r("<small>Proprietário</small>","<small>Co-Proprietário</small>","c")}${r(lb("Nome:",V("nome")),lb("Nome:",V("coNome")),"h")}${r(lb("CPF/CNPJ:",V("cpf")),lb("CPF/CNPJ:",V("coCpf")))}${r(lb("Telefone:",V("tel")||V("cel")),lb("Telefone:",V("coTel")))}${r(lb("E-mail:",V("email")),lb("E-mail:",V("coEmail")))}
<tr><td colspan="2"><div class="c"><small>Comprador</small></div><div>${lb("Nome:",V("cNome"))}</div><div>${lb("CPF/CNPJ:",V("cCpf"))}</div><div>${lb("Telefone:",V("cTel"))} &nbsp; &nbsp; ${lb("E-mail:",V("cEmail"))}</div><div>${lb("Rua:",V("cRua"))} &nbsp; ${lb("Número:",V("cNum"))} &nbsp; ${lb("Complemento:",V("cCompl"))}</div><div>${lb("Bairro:",V("cBairro"))} &nbsp; ${lb("Cidade:",V("cCidade"))} &nbsp; ${lb("CEP:",V("cCep"))}</div><div>${lb("Valor:",V("valor"))}</div><div>${lb("Local e Data:",data())}</div></td></tr>
${r("<small>Assinatura do Proprietário</small>","<small>Assinatura do Co-Proprietário</small>","tall")}<tr><td colspan="2" class="tall" style="height:34mm;vertical-align:top"><small>Reconhecimento de firma do Proprietário / Co-Proprietário por autenticidade</small></td></tr>
<tr><td colspan="2" class="tall"><small>Assinatura do Comprador</small></td></tr></table>${pg("2-D-1")}</div>
<div class="page m"><div class="nm">NORMAM-212/DPC</div><table class="tb" style="margin-top:6mm"><tr><td class="tall" style="height:40mm;vertical-align:top"><small>Reconhecimento de firma do comprador por autenticidade</small></td></tr></table>
<p class="pp" style="font-size:9pt">a) Este documento, devidamente preenchido e com o reconhecimento das firmas por autenticidade deverá ser apresentado dentro do prazo de 15 dias para as embarcações registradas e de 60 dias para as embarcações inscritas, juntamente com os demais documentos necessários à transferência de propriedade contidos no artigo 2.11.</p>
<p class="pp" style="font-size:9pt">b) Para evitar a incidência de multas sobre o vendedor, recomenda-se que este preencha a Comunicação de Transferência de Propriedade (anexo 2-E) e apresente em qualquer Capitania, Delegacia ou Agência (CP/DL/AG).</p>${pg("2-D-2")}</div>`}],
["pcha","Perda da CHA (Anexo 3-D)",()=>{const s=sel("pCha"),fc=(v,c,w)=>`<span class="fc"><u class="l" style="min-width:${w}mm">${v||"&nbsp;"}</u><em>${c}</em></span>`;return`<div class="page m">${cab2("ANEXO 3-D","DECLARAÇÃO DE EXTRAVIO, FURTO, ROUBO OU DANO DA CHA DE MOTONAUTA")}<br>
<p class="pp3">Eu, ${fc(V("nome"),"(nome completo)",92)}, portador da Carteira de Identidade nº ${fc(V("ident"),"&nbsp;",36)}, ${fc(V("orgao"),"(Órgão Expedidor)",30)}, expedida em ${dl("dataEm")}, CPF nº ${fc(V("cpf"),"&nbsp;",38)}, residente à ${fc(V("rua"),"(rua/avenida)",52)}, ${fc(V("num")+(D.compl?" / "+V("compl"):""),"(nº/complemento)",32)}, ${fc(V("bairro"),"(bairro)",32)}, ${fc(V("cep"),"(CEP)",24)}, ${fc(V("cidade")+(D.uf?"/"+V("uf"):""),"(cidade/UF)",38)}, telefone ${fc(V("tel")||V("cel"),"&nbsp;",38)}, declaro que a minha Carteira de Habilitação de Amador (CHA) de Motonauta de nº ${fc(V("chaNum"),"(arrais, mestre, capitão etc)",44)}, emitida em ${dl("chaEm")} foi:</p>
${PC.map((t,i)=>`<div class="o3">${ckb(s==i)} ${t[0]+t.slice(1).toLowerCase()}.</div>`).join("")}<br>${CIENTE}${ART}<p style="margin-top:22px">${longDt()}</p>${sigR("Assinatura do Declarante")}<p style="margin-top:22px">Anexar: cópia do comprovante de residência.</p>${pg("3-D-1")}</div>`}]
];

return{F,DOCS,DEF,pre:'m212.',setD:o=>{D=o}}})();

let tieLayout="2"; // 2 páginas (modelo principal) ou 1 página (compacto)
const S211=(()=>{let D={};
const NAT=["Inscrição da embarcação","Transferência de proprietário","Atualização de dados","Cancelamento de inscrição","Transferência de jurisdição","Emissão de Certidão"];
const TIE=["Inscrição","Cancelamento de Inscrição da Embarcação","Licença de Construção","Licença de Alteração","Licença de Reclassificação","Transferência de Propriedade","Transferência de Jurisdição","Transferência de Propriedade e Jurisdição","Mudança de Nome da Embarcação para:","Renovação de TIE/TIEM - Houve alteração de características da embarcação?","2a Via de TIE-TIEM – Motivo:","Alteração de dados cadastrais da embarcação","Alteração dados cadastrais do proprietário","Troca do Motor Propulsor","Certidão Relativa a Situação da Embarcação","Registro de Ônus e Averbações relativos a embarcação","Cancelamento do Registro de Ônus e Averbações relativo a embarcação","Vistoria de Arqueação","Vistoria de Rearqueação","Vistoria para alterar a classificação da embarcação","Outros serviços (especificar)"];
const MOT=["perda","roubo","extravio","mau estado de conservação"];
const CHS=["1 - CONCESSÃO DE CHA POR CORRESPONDÊNCIA/ EQUIVALÊNCIA PROFISSIONAL","2 – EMISSÃO/RENOVAÇÃO","3 - RENOVAÇÃO DE CHA DE ARA, MSA OU CPA COM AGREGAÇÃO DA CATEGORIA DE MTA (SERÁ COBRADO APENAS UMA TAXA DE GRU RELATIVO AO SERVIÇO DE RENOVAÇÃO)","4 - EMISSÃO DE CERTIFICADO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES DESPORTIVAS NÁUTICAS","5 - RENOVAÇÃO DO CERTIFICADO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES DESPORTIVAS NÁUTICAS","6 - CANCELAMENTO DE CADASTRAMENTO DE MARINAS, CLUBES E ENTIDADES DESPORTIVAS NÁUTICAS","7 - CREDENCIAMENTO DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA ARA","8 - CREDENCIAMENTO DE ÓRGÃO DO ESCOTEIRO DO MAR","9 - CREDENCIAMENTO DE ESTABELECIMENTOS NÁUTICOS PARA CURSO NA CATEGORIA DE VELEIRO","10 - RENOVAÇÃO DO CREDENCIAMENTO: (ASSINALAR A OPÇÃO ABAIXO)","11 - DESCREDENCIAMENTO VOLUNTÁRIO DE ETN-A/PF, ETN-VLA E ÓRGÃO DO ESCOTEIRO DO MAR","12 - PEDIDO DE REVISÃO DE PROVA DE CAPITÃO-AMADOR"];
const CRN=["A) DE ESTABELECIMENTO DE TREINAMENTO NÁUTICO / PESSOA FÍSICA PARA EMISSÃO DE ATESTADOS DE TREINAMENTO PARA ARA","B) DE ÓRGÃO DO ESCOTEIRO DO MAR","C) DE ESTABELECIMENTOS NÁUTICOS PARA CURSO NA CATEGORIA DE VELEIRO"];
const PTI=["Título de Inscrição de Embarcação (TIE) (ATP)","Título de Inscrição de Embarcação Miúda (TIEM)"];
const PC=["EXTRAVIADA","ROUBADA","FURTADA","DANIFICADA"];
const SN=["Sim","Não"],PROC=["a) Inclusão","b) Alteração","c) Desativação","d) Reativação","e) Exclusão"],REG=["Embarcação sujeita a registro no TM","Embarcação não sujeita a registro no TM"],TON=["antes Tonnage 69","depois Tonnage 69"],PROP=["com propulsão","sem propulsão"];
const has=(k,i)=>(","+(D[k]||"")+",").includes(","+i+",");
const F=[
["Proprietário / requerente",[["nome","Nome completo",4],["nasc","Data de nascimento",2,"date"],["sexo","Sexo",2,"sel",["Masculino","Feminino"]],["ident","Identidade nº",2],["orgao","Órgão emissor",2],["dataEm","Data de emissão",2,"date"],["cpf","CPF/CNPJ",2],["nac","Nacionalidade",2],["nat","Naturalidade (cidade - UF)",2],["tel","Telefone",2],["cel","Celular",2],["email","E-mail",6]]],
["Endereço",[["rua","Rua / avenida",4],["num","Nº",1],["compl","Complemento",1],["bairro","Bairro",2],["cidade","Cidade",2],["uf","UF",1],["cep","CEP",1]]],
["CHA e CNH (se houver)",[["chaNum","CHA nº",2],["chaCat","Categoria da CHA",2],["chaEm","CHA emitida em",2,"date"],["chaVal","CHA válida até",2,"date"],["cnhNum","CNH nº de registro",2],["cnhCat","Categoria da CNH",1],["cnhVal","Validade da CNH",1,"date"]]],
["Embarcação",[["nomeE","Nome da embarcação",4],["insc","Nº de inscrição",2],["tieVal","TIE válido até",2,"date"],["piroVal","Pirotécnicos válidos até",2,"date"],["tipo","Tipo (bote, lancha...)",2],["ativ","Atividade",2],["classif","Navegação (classificação)",2],["comp","Comprimento (m)",2],["boca","Boca (m)",2],["pontal","Pontal (m)",2],["trip","Tripulantes",2],["pass","Passageiros",2],["ano","Ano de construção",2],["casco","Nº do casco",2],["matCasco","Material do casco",2],["cor","Cor predominante",2],["contorno","Contorno",2],["ab","Arqueação bruta",2],["al","Arqueação líquida",2],["comb","Combustível",2]]],
["Motorização",[["m1","1º motor: marca",2],["p1","Potência",2],["s1","Nº de série",2],["m2","2º motor: marca",2],["p2","Potência",2],["s2","Nº de série",2],["m3","3º motor: marca",2],["p3","Potência",2],["s3","Nº de série",2]]],
["Venda",[["nf","Nota fiscal nº",2],["dv","Data da venda",2,"date"],["lv","Local da venda",2],["vend","Vendedor",4],["cnpjV","CPF/CNPJ do vendedor",2]]],
["Atendimento",[["del","Delegacia / Capitania / Agência (cidade)",3],["loc","Local da assinatura (cidade, UF)",3],["dd","Data do documento (opcional)",3,"date"],["areaNav","Área de Navegação",3,"sel",["Interior","Costeira","Oceânica"]]]],
["BADE e declarações de construção",[["bProc","BADE: processo",2,"sel",PROC],["bReg","BADE: registro no Tribunal Marítimo",4,"sel",REG],["dInsc","Data de inscrição",2,"date"],["sit","Situação atual",2],["cpIns","CP/DL/AG de inscrição",2],["bHip","Hipoteca?",2,"sel",SN],["lc","Nº da licença de construção",2],["apol","Apólice do seguro obrigatório nº",2],["apolV","Validade da apólice",2,"date"],["bTon","Arqueação (Tonnage 69)",2,"sel",TON],["cLocal","Construção: local",3],["cIni","Obra iniciada em",2,"date"],["cFim","Concluída em",2,"date"],["cProp","Propulsão",2,"sel",PROP],["cResp","Responsável técnico (título e nome)",4],["crea","CREA nº",2]]],
["Serviços e opções",[["natB","BSADE: natureza do requerimento",6,"chk",NAT],["tie","TIE: serviços requeridos",6,"chk",TIE],["tn1","Novo nome · 1ª opção",2],["tn2","2ª opção",2],["tn3","3ª opção",2],["tAlt","Renovação: houve alteração de características?",2,"sel",SN],["tMot","2ª via: motivo",2,"sel",MOT],["tOut","Outros serviços (especificar)",2],["tObs","Observação final do requerimento TIE",6],["pTie","Perda de documento (2-J)",3,"sel",PTI],["pCha","Perda da CHA: situação",3,"sel",PC]]]
];
const DEF={};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const V=k=>esc(D[k]);
const dt=v=>{if(!v)return"";const p=v.split("-");return p[2]+"/"+p[1]+"/"+p[0]};
const DT=k=>dt(D[k]);
// blocos de documento
const f=(l,v,c="")=>`<span class="f ${c}"><i>${l}</i><u>${v||"&nbsp;"}</u></span>`;
const ck=on=>`<span class="ck">${on?"X":""}</span>`;
const sel=k=>D[k]===undefined||D[k]===""?-1:+D[k];
const o=(on,t)=>`<div class="o">${ck(on)} ${t}</div>`;
const cid=()=>esc((D.loc||"").split(",")[0]);
const data=()=>`${cid()}, ${dl("dd")}`;
const tels=()=>f("TEL",V("tel"))+f("CELULAR",V("cel"));
const ART=`<div class="ar">“Art. 299 - Omitir, em documento público ou particular, declaração que nele deveria constar, ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser escrita, com o fim de prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante”.</div><div class="ar">“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão de 1 (um) a 3 (três) anos, se o documento é particular”.</div>`;
const CIENTE=`<p class="pp">Declaro ainda, estar ciente de que a falsidade da presente declaração pode implicar na sanção penal prevista no art. 299 do Código Penal, conforme transcrição abaixo:</p>`;
const cab=(a,t)=>`<div class="nm">NORMAM-212/DPC</div><div class="an">${a}</div><h2>${t}</h2><p><b>SR. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</b></p>`;
const eu=()=>`<div class="r">Eu&nbsp;${f("",V("nome"))}</div><div class="c" style="font-size:8pt">(NOME)</div>`;
const end=()=>`<div class="r">${f("Nº",V("num"),"n")}${f("COMPLEMENTO",V("compl"))}${f("BAIRRO",V("bairro"))}</div><div class="r">${f("CIDADE",V("cidade"))}${f("UF",V("uf"),"n")}${f("CEP",V("cep"),"n")}</div>`;
const ass=()=>`<div class="sg"><div class="t">${data()}</div><div>ASSINATURA DO REQUERENTE</div></div>`;
const pr=on=>`(&nbsp;${on?"<b>X</b>":"&nbsp;&nbsp;"}&nbsp;)`;
const ckb=on=>`<span class="ck b">${on?"X":""}</span>`;
const dl=k=>D[k]?DT(k):`<u class="l" style="min-width:9mm"></u>/<u class="l" style="min-width:9mm"></u>/<u class="l" style="min-width:13mm"></u>`;
const jn=a=>esc(a.filter(x=>x&&String(x).trim()).join(", "));
const ENDER=()=>jn([D.rua&&(D.rua+(D.num?", nº "+D.num:"")),D.compl,D.bairro,(D.cidade||"")+(D.uf?"/"+D.uf:""),D.cep&&("CEP "+D.cep)]);
const MES=["JANEIRO","FEVEREIRO","MARÇO","ABRIL","MAIO","JUNHO","JULHO","AGOSTO","SETEMBRO","OUTUBRO","NOVEMBRO","DEZEMBRO"];
const longDt=()=>{const L=esc((D.loc||"").toUpperCase().replace(/,\s*/g,"-"));if(!D.dd)return`${L}, EM <u class="l" style="min-width:10mm"></u> DE <u class="l" style="min-width:32mm"></u> DE <u class="l" style="min-width:14mm"></u>.`;const p=D.dd.split("-");return`${L}, EM ${p[2]} DE ${MES[+p[1]-1]} DE ${p[0]}.`};
const tdc=(l,v,c=2)=>`<td colspan="${c}"><small>${l}</small> <b>${v||""}</b></td>`;
const pg=t=>`<div class="pg">- ${t} -</div>`;
const cab2=(an,t)=>`<div class="nm">NORMAM-211/DPC</div><h2 class="a">${an}</h2>${t?`<h2>${t}</h2>`:""}`;
const sigR=(t)=>`<div class="sg" style="justify-content:flex-end"><div style="flex:0 0 78mm">${t}</div></div>`;
const NOTA=(n)=>`<tr><td colspan="2" class="c"><small>${n}</small></td></tr>`;
const CG='<colgroup><col width="6%"><col width="27%"><col width="6%"><col width="27%"><col width="6%"><col width="28%"></colgroup>';
const SR='<p style="margin:10px 0 22px;font-size:11pt">SR. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</p>',SR2='<p style="margin:10px 0 22px">Sr. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)……………..</p>';
const lin=(...a)=>`<div class="r">${a.join("")}</div>`;
const ul=(v,w)=>`<u class="l" style="min-width:${w}mm">${v||"&nbsp;"}</u>`;
const dts=()=>{if(!D.dd)return`${ul("",10)} de ${ul("",30)} de ${ul("",14)}`;const p=D.dd.split("-");return`${p[2]} de ${MES[+p[1]-1].toLowerCase()} de ${p[0]}`};
const potT=()=>[1,2,3].reduce((a,i)=>a+(parseFloat(String(D["p"+i]||"").replace(",","."))||0),0);
const CIENTE2=CIENTE.replace("art. 299","Art. 299"),ART2=`<div class="ar">“Art. 299 – Omitir, em documento público ou particular, declaração que nele deveria constar, ou nele inserir ou fazer inserir Declaração falsa ou diversa da que deveria ser escrita, com o fim de prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante”</div><div class="ar">“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público e reclusão de 1 (um) a 3 (três) anos, se o documento é particular”.</div>`;
const fc=(v,c,w)=>`<span class="fc"><u class="l" style="min-width:${w}mm">${v||"&nbsp;"}</u><em>${c}</em></span>`;
const DOCS=[...PR.docs(()=>D),
["bs","BSADE (Anexo 2-B)",()=>{const cb=i=>`<td class="cb">${ckb(has("natB",i))}</td><td>${NAT[i]}</td>`,mot=n=>`<tr>${tdc(n+"º Motor/Marca",V("m"+n))}${tdc("Potência",V("p"+n))}${tdc("Nº Série",V("s"+n))}</tr>`;return`<div class="page sm m bsade"><h2 class="a" style="margin:0 0 3px">ANEXO 2-B</h2>
<table class="tb">${CG}
<tr><td colspan="6" class="c bsade-head"><b>MARINHA DO BRASIL<br>DIRETORIA DE PORTOS E COSTAS</b></td></tr>
<tr><td colspan="6" class="c"><b>BOLETIM SIMPLIFICADO DE ATUALIZAÇÃO DE DADOS DE EMBARCAÇÃO (BSADE)</b></td></tr>
<tr><td colspan="6">À Capitania dos Portos, Delegacia ou Agência</td></tr>
<tr><td colspan="6" class="c"><b>NATUREZA DO REQUERIMENTO</b></td></tr>
<tr>${cb(0)}${cb(1)}${cb(2)}</tr><tr>${cb(3)}${cb(4)}${cb(5)}</tr>
<tr><td colspan="6" class="c"><b>DADOS PESSOAIS DO REQUERENTE</b></td></tr>
<tr>${tdc("NOME DO PROPRIETÁRIO",V("nome"),6)}</tr>
<tr>${tdc("ENDEREÇO",jn([D.rua,D.num]),6)}</tr>
<tr>${tdc("CIDADE",V("cidade"))}${tdc("BAIRRO",V("bairro"))}${tdc("CEP",V("cep"))}</tr>
<tr>${tdc("IDENTIDADE",V("ident"))}${tdc("ÓRGÃO EMISSOR",V("orgao"))}${tdc("DATA DE EMISSÃO",DT("dataEm"))}</tr>
<tr>${tdc("CPF/CNPJ",V("cpf"))}${tdc("TEL.:",V("tel"))}${tdc("CEL.:",V("cel"))}</tr>
<tr>${tdc("E-mail:",V("email"),6)}</tr>
<tr>${tdc("Nota Fiscal Nº",V("nf"))}${tdc("Data da Venda",DT("dv"))}${tdc("Local",V("lv"))}</tr>
<tr>${tdc("Vendedor",V("vend"),4)}${tdc("CPF/CNPJ",V("cnpjV"))}</tr>
<tr><td colspan="6" class="c"><b>DADOS DA EMBARCAÇÃO</b></td></tr>
<tr>${tdc("Nome da Embarcação",V("nomeE"))}${tdc("Inscrição",V("insc"))}${tdc("Arq. Bruta",V("ab"))}</tr>
<tr>${tdc("Tipo",V("tipo"))}${tdc("Atividade",V("ativ"))}${tdc("Arq. Líquida",V("al"))}</tr>
<tr>${tdc("Comprimento",V("comp"))}${tdc("Tripulantes",V("trip"))}${tdc("Ano de Construção",V("ano"))}</tr>
<tr>${tdc("Boca",V("boca"))}${tdc("Passageiros",V("pass"))}${tdc("Nº Casco",V("casco"))}</tr>
<tr>${tdc("Pontal",V("pontal"))}${tdc("Mat. Casco",V("matCasco"))}${tdc("Contorno",V("contorno"))}</tr>
<tr>${tdc("Área de Navegação",V("area"),6)}</tr>
</table>
<table class="tb bsade-motor">${CG}<tr><td colspan="6"><b>MOTORIZAÇÃO</b></td></tr>${mot(1)}${mot(2)}${mot(3)}
<tr><td colspan="2" style="height:19mm">Local e data</td><td colspan="2">Assinatura do Requerente</td><td colspan="2">Carimbo e Assinatura do Atendente</td></tr><tr><td colspan="6">Protocolo:</td></tr></table>
<div class="bsade-notas"><p><b>(1)</b> Este formulário é aplicável a embarcações miúdas.</p><p><b>(2)</b> Deve ser emitido em duas vias, sendo uma entregue na CP/DL/AG e outra contendo o número do protocolo de recebimento, entregue ao requerente. Após assinado e datado pela CP/DL/AG, permite a utilização da embarcação por um período máximo de 30 dias, prorrogáveis por mais 30 dias.</p></div>${pg("2-B-1")}</div>`}],
["ba","BADE (Boletim de Atualização de Embarcações)",()=>{const x=v=>v||"XX",c=(n,l,v,sp)=>`<td colspan="${sp}"><small>(${n}) ${l}</small><br><b>${v||""}</b></td>`,R=(...a)=>`<tr>${a.join("")}</tr>`,H=t=>`<tr><td colspan="12" style="border:0;padding:8px 0 2px"><b>${t}</b></td></tr>`,reg=sel("bReg"),yn=v=>`<span style="font-weight:400">${pr(v==0)} SIM &nbsp; ${pr(v==1)} NÃO</span>`,nm=[1,2,3].filter(i=>D["m"+i]).length,pt=potT(),srs=[1,2,3].map(i=>D["s"+i]).filter(Boolean).map(esc).join(" / "),bx=a=>`<span style="font-weight:400">${a.map(t=>`${pr(0)} ${t}`).join("<br>")}</span>`,
 prop=(a,b)=>R(c(a,"Nome",""+(a==39?V("nome"):""),5),c(a+1,"CPF ou CNPJ",a==39?V("cpf"):"",2),c(a+2,"Identidade",a==39?V("ident"):"",2),c(a+3,"Órgão Emissor",a==39?V("orgao"):"",2),c(a+4,"UF",a==39?V("uf"):"",1))+R(c(a+5,"Endereço completo",a==39?V("rua"):"",8),c("nº","",a==39?V("num"):"",2),c("Comp.","",a==39?V("compl"):"",2))+R(c(a+6,"CEP",a==39?V("cep"):"",2),c(a+7,"Bairro",a==39?V("bairro"):"",3),c(a+8,"Cidade",a==39?V("cidade"):"",5),c(a+9,"UF",a==39?V("uf"):"",2))+R(c(a+10,"Email",a==39?V("email"):"",5),c(a+11,"Nacionalidade",a==39?V("nac"):"",2),c(a+12,"Telefone",a==39?V("tel"):"",2),c(a+13,"Celular",a==39?V("cel"):"",3));
return`<div class="page sm"><div class="nm">NORMAM-211/DPC</div><div class="c"><b>DIRETORIA DE PORTOS E COSTAS</b></div><h2>Boletim de Atualização de Embarcações (BADE)</h2>
<table class="tb">${H("DADOS DA EMBARCAÇÃO")}<tr><td colspan="12">${pr(reg==0)} ${REG[0]} &nbsp; ${pr(reg==1)} ${REG[1]}</td></tr>
<tr><td colspan="12"><small>(1) Processo:</small> ${PROC.map((t,i)=>`${pr(sel("bProc")==i)} ${t}`).join(" &nbsp;")}</td></tr>
${R(c(2,"Nome da Embarcação",V("nomeE"),12))}${R(c(3,"Nº de Inscrição",V("insc"),6),c(4,"Data de Inscrição",DT("dInsc"),6))}
${R(c(5,"Nome da CP/DL ou AG de inscrição",V("cpIns"),4),c(6,"Tipo de Embarcação",V("tipo"),4),c(7,"Situação Atual",V("sit"),4))}
${R(c(8,"Classificação quanto ao tipo de navegação","1ª "+V("classif")+"<br>2ª",3),c(9,"Classificação quanto a atividade/serviço","1ª "+V("ativ")+"<br>2ª<br>3ª<br>4ª",3),c(10,"Quantidade de Passageiros",(D.trip||D.pass)?V("trip")+" TRIPULANTE(S) "+V("pass")+" PASSAGEIROS":"",2),c(11,"Hipoteca?",yn(sel("bHip")),2),c(12,"Helideque?",yn(-1),2))}
${R(c(13,"Nº IMO","XX",3),c(14,"IRIN (call sign)","XX",3),c(15,"Nº do Registro no Tribunal Marítimo: (OBS 2)",reg==0?"":"XX",3),c(16,"Nº do casco",V("casco"),3))}
${R(c(17,"Ano de Construção",V("ano"),2),c(18,"Data de batimento da quilha","XX",2),c(19,"Data de lançamento","XX",2),c(20,"Comprimento total (m)",x(V("comp")),2),c(21,"Boca (m)",x(V("boca")),2),c(22,"Pontal (m)",x(V("pontal")),2))}
${R(c(23,"Tipo de propulsão",nm?"MOTOR":"XX",2),c(24,"Qtde de motor(es) propulsor(es)",nm||"XX",2),c(25,"Potência total de propulsão (soma dos motores)",pt?pt+" HP":"XX",2),c(26,"Número(s) do(s) motor(es) propulsor(es)",srs||"XX",3),c(27,"Arqueação Bruta / Líquida",x(V("ab"))+" / "+x(V("al"))+"<br><span style=\"font-weight:400\">"+TON.map((t,i)=>`${pr(sel("bTon")==i)} ${t}`).join("<br>")+"</span>",3))}
${R(c(28,"Qtde de propulsores laterais",bx(["vante","meia nau","ré"]),2),c(29,"Tipos de Combustíveis","1º "+x(V("comb"))+"<br>2º XX",2),c(30,"Capacidades de Armazenamento","Combustível 1<br>Combustível 2",2),c(31,"Nº da Licença de Construção (LC) ou LCEC",x(V("lc")),2),c(32,"Tração Estática (Ton)","XX",2),c(33,"Material do casco",x(V("matCasco"))+"<br><small>(34) Material da Superestrutura</small><br>XX",2))}
${R(c(35,"Sociedade Classificadora / Certificadora (se aplicável)","XX",12))}
${R(c(36,"Equipamentos de Navegação",bx(["Satélite (GPS ou equivalente)","Radar","Ecobatímetro","AIS"]),4),c(37,"Equipamentos de Comunicação",bx(["HF","UHF","VHF sem DSC","VHF com DSC","GMDSS","INMARSAT A / B / C"]),4),c(38,"Apólice do Seguro Obrigatório","Nº "+V("apol")+"<br>Validade: "+DT("apolV"),4))}
${H("DADOS DO PROPRIETÁRIO / ARMADOR")}${prop(39)}${H("DADOS DO CO-PROPRIETÁRIO / ARMADOR")}${prop(53)}
${H("ASSINATURA DO REQUERENTE")}${R(c(67,"Assinatura do Requerente","<br><br>",8),c(68,"Data",data(),4))}${R(c(69,"Carimbo e assinatura do funcionário responsável pela conferência","<br><br>",8),c(70,"Data","",4))}</table>
<p style="font-size:8pt;margin:6px 0 0">(1) OS CAMPOS NÃO APLICÁVEIS DEVERÃO SER PREENCHIDOS COM “XX”; (2) PARA EMBARCAÇÕES NÃO SUJEITAS AO REGISTRO NO TM, O CAMPO Nº (15) NÃO NECESSITA SER PREENCHIDO; e (3) OS CAMPOS 1, 3, 4, 5, 7, 8, e 9 DEVERÃO SER PREENCHIDOS PELAS CP/DL/AG.</p></div>`}],
["tie","REQUERIMENTO DE SERVIÇOS PARA REGULARIZAÇÃO DE EMBARCAÇÕES - Requerimento TIE (Anexo 2-C)",()=>{const P=i=>`${pr(has("tie",i))} ${TIE[i]}`;const area=`<p class="area-nav"><b>Área de Navegação:</b> ${["Interior","Costeira","Oceânica"].map((x,i)=>`${pr(sel("areaNav")==i)} ${x}`).join(" &nbsp; ")}</p>`;if(tieLayout==="1")return`<div class="page tie-page compact-tie nu">${cab2("ANEXO 2-C","REQUERIMENTO DE SERVIÇOS PARA REGULARIZAÇÃO DE EMBARCAÇÕES")}<p class="sr">SR. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</p><p><b>REQUERENTE</b></p>${lin(f("NOME",V("nome")))}${lin(f("ENDEREÇO",V("rua")),f("Nº",V("num"),"n"),f("COMPLEMENTO",V("compl"),"n"))}${lin(f("CIDADE",V("cidade")),f("UF",V("uf"),"n"),f("CEP",V("cep")))}${lin(f("IDENTIDADE Nº",V("ident")),f("ORG. EXP.",V("orgao")),f("CPF/CNPJ",V("cpf")))}${lin(f("TELEFONE",V("tel")||V("cel")),f("E-MAIL",V("email")))}${lin(f("OBSERVAÇÕES",V("tObs"),"ln"))}${lin(f("EMBARCAÇÃO",V("nomeE")),f("INSCRIÇÃO Nº",V("insc")))}${lin(f("COMPRIMENTO",V("comp")),f("Nº DO CASCO",V("casco")),f("CLASSIFICAÇÃO",V("classif")))}${area}<p><b>VEM REQUERER A V. Sa.:</b></p><div class="compact-services">${TIE.map((t,i)=>`<div>${P(i)} ${t}${i===8?`<br>1ª opção: ${V("tn1")} &nbsp; 2ª opção: ${V("tn2")} &nbsp; 3ª opção: ${V("tn3")}`:""}${i===9?` — ${pr(sel("tAlt")==0)} Sim ${pr(sel("tAlt")==1)} Não`:""}${i===10?` — ${MOT.map((m,j)=>`${pr(sel("tMot")==j)} ${m}`).join(" ")}`:""}</div>`).join("")}</div><div class="compact-sign"><div class="compact-notes"><div class="note-line"></div><div class="note-line"></div></div><div class="compact-sign-space"></div><div class="compact-sign-row"><div class="compact-sign-field"><div class="sign-rule"></div><span class="sign-label">Local e Data</span></div><div class="compact-sign-field"><div class="sign-rule"></div><span class="sign-label">Assinatura<br>CPF/CNPJ do Requerente</span></div></div></div>${pg("2-C-1")}</div>`;return`<div class="page tie-page t2 nu tie-p1">${cab2("ANEXO 2-C","REQUERIMENTO DE SERVIÇOS PARA REGULARIZAÇÃO DE EMBARCAÇÕES - REQUERIMENTO TIE")}<p class="sr">SR. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</p>
<p><b>REQUERENTE</b></p>${lin(f("NOME",V("nome")))}${lin(f("ENDEREÇO",V("rua")),f("Nº",V("num"),"n"),f("APTO/SALA",V("compl"),"n"))}${lin(f("CIDADE",V("cidade")),f("UF",V("uf"),"n"),f("IDENTIDADE Nº",V("ident")))}${lin(f("ORG EXP",V("orgao")),f("CEP",V("cep")),f("TEL",V("tel")||V("cel")),f("FAX","X X X","n"),f("CPF/CNPJ",V("cpf")))}${lin(f("OBS",""))}
<div style="height:3mm"></div>${lin(f("EMBARCAÇÃO",V("nomeE")),f("INSCRIÇÃO Nº",V("insc")))}${lin(f("COMPRIMENTO",V("comp")),f("Nº DO CASCO",V("casco")),f("CLASSIFICAÇÃO",V("classif")))}
${area}
<p style="margin-top:5mm"><b>VEM REQUERER A V. Sa.:</b></p><p>${P(0)} &nbsp; ${P(1)}</p><p>${P(2)} &nbsp; ${P(3)} &nbsp; ${P(4)}</p><p>${P(5)} &nbsp; ${P(6)}</p><p>${P(7)}</p>
<div class="r" style="margin:3mm 0">${pr(has("tie",8))}&nbsp;${TIE[8]}&nbsp;${f("1ª opção",V("tn1"),"ln")}${f("2ª opção",V("tn2"),"ln")}${f("3ª opção",V("tn3"),"ln")}</div>
<p>${P(9)} &nbsp; ${pr(sel("tAlt")==0)} Sim &nbsp; ${pr(sel("tAlt")==1)} Não</p><p>${P(10)} ${MOT.map((m,i)=>`${pr(has("tie",10)&&sel("tMot")==i)} ${m}`).join(" &nbsp;")}</p>
${pg("2-C-1")}</div>
<div class="page tie-page t2 nu tie-p2">${cab2("ANEXO 2-C","REQUERIMENTO DE SERVIÇOS PARA REGULARIZAÇÃO DE EMBARCAÇÕES - REQUERIMENTO TIE")}<div class="continuacao">CONTINUAÇÃO</div>
<p>${P(11)} &nbsp; ${P(12)}</p><p>${P(13)} &nbsp; ${P(14)}</p><p>${P(15)}</p><p>${P(16)}</p><p>${P(17)} &nbsp; ${P(18)}</p><p>${P(19)}</p><p>${P(20)}</p>${lin(f("OUTROS SERVIÇOS - ESPECIFICAR",V("tOut"),"ln"))}${lin(f("OBSERVAÇÕES",V("tObs"),"ln"))}
<div class="assinaturas"><div class="r" style="margin-top:12mm"><span style="flex:1">Local e Data</span><span style="flex:1;text-align:center;font-weight:700">Assinatura e CPF/CNPJ do Requerente</span></div><div class="r" style="margin-top:16mm;align-items:flex-end"><span style="flex:1;border-bottom:1px solid #000;padding:0 6px">${data()}</span><span style="width:14mm"></span><span style="flex:1;border-bottom:1px solid #000">&nbsp;</span></div></div>${pg("2-C-2")}</div>`}], 
["ptie","Perda de documento (Anexo 2-J)",()=>`<div class="page m11 nu">${cab2("ANEXO 2-J","DECLARAÇÃO DE PERDA/EXTRAVIO DE DOCUMENTO")}${SR2}${eu()}${lin(f("IDENTIDADE Nº",V("ident")),f("EXPEDIDA EM",DT("dataEm"),"n"),f("CPF",V("cpf")))}${lin(f("NACIONALIDADE",V("nac")),f("NATURALIDADE",V("nat")))}${lin(f("TEL (DDD E Nº)",V("tel")),f("CELULAR",V("cel")))}${lin(f("EMAIL",V("email")))}
<p class="pp" style="margin-top:14px">DECLARO para os devidos fins, sob as penas da Lei, a perda / extravio do documento abaixo assinado:</p>${PTI.map((t,i)=>`<div class="o">${pr(sel("pTie")==i)} ${t}</div>`).join("")}<p style="margin-top:12px">EMBARCAÇÃO</p>${lin(f("Nome:",V("nomeE"),"ln"),f("Nº de Inscrição",V("insc"),"ln"))}<br>${CIENTE2}${ART2}<p style="margin:48px 36mm 0 0;text-align:right">${data()}</p>${sigR("ASSINATURA DO REQUERENTE")}</div>`],
["pcha","Perda da CHA (Anexo 5-D)",()=>{const s=sel("pCha");return`<div class="page m11 nu">${cab2("ANEXO 5-D","DECLARAÇÃO DE EXTRAVIO, FURTO, ROUBO OU DANO DA CHA")}${SR2}
${lin(`Eu&nbsp;`,f("",V("nome")),`, PORTADOR DA CARTEIRA DE`)}${lin(f("IDENTIDADE Nº",V("ident")),f("",V("orgao")),f("EXPEDIDA EM",DT("dataEm"),"n"))}${lin(f("CPF",V("cpf")),`, RESIDENTE À`,f("",V("rua")))}${end()}
${lin(f("TELEFONE",V("tel")||V("cel")),`, DECLARO QUE A MINHA CARTEIRA DE HABILITAÇÃO AMADOR`)}${lin(`(CHA) DE Nº&nbsp;`,f("",V("chaNum")),`, EMITIDA EM`,f("",DT("chaEm"),"n"),`, na CATEGORIA DE`,f("",V("chaCat")),`, FOI`)}
<div style="margin:8px 0 8px 12mm">${PC.map((t,i)=>o(s==i,t)).join("")}</div>${CIENTE2}${ART2}<p style="margin-top:48px">${data()}</p>${sigR("ASSINATURA DO REQUERENTE")}<p style="margin-top:26px">Anexar: cópia do comprovante de residência.</p></div>`}],
["co","Declaração de construção (Anexo 2-H)",()=>`<div class="page m11 nu">${cab2("ANEXO 2-H","DECLARAÇÃO DE CONSTRUÇÃO")}<p>Ao: Sr. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</p>
<p class="pp3">Eu ${fc(V("nome"),"(NOME)",70)}, ${fc(V("nac"),"(NACIONALIDADE)",36)}, nascido em ${fc(DT("nasc"),"&nbsp;",26)}, identidade nº ${fc(V("ident"),"&nbsp;",32)}, ${fc(V("orgao"),"(ÓRGÃO EXPEDIDOR)",28)}, expedida em ${fc(DT("dataEm"),"&nbsp;",26)}, ${fc(V("cpf"),"(CPF)",36)}, residente à ${fc(V("rua")+(D.num?", "+V("num"):"")+(D.compl?" "+V("compl"):""),"(ENDEREÇO)",70)}, ${fc(V("bairro"),"(BAIRRO)",32)}, ${fc(V("cep"),"(CEP)",24)}, ${fc(V("cidade"),"(CIDADE)",34)}, ${fc(V("uf"),"(UF)",10)}, ${fc(V("tel")||V("cel"),"(TELEFONE)",34)}, declaro que:</p>
<p class="pp3">1 - Construí sob minha responsabilidade e com recursos próprios a embarcação ${pr(sel("cProp")==0)} com ${pr(sel("cProp")==1)} sem propulsão, denominada ${fc(V("nomeE"),"(NOME DA EMBARCAÇÃO)",50)} do tipo ${ul(V("tipo"),30)}, a ser inscrita na ${ul("Delegacia em "+V("del"),48)}, com as seguintes características:</p>
<div style="margin-left:10mm;line-height:1.9">a) Comprimento Total: <b>${V("comp")}</b><br>b) Boca Moldada: <b>${V("boca")}</b><br>c) Pontal Moldado: <b>${V("pontal")}</b><br>d) Material do casco: <b>${V("matCasco")}</b></div>
<p class="pp3">2 – A construção foi efetiva em ${fc(V("cLocal"),"(LOCAL DE CONSTRUÇÃO)",60)}, tendo a obra iniciada em ${ul(DT("cIni"),26)}, e concluída em ${ul(DT("cFim"),26)}, sendo o responsável técnico pela obra o ${fc(V("cResp"),"TÍTULO PROFISSIONAL E NOME DO RESPONSÁVEL TÉCNICO PELA OBRA",70)}, CREA nº ${ul(V("crea"),30)}, conforme pode ser evidenciado na cópia da Anotação de Responsabilidade Técnica (ART) apresentada em Anexo.</p>
<p class="pp">3 - Estou ciente de que responderei administrativa, civil e/ou penalmente pelas informações inverídicas porventura constantes na presente declaração.</p>
<p class="pp3">Assino esta Declaração, perante essa Delegacia, ${V("loc")}, em ${dts()}, na presença das testemunhas abaixo que também assinam a presente.</p>
<div class="sg" style="margin-top:30px"><div>TESTEMUNHA</div><div>TESTEMUNHA</div></div>
<div class="sg" style="margin-top:34px"><div>ASSINATURA DECLARANTE<br><small>(FIRMA RECONHECIDA POR SEMELHANÇA)</small></div><div>ASSINATURA DO REPRESENTANTE DA CP/DL/AG<br><small>(FIRMA RECONHECIDA POR SEMELHANÇA)</small></div></div>
<p style="font-size:8.5pt;margin-top:14px"><b>OBS.:</b> 1) Dispensado o reconhecimento de firmas em cartório se as assinaturas forem apostas na presença do representante da CP/DL/AG que atestar esse fato; 2) Só é válida com o carimbo da CP/DL/AG na qual a embarcação foi inscrita.</p></div>`],
["cm","Construção de embarcação miúda (Anexo 2-L)",()=>`<div class="page m11 nu">${cab2("ANEXO 2-L","DECLARAÇÃO DE CONSTRUÇÃO DE EMBARCAÇÃO MIÚDA")}<p>Ao: Sr. CAPITÃO DOS PORTOS (DELEGADO) OU (AGENTE)</p>
<p class="pp3">Eu ${fc(V("nome"),"(NOME)",70)}, ${fc(V("nac"),"(NACIONALIDADE)",36)}, nascido em ${fc(DT("nasc"),"&nbsp;",26)}, identidade nº ${fc(V("ident"),"&nbsp;",32)}, ${fc(V("orgao"),"(ÓRGÃO EXPEDIDOR)",28)}, expedida em ${fc(DT("dataEm"),"&nbsp;",26)}, ${fc(V("cpf"),"(CPF)",36)}, residente à ${fc(V("rua")+(D.num?", "+V("num"):"")+(D.compl?" "+V("compl"):""),"(ENDEREÇO)",70)}, ${fc(V("bairro"),"(BAIRRO)",32)}, ${fc(V("cep"),"(CEP)",24)}, ${fc(V("cidade"),"(CIDADE)",34)}, ${fc(V("uf"),"(UF)",10)}, ${fc(V("tel")||V("cel"),"(TELEFONE)",34)}, declaro que:</p>
<p class="pp3">1 - Construí sob minha responsabilidade e com recursos próprios a embarcação ${pr(sel("cProp")==0)} com ${pr(sel("cProp")==1)} sem propulsão, denominada ${fc(V("nomeE"),"(NOME DA EMBARCAÇÃO)",50)} do tipo ${ul(V("tipo"),30)}, a ser empregada na Navegação ${fc(V("classif"),"(conforme inciso 2.15.4 da NORMAM-211/DPC)",34)}, a ser inscrita na ${fc("Delegacia em "+V("del"),"(conforme inciso 2.15.1 da NORMAM-211/DPC)",50)}, com as seguintes características:</p>
<div style="margin-left:10mm;line-height:1.9">a) Comprimento Total: <b>${V("comp")}</b><br>b) Boca Moldada: <b>${V("boca")}</b><br>c) Pontal Moldado: <b>${V("pontal")}</b><br>d) Material do casco: <b>${V("matCasco")}</b><br>e) Cor predominante: <b>${V("cor")}</b></div>
<p class="pp">2 - Estou ciente de que, a falsidade da presente declaração pode implicar na sanção penal prevista no Art. 299 do Código Penal, conforme transcrição abaixo:</p>${ART2}
<div class="sg" style="margin-top:60px"><div class="t">${data()}</div><div>ASSINATURA DECLARANTE<br><small>(Firma Reconhecida por semelhança)</small></div></div>
<p style="font-size:8.5pt;margin-top:20px">OBS: Dispensado o reconhecimento de firmas em cartório se as assinaturas forem apostas na presença do representante da CP/DL/AG que presenciar.</p></div>`]
];

return{F,DOCS,DEF,pre:'e211.',setD:o=>{D=o}}})();

/* ===== APLICAÇÃO INTEGRADA ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const h=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().trim();
const dig=s=>String(s||"").replace(/\D/g,""),ph=s=>{const d=dig(s);return d.length>=8?d.slice(-9):""};
const now=()=>new Date().toISOString(),uid=()=>"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fdt=i=>{const d=new Date(i);return i&&!isNaN(d)?d.toLocaleDateString("pt-BR"):""};
const has2=(v,i)=>(","+(v||"")+",").includes(","+i+",");
const SYS={"212":{n:"Moto aquática · NORMAM-212",S:S212},"211":{n:"Esporte e recreio · NORMAM-211",S:S211}};
const PG=S211.F.slice(0,3).map(g=>[g[0],g[1].map(x=>x.slice())]);
PG[0][1].forEach(x=>{if(x[0]=="email")x[2]=3});PG[0][1].push(["repr","Representante legal (se houver)",3]);
const PK=new Set(PG.flatMap(g=>g[1].map(x=>x[0])));PR.KEYS.forEach(k=>PK.add(k));const PRK=new Set(PR.KEYS);
/* ---------- equipamentos vinculados ao proprietário ---------- */
const PESSOA_MOVER=["chaNum","chaCat","chaEm","chaVal","cnhNum","cnhCat","cnhVal"];
function corrigirPessoa(c){let mudou=false;[c.s&&c.s["212"],c.s&&c.s["211"],...["212","211"].flatMap(s=>(c.equip&&Array.isArray(c.equip[s])?c.equip[s]:[]).map(e=>e.data))].forEach(d=>{if(!d)return;PESSOA_MOVER.forEach(k=>{if(d[k]!=null&&String(d[k]).trim()!==""){if(!c.p[k])c.p[k]=d[k];delete d[k];mudou=true}})});return mudou}
function ensureEquip(c,s){
 if(!c.equip)c.equip={};
 if(Array.isArray(c.equip[s]))return false;
 const old=(c.s&&c.s[s])||{},keys=(SYS[s].S.F[3]&&SYS[s].S.F[3][1]||[]).map(x=>x[0]);
 const has=keys.some(k=>String(old[k]??"").trim()!=="");
 c.equip[s]=has?[{id:uid(),data:{...old}}]:[];
 if(has)c.s[s]={};
 return true
}
function eqList(c,s){ensureEquip(c,s);return c.equip[s]}
function activeEq(c,s){const a=eqList(c,s);return a.find(x=>x.id===equipSel[s])||null}
function activeData(c,s){const e=activeEq(c,s);return e?e.data:((c.s&&c.s[s])||{})}
function eqLabel(s,e,i){
 const d=e.data||{},name=d[s==="212"?"nomeM":"nomeE"]||"",ins=d.insc||"";
 return (name||"Equipamento "+(i+1))+(ins?" · Inscrição "+ins:"")
}
function addEquipment(){
 const c=cur();if(!c)return;
 flushSave();
 const a=eqList(c,sys),old=(c.s&&c.s[sys])||{};
 let e;
 if(!a.length){
  e={id:uid(),data:{...old}};
  a.push(e);c.s[sys]={};
 }else{
  const base=activeEq(c,sys)?.data||{};
  const data={};
  ["del","loc","dd"].forEach(k=>{if(base[k])data[k]=base[k]});
  e={id:uid(),data};a.push(e)
 }
 equipSel[sys]=e.id;c.atualizado=now();
 if(!save()){a.splice(a.indexOf(e),1);equipSel[sys]=a[a.length-1]?.id||null;return}
 renderAtd();toast("Equipamento adicionado. Preencha os dados.")
}
async function removeEquipment(){
 const c=cur(),e=activeEq(c,sys);if(!c||!e)return;
 const a=eqList(c,sys),label=eqLabel(sys,e,a.indexOf(e));
 const r=await modal("Remover equipamento",`<p>Deseja remover <b>${h(label)}</b> deste proprietário?</p><p class="mut">Os dados deste equipamento serão removidos do cadastro. Os demais equipamentos e os dados do proprietário serão preservados.</p>`,[["Remover","dgb"],["Cancelar"]]);
 if(r.b!==0)return;
 if(!snap("remoção de equipamento")){if(!confirm("Não foi possível criar ponto de restauração. Remover mesmo assim?"))return}
 c.equip[sys]=a.filter(x=>x.id!==e.id);equipSel[sys]=c.equip[sys][0]?.id||null;c.atualizado=now();
 if(save()){renderAtd();toast("Equipamento removido")}
}
const NOVO={nac:"BRASILEIRO(A)",uf:"PR",orgao:"SSP PR"};
const DBK="nmdb1",UNDO="nmdb1_undo",BKK="nmdb1_backup";
let DB={v:1,clients:[]},cid=null,sys="212",editId=null,letra="",busca="",paginaClientes=0,tm=0;
let equipSel={"212":null,"211":null};
const cur=()=>DB.clients.find(c=>c.id==cid);
const cmp=(a,b)=>norm(a.p.nome).localeCompare(norm(b.p.nome),"pt");
/* ---------- armazenamento ---------- */
function load(){let r=null;try{r=SIDLS.getItem(DBK)}catch(e){}if(!r)return;try{const o=JSON.parse(r);if(o&&Array.isArray(o.clients)){DB=o;let mud=false;DB.clients.forEach(c=>{if(c&&c.p&&corrigirPessoa(c))mud=true});if(mud)setTimeout(()=>{try{save()}catch(_){}},0)}else throw 0}catch(e){try{SIDLS.setItem(DBK+"_ilegivel_"+Date.now(),r)}catch(_){}alert("O banco de dados estava ilegível. Uma cópia foi preservada no navegador e o sistema iniciou vazio. Se tiver um backup CSV, use “Importar backup”.")}}
function save(){try{SIDLS.setItem(DBK,JSON.stringify(DB));return true}catch(e){alert("Não foi possível gravar os dados (armazenamento cheio ou bloqueado). Exporte um backup agora.");return false}}
function flushSave(){clearTimeout(tm);tm=0;return save()}
function commit(nd){try{SIDLS.setItem(DBK,JSON.stringify(nd))}catch(e){return false}DB=nd;return true}
function snap(m){try{SIDLS.setItem(UNDO,JSON.stringify({t:now(),m,db:DB}));return true}catch(e){return false}}
function toast(t){const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function modal(t,corpo,btns,cap){return new Promise(res=>{const m=$("#modal");m.innerHTML=`<div class="mb" role="dialog" aria-modal="true"><h3>${t}</h3><div>${corpo}</div><div class="mf">${btns.map((b,i)=>`<button data-i="${i}" class="${b[1]||""}">${h(b[0])}</button>`).join("")}</div></div>`;m.style.display="flex";m.onclick=e=>{const b=e.target.closest("button[data-i]");if(!b)return;const v=cap?cap(m):null;m.style.display="none";m.innerHTML="";res({b:+b.dataset.i,v})}})}
/* ---------- duplicidades ---------- */
const ids=p=>({cpf:dig(p.cpf).length>=11?dig(p.cpf):"",em:/@/.test(p.email||"")?String(p.email).trim().toLowerCase():"",ph:[ph(p.tel),ph(p.cel)].filter(Boolean)});
function dupIn(list,p,ign){const a=ids(p);for(const c of list){if(c.id===ign)continue;const b=ids(c.p);if(a.cpf&&a.cpf===b.cpf)return[c,"CPF/CNPJ"];if(a.em&&a.em===b.em)return[c,"e-mail"];if(a.ph.some(x=>b.ph.includes(x)))return[c,"telefone"]}return null}
/* ---------- formulários ---------- */
function formHTML(groups,get){return groups.map(([t,a])=>`<fieldset><legend>${h(t)}</legend><div class="g">`+a.map(([k,l,w,ty,o])=>{const v=get(k)??"",st=`style="grid-column:span ${w}"`;
 if(ty=="chk")return`<div class="lb" ${st}>${h(l)}<div class="chk" data-k="${k}">${o.map((x,i)=>`<label><input type="checkbox" value="${i}"${has2(v,i)?" checked":""}>${h(x)}</label>`).join("")}</div></div>`;
 const inp=ty=="sel"?`<select data-k="${k}"><option value="">(nenhuma)</option>${o.map((x,i)=>`<option value="${i}"${v!==""&&+v==i?" selected":""}>${h(x.length>70?x.slice(0,68)+"…":x)}</option>`).join("")}</select>`:`<input data-k="${k}" type="${ty||"text"}" value="${h(v)}">`;
 return`<label ${st}>${h(l)}${inp}</label>`}).join("")+`</div></fieldset>`).join("")}
const kv=t=>{const q=t.closest(".chk");if(q)return[q.dataset.k,[...q.querySelectorAll("input:checked")].map(i=>i.value).join(",")];return t.dataset&&t.dataset.k?[t.dataset.k,t.value]:null};
const allv=r=>{const o={};r.querySelectorAll("[data-k]").forEach(e=>{o[e.dataset.k]=e.classList.contains("chk")?[...e.querySelectorAll("input:checked")].map(i=>i.value).join(","):e.value});return o};
/* ---------- navegação ---------- */
function go(t){["cli","rep","cad","atd","tre211","tre212"].forEach(s=>$("#sidmar-app #"+s).hidden=s!=t);$$("#sidmar-app nav button[data-go]").forEach(b=>b.classList.toggle("on",b.dataset.go==t));if(t=="cli")renderList();if(t=="rep")renderRepresentanteLegal();if(t=="atd")renderAtd();if(t=="cad"&&!$("#sidmar-app #cad").innerHTML)abrirCad(null);if(t=="tre211")renderTre("211");if(t=="tre212")renderTre("212")}
function mostrarModoUso(){const corpo=`<div class="help-content"><p>O SIDMAR organiza os dados dos clientes e prepara documentos conforme a norma selecionada. Siga as etapas abaixo.</p><h4>1. Cadastrar um cliente</h4><ol><li>Na área <b>Clientes</b>, clique em <b>+ Novo cliente</b>.</li><li>Preencha os dados do cliente. O nome completo é obrigatório.</li><li>Clique em <b>Salvar</b> para concluir o cadastro ou em <b>Salvar e iniciar atendimento</b> para seguir diretamente.</li></ol><h4>2. Localizar um cliente</h4><p>Use o campo de busca para localizar por nome ou parte do nome, CPF/CNPJ, telefone ou e-mail. Também é possível usar as letras para filtrar pelo primeiro nome.</p><h4>3. Iniciar um atendimento</h4><p>Na lista de clientes, clique em <b>Atendimento</b>. Na tela de atendimento, selecione a norma adequada:</p><ul><li><b>NORMAM-212:</b> assuntos relacionados a moto aquática.</li><li><b>NORMAM-211:</b> embarcações de esporte e recreio.</li></ul><h4>4. Cadastrar e selecionar equipamentos</h4><p>Na tela de atendimento, use <b>+ Adicionar equipamento</b> para cadastrar cada moto aquática ou embarcação do proprietário. Selecione o equipamento desejado na lista antes de preencher ou gerar documentos. Os dados pessoais do proprietário são compartilhados; os dados técnicos e documentos de cada equipamento ficam separados. A estrutura atende às normas NORMAM-212 e NORMAM-211.</p><h4>5. Empresa, representantes e procuração</h4><p>Use “Empresa e representantes legais” para cadastrar os dados da empresa e vários representantes. O botão “Abrir procuração” prepara o documento com os dados do cliente e os representantes ativos cadastrados.</p><h4>6. Preencher os dados</h4><p>Preencha os campos apresentados para a norma escolhida. As alterações são salvas automaticamente no sistema da escola.</p><h4>6. Abrir documentos</h4><p>Na lateral <b>Documentos</b>, clique em <b>Abrir</b> ao lado do documento desejado para visualizar apenas aquele documento.</p><h4>7. Gerar vários documentos</h4><p>Marque as caixas dos documentos desejados e clique em <b>Gerar selecionados</b>. O sistema reunirá os documentos marcados em uma única visualização.</p><h4>8. Imprimir ou salvar em PDF</h4><p>Na visualização, clique em <b>Imprimir / Salvar PDF</b>. Na janela de impressão do navegador, escolha uma impressora ou a opção <b>Salvar como PDF</b>.</p><h4>9. Retornar à área de clientes</h4><p>Use o botão <b>← Voltar à Área de Clientes</b> no início da tela de atendimento. O SIDMAR grava as alterações pendentes antes de retornar. Para voltar à visualização dos documentos, use <b>Voltar ao atendimento</b>.</p><h4>10. Fazer backup</h4><p>Na área de clientes, clique em <b>Exportar backup (CSV)</b> e guarde o arquivo no computador ou em outro local seguro. Para recuperar os dados, use <b>Importar backup (CSV)</b>. Faça backups regularmente.</p><div class="warn"><b>Bom saber:</b> os dados ficam salvos no sistema da escola (nuvem) e aparecem para todos os administradores, em qualquer computador. O backup em CSV continua disponível como cópia extra. </div><p class="mut">O SIDMAR auxilia no preenchimento e na geração dos documentos. Confira os dados e os requisitos aplicáveis antes de imprimir ou apresentar qualquer documento.</p></div>`;modal("Modo de Uso do SIDMAR",corpo,[["Fechar","p"]])}
$("#sidmar-app nav").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!e.currentTarget.contains(b))return;if(b.hasAttribute("data-help")){mostrarModoUso();return}if(!b.dataset.go)return;if(b.dataset.go=="cad")abrirCad(null);else go(b.dataset.go)});
/* ---------- módulos independentes de atestados de treinamento ---------- */
const TRE_KEY="sidmar_treinamentos_v1";
const TRE_DEFAULT={etn:{nome:"",cnpj:"",endereco:"",cidade:"Guaratuba",uf:"PR",cpdl:"",credenciamento:""},responsavel:{nome:"",identidade:"",orgao:"",emissao:"",cpf:"",cha:""},instrutores:[],registros:{211:null,212:null}};
let TRE=(()=>{try{return {...TRE_DEFAULT,...JSON.parse(SIDLS.getItem(TRE_KEY)||"{}")}}catch(e){return JSON.parse(JSON.stringify(TRE_DEFAULT))}})();
function treSave(){try{SIDLS.setItem(TRE_KEY,JSON.stringify(TRE));return true}catch(e){alert("Não foi possível salvar os dados dos atestados.");return false}}
const TRE_CFG={
 211:{title:"Atestado de Treinamento para Arrais-Amador",anexo:"ANEXO 5-E",norma:"NORMAM-211/DPC",minT:120,minP:240,teo:["Apresentação da embarcação","Apresentação das regras de governo","Luzes e marcas","Providências para saída/chegada e para manutenção preventiva da embarcação","Funcionamento e utilização do transceptor de VHF","Frequência/Chamada de socorro/Urgência","Exemplos práticos de primeiros socorros à bordo","Noções de combate à incêndio","Noções de sobrevivência e segurança","Tipos de materiais de segurança e salvatagem"],pra:["Preparar a embarcação para navegar","Demonstração de luzes, marcas e sinais sonoros","Demonstração das regras de governo","Demonstração da ação do Leme / Hélice","Execução de manobras de atracação/desatracação/fundeio/suspender","Apresentação da saída e aproximação segura da margem","Execução da lista de verificação"]},
 212:{title:"Atestado de Treinamento Náutico para Motonauta",anexo:"ANEXO 3-B",norma:"NORMAM-212/DPC",minT:60,minP:60,teo:["Apresentação da moto aquática","Apresentação das regras de governo","Apresentação das regras para saída e aproximação","Apresentação de situações práticas de emergência","Procedimentos para o transporte de passageiros","Utilização de equipamentos de segurança"],pra:["Realização de manobras e técnicas de pilotagem","Limites operacionais do equipamento","Execução das regras de governo","Execução de saída e aproximação de praias e margens","Execução de situações práticas de emergência","Utilização de equipamentos de segurança"]}
};
function treField(obj,key,label,type="text",wide=false){return `<label style="${wide?'grid-column:1/-1':''}">${label}<input data-tre-field="${obj}.${key}" type="${type}" value="${h((TRE[obj]||{})[key]||"")}"></label>`}
function treRows(kind,phase){const cfg=TRE_CFG[kind],arr=cfg[phase],reg=TRE.registros[kind]||{},saved=reg[phase],single=TRE.instrutores.length===1?TRE.instrutores[0]:null;const novo=atividade=>({atividade,data:"",tipo:"",duracao:"",instrutor:single?.nome||"",habilitacao:single?.habilitacao||"",documento:single?.documento||""});const ok=saved&&saved.length===arr.length&&saved.every((r,i)=>r.atividade===arr[i]);const rows=ok?saved:arr.map(at=>({...novo(at),...((saved||[]).find(r=>r.atividade===at)||{}),atividade:at}));return rows.map((r,i)=>{const ins=TRE.instrutores.find(x=>x.nome===r.instrutor)||(single&&!r.instrutor?single:null);const nome=r.instrutor||ins?.nome||"",hab=r.habilitacao||ins?.habilitacao||"",doc=r.documento||ins?.documento||"";return `<tr data-tre-row="${phase}" data-index="${i}"><td>${h(r.atividade||arr[i]||"")}</td><td><input type="date" data-col="data" value="${h(r.data||"")}"></td><td><input data-col="tipo" value="${h(r.tipo||"")}" placeholder="${kind==="211"?"Anexo 5-A (alínea a)":"Anexo 3-C"}"></td><td><input type="number" min="0" step="1" data-col="duracao" value="${h(r.duracao||"")}" placeholder="min"></td><td><input data-col="instrutor" value="${h(nome)}" list="treInstrutores" placeholder="Nome"></td><td><input data-col="habilitacao" value="${h(hab)}" placeholder="Habilitação"></td><td><input data-col="documento" value="${h(doc)}" placeholder="CHA / doc."></td></tr>`}).join("")}
function treMinutes(kind,phase){const rows=(TRE.registros[kind]||{})[phase]||[];return rows.reduce((n,r)=>n+(parseInt(r.duracao,10)||0),0)}
function treForm(kind){const cfg=TRE_CFG[kind],reg=TRE.registros[kind]||{};const totalT=treMinutes(kind,"teo"),totalP=treMinutes(kind,"pra");const student=reg.aluno||{};const clients=(DB.clients||[]).slice().sort(cmp);return `<div class="card"><h2 style="color:var(--n)">${cfg.title}</h2><p class="mut">${cfg.norma} · ${cfg.anexo}. Módulo independente; os dados do estabelecimento, responsável e instrutores são compartilhados com o outro atestado.</p><div class="warn">Preencha somente atividades efetivamente realizadas. O SIDMAR calcula a carga horária registrada, mas não comprova treinamento, credenciamento ou assinatura.</div><h3>Estabelecimento de Treinamento Náutico</h3><div class="training-grid">${treField("etn","nome","Nome / razão social", "text",true)}${treField("etn","cnpj","CNPJ / CPF")}${treField("etn","credenciamento","Nº de credenciamento")}${treField("etn","cpdl","CP / DL / AG de cadastro")}${treField("etn","endereco","Endereço", "text",true)}${treField("etn","cidade","Cidade")}${treField("etn","uf","UF")}</div><h3>Responsável pelo estabelecimento / treinamento</h3><div class="training-grid">${treField("responsavel","nome","Nome completo")}${treField("responsavel","identidade","Identidade nº")}${treField("responsavel","orgao","Órgão emissor")}${treField("responsavel","emissao","Data de emissão da identidade","date")}${treField("responsavel","cpf","CPF")}${treField("responsavel","cha","Nº da CHA (se amador)")}</div><h3>Aluno</h3><div class="training-grid"><label style="grid-column:1/-1">Selecionar cliente cadastrado (opcional)<select id="treStudent"><option value="">— preencher manualmente —</option>${clients.map(c=>`<option value="${h(c.id)}" ${student.clientId===c.id?'selected':''}>${h(c.p.nome)} · ${h(c.p.cpf||"")}</option>`).join("")}</select></label>${["nome","cpf","identidade","orgao","emissaoId","nascimento","endereco","cidade","uf"].map(k=>`<label>${({nome:"Nome completo",cpf:"CPF",identidade:"Identidade",orgao:"Órgão emissor da identidade",emissaoId:"Data de emissão da identidade",nascimento:"Data de nascimento",endereco:"Endereço",cidade:"Cidade",uf:"UF"})[k]}<input data-student="${k}" type="${k==='nascimento'||k==='emissaoId'?'date':'text'}" value="${h(student[k]||"")}"></label>`).join("")}</div><h3>Instrutores cadastrados</h3><div class="training-grid"><label>Nome do instrutor<input id="treNewInstrutor" placeholder="Nome completo"></label><label>Habilitação<input id="treNewHab" placeholder="Ex.: Arrais-Amador / Motonauta"></label><label>Nº CHA / documento comprobatório<input id="treNewDoc" placeholder="Número"></label></div><div class="tools"><button type="button" data-tre-add-instructor>+ Cadastrar instrutor</button><span class="mut">${TRE.instrutores.length} instrutor(es) compartilhado(s)</span></div><datalist id="treInstrutores">${TRE.instrutores.map(i=>`<option value="${h(i.nome)}">`).join("")}</datalist><h3>Plano de treinamento teórico</h3><p class="tre-dica">💡 Preencha a <b>1ª linha</b> e as linhas vazias abaixo recebem a mesma data, tipo, duração e instrutor (a data vale também para o treinamento prático). Para mudar uma linha, é só editar. O botão <b>⇣ todas</b> copia a 1ª linha por cima de todas.</p><p class="mut">${kind==="211"?"Duração mínima exigida: 120 minutos (2 horas).":"Duração mínima exigida: 60 minutos."}</p><div class="training-table-wrap"><table class="training-table"><thead><tr><th style="width:24%">Atividade</th><th>Data <button type="button" class="tre-rep" data-rep="data" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Tipo <button type="button" class="tre-rep" data-rep="tipo" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Duração (min) <button type="button" class="tre-rep" data-rep="duracao" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Instrutor <button type="button" class="tre-rep" data-rep="instrutor" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Habilitação</th><th>CHA / documento</th></tr></thead><tbody>${treRows(kind,"teo")}</tbody></table></div><div class="training-status ${totalT>=cfg.minT?'ok':'bad'}">Total teórico registrado: <b>${totalT} min (${(totalT/60).toFixed(2)} h)</b> · mínimo: ${cfg.minT} min</div><h3>Plano de treinamento prático</h3><p class="mut">${kind==="211"?"Duração mínima exigida: 240 minutos (4 horas).":"Duração mínima exigida: 60 minutos."}</p><div class="training-table-wrap"><table class="training-table"><thead><tr><th style="width:24%">Atividade</th><th>Data <button type="button" class="tre-rep" data-rep="data" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Tipo <button type="button" class="tre-rep" data-rep="tipo" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Duração (min) <button type="button" class="tre-rep" data-rep="duracao" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Instrutor <button type="button" class="tre-rep" data-rep="instrutor" title="Copiar o valor da 1ª linha para todas as linhas">⇣ todas</button></th><th>Habilitação</th><th>CHA / documento</th></tr></thead><tbody>${treRows(kind,"pra")}</tbody></table></div><div class="training-status ${totalP>=cfg.minP?'ok':'bad'}">Total prático registrado: <b>${totalP} min (${(totalP/60).toFixed(2)} h)</b> · mínimo: ${cfg.minP} min</div><div class="training-grid"><label>Data de emissão do atestado<input data-tre-issue type="date" value="${h(reg.emissao||new Date().toISOString().slice(0,10))}"></label><label>Observações<textarea data-tre-observacoes rows="2">${h(reg.observacoes||"")}</textarea></label></div><div class="tools" style="margin-top:14px"><button class="p" type="button" data-tre-save="${kind}">Salvar registro</button><button type="button" data-tre-print="${kind}">Gerar atestado para impressão</button><button type="button" data-tre-export>Exportar backup dos atestados</button><button type="button" data-tre-import>Importar backup dos atestados</button><button type="button" data-go="cli">Voltar aos clientes</button></div><p class="mut">A emissão deve observar o prazo normativo contado do último treinamento. O documento exige as assinaturas e formalidades previstas na norma vigente.</p></div>`}
function renderTre(kind){const id=kind==="211"?"tre211":"tre212";document.getElementById(id).innerHTML=treForm(kind)}
function collectTre(kind){const root=document.getElementById(kind==="211"?"tre211":"tre212"),reg=TRE.registros[kind]||{};reg.aluno=reg.aluno||{};root.querySelectorAll("[data-student]").forEach(e=>reg.aluno[e.dataset.student]=e.value);const clientId=root.querySelector("#treStudent")?.value||"";reg.aluno.clientId=clientId;if(clientId){const c=DB.clients.find(x=>x.id===clientId);if(c){reg.aluno.nome=reg.aluno.nome||c.p.nome;reg.aluno.cpf=reg.aluno.cpf||c.p.cpf;reg.aluno.identidade=reg.aluno.identidade||c.p.ident;reg.aluno.orgao=reg.aluno.orgao||c.p.orgao;reg.aluno.emissaoId=reg.aluno.emissaoId||c.p.dataEm;reg.aluno.endereco=reg.aluno.endereco||[c.p.rua,c.p.num,c.p.bairro].filter(Boolean).join(", ");reg.aluno.cidade=reg.aluno.cidade||c.p.cidade;reg.aluno.uf=reg.aluno.uf||c.p.uf}};["teo","pra"].forEach(phase=>{reg[phase]=[...root.querySelectorAll(`tr[data-tre-row="${phase}"]`)].map(tr=>{const o={atividade:tr.cells[0].textContent.trim()};tr.querySelectorAll("[data-col]").forEach(e=>o[e.dataset.col]=e.value);return o})});reg.emissao=root.querySelector("[data-tre-issue]")?.value||"";reg.observacoes=root.querySelector("[data-tre-observacoes]")?.value||"";TRE.registros[kind]=reg;return reg}
function trePrint(kind){const cfg=TRE_CFG[kind],reg=collectTre(kind),a=reg.aluno||{},etn=TRE.etn||{},res=TRE.responsavel||{};treSave();
const is211=kind==="211",fmt=d=>d?String(d).split("-").reverse().join("/"):"";
const dur=m=>{m=+m||0;if(!m)return"";const hh=Math.floor(m/60),mm=m%60;return hh?hh+"h"+(mm?String(mm).padStart(2,"0"):""):mm+" min"};
const tot=ph=>(reg[ph]||[]).reduce((n,r)=>n+(+r.duracao||0),0);
const horas=()=>{const t=tot("teo")+tot("pra");if(!t)return"";const x=t/60;return Number.isInteger(x)?String(x):x.toFixed(1).replace(".",",")};
const U=x=>h(String(x||"").toUpperCase());
const v=(x,w)=>x?`<b class="at-v" style="min-width:${w}mm">${x}</b>`:`<span class="at-v" style="min-width:${w}mm">&nbsp;</span>`;
const cap=(x,c,w)=>`<span class="at-cap"><span class="at-v" style="min-width:${w}mm">${x?`<b>${x}</b>`:"&nbsp;"}</span><small>${c}</small></span>`;
const MESES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const emis=()=>{const loc=h(etn.cidade||"");if(!reg.emissao)return`${v(loc,38)}, ${v("",14)} de ${v("",28)} de ${v("",18)}.`;const p=reg.emissao.split("-");return`${v(loc,38)}, ${v(p[2],14)} de ${v(MESES[+p[1]-1],28)} de ${v(p[0],18)}.`};
const linhas=(ph,ini,fim)=>(reg[ph]||[]).slice(ini,fim).map(r=>`<tr><td class="c">${fmt(r.data)}</td><td>${h(r.atividade)}</td>${is211?`<td class="c">${dur(r.duracao)}</td>`:""}<td>${h(r.instrutor)}</td><td>${h(r.habilitacao)}</td><td>${h(r.documento)}</td></tr>`).join("");
const cg=is211?`<colgroup><col style="width:11.5%"><col style="width:28.5%"><col style="width:11%"><col style="width:15%"><col style="width:15%"><col style="width:19%"></colgroup>`:`<colgroup><col style="width:11.5%"><col style="width:34%"><col style="width:18.5%"><col style="width:13%"><col style="width:23%"></colgroup>`;
const nc=is211?6:5;
const cab=ph=>is211?`<tr class="at-hd"><td colspan="6">PLANO DE TREINAMENTO ${ph==="teo"?"TEÓRICO – ARRAIS-AMADOR REALIZAÇÃO OBRIGATÓRIA NO AMBIENTE NÁUTICO (MARINA, BERÇO OU ATRACADO)":"PRÁTICO – ARRAIS-AMADOR REALIZAÇÃO OBRIGATÓRIA A BORDO EM NAVEGAÇÃO"}</td></tr><tr class="at-th"><td>Data</td><td>Tipo de Treinamento conforme alínea (a) da Seção II do anexo 5-A</td><td>Duração</td><td>Nome do Instrutor</td><td>Habilitação do Instrutor</td><td>Número da CHA ou documento comprobatório de habilitação do Instrutor</td></tr>`
:`<tr class="at-hd c"><td colspan="5"><b>PLANO DE TREINAMENTO ${ph==="teo"?"TEÓRICO":"PRÁTICO"} – MOTONAUTA<br>REALIZAÇÃO OBRIGATÓRIA ${ph==="teo"?"NO AMBIENTE NÁUTICO (MARINA, BERÇO OU ATRACADO)":"A BORDO EM NAVEGAÇÃO"}</b></td></tr><tr class="at-th c"><td><b>Data</b></td><td><b>Tipo de Treinamento conforme anexo 3-C</b></td><td><b>Nome do Instrutor</b></td><td><b>Habilitação do Instrutor</b></td><td><b>Número da CHA ou documento comprobatório de habilitação do Instrutor</b></td></tr>`;
const totRow=ph=>`<tr><td colspan="2" class="at-tot">DURAÇÃO DO TREINAMENTO ${ph==="teo"?"TEÓRICO<br>(mínimo de 2h)":"PRÁTICO<br>(mínimo de 4h)"}</td><td class="c"><b>${dur(tot(ph))}</b></td><td colspan="3" class="at-ass">Assinatura do(s) Instrutor(es):</td></tr>`;
const assRow=`<tr><td colspan="5" class="c at-ass2"><b>Assinatura do(s) Instrutor(es):</b></td></tr>`;
const NM=`<div class="at-nm"><b>${cfg.norma}</b></div>`,pg=t=>`<div class="pg">- ${t} -</div>`;
const etnBox=`<div class="at-box">
<p>Atesto, para os devidos fins, que o(a) Sr.(a.) ${v(U(a.nome),110)}, CPF nº ${v(h(a.cpf),34)}${is211?`, cumpriu ${cap(horas(),"(mínimo de seis horas)",14)} horas de treinamento teórico e prático em<br>embarcação de esporte e/ou recreio junto à ${cap(U(etn.nome),"(nome do estabelecimento de treinamento náutico)",78)}`:` cumpriu o treinamento prático em moto aquática junto à ${cap(U(etn.nome),"(nome do estabelecimento de treinamento náutico)",150)}`}</p>
<p>ou tendo o(a) Sr.(a.) ${cap("","(nome da pessoa física cadastrada na CP/DL/AG)",85)} como instrutor(a).</p>
<p>Nome ${cap(U(res.nome),"(responsável pelo estabelecimento de treinamento náutico ou pessoa física cadastrados na CP/DL/AG)",158)}</p>
<p>Identidade nº: ${v(U(res.identidade),40)}, Órgão emissor: ${v(U(res.orgao),34)}, Data de emissão: ${v(fmt(res.emissao),28)}, CPF: ${v(h(res.cpf),36)}, Nº da CHA${is211?"/CIR <small>(se Amador/Aquaviário)</small>":" <small>(se Amador)</small>"}: ${v(U(res.cha),44)}</p>
<p style="margin-top:3mm">Assinatura do responsável/pessoa física: ${v("",96)}.</p>
<p class="at-obs">OBS: A apresentação de informações inverídicas poderá acarretar no cancelamento da inscrição do candidato, sujeitando, ainda, o responsável do Estabelecimento de Treinamento Náutico, o Coordenador Técnico de Ensino e o Instrutor, às sanções administrativas, cíveis ou penais previstas em Lei.</p></div>`;
const alunoBox=`<div class="at-box at-al">
<p>Atesto, para os devidos fins, que cumpri o treinamento náutico para ${is211?"Arrais Amador":"Motonauta"}, conforme plano de treinamento do presente atestado, tendo o instrutor concluído o programa e o período descrito.</p>
<p style="margin-top:3mm">Nome: ${cap(U(a.nome),"(aluno)",160)}</p>
<p>Identidade nº: ${v(U(a.identidade),60)}, Órgão Emissor: ${v(U(a.orgao),55)}</p>
<p>Data de Emissão: ${v(fmt(a.emissaoId),55)}, CPF: ${v(h(a.cpf),60)}</p>
<p style="margin-top:2mm">Declaro${is211?"":","} ainda, estar ciente de que a falsidade da presente declaração por parte do responsável pelo estabelecimento de treinamento, pelo instrutor e por mim pode implicar na sanção penal prevista no Art. 299 do Código Penal, conforme transcrição abaixo:</p>
<p class="at-art">“Art. 299 – Omitir, em documento público ou particular, declaração que nele deveria constar, ou nele inserir ou fazer inserir declaração falsa ou diversa da que deveria ser escrita, com o fim de prejudicar direito, criar obrigação ou alterar a verdade sobre o fato juridicamente relevante.”</p>
<p class="at-art">“Pena: reclusão de 1 (um) a 5 (cinco) anos e multa, se o documento é público${is211?"":","} e reclusão de 1 (um) a 3 (três) anos, se o documento é particular.”</p>
<p style="margin-top:5mm">Assinatura do Aluno/Candidato: ${v("",110)}.</p>
<p class="at-small">(A apresentação de informações inverídicas poderá acarretar no cancelamento da inscrição sujeitando, ainda, o responsável às sanções administrativas, cíveis ou penais previstas em Lei.)</p></div>
<div class="at-data">Data de Emissão: ${emis()}<div class="at-dcap"><span style="width:40mm">(local)</span><span style="width:16mm">(dia)</span><span style="width:30mm">(mês)</span><span style="width:20mm">(ano)</span></div></div>`;
let html;
if(is211){
 html=`<div class="page at">${NM}<div class="c" style="margin-top:9mm"><b>ANEXO 5-E</b></div><div class="c" style="margin-top:2mm"><b>ATESTADO DE TREINAMENTO PARA ARRAIS-AMADOR</b></div><div style="margin-top:4mm">Campo de Preenchimento do Estabelecimento de Treinamento Náutico</div>${etnBox}
<table class="at-tb" style="margin-top:9mm">${cg}${cab("teo")}${linhas("teo",0,5)}</table>${pg("5-E-1")}</div>
<div class="page at">${NM}<table class="at-tb" style="margin-top:3mm">${cg}${linhas("teo",5,99)}${totRow("teo")}</table>
<table class="at-tb" style="margin-top:9mm">${cg}${cab("pra")}${linhas("pra",0,99)}${totRow("pra")}</table>${pg("5-E-2")}</div>
<div class="page at">${NM}<div style="margin-top:6mm">Campo de Preenchimento do Aluno</div>${alunoBox}
<div class="at-obs2"><div><span>Obs.:</span><ol><li>O Atestado de Treinamento de Arrais Amador possui abrangência nacional e validade de 02 anos a partir da data de sua emissão.</li><li>A inscrição para o exame de Arrais-Amador estará condicionada a apresentação deste atestado.</li><li>Para o cômputo total das aulas práticas poderão ser aceitos mais de um atestado de treinamento para Arrais Amador desde que o tempo de treinamento não seja inferior a uma hora.</li><li>Este documento deverá ser impresso frente e verso e não poderá ser alterado ou rediagramado, devendo seguir este original.</li></ol></div><p>5. Os atestados de treinamento náutico deverão ser emitidos em até 30 dias corridos a partir da data de realização do último treinamento náutico.</p></div>${pg("5-E-3")}</div>`;
}else{
 html=`<div class="page at">${NM}<div class="c" style="margin-top:9mm"><b>ANEXO 3-B</b></div><div class="c" style="margin-top:4mm"><b>ATESTADO DE TREINAMENTO NÁUTICO PARA MOTONAUTA</b></div><div style="margin-top:1mm">Campo de Preenchimento do Estabelecimento de Treinamento Náutico</div>${etnBox}
<table class="at-tb at-mt">${cg}${cab("teo")}${linhas("teo",0,99)}</table>${pg("3-D-1")}</div>
<div class="page at">${NM}<table class="at-tb at-mt" style="margin-top:3mm">${cg}${assRow}</table>
<table class="at-tb at-mt" style="margin-top:8mm">${cg}${cab("pra")}${linhas("pra",0,99)}${assRow}</table>
<div style="margin-top:6mm;font-size:11pt">Campo de Preenchimento do Aluno</div>${alunoBox}
<div class="at-obs3"><p>Observações:</p><p>1 - O Atestado de Treinamento de Motonauta possui abrangência nacional e validade de dois anos a partir da data de sua emissão.</p><p>2 - A inscrição para o exame de Motonauta estará condicionada à apresentação deste atestado.</p><p>3 - Este documento deverá ser impresso frente e verso e não poderá ser alterado ou rediagramado, devendo seguir este original.</p><p>4 - Os atestados de treinamento náutico deverão ser emitidos em até 30 dias corridos a partir da data de realização do último treinamento náutico.</p></div>${pg("3-D-2")}</div>`;
}
document.querySelector("#sheet").innerHTML=html;
document.querySelector("#app").style.display="none";
document.querySelector("header").style.display="none";
document.querySelector("#view").style.display="block";
scrollTo(0,0)}
function treClick(e){const b=e.target.closest("button");if(!b)return;if(b.dataset.rep){treRepetir(b.closest("table"),b.dataset.rep,true);return}if(b.hasAttribute("data-tre-export")){collectTre(e.currentTarget.id==="tre211"?"211":"212");treSave();const blob=new Blob([JSON.stringify(TRE,null,2)],{type:"application/json;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="sidmar_backup_atestados_treinamento.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);return}if(b.hasAttribute("data-tre-import")){const input=document.createElement("input");input.type="file";input.accept=".json,application/json";input.onchange=async()=>{const f=input.files[0];if(!f)return;try{const obj=JSON.parse(await f.text());if(!obj||!obj.etn||!obj.responsavel||!obj.registros)throw new Error("Formato inválido");TRE={...TRE_DEFAULT,...obj};treSave();renderTre(e.currentTarget.id==="tre211"?"211":"212");alert("Backup dos atestados importado.")}catch(err){alert("Não foi possível importar: arquivo inválido ou incompatível.")}};input.click();return}const kind=b.dataset.treSave||b.dataset.trePrint;if(b.dataset.treAddInstructor!==undefined){const root=e.currentTarget,n=root.querySelector("#treNewInstrutor"),hab=root.querySelector("#treNewHab"),doc=root.querySelector("#treNewDoc");if(!n.value.trim()){alert("Informe o nome do instrutor.");return}TRE.instrutores.push({nome:n.value.trim(),habilitacao:hab.value.trim(),documento:doc.value.trim()});treSave();renderTre(root.id==="tre211"?"211":"212");return}if(kind){collectTre(kind);if(b.dataset.treSave){treSave();toast("Registro de treinamento salvo.");renderTre(kind)}else{const cfg=TRE_CFG[kind],t=treMinutes(kind,"teo"),p=treMinutes(kind,"pra");if(t<cfg.minT||p<cfg.minP){if(!confirm(`A carga horária registrada está abaixo do mínimo (${t}/${cfg.minT} min teóricos e ${p}/${cfg.minP} min práticos). Deseja gerar uma pré-visualização para conferência?`))return}trePrint(kind)}return}}
function treRepetir(table,col,sobrescrever,valor){if(!table)return;const rows=[...table.querySelectorAll("tbody tr")];const v=valor!==undefined?valor:(rows[0]?.querySelector(`[data-col="${col}"]`)?.value||"");if(!v)return;rows.forEach((tr,i)=>{if(valor===undefined&&i===0)return;const inp=tr.querySelector(`[data-col="${col}"]`);if(!inp||inp.value===v)return;if(!sobrescrever&&inp.value&&inp.dataset.auto!=="1")return;inp.value=v;inp.dataset.auto=sobrescrever?"":"1";inp.dispatchEvent(new Event("change",{bubbles:true}))})}
function treChange(e){const el=e.target;if(el.matches("[data-col]")&&e.isTrusted)el.dataset.auto="";if(el.matches("[data-col]")&&e.isTrusted&&["data","tipo","duracao","instrutor"].includes(el.dataset.col)){const tr=el.closest("tr");const dataOk=el.dataset.col!=="data"||(+el.value.slice(0,4)>=1990);if(tr&&tr.dataset.index==="0"&&el.value&&dataOk){const table=el.closest("table");treRepetir(table,el.dataset.col,false);if(el.dataset.col==="data"&&tr.dataset.treRow==="teo"){const outra=e.currentTarget.querySelector('tr[data-tre-row="pra"]')?.closest("table");treRepetir(outra,"data",false,el.value)}}}if(el.matches("[data-tre-field]")){const [o,k]=el.dataset.treField.split(".");TRE[o][k]=el.value;treSave()}if(el.matches('[data-col="instrutor"]')){const ins=TRE.instrutores.find(x=>x.nome.trim().toLowerCase()===el.value.trim().toLowerCase());if(ins){const tr=el.closest("tr");tr.querySelector('[data-col="habilitacao"]').value=ins.habilitacao||"";tr.querySelector('[data-col="documento"]').value=ins.documento||""}}if(el.matches("[data-col], [data-student], #treStudent, [data-tre-issue], [data-tre-observacoes]")){const kind=e.currentTarget.id==="tre211"?"211":"212";collectTre(kind);treSave();const cfg=TRE_CFG[kind],t=treMinutes(kind,"teo"),p=treMinutes(kind,"pra"),boxes=e.currentTarget.querySelectorAll(".training-status");[[t,cfg.minT,"Total teórico registrado"],[p,cfg.minP,"Total prático registrado"],[p,cfg.minP,"Total prático registrado"]].slice(0,2).forEach((x,i)=>{const b=boxes[i];if(b){b.classList.toggle("ok",x[0]>=x[1]);b.classList.toggle("bad",x[0]<x[1]);b.innerHTML=`${x[2]}: <b>${x[0]} min (${(x[0]/60).toFixed(2)} h)</b> · mínimo: ${x[1]} min`}})}}
["tre211","tre212"].forEach(id=>{const el=document.getElementById(id);el.addEventListener("click",treClick);el.addEventListener("change",treChange)});

/* ---------- lista de clientes ---------- */
function renderList(){
 const bk=SIDLS.getItem(BKK),und=SIDLS.getItem(UNDO),nq=norm(busca),dq=dig(busca);
 const first=c=>norm(c.p.nome).split(/\s+/)[0]||"";
 const pesquisando=!!busca.trim()||!!letra;
 const corresponde=c=>{
  if(letra&&first(c).charAt(0)!==letra.toUpperCase())return false;
  if(!busca.trim())return true;
  const p=c.p||{};
  const texto=norm(Object.values(p).filter(v=>v!==null&&v!==undefined).join(" "));
  const numeros=dig(Object.values(p).filter(v=>v!==null&&v!==undefined).join(" "));
  return texto.includes(nq)||(dq.length>=3&&numeros.includes(dq));
 };
 const L=pesquisando?DB.clients.filter(corresponde).sort(cmp):[];
 const porPagina=25,totalPaginas=Math.ceil(L.length/porPagina),inicio=paginaClientes*porPagina,visiveis=L.slice(inicio,inicio+porPagina);
 const inic=new Set(DB.clients.map(c=>first(c).charAt(0).toUpperCase()));
 const estado=!pesquisando?'<div class="search-empty"><b>Pesquise para localizar um cliente</b><p>Digite pelo menos parte do nome, CPF/CNPJ, telefone, e-mail ou outro dado cadastrado. A lista completa não será exibida automaticamente.</p></div>':(L.length?`<div class="mut">Exibindo ${inicio+1}–${Math.min(inicio+porPagina,L.length)} de ${L.length} resultado(s) · ${DB.clients.length} cadastro(s) no total${letra?` · inicial “${letra}”`:""}</div>`:'<div class="search-empty"><b>Nenhum cliente encontrado</b><p>Confira os dados digitados ou tente pesquisar por outra informação.</p></div>');
 $("#cli").innerHTML=`${bk?"":'<div class="warn">Nenhum backup foi exportado ainda. Use “Exportar backup (CSV)” para guardar uma cópia dos clientes no seu computador.</div>'}<div id="leg"></div>
 <div class="tools"><button class="p" id="bNovo">+ Novo cliente</button><button id="bExp">Exportar backup (CSV)</button><button id="bImp">Importar backup (CSV)</button>${und?'<button id="bUndo">Desfazer última operação</button>':""}<span class="sp"></span><span class="mut">${bk?"Último backup: "+fdt(bk):""}</span></div>
 <div class="card"><label>Buscar cliente por nome, CPF/CNPJ ou outros dados<input id="qb" value="${h(busca)}" placeholder="Digite para localizar…" autocomplete="off"></label>
 <div class="az"><button data-l=""${letra?'':' class="on"'}>Limpar filtro</button>${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(x=>`<button data-l="${x}"${inic.has(x)?"":" disabled"}${letra==x.toLowerCase()?' class="on"':""}>${x}</button>`).join("")}</div>
 ${estado}</div>
 ${pesquisando&&L.length?`<table class="lst"><thead><tr><th>Nome</th><th>CPF/CNPJ</th><th>Telefone</th><th>Cidade</th><th>Atualizado</th><th></th></tr></thead><tbody>${visiveis.map(c=>`<tr><td><b>${h(c.p.nome)}</b></td><td>${h(c.p.cpf)}</td><td>${h(c.p.tel||c.p.cel)}</td><td>${h(c.p.cidade)}</td><td>${fdt(c.atualizado)}</td><td class="ac"><button class="p" data-a="atd" data-id="${c.id}">Atendimento</button><button data-a="ed" data-id="${c.id}">Editar</button><button class="dg" data-a="del" data-id="${c.id}">Excluir</button></td></tr>`).join("")}</tbody></table>${totalPaginas>1?`<div class="tools"><button id="cliPrev" ${paginaClientes===0?'disabled':''}>← Anterior</button><span class="mut">Página ${paginaClientes+1} de ${totalPaginas}</span><button id="cliNext" ${paginaClientes>=totalPaginas-1?'disabled':''}>Próxima →</button></div>`:""}`:""}`;
 legado()}
$("#cli").addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.l!==undefined&&b.closest(".az")){letra=b.dataset.l.toLowerCase();paginaClientes=0;renderList();return}
 if(b.id=="cliPrev"){paginaClientes=Math.max(0,paginaClientes-1);renderList();return}if(b.id=="cliNext"){paginaClientes++;renderList();return}
 if(b.id=="bNovo")return abrirCad(null);if(b.id=="bExp")return exportar();if(b.id=="bImp")return $("#fImp").click();
 if(b.id=="bUndo")return desfazer();if(b.id=="bLeg")return migrar();
 const id=b.dataset.id;if(b.dataset.a=="atd"){cid=id;go("atd")}if(b.dataset.a=="ed")abrirCad(id);
 if(b.dataset.a=="del"){const c=DB.clients.find(x=>x.id==id);const r=await modal("Excluir cliente",`<p>Excluir <b>${h(c.p.nome)}</b>? O cadastro e os dados de atendimento dele serão removidos.</p><p class="mut">Um ponto de restauração será criado e você poderá usar “Desfazer última operação”.</p>`,[["Excluir","dgb"],["Cancelar"]]);if(r.b!=0)return;if(!snap("exclusão de "+c.p.nome)&&!confirm("Não foi possível criar o ponto de restauração. Excluir mesmo assim?"))return;commit({...DB,clients:DB.clients.filter(x=>x.id!=id)});if(cid==id)cid=null;renderList();toast("Cliente excluído")}});
$("#cli").addEventListener("input",e=>{if(e.target.id=="qb"){busca=e.target.value;paginaClientes=0;const p=e.target.selectionStart;renderList();const q=$("#qb");q.focus();q.setSelectionRange(p,p)}});
/* ---------- cadastro ---------- */
function abrirCad(id){editId=id;const c=id?DB.clients.find(x=>x.id==id):null;const p=c?c.p:NOVO;
 $("#cad").innerHTML=`<h2 style="color:var(--n)">${c?"Editar cliente":"Novo cliente"}</h2><div id="cadForm">${formHTML(PG,k=>p[k])}</div><div class="tools"><button class="p" id="sv">Salvar</button><button id="svA">Salvar e iniciar atendimento</button><button id="cn">Cancelar</button></div>`;go("cad")}
$("#cad").addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;if(b.id=="cn")return go("cli");if(b.id=="sv"||b.id=="svA"){const c=await salvarCad();if(c){if(b.id=="svA"){cid=c.id;go("atd")}else{go("cli");toast("Cliente salvo")}}}});
async function salvarCad(){const p=allv($("#cadForm"));if(!String(p.nome||"").trim()){alert("Informe o nome do cliente.");return null}
 let c=editId?DB.clients.find(x=>x.id==editId):null;const d=dupIn(DB.clients,p,c&&c.id);
 if(d){const r=await modal("Possível cadastro duplicado",`<p>Já existe um cliente com o mesmo <b>${d[1]}</b>:</p><p><b>${h(d[0].p.nome)}</b> — CPF/CNPJ ${h(d[0].p.cpf||"—")}, tel. ${h(d[0].p.tel||d[0].p.cel||"—")}</p>`,[["Abrir o cadastro existente","p"],["Salvar mesmo assim"],["Voltar e corrigir"]]);if(r.b==0){abrirCad(d[0].id);return null}if(r.b!=1)return null}
 const t=now();if(c){c.p={...c.p,...p};c.atualizado=t}else{c={id:uid(),criado:t,atualizado:t,p,s:{"212":{},"211":{}}};DB.clients.push(c)}
 return save()?c:null}
/* ---------- empresa, representantes legais e procuração ---------- */
const REPKEY="sidmar_empresa_representantes_v2";
let REPDB={empresa:{razao:"",fantasia:"",cnpj:"",endereco:"",numero:"",bairro:"",cidade:"",uf:"",cep:""},representantes:[]};
function normalizarREP(obj){
 const base={empresa:{razao:"",fantasia:"",cnpj:"",endereco:"",numero:"",bairro:"",cidade:"",uf:"",cep:""},representantes:[]};
 if(!obj||typeof obj!=="object")return base;
 base.empresa={...base.empresa,...(obj.empresa||{})};
 // Compatibilidade com versões anteriores: endereco completo pode já conter o número.
 base.representantes=Array.isArray(obj.representantes)?obj.representantes.filter(r=>r&&typeof r==="object").map(r=>({...r,id:r.id||uid(),nome:String(r.nome||""),cpf:String(r.cpf||""),ativo:r.ativo!==false,cargo:String(r.cargo||"Representante legal")})):[];
 return base;
}
try{const salvo=SIDLS.getItem(REPKEY);if(salvo)REPDB=normalizarREP(JSON.parse(salvo))}catch(e){console.error("SIDMAR: falha ao carregar representantes",e)}
function saveRep(){
 try{
  const json=JSON.stringify(REPDB);
  SIDLS.setItem(REPKEY,json);
  const teste=SIDLS.getItem(REPKEY);
  if(teste!==json)throw new Error("A gravação não foi confirmada pelo navegador");
  return true;
 }catch(e){console.error("SIDMAR: falha ao salvar empresa/representantes",e);alert("O navegador não confirmou o armazenamento dos dados da empresa e dos representantes. Não feche esta página; tente Exportar backup e verifique se o navegador permite armazenamento para este site. Detalhe: "+(e.message||e));return false}
}
function exportarRep(){if(!saveRep())return;const blob=new Blob([JSON.stringify(REPDB,null,2)],{type:"application/json;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="sidmar_empresa_representantes_backup.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);toast("Backup da empresa e representantes exportado")}
$("#fRepImp").addEventListener("change",async ev=>{const f=ev.target.files[0];ev.target.value="";if(!f)return;try{const obj=normalizarREP(JSON.parse(await f.text()));if(!confirm("Substituir o cadastro atual da empresa e representantes pelo conteúdo deste backup?"))return;const anterior=REPDB;REPDB=obj;if(saveRep())toast("Backup da empresa e representantes restaurado");else REPDB=anterior}catch(e){alert("Não foi possível importar o backup. Verifique se é um arquivo JSON exportado pelo SIDMAR.")}});
function renderRepresentanteLegal(){
 const e=REPDB.empresa;
 const field=(k,label,wide=false)=>`<label class="${wide?'wide':''}">${label}<input type="text" data-empresa="${k}" value="${h(e[k]||"")}" autocomplete="off"></label>`;
 const reps=REPDB.representantes.map((r,i)=>`<div class="rep-card" data-rep="${i}"><div class="rep-card-head"><b>Representante ${i+1}</b>${REPDB.representantes.length>1?`<button type="button" class="dg" data-rep-del="${i}">Excluir</button>`:""}</div><div class="rep-form-grid"><label>Nome completo<input type="text" data-rep-field="nome" value="${h(r.nome)}" autocomplete="name"></label><label>CPF<input type="text" data-rep-field="cpf" value="${h(r.cpf)}" inputmode="numeric" autocomplete="off"></label></div></div>`).join("");
 $("#rep").innerHTML=`<div class="card"><h2 style="color:var(--n)">Cadastro da Empresa e dos Representantes Legais</h2><p class="mut">Cadastre os dados da empresa e, em seguida, um ou mais representantes legais. As informações ficam salvas no sistema da escola.</p><h3>Dados da empresa</h3><div class="rep-form-grid">${field("razao","Nome / Razão Social")}${field("fantasia","Nome de Fantasia")}${field("cnpj","CNPJ")}${field("endereco","Endereço",true)}${field("numero","Nº")}${field("bairro","Bairro")}${field("cidade","Cidade")}${field("uf","Estado (UF)")}${field("cep","CEP")}</div><div class="rep-section-title"><h3>Representantes legais</h3><button type="button" id="repAdd">+ Adicionar representante</button></div><div id="repRows">${reps||'<p class="mut" id="repEmpty">Nenhum representante cadastrado. Clique em “Adicionar representante”.</p>'}</div><div class="tools"><button type="button" class="p" id="repSave">Salvar cadastro</button><button type="button" id="repExport">Exportar backup</button><button type="button" id="repImport">Importar backup</button><button type="button" id="repBack">Voltar para Clientes</button></div><p class="mut" id="repStatus">${REPDB.representantes.length} representante(s) cadastrado(s).</p></div>`;
}
function coletarRepresentantes(){
 const empresa={};$("#rep").querySelectorAll("[data-empresa]").forEach(el=>empresa[el.dataset.empresa]=el.value.trim());
 const representantes=[...$("#rep").querySelectorAll(".rep-card")].map(card=>({id:REPDB.representantes[Number(card.dataset.rep)]?.id||uid(),nome:card.querySelector('[data-rep-field="nome"]').value.trim(),cpf:card.querySelector('[data-rep-field="cpf"]').value.trim(),cargo:"Representante legal",ativo:true})).filter(r=>r.nome||r.cpf);
 return {empresa,representantes};
}
$("#rep").addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.id==="repAdd"){const dados=coletarRepresentantes();REPDB.empresa=dados.empresa;REPDB.representantes=dados.representantes;REPDB.representantes.push({id:uid(),nome:"",cpf:"",cargo:"Representante legal",ativo:true});renderRepresentanteLegal();return;}
 if(b.hasAttribute("data-rep-del")){const dados=coletarRepresentantes();const i=Number(b.dataset.repDel);dados.representantes.splice(i,1);REPDB.empresa=dados.empresa;REPDB.representantes=dados.representantes;renderRepresentanteLegal();return;}
 if(b.id==="repSave"){
  const dados=coletarRepresentantes();if(!dados.empresa.razao){alert("Informe o Nome / Razão Social da empresa.");return;}
  if(!dados.empresa.cnpj){alert("Informe o CNPJ da empresa.");return;}
  if(!dados.representantes.length||dados.representantes.some(r=>!r.nome||!r.cpf)){alert("Informe o Nome Completo e o CPF de cada representante cadastrado. Exclua linhas que não serão utilizadas.");return;}
  const anterior=REPDB;REPDB=dados;if(saveRep()){toast("Empresa e representantes legais salvos com sucesso.");$("#repStatus").textContent=`Cadastro salvo: ${REPDB.representantes.length} representante(s).`; }else REPDB=anterior;
  return;
 }
 if(b.id==="repExport")return exportarRep();
 if(b.id==="repImport")return $("#fRepImp").click();
 if(b.id==="repBack")return go("cli");
});
function gerenciarRepresentantes(){go("rep");}
async function procuraçãoHTML(){
 const c=cur();if(!c)return "";
 const e=REPDB.empresa,rs=REPDB.representantes.filter(r=>r.ativo!==false&&r.nome&&r.cpf);
 if(!e.razao||!e.cnpj||!rs.length){
  const r=await modal("Cadastro da empresa e representantes",`<p>Para gerar a procuração, é necessário ter os dados da empresa e pelo menos um representante com nome e CPF cadastrados na seção <b>Representante Legal</b>.</p><p class="mut">O SIDMAR utilizará diretamente esses dados, sem pedir que você cadastre as mesmas pessoas novamente.</p>`,[["Abrir Representante Legal","p"],["Cancelar"]]);
  if(r.b===0)gerenciarRepresentantes();
  return "";
 }
 const lista=rs.map((r,i)=>`<label class="cb2" style="padding:7px 9px;border:1px solid #dce5ec;border-radius:5px"><input type="checkbox" data-proc-rep="${i}" checked><span><b>${h(r.nome)}</b><br><span class="mut">CPF: ${h(r.cpf)}</span></span></label>`).join("");
 const resumo=`<div style="background:#f3f7fa;border:1px solid #dce5ec;border-radius:6px;padding:10px;margin-bottom:12px"><b>Empresa:</b> ${h(e.razao)}<br><b>CNPJ:</b> ${h(e.cnpj)}<br><span class="mut">Os dados da empresa serão inseridos automaticamente na procuração.</span></div>`;
 const escolha=await modal("Selecionar representantes da procuração",`${resumo}<p>Marque uma ou mais pessoas que deverão constar nesta procuração:</p><div>${lista}</div><p class="mut" style="margin-top:8px">Os nomes e CPFs são carregados do cadastro Representante Legal. Para alterar os dados, feche esta janela e edite o cadastro central.</p>`,[["Gerar procuração","p"],["Editar cadastro"],["Cancelar"]],m=>[...m.querySelectorAll("[data-proc-rep]:checked")].map(x=>Number(x.dataset.procRep)));
 if(escolha.b===1){gerenciarRepresentantes();return ""}
 if(escolha.b!==0)return "";
 const escolhidos=[...new Set(escolha.v||[])].map(i=>rs[i]).filter(Boolean);
 if(!escolhidos.length){alert("Selecione pelo menos um representante para incluir na procuração.");return ""}
 const representanteHTML=r=>`<p style="margin:0.8mm 0;line-height:1.18;break-inside:avoid;page-break-inside:avoid">${h(r.nome)}${r.cargo?" — "+h(r.cargo):""} · CPF: ${h(r.cpf)}${r.rg?" · RG: "+h(r.rg):""}${r.orgao?" · "+h(r.orgao):""}</p>`;
 const enderecoOutorgante=`${h(c.p.rua||"")}${c.p.num?", nº "+h(c.p.num):""}${c.p.bairro?", "+h(c.p.bairro):""}${c.p.cidade?", "+h(c.p.cidade):""}${c.p.uf?" - "+h(c.p.uf):""}${c.p.cep?", CEP "+h(c.p.cep):""}`;
 const enderecoEmpresa=`${h(e.endereco||"")}${e.numero?", nº "+h(e.numero):""}${e.bairro?", "+h(e.bairro):""}${e.cidade?", "+h(e.cidade):""}${e.uf?" - "+h(e.uf):""}${e.cep?", CEP "+h(e.cep):""}`;
 const abertura=`<p style="margin:0 0 2.5mm;text-align:justify">Pelo presente instrumento particular, <b>${h(c.p.nome)}</b>, inscrito(a) no CPF/CNPJ nº <b>${h(c.p.cpf)}</b>, identidade nº ${h(c.p.ident||"")}, residente à ${enderecoOutorgante}, nomeia e constitui como seu(sua) procurador(a) a empresa <b>${h(e.razao)}</b>, inscrita no CNPJ nº <b>${h(e.cnpj)}</b>, com endereço em ${enderecoEmpresa}, sendo representada por:</p>`;
 const poderes=`<p style="margin:3mm 0 1.5mm;text-align:justify">À qual confere poderes específicos e expressos para o fim especial de representá-lo(a) junto à Marinha do Brasil, suas Capitanias dos Portos, Delegacias e Agências, para tratar de assuntos relacionados a processo administrativo náutico, podendo para tanto:</p>
 <ul style="margin:1mm 0 2mm;padding-left:7mm;line-height:1.2">
 <li>Protocolar, requerer, acompanhar e retirar processos administrativos;</li>
 <li>Assinar requerimentos, formulários, declarações, termos e anexos;</li>
 <li>Apresentar defesa, recurso administrativo, impugnação e demais manifestações;</li>
 <li>Cumprir exigências, juntar e retirar documentos;</li>
 <li>Receber notificações e dar ciência;</li>
 <li>Solicitar inscrição, transferência, regularização, alteração ou cancelamento de registro de embarcações, motores ou habilitações;</li>
 <li>Solicitar restituição ou estorno de valores pagos mediante Guia de Recolhimento da União (GRU), quando cabível;</li>
 <li>Praticar todos os atos necessários ao fiel cumprimento do presente mandato, limitados ao objeto do respectivo processo administrativo.</li>
 </ul>
 <p style="margin:2mm 0;text-align:justify">É expressamente vedado à OUTORGADA substabelecer, no todo ou em parte, os poderes ora conferidos, permanecendo o exercício do mandato restrito à mandatária indicada.</p>
 <p style="margin:2mm 0;text-align:justify">A presente procuração vigorará até a decisão final de deferimento do processo administrativo pela Marinha do Brasil, extinguindo-se automaticamente na data da publicação, ciência ou emissão do ato administrativo que formalize o respectivo deferimento.</p>
 <p style="margin:2mm 0;text-align:justify">Declara o(a) outorgante, sob as penas da lei, que as informações prestadas são verdadeiras.</p>
 <p style="margin-top:5mm;text-align:right">${h(c.p.cidade||e.cidade)} - ${h(c.p.uf||e.uf)}, ${new Date().toLocaleDateString("pt-BR")}.</p>
 <div style="margin-top:10mm;text-align:center;break-inside:avoid;page-break-inside:avoid"><div style="border-top:1px solid #000;width:70%;margin:auto;padding-top:2mm"><b>${h(c.p.nome)}</b><br>CPF/CNPJ: ${h(c.p.cpf)}</div></div>`;
 const grupos=[];
 for(let i=0;i<escolhidos.length;i+=10)grupos.push(escolhidos.slice(i,i+10));
 const paginas=grupos.map((grupo,i)=>{
  const continuacao=i>0;
  const cabecalho=`<div style="text-align:center;font-weight:bold;font-size:12pt;line-height:1.2;margin-bottom:5mm">${h(e.razao.toUpperCase())}</div>
  <h2 style="text-align:center;font-size:13pt;line-height:1.2;margin:0 0 5mm">${continuacao?"INSTRUMENTO PARTICULAR DE PROCURAÇÃO – CONTINUAÇÃO":"INSTRUMENTO PARTICULAR DE PROCURAÇÃO"}</h2>`;
  const introducao=continuacao?"":abertura;
  const fim=i===grupos.length-1?poderes:"";
  return `<div class="page m11 nu proc-page" style="font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;line-height:1.2;padding:12mm 18mm;min-height:297mm;break-after:${i===grupos.length-1?"auto":"page"};page-break-after:${i===grupos.length-1?"auto":"always"}">
  ${cabecalho}${introducao}${grupo.map(representanteHTML).join("")}${fim}
  </div>`;
 });
 return paginas.join("");
}

// Abre a procuração na mesma área de visualização usada pelos demais documentos.
async function abrirProcuracao(){
 if(!flushSave())return;
 const html=await procuraçãoHTML();
 if(!html)return;
 $("#sheet").innerHTML=html;
 $("#app").style.display="none";
 document.querySelector("header").style.display="none";
 $("#view").style.display="block";
 scrollTo(0,0);
}

function renderAtd(){const c=cur(),S=SYS[sys].S;
  const opts=DB.clients.slice().sort(cmp).map(x=>`<option value="${x.id}"${c&&c.id==x.id?" selected":""}>${h(x.p.nome)}</option>`).join("");
  const actions=`<div class="atd-actions"><button type="button" data-x="clientes">← Voltar à Área de Clientes</button><button type="button" class="help-btn" data-x="ajuda">？ Modo de Uso</button><span class="mut">As alterações do atendimento são salvas automaticamente.</span></div>`;
  let t=`<div class="card"><label style="max-width:460px">Cliente do atendimento<select id="pick"><option value="">— selecione um cliente cadastrado —</option>${opts}</select></label>`;
  if(!c){$("#atd").innerHTML=actions+t+`<p class="mut">Selecione um cliente ou <button data-x="novo">cadastre um novo</button>.</p></div>`;return}
  ensureEquip(c,sys);
  const eqs=eqList(c,sys);
  if(eqs.length&&(!equipSel[sys]||!eqs.some(e=>e.id===equipSel[sys])))equipSel[sys]=eqs[0].id;
  const selected=activeEq(c,sys);
  const eqUI=`<div class="equip-box"><div class="equip-row">
   ${eqs.length?`<label>Equipamento deste atendimento<select id="equipPick">${eqs.map((e,i)=>`<option value="${h(e.id)}"${selected&&selected.id===e.id?" selected":""}>${h(eqLabel(sys,e,i))}</option>`).join("")}</select></label>`:`<div style="flex:1;min-width:220px"><b>Nenhum equipamento separado</b><div class="equip-note">Você pode continuar usando o formulário atual ou adicionar um equipamento para organizar os dados individualmente.</div></div>`}
   <button type="button" class="p" data-x="addEquip">+ Adicionar equipamento</button>
   ${selected?`<button type="button" class="dgb" data-x="delEquip">Remover equipamento</button>`:""}
  </div><p class="equip-note">Os dados pessoais pertencem ao proprietário. Cada equipamento mantém seus próprios dados e documentos.</p></div>`;
  const val={...PR.DEF,...S.DEF,...c.p,...activeData(c,sys)};
  $("#atd").innerHTML=actions+t+`<div class="who"><b>${h(c.p.nome)}</b><span class="mut">CPF/CNPJ ${h(c.p.cpf||"—")} · ${h(c.p.tel||c.p.cel||"sem telefone")}</span><button data-x="edit">Editar cadastro</button></div></div>
  ${eqUI}
  <div class="tabs">${Object.keys(SYS).map(k=>`<button data-sys="${k}"${k==sys?' class="on"':""}>${SYS[k].n}</button>`).join("")}</div>
  <div class="cols"><div class="sf">${formHTML([PR.F,...S.F.slice(3)],k=>val[k])}</div><aside><h2>Documentos</h2><p>Marque os que o cliente precisa.</p>${sys==="211"?`<div class="d"><label><b>Anexo 2-C — formato</b><select id="tieLayout"><option value="2"${tieLayout==="2"?" selected":""}>Modelo tradicional — duas páginas</option><option value="1"${tieLayout==="1"?" selected":""}>Modelo compacto — uma página</option></select></label></div>`:""}${S.DOCS.map(([id,n])=>`<div class="d"><label><input type="checkbox" value="${id}">${h(n)}</label><button data-open="${id}">Abrir</button></div>`).join("")}<div class="rep-tools"><button type="button" data-x="repManage">Empresa e representantes legais</button><button type="button" data-x="repExport">Exportar backup da empresa</button><button type="button" data-x="repImport">Importar backup da empresa</button><button type="button" class="p" data-x="procuracao">Abrir procuração</button></div><button class="p full" data-x="gerar">Gerar selecionados</button></aside></div>`}
$("#atd").addEventListener("change",e=>{if(e.target.id=="pick"){flushSave();cid=e.target.value||null;renderAtd();return}if(e.target.id=="equipPick"){flushSave();equipSel[sys]=e.target.value||null;renderAtd();return}if(e.target.id=="tieLayout"){tieLayout=e.target.value||"2"}});
$("#atd").addEventListener("input",e=>{if(!e.target.closest(".sf"))return;const c=cur(),p=kv(e.target);if(!c||!p)return;const q=activeEq(c,sys);if(PRK.has(p[0]))c.p[p[0]]=p[1];else if(q)(q.data=q.data||{})[p[0]]=p[1];else(c.s[sys]=c.s[sys]||{})[p[0]]=p[1];c.atualizado=now();clearTimeout(tm);tm=setTimeout(save,250)});
$("#atd").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.sys){flushSave();sys=b.dataset.sys;renderAtd()}
 if(b.dataset.x=="clientes"){if(flushSave()){go("cli");toast("Atendimento salvo. Retornando à área de clientes.")}return}
 if(b.dataset.x=="ajuda"){mostrarModoUso();return}
 if(b.dataset.x=="addEquip"){addEquipment();return}if(b.dataset.x=="delEquip"){removeEquipment();return}
 if(b.dataset.x=="repManage"){gerenciarRepresentantes();return}if(b.dataset.x=="repExport"){exportarRep();return}if(b.dataset.x=="repImport"){$("#fRepImp").click();return}if(b.dataset.x=="procuracao"){abrirProcuracao();return}
 if(b.dataset.x=="novo")abrirCad(null);if(b.dataset.x=="edit"){flushSave();abrirCad(cid)}if(b.dataset.open)mostra([b.dataset.open]);
 if(b.dataset.x=="gerar")mostra($$("#atd aside input:checked").map(i=>i.value))});
function mostra(sel){const c=cur();if(!c)return;if(!sel.length){alert("Marque ao menos um documento.");return}clearTimeout(tm);save();const S=SYS[sys].S;S.setD({...S.DEF,...c.p,...activeData(c,sys)});
 $("#sheet").innerHTML=S.DOCS.filter(d=>sel.includes(d[0])).map(d=>d[2]()).join("");$("#app").style.display="none";document.querySelector("header").style.display="none";$("#view").style.display="block";scrollTo(0,0)}
$("#sheet").addEventListener("click",e=>{const k=e.target.closest(".pr-ck,.pr-pk");if(!k)return;const on=k.textContent.replace(/\s/g,"")!=="";if(k.classList.contains("pr-pk"))k.innerHTML=on?"&nbsp;&nbsp;":"X";else k.textContent=on?"":"X"});
$("#volta").onclick=()=>{$("#view").style.display="none";$("#app").style.display="";document.querySelector("header").style.display=""};
/* ---------- exportação CSV ---------- */
const cols=()=>{const c=["id","criado_em","atualizado_em",...PK];Object.keys(SYS).forEach(s=>SYS[s].S.F.slice(3).forEach(g=>g[1].forEach(x=>c.push(SYS[s].S.pre+x[0]))));c.push("equip_212_json","equip_211_json");return c};
const gv=(c,k)=>{if(k=="id")return c.id;if(k=="criado_em")return c.criado;if(k=="atualizado_em")return c.atualizado;if(PK.has(k))return c.p[k];if(k=="equip_212_json"||k=="equip_211_json"){const s=k=="equip_212_json"?"212":"211";ensureEquip(c,s);return JSON.stringify(c.equip[s]||[])}const m=/^(m212|e211)\.(.+)$/.exec(k);return m?(c.s[m[1]=="m212"?"212":"211"]||{})[m[2]]:""};
const qc=v=>{v=String(v==null?"":v);if(/^[=+@]/.test(v))v="'"+v;return/[;"\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
function buildCSV(){const C=cols();return"\uFEFF"+[C.join(";"),...DB.clients.map(c=>C.map(k=>qc(gv(c,k))).join(";"))].join("\r\n")+"\r\n"}
function exportar(){if(!DB.clients.length&&!confirm("Não há clientes cadastrados. Exportar mesmo assim um arquivo vazio?"))return;const d=new Date(),p=n=>String(n).padStart(2,"0");
 const blob=new Blob([buildCSV()],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`clientes_backup_${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 try{SIDLS.setItem(BKK,now())}catch(e){}renderList();toast("Backup exportado ("+DB.clients.length+" clientes)")}
/* ---------- importação CSV ---------- */
function parseCSV(t){const first=t.split(/\r?\n/)[0]||"",cnt=c=>(first.match(new RegExp(c=="\t"?"\\t":"\\"+c,"g"))||[]).length,d=[";",",","\t"].map(c=>[cnt(c),c]).sort((a,b)=>b[0]-a[0])[0][1];
 const rows=[];let r=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==d){r.push(f);f=""}else if(c=="\n"||c=="\r"){if(c=="\r"&&t[i+1]=="\n")i++;r.push(f);f="";rows.push(r);r=[]}else f+=c}
 if(f!==""||r.length){r.push(f);rows.push(r)}return rows}
const un=v=>/^'[=+@]/.test(v)?v.slice(1):v;
function mk(head,r){const rec={p:{},s:{"212":{},"211":{}},equip:{}};head.forEach((k,i)=>{const v=un(String(r[i]==null?"":r[i])).trim();if(k=="id")rec.id=v;else if(k=="criado_em")rec.criado=v;else if(k=="atualizado_em")rec.atualizado=v;else if(PK.has(k))rec.p[k]=v;else if(k=="equip_212_json"||k=="equip_211_json"){const s=k=="equip_212_json"?"212":"211";try{rec.equip[s]=JSON.parse(v||"[]");if(!Array.isArray(rec.equip[s]))rec.equip[s]=[]}catch(e){rec.equip[s]=[]}}else{const m=/^(m212|e211)\.(.+)$/.exec(k);if(m)rec.s[m[1]=="m212"?"212":"211"][m[2]]=v}});return rec}
function difs(c,rec){const o=[],ck=(a,b,pre)=>Object.keys(b).forEach(k=>{const nv=String(b[k]==null?"":b[k]).trim();if(nv==="")return;if(String(a&&a[k]!=null?a[k]:"").trim()!==nv)o.push(pre+k)});ck(c.p,rec.p,"");["212","211"].forEach(s=>ck(c.s[s],rec.s[s],s+"."));["212","211"].forEach(s=>{if(Object.prototype.hasOwnProperty.call(rec.equip,s)&&JSON.stringify((c.equip&&c.equip[s])||[])!==JSON.stringify(rec.equip[s]||[]))o.push("equip_"+s)});return o}
function analisar(t){const rows=parseCSV(t).filter(r=>r.some(x=>String(x).trim()!==""));
 if(rows.length<2)return{erroGeral:"O arquivo está vazio ou não tem registros."};
 const head=rows[0].map(x=>String(x).replace(/^\uFEFF/,"").trim());if(!head.includes("nome"))return{erroGeral:"Este arquivo não parece um backup deste sistema (coluna “nome” ausente)."};
 const known=new Set(cols()),plan={total:rows.length-1,novos:[],dif:[],idem:0,erros:[],ign:[],desc:head.filter(x=>x&&!known.has(x))},pool=[...DB.clients];
 rows.slice(1).forEach((r,i)=>{const l=i+2,rec=mk(head,r),nome=rec.p.nome||"";
  if(r.length>head.length&&r.slice(head.length).some(x=>String(x).trim()!=="")){plan.erros.push({l,nome,m:"mais colunas do que o cabeçalho"});return}
  if(!nome){plan.erros.push({l,nome:"(sem nome)",m:"nome em branco"});return}
  let m=rec.id?pool.find(x=>x.id===rec.id):null,cr=m?"código":"";if(!m){const d=dupIn(pool,rec.p);if(d){m=d[0];cr=d[1]}}
  if(!m){if(!rec.id||pool.some(x=>x.id===rec.id))rec.id=uid();rec.criado=rec.criado||now();rec.atualizado=rec.atualizado||rec.criado;pool.push(rec);plan.novos.push(rec)}
  else if(!DB.clients.includes(m))plan.ign.push({l,nome,m:"duplicado dentro do próprio arquivo ("+cr+")"});
  else{const d=difs(m,rec);if(!d.length){plan.idem++;plan.ign.push({l,nome,m:"já cadastrado e idêntico ("+cr+")"})}else plan.dif.push({l,nome,c:m,rec,d,cr})}});
 return plan}
function aplicar(plan,upd){const nd=JSON.parse(JSON.stringify(DB));plan.novos.forEach(r=>nd.clients.push(JSON.parse(JSON.stringify(r))));let up=0;
 if(upd)plan.dif.forEach(x=>{const c=nd.clients.find(y=>y.id==x.c.id);if(!c)return;Object.entries(x.rec.p).forEach(([k,v])=>{if(String(v).trim()!=="")c.p[k]=v});["212","211"].forEach(s=>Object.entries(x.rec.s[s]).forEach(([k,v])=>{if(String(v).trim()!=="")(c.s[s]=c.s[s]||{})[k]=v;if(!Object.prototype.hasOwnProperty.call(x.rec.equip,s)&&c.equip&&c.equip[s]&&c.equip[s][0]){c.equip[s][0].data=c.equip[s][0].data||{};if(String(v).trim()!=="")c.equip[s][0].data[k]=v}}));["212","211"].forEach(s=>{if(Object.prototype.hasOwnProperty.call(x.rec.equip,s)){if(!c.equip)c.equip={};c.equip[s]=x.rec.equip[s]}});c.atualizado=now();up++});return{nd,up}}
$("#fImp").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const buf=await f.arrayBuffer();let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(_){t=new TextDecoder("windows-1252").decode(buf)}
 const plan=analisar(t.replace(/^\uFEFF/,""));if(plan.erroGeral){await modal("Importação não realizada",`<p>${h(plan.erroGeral)}</p><p class="mut">Nada foi alterado.</p>`,[["Fechar","p"]]);return}
 const lst=(a,fn,n)=>a.slice(0,n).map(fn).join("")+(a.length>n?`<li>… e mais ${a.length-n}</li>`:"");
 const corpo=`<p>Arquivo: <b>${h(f.name)}</b> · ${plan.total} linha(s) de dados. <b>Nada foi gravado ainda.</b></p><ul><li><b>${plan.novos.length}</b> cliente(s) novo(s) serão importados</li><li><b>${plan.idem}</b> já existem e são idênticos (ignorados)</li><li><b>${plan.dif.length}</b> já existem com dados diferentes</li><li><b>${plan.ign.length-plan.idem}</b> duplicados dentro do arquivo (ignorados)</li><li><b>${plan.erros.length}</b> linha(s) com erro (não serão importadas)</li></ul>
 ${plan.dif.length?`<label class="cb2"><input type="checkbox" id="optUpd"><span>Atualizar os ${plan.dif.length} cadastro(s) existentes com os dados do arquivo. Nada é apagado: campos em branco no arquivo não alteram o cadastro. <b>Sem marcar, eles serão ignorados.</b></span></label><details><summary>Ver diferenças</summary><ul>${lst(plan.dif,x=>`<li>${h(x.nome)} (por ${h(x.cr)}): ${h(x.d.slice(0,8).join(", "))}${x.d.length>8?"…":""}</li>`,30)}</ul></details>`:""}
 ${plan.erros.length?`<details><summary>Ver erros</summary><ul>${lst(plan.erros,x=>`<li>linha ${x.l}: ${h(x.nome)} — ${h(x.m)}</li>`,20)}</ul></details>`:""}${plan.desc.length?`<p class="mut">Colunas desconhecidas ignoradas: ${h(plan.desc.slice(0,6).join(", "))}</p>`:""}
 <p class="mut">Antes de gravar, será criado um ponto de restauração (“Desfazer última operação”).</p>`;
 const nada=!plan.novos.length&&!plan.dif.length;
 const r=await modal("Conferir importação",corpo,nada?[["Fechar","p"]]:[["Confirmar importação","p"],["Cancelar"]],m=>{const o=m.querySelector("#optUpd");return o&&o.checked});
 if(nada||r.b!=0)return;const upd=!!r.v,{nd,up}=aplicar(plan,upd);
 if(!snap("importação de "+f.name)&&!confirm("Não foi possível criar o ponto de restauração. Continuar mesmo assim?"))return;
 if(!commit(nd)){alert("Não foi possível gravar a importação. Nenhum dado existente foi alterado.");return}
 await modal("Importação concluída",`<ul><li><b>${plan.novos.length}</b> importado(s)</li><li><b>${up}</b> atualizado(s)</li><li><b>${plan.ign.length+(upd?0:plan.dif.length)}</b> ignorado(s)</li><li><b>${plan.erros.length}</b> com erro</li></ul>`,[["Fechar","p"]]);renderList()});
async function desfazer(){let o;try{o=JSON.parse(SIDLS.getItem(UNDO))}catch(e){}if(!o||!o.db)return;const r=await modal("Desfazer última operação",`<p>Restaurar o banco como estava antes de: <b>${h(o.m)}</b> (${fdt(o.t)})?</p><p class="mut">O estado atual será substituído.</p>`,[["Restaurar","p"],["Cancelar"]]);if(r.b!=0)return;if(commit(o.db)){try{SIDLS.removeItem(UNDO)}catch(e){}renderList();toast("Banco restaurado")}}
/* ---------- migração dos sistemas antigos ---------- */
function legados(){const o=[];[["nm212","212"],["nm211","211"]].forEach(([k,s])=>{try{const v=JSON.parse(SIDLS.getItem(k));if(v&&v.nome)o.push([s,v])}catch(e){}});return o}
function legado(){const L=legados();if(!L.length||DB.clients.length)return;$("#leg").innerHTML=`<div class="warn">Foram encontrados dados dos sistemas antigos neste navegador (${L.length} registro[s]). <button id="bLeg" class="p">Importar para a base de clientes</button> Os dados antigos não serão apagados.</div>`}
function migrar(){const t=now();legados().forEach(([s,v])=>{const p={},o={};Object.entries(v).forEach(([k,x])=>{if(s=="211"&&k=="nat"&&/^[\d,]+$/.test(x))o.natB=x;else if(PK.has(k))p[k]=x;else o[k]=x});
 let c=dupIn(DB.clients,p)?.[0];if(c){Object.entries(p).forEach(([k,x])=>{if(!c.p[k])c.p[k]=x})}else{c={id:uid(),criado:t,atualizado:t,p,s:{"212":{},"211":{}}};DB.clients.push(c)}c.s[s]={...c.s[s],...o}});save();renderList();toast("Dados antigos importados")}
/* ---------- início ---------- */
load();let migEquip=false;DB.clients.forEach(c=>{if(ensureEquip(c,"212"))migEquip=true;if(ensureEquip(c,"211"))migEquip=true});if(migEquip)save();renderList();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
window.__app={buildCSV,analisar,aplicar,parseCSV,getDB:()=>DB,setDB:d=>{DB=d},commit};

