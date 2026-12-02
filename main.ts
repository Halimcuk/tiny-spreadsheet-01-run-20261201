// tiny spreadsheet evaluator
import fs from'node:fs';
const e=v=>v&&v.e;
const[A,B,C,D,F,G,H]='#VALUE! #DIV/0! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(c=>({e:c}));
const TK=/\s*(?:(\d+\.?\d*)|"((?:[^"]|"")*)"|([A-Z][1-9]\d{0,2}(?::[A-Z][1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<[=>]?|>=?|[-+*/^&=()%,]))/gy;
const l=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const tok=s=>[...s.matchAll(TK)].map(m=>m[1]?['n',+m[1]]:m[2]!==undefined?['s',m[2].replace(/""/g,'"')]:m[3]?['r',m[3]]:m[4]?['w',m[4].toUpperCase()]:['o',m[5]]);
function par(s){s=s.replace(/\$/g,'');let T=tok(s),i=0;function pe(b){let t=T[i++],a;if('ns'.includes(t[0]))a=['l',t[1]];else if(t[0]=='r'){let p=t[1].split(':'),A=l(p[0]),C=l(p[1]||p[0]);a=p[1]?['R',Math.min(A[0],C[0]),Math.min(A[1],C[1]),Math.max(A[0],C[0]),Math.max(A[1],C[1])]:['r',A[0],A[1]]}else if(t[0]=='w'){if(T[i]&&T[i][1]=='('){i++;let g=[];for(;T[i][1]!=')';){g.push(pe(0));i+=T[i][1]==','}i++;a=['f',t[1],g]}else a=t[1]=='TRUE'||t[1]=='FALSE'?['l',t[1]=='TRUE']:['n',t[1]]}else if(t[1]=='('){a=pe(0);i++}else if('-+'.includes(t[1]))a=['u',t[1],[pe(6)]];while(T[i]){let o=T[i][1];if(o=='%'){i++;a=['p',0,[a]];continue}let p='111233445'['=<>&+-*/^'.indexOf(o[0])]-0||0;if(!p||p<=b)break;i++;a=['b',o,[a,pe(p)]]}return a}let q=pe(0);return q}
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const m=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(e(v))return v;if(typeof v=='boolean')return v?1:0;let y=NT.exec(v);return y?y[2]?+y[1]/100:+y[1]:A};
const t=v=>typeof v=='string'?v:v==null?'':e(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):String(+v.toPrecision(15)||0);
const b=v=>typeof v=='boolean'?v:e(v)?v:v==null?false:typeof v=='number'?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:A;
const k=v=>'nsb'.indexOf((typeof v)[0]);
const z=(v,t)=>v==null?(({number:0,string:''})[typeof t]??false):v;
const d=(a,b)=>{a=z(a,b);b=z(b,a);let x=k(a),y=k(b);if(x!=y)return x<y?-1:1;if(x==1){let l=a.toLowerCase(),q=b.toLowerCase();return(l>q)-(l<q)}return(a>b)-(a<b)};
const f=x=>isFinite(x)?x:G;
const v=v=>e(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):String(v||0);
const c=c=>c[0]=="'"?c.slice(1):c=='TRUE'?true:c=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(c)?+c:c;
function run(tx){
let cs=[];
tx.replace(/^([A-Z])([1-9]\d{0,2})\t(.*)/gm,(w,Y,r,x)=>{let f=x[0]=='=';cs.push({c:Y.charCodeAt()-64,r:+r,ref:Y+r,f,a:f?par(x.slice(1)):null,v:f?void 0:c(x)})});
let at=[],Q=cs.filter(x=>x.f);for(let x of cs)at[x.r<<5|x.c]=x;
const p=(a,o)=>{if(a[0]=='r'){let g=at[a[2]<<5|a[1]];if(g&&g.f)o.add(g)}else if(a[0]=='R'){for(let g of Q)if(!(g.c<a[1]||g.c>a[3]||g.r<a[2]||g.r>a[4]))o.add(g)}else if('bupf'.includes(a[0]))for(let x of a[2])p(x,o)};
for(let f of Q){let o=new Set();p(f.a,o);f.d=o}
let K=new Set();for(let f of Q){let s=[...f.d],v=[];while(s.length){let x=s.pop();if(x===f){K.add(f);break}if(!v.includes(x)){v.push(x);s.push(...x.d)}}}
const j=(c,y)=>{let x=at[y<<5|c];if(!x||!x.f)return x?x.v:null;if(K.has(x))return H;return x.v??(x.v=r(x.a)??0)};
const q=n=>n[0]=='R'?n:n[0]=='r'?[0,n[1],n[2],n[1],n[2]]:null;
const o=q=>{let o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(j(c,r));return o};
const s=a=>{let s=[];for(let x of a){let y=q(x);for(let v of y?o(y):[m(r(x))]){if(e(v))return v;if(!y||typeof v=='number')s.push(v)}}return s};
const h=(v,L,t)=>{let f=-1;for(let j=0;j<L.length;j++){let x=L[j];if(x==null||e(x)||k(x)!=k(v))continue;let o=d(x,v);if(t==0){if(o==0)return j}else if(t*o<=0)f=j;else break}return f};
const w=v=>e(v)?v:Math.trunc(v);
const n=(a,l,h)=>a.length<l||a.length>h;
const i=x=>w(m(r(x)));
const y=(a,l)=>{if(n(a,1,2))return A;let s=t(r(a[0]));if(e(s))return s;let q=a[1]?i(a[1]):1;if(e(q))return q;if(q<0)return A;return l?s.slice(0,q):s.slice(-q||1e9)};
const x=(a,k)=>{if(n(a,1,1))return A;let y=m(r(a[0]));if(e(y))return y;if((y=Math.floor(y))<61||y>2958465)return G;let d=new Date((y-25569)*864e5);return d['getUTC'+['FullYear','Month','Date'][k]]()+(k==1)};
const u=x=>x.reduce((s,v)=>s+v,0);
const g=(a,f)=>{let x=s(a);return e(x)?x:f(x)};
const FN={SUM:a=>g(a,x=>f(u(x))),AVERAGE:a=>g(a,x=>x.length?f(u(x)/x.length):B),MIN:a=>g(a,x=>x.length?Math.min(...x):0),MAX:a=>g(a,x=>x.length?Math.max(...x):0),COUNT:a=>{let n=0;for(let x of a){let y=q(x);if(y){for(let v of o(y))n+=typeof v=='number'}else{let v=r(x);n+=+(typeof v=='number'||typeof v=='boolean'||(typeof v=='string'&&NT.test(v)))}}return n},IF:a=>{if(n(a,2,3))return A;let c=b(r(a[0]));if(e(c))return c;return c?r(a[1]):a[2]?r(a[2]):false},VLOOKUP:a=>{if(n(a,3,4))return A;let v=r(a[0]);if(e(v))return v;if(v==null)return F;let y=q(a[1]);if(!y)return A;let c=i(a[2]);if(e(c))return c;let p=b(r(a[3]??['l',true]));if(e(p))return p;if(c<1)return A;if(c>y[3]-y[1]+1)return C;let k=h(v,o([0,y[1],y[2],y[1],y[4]]),p?1:0);return k<0?F:j(y[1]+c-1,y[2]+k)},INDEX:a=>{if(n(a,2,3))return A;let y=q(a[0]);if(!y)return A;let r=i(a[1]);if(e(r))return r;let c=a[2]?i(a[2]):1;if(e(c))return c;if(!a[2]&&y[2]==y[4]&&y[3]>y[1])c=r,r=1;if(r<1||c<1)return A;if(r>y[4]-y[2]+1||c>y[3]-y[1]+1)return C;return j(y[1]+c-1,y[2]+r-1)},MATCH:a=>{if(n(a,2,3))return A;let v=r(a[0]);if(e(v))return v;if(v==null)return F;let y=q(a[1]);if(!y)return A;let t=a[2]?i(a[2]):1;if(e(t))return t;t=Math.sign(t);if(y[2]!=y[4]&&y[1]!=y[3])return F;let k=h(v,o(y),t);return k<0?F:k+1},CONCAT:a=>{let s='';for(let x of a){let y=q(x);for(let v of y?o(y):[r(x)]){let w=t(v);if(e(w))return w;s+=w}}return s},LEFT:a=>y(a,1),RIGHT:a=>y(a,0),LEN:a=>{if(n(a,1,1))return A;let w=t(r(a[0]));return e(w)?w:w.length},DATE:a=>{if(n(a,3,3))return A;let p=a.map(i),z=p.find(e);if(z)return z;let[y,m,d]=p;if(y<1900||y>9999)return G;let s=Date.UTC(y,m-1,d)/864e5+25569;return s!=s||s<61||s>2958465?G:s},YEAR:a=>x(a,0),MONTH:a=>x(a,1),DAY:a=>x(a,2)};
function r(n){switch(n[0]){case 'l':return n[1];case 'r':return j(n[1],n[2]);case 'R':return A;case 'n':return D;case 'u':{let v=r(n[2][0]),x;return n[1]=='+'?v:e(x=m(v))?x:-x||0}case 'p':{let x=m(r(n[2][0]));return e(x)?x:x/100}case 'f':return(FN[n[1]]||(()=>D))(n[2]);case 'b':{let a=r(n[2][0]),b=r(n[2][1]),o=n[1];if(o=='&')return((s,t)=>e(s)?s:e(t)?t:s+t)(t(a),t(b));if('=<>'.includes(o[0])){if(e(a))return a;if(e(b))return b;let u='<=>'[d(a,b)+1];return o[1]?o=='>='?u!='<':o=='<='?u!='>':u!='=':u==o}let x=m(a);if(e(x))return x;let y=m(b);if(e(y))return y;let p=x**y;return{'+':f(x+y),'-':f(x-y),'*':f(x*y),'/':y==0?B:f(x/y)}[o]??(x==0?(y==0?G:y<0?B:f(p)):p!=p?G:f(p))}}}
let a='';for(let x of cs)if(x.f)a+=x.ref+'\t'+v(j(x.c,x.r))+'\n';return a}
for(let id of fs.readdirSync('/input')){let o='/output/'+id;fs.mkdirSync(o,{recursive:!0});fs.writeFileSync(o+'/values.txt',run(fs.readFileSync('/input/'+id+'/workbook.txt','utf8')))}
