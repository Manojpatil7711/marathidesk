function initDraftBuilder(){
 document.querySelectorAll(".draft-layout").forEach((root)=>{
  if(root.dataset.ready==="1")return;root.dataset.ready="1";
  const inputs=[...root.querySelectorAll(".draft-field textarea")],output=root.querySelector(".draft-output");
  const original=output.dataset.template;
  const render=()=>{let text=original;for(const input of inputs){const value=input.value.trim()||"________________";text=text.replaceAll("{{"+input.name+"}}",value);}output.textContent=text;};
  const missing=()=>inputs.filter(input=>input.dataset.required==="true"&&!input.value.trim());
  const validate=()=>{const empty=missing();if(empty.length){empty[0].focus();alert("कृपया * असलेली सर्व आवश्यक माहिती भरा. अपूर्ण मसुदा सादर करू नका.");return false;}return true;};
  inputs.forEach(input=>input.addEventListener("input",render));
  root.querySelector("#draft-reset").addEventListener("click",()=>{if(inputs.some(x=>x.value)&&!confirm("भरलेली माहिती साफ करायची का?"))return;inputs.forEach(x=>x.value="");render();});
  root.querySelector("#draft-print").addEventListener("click",()=>{if(!validate())return;render();window.print();});
  root.querySelector("#draft-copy").addEventListener("click",async()=>{if(!validate())return;render();try{await navigator.clipboard.writeText(output.textContent);root.querySelector("#draft-copy").textContent="कॉपी झाले ✓";}catch{alert("कॉपी करता आली नाही. मसुदा निवडून Copy करा.");}});
  render();
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initDraftBuilder);else initDraftBuilder();