import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const[D,V,R,M,A,U,C]='#DIV/0!|#VALUE!|#REF!|#NAME?|#N/A|#NUM!|#CIRC!'.split('|').map(e=>({e}));
const isE=v=>v&&v.e,fl=Math.floor;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|((?:\$?[A-Z]\$?\d+:)?\$?[A-Z]\$?\d+)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
let RC,Q,T;
function parse(src){
RC=[];
const ts=[];let m,i=0;
while((m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]===v;
const OP=['<>=<><=','&','+-','*/','^',''];
const ex=d=>{let a=d===5?un():ex(d+1);while(OP[d].includes(ts[i]?.[5]))a=[5,ts[i++][5],a,ex(d+1)];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return[0,+t[1]];
if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q]=t[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]),g=q||p,n=[1,Math.min(p[0],g[0]),Math.min(p[1],g[1]),Math.max(p[0],g[0]),Math.max(p[1],g[1]),q?0:1];RC.push(n);return n;}
if(t[4]){const w=t[4].toUpperCase();if(!op('('))return[0,{TRUE:true,FALSE:false}[w]??M];const a=[];for(i++;!op(')');i+=op(','))a.push(ex(0));i++;return[4,w,a];}
if(t[5]==='(')return[ex(0),i++][0];
};
const un=()=>{let a=op('-')||op('+')?[2,ts[i++][5],un()]:prim();for(;op('%');i++)a=[3,a];return a;};
return ex(0);
}
const EPM=-2209161600000;
function workbook(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),k=r*32+c;
if(s[0]==='='){cells.set(k,[parse(s.slice(1)),,RC,c,r]);order.push([ref,k]);}
else cells.set(k,[,s[0]==="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s)]);
}
const Fs=[...cells].filter(x=>x[1][0]);
const dp=new Map();
for(const[k,x]of Fs){
const s=new Set();
for(const q of x[2])for(const[k2,y]of Fs)if(y[3]>=q[1]&&y[3]<=q[3]&&y[4]>=q[2]&&y[4]<=q[4])s.add(k2);
dp.set(k,s);
}
const circ=new Set();
for(const[k]of Fs){
const s=new Set([k]),q=[...dp.get(k)];
while(q.length){const w=q.pop();if(w===k){circ.add(k);break;}if(!s.has(w)){s.add(w);q.push(...dp.get(w));}}
}
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>v===+v?v:v===null||v===false?0:isE(v)?v:v===true?1:(m=>m?m[2]?+m[1]/100:+m[1]:V)(v.match(NT));
const toT=v=>v===null?'':isE(v)?v:v===true?'TRUE':v===false?'FALSE':v.toPrecision?''+(+v.toPrecision(15)):v;
const toB=v=>v===true||v===false?v:isE(v)?v:v===null?false:v===+v?v!==0:{TRUE:true,FALSE:false}[v=v.toUpperCase()]??V;
const rk=v=>v===+v?0:v.length===undefined?2:1;
const bl=x=>x===+x?0:x.length===undefined?false:'';
const ord=(a,b)=>{
if(a===null&&b===null)return 0;
if(a===null)a=bl(b);
if(b===null)b=bl(a);
const x=rk(a),d=x-rk(b);
if(d)return d<0?-1:1;
if(x===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;
return+a<+b?-1:+a>+b?1:0;
};
const fin=x=>isFinite(x)?x:U;
const iv=n=>{const v=toN(ev(n));return isE(v)?v:v-v%1;};
const val=k=>{const x=cells.get(k);return!x?null:x[0]?circ.has(k)?C:x[1]===undefined?(x[1]=ev(x[0])??0):x[1]:x[1];};
const all=(c1,r1,c2,r2)=>{const o=[];for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)o.push(val(r*32+c));return o;};
const vs=(n,c)=>n[0]===1?all(n[1],n[2],n[3],n[4]):[c?toN(ev(n)):ev(n)];
const look=(v,l,t)=>{
let f=-1,k=-1;
for(const x of l){k++;
if(x===null||isE(x)||rk(x)!==rk(v))continue;
const o=ord(x,v);
if(!t){if(!o)return k;}
else if(t>0?o<=0:o>=0)f=k;
else break;
}
return f;
};
const nz=(a,f)=>{const o=[];for(const n of a)for(const v of vs(n,1)){if(isE(v))return v;if(v===+v)o.push(v);}return f(o);};
const side=(a,l)=>{
const t=toT(ev(a[0]));
if(isE(t))return t;
const n=iv(a[1]||[0,1]);
if(isE(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n);
};
const part=(a,k)=>{
let n=toN(ev(a[0]));
return isE(n)?n:(n=fl(n))<61||n>2958465?U:[(T=new Date(EPM+n*864e5)).getUTCFullYear(),T.getUTCMonth()+1,T.getUTCDate()][k];
};
const vl=a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;return(Q=a[1])[0]===1?v:V;};
const F={
SUM:a=>nz(a,x=>fin(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>nz(a,x=>x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):D),
MIN:a=>nz(a,x=>x.length?Math.min(...x):0),
MAX:a=>nz(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{
let n=0;
for(const x of a){const r=x[0]===1;for(const v of vs(x))if(v===+v||!r&&(v===true||v===false||v&&!isE(toN(v))))n++;}
return n;
},
IF:a=>{
const c=toB(ev(a[0]));
if(isE(c))return c;
return ev(a[c?1:2]||[0,false]);
},
VLOOKUP:a=>{
const v=vl(a);
if(isE(v))return v;
const q=Q;
const c=iv(a[2]);
if(isE(c))return c;
const p=toB(ev(a[3]||[0,true]));
if(isE(p))return p;
if(c<1||c>q[3]-q[1]+1)return c<1?V:R;
const k=look(v,all(q[1],q[2],q[1],q[4]),p?1:0);
return k<0?A:val((q[2]+k)*32+q[1]+c-1);
},
INDEX:a=>{
const q=a[0];
if(q[0]!==1)return V;
let r=iv(a[1]);
if(isE(r))return r;
let c=1;
if(a[2]){c=iv(a[2]);if(isE(c))return c;}
else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1;}
if(r<1||c<1||r>q[4]-q[2]+1||c>q[3]-q[1]+1)return r<1||c<1?V:R;
return val((q[2]+r-1)*32+q[1]+c-1);
},
MATCH:a=>{
const v=vl(a);
if(isE(v))return v;
const q=Q;
let t=a[2]?iv(a[2]):1;
if(isE(t))return t;
if(q[2]!==q[4]&&q[1]!==q[3])return A;
const k=look(v,all(q[1],q[2],q[3],q[4]),t);
return k<0?A:k+1;
},
CONCAT:a=>{
let s='';
for(const n of a)for(const v of vs(n)){if(isE(v))return v;s+=toT(v);}
return s;
},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{
const t=toT(ev(a[0]));
return isE(t)?t:t.length;
},
DATE:a=>{
const p=a.map(iv),e=p.find(isE);
if(e)return e;
const[y,m,d]=p;
if(y<1900||y>9999)return U;
const mo=y*12+m-1,yy=fl(mo/12),t=new Date(0);
t.setUTCFullYear(yy,mo-yy*12,1);
const s=(t-EPM)/864e5+d-1;
return isFinite(s)&&s>=61&&s<=2958465?s:U;
},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function ev(n){
const k=n[0];
if(k===0)return n[1];
if(k===1)return n[5]?val(n[2]*32+n[1]):V;
if(k===2||k===3){const y=ev(n[2]??n[1]),x=k===2&&n[1]==='+'?y:toN(y);if(isE(x))return x;return k===3?x/100:n[1]==='+'?y:-x||0;}
if(k===4)return(F[n[1]]||(()=>M))(n[2]);
return bin(n[1],ev(n[2]),ev(n[3]));
}
function bin(o,a,b){
if(o==='&')return((s,t)=>isE(s)?s:isE(t)?t:s+t)(toT(a),toT(b));
if('+-*/^'.includes(o)){
const x=toN(a),y=toN(b);
if(isE(x))return x;
if(isE(y))return y;
if(o==='/')return y===0?D:fin(x/y);
if(o==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return D;const p=x**y;return p!==p?U:fin(p);}
return fin(o==='+'?x+y:o==='-'?x-y:x*y);
}
if(isE(a))return a;
if(isE(b))return b;
const c=ord(a,b);
return o==='='?c==0:o==='<>'?c!=0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0;
}
const fmt=v=>isE(v)?v.e:v===true||v===false?v?'TRUE':'FALSE':v.toPrecision?String(v):JSON.stringify(v);
return order.map(([f,k])=>f+'\t'+fmt(val(k))+'\n').join('');
}
for(const d of readdirSync(I))mkdirSync(O+'/'+d,{recursive:true}),writeFileSync(O+'/'+d+'/values.txt',workbook(readFileSync(I+'/'+d+'/workbook.txt','utf8')));
