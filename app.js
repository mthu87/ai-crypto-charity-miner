const $=id=>document.getElementById(id),KEY='aicm_wallets_v1';
function getWallets(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
function safe(s){return String(s).replace(/[&amp;&lt;&gt;"']/g,c=>({'&':'&amp;','&lt;':'&lt;','&gt;':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){const a=getWallets();$('walletList').innerHTML=a.length?a.map((w,i)=>'&lt;div class="split"&gt;&lt;span&gt;&lt;b&gt;'+safe(w.asset)+'&lt;/b&gt;&lt;br&gt;&lt;small&gt;'+safe(w.address)+(w.tag?' · tag '+safe(w.tag):'')+'&lt;/small&gt;&lt;/span&gt;&lt;button type="button" data-remove="'+i+'"&gt;Remove&lt;/button&gt;&lt;/div&gt;').join(''):'No addresses saved in this browser yet.'}
$('asset').addEventListener('change',()=>$('tagLabel').classList.toggle('hidden',$('asset').value!=='XRP'));
$('walletForm').addEventListener('submit',e=>{e.preventDefault();const asset=$('asset').value,address=$('address').value.trim(),tag=$('tag').value.trim();if(!address)return;if(asset==='XRP'&&!tag){alert('Enter the XRP destination tag if required.');return}const a=getWallets().filter(w=>w.asset!==asset);a.push({asset,address,tag:asset==='XRP'?tag:''});localStorage.setItem(KEY,JSON.stringify(a));$('address').value='';$('tag').value='';render()});
$('walletList').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(!b)return;const a=getWallets();a.splice(Number(b.dataset.remove),1);localStorage.setItem(KEY,JSON.stringify(a));render()});
$('simulate').addEventListener('click',()=>$('result').textContent='Sample comparison complete. No coins were mined and no profitability claim is made.');
render();
