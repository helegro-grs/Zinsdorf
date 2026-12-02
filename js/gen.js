const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
const num=(x,d=2)=>x.toLocaleString('de-DE',{maximumFractionDigits:d});
const eur=x=>x.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const fr=(a,b)=>`<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const RATES=[0.5,0.8,1,1.2,1.5,1.8,2,2.25,2.5,3,3.5];
const NAMES=['Laura','Mehmet','Jessica','Leon','Aylin','Jonas','Mia','Emir','Sophie','Nils','Zeynep','Ben'];
const ADULTS=['Frau Nolting','Herr Nowak','Frau Yilmaz','Herr Becker','Frau Schulz','Herr Kowalski','Frau Bauer','Herr Seidel'];
const MONTHS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const pron=w=>w.startsWith('Frau')?'sie':'er';
const mcq=(k,q,opts,hint,sol)=>({k,q,mc:shuffle(opts),hint,sol});
const nq=(k,q,a,unit,hint,sol,tol)=>({k,q,a,unit,hint,sol,tol:tol??0.011});

/* Kapitel 1: Grundbegriffe */
function g1(){
  const P=[['Kapital','Grundwert'],['Zinsen','Prozentwert'],['Zinssatz','Prozentsatz']];
  const o=shuffle([0,1,2]);
  const map=i=>mcq('Begriffe zuordnen',`Welcher Begriff aus der Prozentrechnung entspricht dem Begriff <b>${P[i][0]}</b>?`,
    P.map(x=>[x[1],x[1]===P[i][1]]),'Das Kapital entspricht immer 100 %. Die Zinsen sind ein Betrag in Euro, der Zinssatz eine Angabe in Prozent.',
    'Kapital K ≙ Grundwert G<br>Zinsen Z ≙ Prozentwert W<br>Zinssatz p % ≙ Prozentsatz p %');
  const ctx=t=>{const n=pick(NAMES),m=ri(5,150),p=pick(RATES),K=m*100,Z=r2(m*p);
    if(t==='Z')return{n,K,text:`${n} legt ${num(K)} € für ein Jahr zu einem Zinssatz von ${num(p)} % an. Wie viele Zinsen bekommt ${n}?`,g:'Kapital und Zinssatz',s:'Zinsen Z'};
    if(t==='p')return{n,K,text:`Für ein Guthaben von ${num(K)} € bekommt ${n} nach einem Jahr ${eur(Z)} Zinsen. Wie hoch ist der Zinssatz?`,g:'Kapital und Zinsen',s:'Zinssatz p %'};
    return{n,K,text:`Bei einem Zinssatz von ${num(p)} % bekommt ${n} nach einem Jahr ${eur(Z)} Zinsen. Wie viel Geld hat ${n} angelegt?`,g:'Zinssatz und Zinsen',s:'Kapital K'}};
  const g=[map(o[0]),map(o[1])];
  for(const t of shuffle(['Z','p','K'])){const c=ctx(t);
    g.push(mcq('Gesucht erkennen',`Lies den Text. <b>Nicht rechnen!</b> Was ist gesucht?<br><i>„${c.text}“</i>`,
      [['Zinsen Z',t==='Z'],['Zinssatz p %',t==='p'],['Kapital K',t==='K']],
      'Schau auf die Frage am Ende: Wonach wird gefragt? Ein Betrag in Euro, der angelegt wird, ist das Kapital.',
      `Gegeben: ${c.g}<br>Gesucht: ${c.s}`))}
  const c=ctx(pick(['Z','p']));
  g.push(nq('Kapital im Text finden',`<i>„${c.text}“</i><br>Welche Zahl im Text ist das <b>Kapital</b>?`,c.K,'€',
    'Das Kapital ist der Geldbetrag, der angelegt wird oder auf dem Konto liegt. Er entspricht 100 %.',`Das Kapital ist K = ${num(c.K)} €.`));
  return g;
}

/* Kapitel 2: Zinsen */
function g2(){
  const g=[];
  {const K=ri(8,120)*100,p=pick(RATES),Z=r2(K*p/100);
   g.push(nq('Grundaufgabe: Zinsen mit der Formel',`Berechne die Zinsen für ein Kapital von ${num(K)} € bei einem Zinssatz von ${num(p)} %.`,Z,'€',
   `Die Formel lautet Z = ${fr('K · p','100')}. Setze K = ${num(K)} und p = ${num(p)} ein.`,
   `Gegeben: K = ${num(K)} €, p % = ${num(p)} %<br>Gesucht: Z<br>Z = ${fr(num(K)+' · '+num(p),'100')} = ${eur(Z)}`));}
  {const K=ri(4,90)*50,one=r2(K/100);
   g.push(nq('Dreisatz-Tabelle verstehen',`Ein Kapital beträgt ${num(K)} €. Ergänze die Tabelle:<table><tr><td>100 %</td><td>${num(K)} €</td></tr><tr><td>1 %</td><td>? €</td></tr></table>`,one,'€',
   'Das Kapital entspricht immer 100 %. Um von 100 % auf 1 % zu kommen, teilst du beide Seiten durch 100.',
   `100 % ≙ ${num(K)} € &nbsp;| : 100<br>1 % ≙ ${eur(one)}`));}
  {const n=pick(NAMES),K=ri(6,40)*50,p=pick(RATES),Z=r2(K*p/100);
   g.push(nq('Sachaufgabe: Sparen',`${n} bekommt zum Geburtstag insgesamt ${num(K)} € geschenkt und zahlt das Geld für ein Jahr bei der Bank ein. Die Bank zahlt ${num(p)} % Zinsen. Wie viel Euro Zinsen erhält ${n} nach einem Jahr?`,Z,'€',
   'Was ist gegeben, was ist gesucht? Das Geschenk ist das Kapital K, gesucht sind die Zinsen Z.',
   `Gegeben: K = ${num(K)} €, p % = ${num(p)} %<br>Gesucht: Z<br>Z = ${fr(num(K)+' · '+num(p),'100')} = ${eur(Z)}<br>Antwort: ${n} erhält ${eur(Z)} Zinsen.`));}
  {const w=pick(ADULTS),K=ri(10,60)*500,p=pick([2,2.5,3,3.5,4,4.5,5.5]),Z=r2(K*p/100),T=r2(K+Z);
   g.push(nq('Sachaufgabe: Kredit zurückzahlen',`${w} kauft ein Auto und nimmt dafür einen Kredit über ${num(K)} € auf. Der Zinssatz beträgt ${num(p)} %. Wie viel Euro muss ${pron(w)} nach einem Jahr <b>insgesamt</b> an die Bank zurückzahlen?`,T,'€',
   'Zurückgezahlt werden der Kredit selbst <b>und</b> die Zinsen. Berechne zuerst Z, dann rechne K + Z.',
   `Z = ${fr(num(K)+' · '+num(p),'100')} = ${eur(Z)}<br>Rückzahlung = ${eur(K)} + ${eur(Z)} = ${eur(T)}`));}
  {const n=pick(NAMES),K=ri(5,80)*100,p=pick(RATES);
   g.push(mcq('Gegeben und gesucht erkennen',`${n} legt ${num(K)} € zu einem Zinssatz von ${num(p)} % an und möchte wissen, wie viele Zinsen es nach einem Jahr gibt. Welche Rechnung ist richtig?`,
   [[`${num(K)} · ${num(p)} : 100`,1],[`${num(K)} · 100 : ${num(p)}`,0],[`${num(K)} : ${num(p)}`,0],[`${num(p)} · 100 : ${num(K)}`,0]],
   'Gesucht sind die Zinsen (wie der Prozentwert). Das Kapital ist der Grundwert, also K · p : 100.',
   `Gegeben: K = ${num(K)} €, p % = ${num(p)} % · Gesucht: Z<br>Richtig: Z = ${fr('K · p','100')} = ${eur(r2(K*p/100))}`));}
  {const n=pick(NAMES),K=ri(10,90)*100,p=pick([1.5,2,2.5,3]),Z=r2(K*p/100),wr=r2(K*p);
   g.push(nq('Fehler finden und verbessern',`${n} hat gerechnet:<br><span class="sol">K = ${num(K)} €, p % = ${num(p)} %<br>Z = ${num(K)} · ${num(p)} = ${num(wr)} €</span><br>Das kann nicht stimmen! Berechne die Zinsen richtig.`,Z,'€',
   `Können ${num(wr)} € Zinsen bei nur ${num(p)} % stimmen? Es fehlt ein Rechenschritt aus der Formel.`,
   `${n} hat vergessen, durch 100 zu teilen.<br>Z = ${fr(num(K)+' · '+num(p),'100')} = ${eur(Z)}`));}
  return g;
}

/* Kapitel 3: Zinssatz */
function g3(){
  const g=[];const pf=(Z,K,p)=>`p = ${fr(num(Z)+' · 100',num(K))} = ${num(p)}<br>p % = ${num(p)} %`;
  {const m=ri(5,120),p=pick(RATES),K=m*100,Z=r2(m*p);
   g.push(nq('Grundaufgabe: Zinssatz mit der Formel',`Ein Kapital von ${num(K)} € bringt in einem Jahr ${eur(Z)} Zinsen. Berechne den Zinssatz.`,p,'%',
   `Die Formel lautet p = ${fr('Z · 100','K')}. Setze Z = ${num(Z)} und K = ${num(K)} ein.`,
   `Gegeben: K = ${num(K)} €, Z = ${eur(Z)}<br>Gesucht: p %<br>${pf(Z,K,p)}`));}
  {const n=pick(NAMES),m=ri(4,30),p=pick(RATES),K=m*100,Z=r2(m*p);
   g.push(nq('Sachaufgabe: Sparen',`${n} hat ${num(K)} € gespart und bekommt nach einem Jahr ${eur(Z)} Zinsen. Zu welchem Zinssatz wurde das Geld angelegt?`,p,'%',
   'Das Guthaben ist das Kapital K, die Zinsen sind Z. Gesucht ist der Zinssatz.',`Gegeben: K = ${num(K)} €, Z = ${eur(Z)}<br>${pf(Z,K,p)}<br>Antwort: Der Zinssatz beträgt ${num(p)} %.`));}
  {const w=pick(ADULTS),K=ri(5,120)*1000,p=pick([2.5,3,3.5,4,4.5,5]),Z=r2(K*p/100);
   g.push(nq('Sachaufgabe: Kredit',`${w} hat für ein Haus einen Kredit von ${num(K)} € aufgenommen und zahlt dafür jährlich ${eur(Z)} Zinsen. Wie hoch ist der Zinssatz?`,p,'%',
   'Der Kredit ist das Kapital K. Die jährliche Zahlung an die Bank sind die Zinsen Z.',`${pf(Z,K,p)}`));}
  {const w=pick(ADULTS),K=ri(4,40)*500,p=pick([2,2.5,3,4,5]),Z=r2(K*p/100),T=r2(K+Z);
   g.push(nq('Sachaufgabe in zwei Schritten',`${w} leiht sich ${num(K)} € von der Bank und zahlt nach einem Jahr insgesamt ${eur(T)} zurück. Wie hoch war der Zinssatz?`,p,'%',
   'Zuerst brauchst du die Zinsen: Rückzahlung minus Kredit. Dann berechnest du den Zinssatz.',
   `Z = ${eur(T)} − ${eur(K)} = ${eur(Z)}<br>${pf(Z,K,p)}`));}
  {const [pa,pb]=shuffle(RATES).slice(0,2),ka=ri(10,80)*100,kb=ri(10,80)*100,za=r2(ka*pa/100),zb=r2(kb*pb/100);
   g.push(mcq('Angebote vergleichen',`Bank A zahlt für ${num(ka)} € in einem Jahr ${eur(za)} Zinsen. Bank B zahlt für ${num(kb)} € in einem Jahr ${eur(zb)} Zinsen. Welche Bank hat den <b>höheren Zinssatz</b>?`,
   [['Bank A',pa>pb],['Bank B',pb>pa],['Beide haben den gleichen Zinssatz',false]],
   'Mehr Zinsen in Euro bedeuten nicht automatisch einen höheren Zinssatz. Berechne für beide Banken p.',
   `Bank A: p = ${fr(num(za)+' · 100',num(ka))} = ${num(pa)} %<br>Bank B: p = ${fr(num(zb)+' · 100',num(kb))} = ${num(pb)} %`));}
  {const n=pick(NAMES),m=ri(10,90),p=pick([1.5,2,2.5,3]),K=m*100,Z=r2(m*p),wr=r2(K*100/Z);
   g.push(nq('Fehler finden und verbessern',`${n} soll den Zinssatz berechnen (K = ${num(K)} €, Z = ${eur(Z)}) und rechnet:<br><span class="sol">p = ${num(K)} · 100 : ${num(Z)} = ${num(wr)}</span><br>Ein Zinssatz von ${num(wr)} % ist unmöglich. Berechne ihn richtig.`,p,'%',
   'Welche Zahl muss in der Formel oben (im Zähler) stehen: die Zinsen oder das Kapital?',
   `${n} hat K und Z vertauscht.<br>${pf(Z,K,p)}`));}
  return g;
}

/* Kapitel 4: Kapital */
function g4(){
  const g=[];const kf=(Z,p,K)=>`K = ${fr(num(Z)+' · 100',num(p))} = ${eur(K)}`;
  const base=(lo,hi,R)=>{const m=ri(lo,hi),p=pick(R||RATES);return{m,p,K:m*100,Z:r2(m*p)}};
  {const{p,K,Z}=base(5,150);
   g.push(nq('Grundaufgabe: Kapital mit der Formel',`Bei einem Zinssatz von ${num(p)} % erhält man in einem Jahr ${eur(Z)} Zinsen. Berechne das Kapital.`,K,'€',
   `Die Formel lautet K = ${fr('Z · 100','p')}.`,`Gegeben: Z = ${eur(Z)}, p % = ${num(p)} %<br>Gesucht: K<br>${kf(Z,p,K)}`));}
  {const{m,p,Z}=base(5,90,[1,2,2.5,3,4,5]);
   g.push(nq('Dreisatz-Tabelle verstehen',`Ergänze die Tabelle:<table><tr><td>${num(p)} %</td><td>${num(Z)} €</td></tr><tr><td>1 %</td><td>? €</td></tr></table>`,m,'€',
   `Um von ${num(p)} % auf 1 % zu kommen, teilst du beide Seiten durch ${num(p)}.`,
   `${num(p)} % ≙ ${eur(Z)} &nbsp;| : ${num(p)}<br>1 % ≙ ${eur(m)}<br>(und 100 % ≙ ${eur(m*100)})`));}
  {const n=pick(NAMES),{p,K,Z}=base(2,40,[1,1.5,2,2.5,3]);
   g.push(nq('Sachaufgabe: Sparziel',`${n} möchte in einem Jahr ${eur(Z)} Zinsen bekommen. Die Bank zahlt ${num(p)} %. Wie viel Geld muss ${n} anlegen?`,K,'€',
   'Gesucht ist das Kapital K. Gegeben sind die Zinsen Z und der Zinssatz p %.',`${kf(Z,p,K)}<br>Antwort: ${n} muss ${eur(K)} anlegen.`));}
  {const w=pick(ADULTS),{p,K,Z}=base(20,500,[0.5,1,1.5,2,2.5]),T=r2(K+Z);
   g.push(nq('Sachaufgabe in zwei Schritten',`${w} bekommt für ${pron(w)==='sie'?'ihr':'sein'} Festgeld bei ${num(p)} % genau ${eur(Z)} Zinsen. Wie hoch ist das Guthaben nach einem Jahr <b>einschließlich</b> der Zinsen?`,T,'€',
   'Berechne zuerst das Kapital K. Dann rechne K + Z.',`${kf(Z,p,K)}<br>Guthaben = ${eur(K)} + ${eur(Z)} = ${eur(T)}`));}
  {const{p,Z}=base(5,80);
   g.push(mcq('Passende Rechnung wählen',`Bei ${num(p)} % gibt es ${eur(Z)} Zinsen. Mit welcher Rechnung findest du das Kapital?`,
   [[`${num(Z)} · 100 : ${num(p)}`,1],[`${num(Z)} · ${num(p)} : 100`,0],[`${num(p)} · 100 : ${num(Z)}`,0],[`${num(Z)} : ${num(p)}`,0]],
   'Das Kapital entspricht 100 %. Rechne erst auf 1 %, dann auf 100 %.',`K = ${fr('Z · 100','p')}`));}
  {const n=pick(NAMES),{p,K,Z}=base(10,90,[1.5,2,2.5,3]),wr=r2(Z*p/100);
   g.push(nq('Fehler finden und verbessern',`${n} soll das Kapital berechnen (Z = ${eur(Z)}, p % = ${num(p)} %) und rechnet:<br><span class="sol">K = ${num(Z)} · ${num(p)} : 100 = ${num(wr)} €</span><br>Das Kapital muss viel größer als die Zinsen sein! Berechne es richtig.`,K,'€',
   'Das ist die Formel für die Zinsen, nicht für das Kapital.',`${n} hat die Zinsformel benutzt.<br>${kf(Z,p,K)}`));}
  return g;
}

/* Kapitel 5: Tageszinsen */
function g5(){
  const g=[];const tz=(K,p,t)=>r2(K*p/100*t/360);
  const tf=(K,p,t)=>`Z = ${fr(num(K)+' · '+num(p),'100')} · ${fr(t,'360')}`;
  {const K=ri(10,200)*100,p=pick([1,1.5,2,2.5,3,3.5,4]),t=pick([30,45,60,72,90,120,144,180,200,240]),Z=tz(K,p,t);
   g.push(nq('Grundaufgabe: Tageszinsen',`Berechne die Zinsen für ${num(K)} € bei ${num(p)} % für <b>${t} Tage</b>.`,Z,'€',
   `Berechne zuerst die Zinsen für ein Jahr und nimm sie dann mal ${fr(t,'360')}. Ein Bankjahr hat 360 Tage.`,`${tf(K,p,t)} = ${eur(Z)}`,0.02));}
  {const n=ri(2,7),s=ri(0,11-n),d=ri(1,28);
   g.push(nq('Zinstage zählen',`Ein Guthaben liegt vom ${d}. ${MONTHS[s]} bis zum ${d}. ${MONTHS[s+n]} auf dem Konto. Wie viele Zinstage sind das?`,n*30,'Tage',
   'Bei Banken hat jeder Monat 30 Tage (und das Jahr 360 Tage). Zähle die Monate.',`${n} Monate · 30 Tage = ${n*30} Tage`,0));}
  {const K=ri(10,150)*100,p=pick([1.5,2,2.5,3,4]),mo=pick([3,4,6,8,9]),Z=r2(K*p/100*mo/12);
   g.push(nq('Zinsen für Monate',`${pick(NAMES)} legt ${num(K)} € für <b>${mo} Monate</b> zu ${num(p)} % an. Wie viele Zinsen gibt es?`,Z,'€',
   `${mo} Monate sind ${mo*30} Tage – oder ${fr(mo,'12')} eines Jahres.`,`Z = ${fr(num(K)+' · '+num(p),'100')} · ${fr(mo,'12')} = ${eur(Z)}`,0.02));}
  {const w=pick(ADULTS),K=ri(2,30)*50,p=pick([9.5,10.5,11.25,12.5]),t=pick([10,12,15,18,20,24,36,45]),Z=tz(K,p,t);
   g.push(nq('Sachaufgabe: Dispokredit',`${w} hat das Girokonto für ${t} Tage um ${num(K)} € überzogen. Die Bank verlangt dafür ${num(p)} % Dispozinsen. Wie viel Euro Zinsen muss ${pron(w)} zahlen?`,Z,'€',
   'Der überzogene Betrag ist das Kapital. Rechne mit dem Bankjahr von 360 Tagen.',`${tf(K,p,t)} = ${eur(Z)}`,0.02));}
  g.push(mcq('Passende Formel wählen','Mit welcher Formel berechnest du die Zinsen für t Tage (Bankjahr)?',
   [[`Z = ${fr('K · p','100')} · ${fr('t','360')}`,1],[`Z = ${fr('K · p','100')} · ${fr('360','t')}`,0],[`Z = ${fr('K · p','100')} · t`,0],[`Z = ${fr('K · p','100')} · ${fr('t','12')}`,0]],
   'Für weniger als ein Jahr bekommt man nur einen Teil der Jahreszinsen. t Tage sind der Bruchteil t von 360 Tagen.',`Z = ${fr('K · p','100')} · ${fr('t','360')}`));
  {const n=pick(NAMES),K=ri(10,100)*100,p=pick([1.5,2,2.5,3]),t=pick([60,90,120,150]),Y=r2(K*p/100),Z=tz(K,p,t);
   g.push(nq('Fehler finden und verbessern',`${n} soll die Zinsen für ${num(K)} € bei ${num(p)} % für ${t} Tage berechnen und rechnet:<br><span class="sol">Z = ${num(K)} · ${num(p)} : 100 = ${num(Y)} €</span><br>Was hat ${n} vergessen? Berechne die Zinsen richtig.`,Z,'€',
   `${num(Y)} € sind die Zinsen für ein ganzes Jahr. Das Geld liegt aber nur ${t} Tage auf dem Konto.`,`Jahreszinsen: ${eur(Y)}<br>Z = ${num(Y)} · ${fr(t,'360')} = ${eur(Z)}`,0.02));}
  return g;
}

/* Kapitel 6: gemischte Sachaufgaben */
function g6(){
  const g=[],h=[];
  {const n=pick(NAMES),K=ri(4,30)*50,p=pick(RATES),Z=r2(K*p/100);
   h.push(nq('Sachaufgabe: Zinsen gesucht',`${n} möchte sich in einem Jahr ein Fahrrad kaufen und legt dafür ${num(K)} € zu ${num(p)} % an. Wie viel Euro Zinsen bekommt ${n}?`,Z,'€',
   'Notiere: Gegeben – Gesucht. Hier sind K und p % gegeben.',`Z = ${fr(num(K)+' · '+num(p),'100')} = ${eur(Z)}`));}
  {const w=pick(ADULTS),m=ri(10,200),p=pick(RATES),K=m*100,Z=r2(m*p);
   h.push(nq('Sachaufgabe: Zinssatz gesucht',`${w} bekommt für eine Erbschaft von ${num(K)} € im Jahr ${eur(Z)} Zinsen. Zu welchem Zinssatz ist das Geld angelegt?`,p,'%',
   'Hier sind K und Z gegeben. Gesucht ist p %.',`p = ${fr(num(Z)+' · 100',num(K))} = ${num(p)}<br>p % = ${num(p)} %`));}
  {const n=pick(NAMES),m=ri(2,40),p=pick([1,1.5,2,2.5,3]),K=m*100,Z=r2(m*p);
   h.push(nq('Sachaufgabe: Kapital gesucht',`${n} bekommt bei einem Zinssatz von ${num(p)} % nach einem Jahr ${eur(Z)} Zinsen. Wie viel Geld hatte ${n} angelegt?`,K,'€',
   'Hier sind Z und p % gegeben. Gesucht ist das Kapital.',`K = ${fr(num(Z)+' · 100',num(p))} = ${eur(K)}`));}
  g.push(...shuffle(h));
  {const w=pick(ADULTS),K=ri(8,60)*500,p=pick([3,3.5,4,4.5,5,6]),Z=r2(K*p/100),T=r2(K+Z);
   g.push(nq('Sachaufgabe: Kredit',`${w} nimmt für eine neue Küche einen Kredit über ${num(K)} € zu ${num(p)} % auf und zahlt ihn nach einem Jahr komplett zurück. Wie viel Euro zahlt ${pron(w)} insgesamt?`,T,'€',
   'Rückzahlung = Kredit + Zinsen.',`Z = ${fr(num(K)+' · '+num(p),'100')} = ${eur(Z)}<br>Rückzahlung = ${eur(K)} + ${eur(Z)} = ${eur(T)}`));}
  {const n=pick(NAMES),K=ri(10,80)*100,p=pick([2,2.5,3,3.5]),t=pick([90,120,150,180,270]),Z=r2(K*p/100*t/360);
   g.push(nq('Sachaufgabe: Tageszinsen',`${n} legt ${num(K)} € als Festgeld für ${t} Tage zu ${num(p)} % an. Wie viel Euro Zinsen gibt es am Ende?`,Z,'€',
   'Das Geld liegt weniger als ein Jahr an. Denk an das Bankjahr mit 360 Tagen.',`Z = ${fr(num(K)+' · '+num(p),'100')} · ${fr(t,'360')} = ${eur(Z)}`,0.02));}
  {let K,pa,pb,mo,za,zb;do{K=ri(10,50)*100;pa=pick([1.5,2,2.5]);pb=pick([3,3.5,4,4.5,5]);mo=pick([3,4,5,6,8]);za=r2(K*pa/100);zb=r2(K*pb/100*mo/12)}while(za===zb);
   g.push(mcq('Angebote vergleichen',`Du willst ${num(K)} € anlegen.<br>Bank A: ${num(pa)} % für ein ganzes Jahr.<br>Bank B: ${num(pb)} % für ${mo} Monate (danach keine Zinsen mehr).<br>Bei welcher Bank bekommst du <b>mehr Zinsen</b>?`,
   [['Bank A',za>zb],['Bank B',zb>za]],'Ein hoher Zinssatz bringt wenig, wenn das Geld nur kurz angelegt ist. Rechne beide Zinsen aus.',
   `Bank A: Z = ${fr(num(K)+' · '+num(pa),'100')} = ${eur(za)}<br>Bank B: Z = ${fr(num(K)+' · '+num(pb),'100')} · ${fr(mo,'12')} = ${eur(zb)}`));}
  return g;
}

/* Kapitel 7: Zinsfaktor */
function g7(){
  const g=[];const PQ=[0.5,0.8,1,1.5,2,2.5,3,3.5,4,1.25];
  {const p=pick(PQ),Q=1+p/100;
   g.push(nq('Zinsfaktor bilden',`Wie lautet der Zinsfaktor q bei einem Zinssatz von ${num(p)} %?`,Q,'',
   `Der Zinsfaktor ist 100 % + p %, als Dezimalzahl geschrieben. 100 % = 1.`,`q = 1 + ${fr(num(p),'100')} = ${num(Q,4)}`,0.00001));}
  {const p=pick(PQ),Q=1+p/100;
   g.push(nq('Zinssatz aus dem Zinsfaktor',`Ein Guthaben wird mit dem Zinsfaktor ${num(Q,4)} verzinst. Wie hoch ist der Zinssatz?`,p,'%',
   'Ziehe 1 ab und schreibe den Rest als Prozentzahl.',`${num(Q,4)} − 1 = ${num(p/100,4)} = ${num(p)} %`));}
  {const m=ri(5,150),p=pick(PQ),K=m*100,G=r2(m*(100+p));
   g.push(nq('Kapital nach einem Jahr',`${pick(NAMES)} legt ${num(K)} € zu ${num(p)} % an. Berechne mit dem Zinsfaktor, wie viel Geld nach einem Jahr auf dem Konto ist.`,G,'€',
   `Kapital nach einem Jahr = K · q. Hier ist q = ${num(1+p/100,4)}.`,`q = ${num(1+p/100,4)}<br>${num(K)} · ${num(1+p/100,4)} = ${eur(G)}`));}
  {const m=ri(5,150),p=pick(PQ),K=m*100,G=r2(m*(100+p));
   g.push(nq('Rückwärts rechnen',`Nach einem Jahr sind bei ${num(p)} % Zinsen ${eur(G)} auf dem Konto. Wie viel Geld wurde am Anfang eingezahlt?`,K,'€',
   'Vorwärts rechnest du K · q. Rückwärts musst du also durch q teilen.',`K = ${num(G)} : ${num(1+p/100,4)} = ${eur(K)}`));}
  {const p=pick([2.5,3.5,1.5,4.5]),Q=1+p/100,K=ri(5,50)*100;
   g.push(mcq('Passende Rechnung wählen',`Mit welcher Rechnung erhältst du das Guthaben nach einem Jahr, wenn ${num(K)} € zu ${num(p)} % angelegt werden?`,
   [[`${num(K)} · ${num(Q,4)}`,1],[`${num(K)} · ${num(p/100,4)}`,0],[`${num(K)} · ${num(p/10+1,4)}`,0],[`${num(K)} · ${num(p)}`,0]],
   `${num(p)} % sind ${num(p/100,4)}. Zum Kapital (100 % = 1) kommen die Zinsen dazu.`,`q = 1 + ${num(p/100,4)} = ${num(Q,4)}, also ${num(K)} · ${num(Q,4)} = ${eur(r2(K*Q))}`));}
  {const m=ri(10,100),p=pick(PQ),K=m*100,G=r2(m*(100+p));
   g.push(nq('Zinssatz aus dem Wachstum',`Ein Guthaben wächst in einem Jahr von ${num(K)} € auf ${num(G)} €. Wie hoch ist der Zinssatz?`,p,'%',
   'Teile das neue Guthaben durch das alte. Das ist der Zinsfaktor q.',`q = ${num(G)} : ${num(K)} = ${num(1+p/100,4)}<br>p % = ${num(p)} %`));}
  return g;
}

/* Kapitel 8: Zinseszinsen */
function g8(){
  const g=[];const kn=(K,p,n)=>K*Math.pow(1+p/100,n);const Qs=p=>num(1+p/100,4);
  {const K=ri(10,100)*100,p=pick([0.5,0.8,1,1.5,2,2.5,3]),n=ri(3,10),E=r2(kn(K,p,n));
   g.push(nq('Kapital nach n Jahren',`${pick(ADULTS)} legt ${num(K)} € für ${n} Jahre zu ${num(p)} % an. Die Zinsen bleiben jedes Jahr auf dem Konto. Wie groß ist das Kapital nach ${n} Jahren?`,E,'€',
   `K<sub>n</sub> = K · q<sup>n</sup>. Nutze die x<sup>■</sup>-Taste des Taschenrechners.`,`q = ${Qs(p)}<br>K<sub>${n}</sub> = ${num(K)} · ${Qs(p)}<sup>${n}</sup> ≈ ${eur(E)}`,0.05));}
  {const K=ri(10,100)*100,p=pick([1,1.5,2,2.5,3]),n=ri(3,8),E=kn(K,p,n),Z=r2(E-K);
   g.push(nq('Zinsen insgesamt',`${pick(NAMES)} bekommt ${num(K)} € geschenkt und legt sie ${n} Jahre lang zu ${num(p)} % an (mit Zinseszins). Wie viele Zinsen kommen <b>insgesamt</b> zusammen?`,Z,'€',
   'Berechne zuerst das Endkapital und ziehe dann das Anfangskapital ab.',`K<sub>${n}</sub> = ${num(K)} · ${Qs(p)}<sup>${n}</sup> ≈ ${eur(r2(E))}<br>Zinsen = ${eur(r2(E))} − ${eur(K)} ≈ ${eur(Z)}`,0.05));}
  {const K=ri(20,100)*100,p=pick([2,2.5,3,4]),n=ri(4,10),A=kn(K,p,n)-K,B=n*K*p/100,D=r2(A-B);
   g.push(nq('Mit und ohne Zinseszins',`Frau Beckord und Frau Arens legen jeweils ${num(K)} € zu ${num(p)} % an. Frau Beckord lässt die Zinsen auf dem Konto, Frau Arens hebt sie jedes Jahr ab. Wie viel Euro Zinsen hat Frau Beckord nach ${n} Jahren <b>mehr</b> bekommen?`,D,'€',
   `Frau Arens bekommt jedes Jahr gleich viele Zinsen: ${n} · Z. Bei Frau Beckord rechnest du K · q<sup>n</sup> − K.`,
   `Beckord: ${num(K)} · ${Qs(p)}<sup>${n}</sup> − ${num(K)} ≈ ${eur(r2(A))}<br>Arens: ${n} · ${eur(r2(K*p/100))} = ${eur(r2(B))}<br>Unterschied ≈ ${eur(D)}`,0.05));}
  g.push(mcq('Passende Formel wählen','Ein Kapital K wird n Jahre mit Zinseszins angelegt. Welche Formel liefert das Endkapital?',
   [['K · q<sup>n</sup>',1],['K · q · n',0],[`K · ${fr('p','100')} · n`,0],['K + q<sup>n</sup>',0]],
   'Jedes Jahr wird das ganze Guthaben wieder mit q multipliziert: K · q · q · q …',`K<sub>n</sub> = K · q · q · … · q = K · q<sup>n</sup>`));
  {let K,p,n0,T,lo,hi;do{K=ri(10,50)*100;p=pick([1.5,2,2.5,3,4]);n0=ri(4,12);lo=kn(K,p,n0-1);hi=kn(K,p,n0);T=Math.round((lo+hi)/20)*10}while(!(T>lo&&T<hi));
   let n=0;while(kn(K,p,n)<=T)n++;
   g.push(nq('Laufzeit durch Probieren',`${pick(NAMES)} legt ${num(K)} € zu ${num(p)} % mit Zinseszins an. Nach wie vielen Jahren ist das Guthaben zum ersten Mal <b>größer als ${num(T)} €</b>?`,n,'Jahre',
   'Probiere verschiedene n aus: K · q<sup>n</sup>. Nach welchem Jahr ist der Wert zum ersten Mal über dem Ziel?',
   `K<sub>${n-1}</sub> ≈ ${eur(r2(kn(K,p,n-1)))} (noch zu wenig)<br>K<sub>${n}</sub> ≈ ${eur(r2(kn(K,p,n)))} (geschafft)<br>Nach ${n} Jahren.`,0));}
  {const nm=pick(NAMES),K=ri(10,60)*100,p=pick([2,2.5,3]),n=ri(3,6),Q=1+p/100,wr=r2(K*Q*n),E=r2(kn(K,p,n));
   g.push(nq('Fehler finden und verbessern',`${nm} soll das Kapital nach ${n} Jahren berechnen (K = ${num(K)} €, p % = ${num(p)} %) und rechnet:<br><span class="sol">K<sub>${n}</sub> = ${num(K)} · ${Qs(p)} · ${n} = ${num(wr)} €</span><br>Berechne das Endkapital richtig.`,E,'€',
   `„Mal ${n}“ ist falsch: Der Zinsfaktor muss ${n}-mal als Faktor vorkommen.`,`${nm} hat mit ${n} multipliziert statt zu potenzieren.<br>K<sub>${n}</sub> = ${num(K)} · ${Qs(p)}<sup>${n}</sup> ≈ ${eur(E)}`,0.05));}
  return g;
}

/* Kapitel 9: Formeln umstellen */
function g9(){
  const Zf=`Z = ${fr('K · p','100')}`;
  const toK=mcq('Nach K umstellen',`Stelle die Formel ${Zf} nach <b>K</b> um.`,
   [[`K = ${fr('Z · 100','p')}`,1],[`K = ${fr('Z · p','100')}`,0],[`K = ${fr('100','Z · p')}`,0],[`K = ${fr('p · 100','Z')}`,0]],
   'Multipliziere zuerst beide Seiten mit 100, dann teile durch p.',`${Zf} &nbsp;| · 100<br>Z · 100 = K · p &nbsp;| : p<br>K = ${fr('Z · 100','p')}`);
  const toP=mcq('Nach p umstellen',`Stelle die Formel ${Zf} nach <b>p</b> um.`,
   [[`p = ${fr('Z · 100','K')}`,1],[`p = ${fr('K · 100','Z')}`,0],[`p = ${fr('Z · K','100')}`,0],[`p = ${fr('100','Z · K')}`,0]],
   'Multipliziere zuerst beide Seiten mit 100, dann teile durch K.',`${Zf} &nbsp;| · 100<br>Z · 100 = K · p &nbsp;| : K<br>p = ${fr('Z · 100','K')}`);
  const g=shuffle([toK,toP]);
  g.push(mcq('Den Bruch beseitigen',`In der Formel ${Zf} steht die 100 im Nenner. Mit welchem Schritt (auf beiden Seiten) wird der Bruch beseitigt?`,
   [['· 100',1],[': 100',0],['+ 100',0],['− 100',0]],'Was hebt das Teilen durch 100 wieder auf?','Teilen durch 100 wird durch Malnehmen mit 100 rückgängig gemacht: Z · 100 = K · p'));
  g.push(mcq('Variable freistellen','Aus Z · 100 = K · p soll <b>p</b> allein stehen. Durch welche Größe teilst du beide Seiten?',
   [['durch K',1],['durch p',0],['durch 100',0],['durch Z',0]],'Was steht noch neben p (mit Malpunkt verbunden)?',`Z · 100 = K · p &nbsp;| : K<br>p = ${fr('Z · 100','K')}`));
  g.push(mcq('Fehler beim Umstellen finden',`${pick(NAMES)} stellt nach K um:<br><span class="sol">Z · 100 = K · p &nbsp;| : p<br>K = Z · 100 · p</span><br>Was ist falsch?`,
   [['Beim Teilen durch p muss p in den Nenner: K = Z · 100 : p',1],['Man hätte durch K teilen müssen',0],['Der Schritt · 100 vorher war falsch',0],['Alles ist richtig',0]],
   'Auf der rechten Seite fällt p weg. Was passiert dann auf der linken Seite?',`Richtig: K = ${fr('Z · 100','p')}`));
  g.push(mcq('Profi: Tageszinsformel umstellen',`Die Tageszinsformel lautet Z = ${fr('K · p · t','100 · 360')}. Stelle nach <b>t</b> um.`,
   [[`t = ${fr('Z · 100 · 360','K · p')}`,1],[`t = ${fr('K · p · 100 · 360','Z')}`,0],[`t = ${fr('Z · K · p','100 · 360')}`,0],[`t = ${fr('100 · 360','Z · K · p')}`,0]],
   'Gleiches Vorgehen: erst mit dem Nenner (100 · 360) malnehmen, dann durch K · p teilen.',`Z · 100 · 360 = K · p · t &nbsp;| : (K · p)<br>t = ${fr('Z · 100 · 360','K · p')}`));
  return g;
}

const CHAPTERS={
 1:{t:'Grundbegriffe',badge:'Begriffe-Kenner',gen:g1},
 2:{t:'Zinsen berechnen',badge:'Sparschalter-Profi',gen:g2},
 3:{t:'Zinssatz berechnen',badge:'Konditionen-Checker',gen:g3},
 4:{t:'Kapital berechnen',badge:'Anlageberater',gen:g4},
 5:{t:'Tageszinsen',badge:'Tagesgeld-Experte',gen:g5},
 6:{t:'Sachaufgaben',badge:'Kundenberater',gen:g6},
 7:{t:'Zinsfaktor',badge:'Faktor-Fuchs',extra:1,gen:g7},
 8:{t:'Zinseszinsen',badge:'Zinseszins-Meister',extra:1,gen:g8},
 9:{t:'Formeln umstellen',badge:'Formel-Architekt',extra:1,gen:g9}};
function normName(s){return String(s).toLowerCase().replace(/\s+/g,'')}
function check(str){let h=7;for(const c of str)h=(h*31+c.charCodeAt(0))%46656;return h.toString(36).toUpperCase().padStart(3,'0')}
function makeCode(ch,name,right,coins,d){return `K${ch}-${right}${String(coins).padStart(3,'0')}-${d}-${check(normName(name)+'|'+ch+'|'+right+'|'+coins+'|'+d)}`}
