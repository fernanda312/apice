/* ÁPICE — Supabase partilhado SITIDY, site=apice (padrão NÁCAR). Chave publishable pública. */
const SB_URL='https://ebinlqzyeisityniwjwd.supabase.co';
const SB_KEY='sb_publishable_g-R4BDd6LBR1qf9T7-tVEQ_hHpawejQ';
const SITE='apice';
async function api(p,m,b,t,prefer){let r=await fetch(SB_URL+p,{method:m,headers:{apikey:SB_KEY,Authorization:'Bearer '+(t||SB_KEY),'Content-Type':'application/json',Prefer:prefer||'return=minimal'},body:b?JSON.stringify(b):undefined});let x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch(e){}if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description||j.hint))||x||r.status);return j;}
function sbNum(p){let d=new Date();return p+'-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+Math.random().toString(36).slice(2,6).toUpperCase();}
function sbToken(){return localStorage.getItem('apice_token')||null}
function sbLogado(){var t=sbToken();if(!t)return false;try{var p=JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(p.exp&&p.exp*1000>Date.now())return true;}catch(e){}localStorage.removeItem('apice_token');return false}
async function sbAuth(email,pass,register,name){try{let r=await api('/auth/v1/'+(register?'signup':'token?grant_type=password'),'POST',{email:email,password:pass,data:name?{name:name}:undefined});
 if(r&&r.access_token){localStorage.setItem('apice_token',r.access_token);localStorage.setItem('apice_email',email);return 'ok'}
 return register?'confirmar-email':'sem-token';}catch(e){return 'erro:'+e.message}}
async function sbSaveOrder(o){let n=o.codigo||sbNum(o.prefix||'PED');
 await api('/rest/v1/site_orders','POST',{site:SITE,order_number:n,customer_name:o.nome||'',phone:o.tel||'',email:o.email||'',address:o.endereco||'Maputo',payment_method:o.pay||'M-Pesa',items:o.items||[],subtotal:o.total||0,total:o.total||0,status:'pendente',notes:o.notes||''},sbToken());
 try{await api('/rest/v1/site_payments','POST',{site:SITE,order_number:n,provider:o.pay||'M-Pesa',phone:o.tel||'',amount:o.total||0,status:'pendente'},sbToken());
 await api('/rest/v1/rpc/upsert_site_customer','POST',{p_site:SITE,p_name:o.nome||'',p_email:o.email||'',p_phone:o.tel||'',p_address:o.endereco||'Maputo'});}catch(e){}
 return n;}
async function sbChatSend(texto,email){if(!/^\d+$/.test('1'))return;let conv=localStorage.getItem('apice_conv');
 if(!/^[0-9a-f-]{36}$/.test(conv||'')){conv=crypto.randomUUID();localStorage.setItem('apice_conv',conv);}
 await api('/rest/v1/site_chat_messages','POST',{site:SITE,conversation_id:conv,sender:'cliente',message:(email||'Cliente')+': '+texto},sbToken());return conv;}
async function sbChatLoad(){let conv=localStorage.getItem('apice_conv');if(!conv)return[];
 return await api('/rest/v1/rpc/get_site_chat_messages','POST',{p_site:SITE,p_conversation:conv}) || [];}
function sbQueue(kind,payload){try{let k='apice_pendentes_sync';let q=JSON.parse(localStorage.getItem(k)||'[]');
 q.push({kind:kind,payload:payload,at:new Date().toISOString()});localStorage.setItem(k,JSON.stringify(q));}catch(e){}}
