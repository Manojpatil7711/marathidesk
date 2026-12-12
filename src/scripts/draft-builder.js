function initDraftBuilder(){
 const messages={
  mr:{required:"कृपया * असलेली सर्व आवश्यक माहिती भरा. अपूर्ण मसुदा सादर करू नका.",reset:"भरलेली माहिती साफ करायची का?",copyDone:"प्रत तयार झाली ✓",copyFail:"प्रत तयार करता आली नाही. मसुदा निवडून प्रत करा.",copy:"मसुदा कॉपी करा"},
  hi:{required:"कृपया * से चिह्नित सभी आवश्यक जानकारी भरें। अधूरा प्रारूप जमा न करें।",reset:"भरी हुई जानकारी मिटानी है?",copyDone:"प्रतिलिपि तैयार ✓",copyFail:"प्रतिलिपि नहीं बन सकी। प्रारूप चुनकर कॉपी करें।",copy:"प्रारूप कॉपी करें"},
  en:{required:"Complete all required fields marked with *. Do not submit an incomplete draft.",reset:"Clear the information you entered?",copyDone:"Copied ✓",copyFail:"Copy failed. Select the draft and copy it manually.",copy:"Copy draft"}
 };
 document.querySelectorAll(".draft-layout").forEach((root)=>{
  if(root.dataset.ready==="1")return;
  root.dataset.ready="1";
  const locale=root.closest(".studio")?.dataset.locale||"mr";
  const msg=messages[locale]||messages.mr;
  const inputs=[...root.querySelectorAll(".draft-field textarea, .draft-field input, .draft-field select")];
  const output=root.querySelector(".draft-output");
  const original=output.dataset.template;
  const copyButton=root.querySelector("#draft-copy");
  const render=()=>{
   let text=original;
   for(const input of inputs){
    const value=input.value.trim()||"________________";
    text=text.replaceAll("{{"+input.name+"}}",value);
   }
   output.textContent=text;
   if(copyButton)copyButton.textContent=msg.copy;
  };
  const missing=()=>inputs.filter(input=>input.dataset.required==="true"&&!input.value.trim());
  const validate=()=>{
   const empty=missing();
   if(empty.length){empty[0].focus();alert(msg.required);return false;}
   return true;
  };
  inputs.forEach(input=>input.addEventListener(input.tagName==="SELECT"?"change":"input",render));
  root.querySelector("#draft-reset").addEventListener("click",()=>{
   if(inputs.some(x=>x.value)&&!confirm(msg.reset))return;
   inputs.forEach(x=>x.value="");
   render();
  });
  root.querySelector("#draft-print").addEventListener("click",()=>{
   if(!validate())return;
   render();
   window.print();
  });
  copyButton.addEventListener("click",async()=>{
   if(!validate())return;
   render();
   try{await navigator.clipboard.writeText(output.textContent);copyButton.textContent=msg.copyDone;}
   catch{alert(msg.copyFail);}
  });
  render();
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initDraftBuilder);else initDraftBuilder();