/* Connexion en ligne robuste : on se branche sur plusieurs serveurs publics gratuits en même temps.
Si un réseau en bloque un, les autres prennent le relais. Ajoute #diag à l'adresse pour voir l'état. */
document.addEventListener('DOMContentLoaded',function(){
var M=window.mqtt;if(!M)return;
var q=new URLSearchParams(location.search).get('broker');
var LIST=q?q.split(',').map(function(u){return [u,{}]}):[
['wss://broker.hivemq.com:8884/mqtt',{}],
['wss://broker.emqx.io:8084/mqtt',{}],
['wss://test.mosquitto.org:8081',{}],
['wss://public.cloud.shiftr.io',{username:'public',password:'public'}]
];
var diag=null;
function showDiag(cs){if(location.hash!=='#diag')return;if(!diag){diag=document.createElement('pre');diag.style.cssText='position:fixed;left:8px;right:8px;bottom:90px;z-index:99;background:#000c;color:#7be0a8;font:12px monospace;padding:8px;border-radius:10px;white-space:pre-wrap';document.body.appendChild(diag)}
diag.textContent=cs.map(function(c,i){return (c.connected?'OK   ':'--   ')+LIST[i][0]}).join('\n')}
window.mqtt={connect:function(_,opts){
var hs={connect:[],message:[],error:[]},subs={},cs;
function fire(e,a,b){(hs[e]||[]).forEach(function(f){try{f(a,b)}catch(x){}})}
cs=LIST.map(function(l,i){
var c=M.connect(l[0],Object.assign({},opts,l[1],{clientId:(opts.clientId||'v')+'_'+i,connectTimeout:8000,reconnectPeriod:3000}));
c.on('connect',function(){Object.keys(subs).forEach(function(t){c.subscribe(t,subs[t])});fire('connect');showDiag(cs)});
c.on('message',function(t,b){fire('message',t,b)});
c.on('close',function(){showDiag(cs)});
c.on('error',function(){});
return c});
setInterval(function(){showDiag(cs)},2000);
var api={
on:function(e,f){(hs[e]=hs[e]||[]).push(f);return api},
subscribe:function(t,o){subs[t]=o;cs.forEach(function(c){if(c.connected)c.subscribe(t,o)});return api},
publish:function(t,m,o,cb){var live=cs.filter(function(c){return c.connected}),n=live.length;if(!n){if(cb)cb();return api}
live.forEach(function(c){c.publish(t,m,o,function(){if(--n===0&&cb)cb()})});return api},
end:function(f){cs.forEach(function(c){c.end(f)});return api}
};
Object.defineProperty(api,'connected',{get:function(){return cs.some(function(c){return c.connected})}});
return api}};
});
