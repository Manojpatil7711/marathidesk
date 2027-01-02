import { Document, Packer, Paragraph, TextRun } from "docx";

function initDraftBuilder(){
 const messages={
  mr:{required:"कृपया * असलेली सर्व आवश्यक माहिती भरा. अपूर्ण मसुदा सादर करू नका.",reset:"भरलेली माहिती साफ करायची का?",copyDone:"प्रत तयार झाली ✓",copyFail:"प्रत तयार करता आली नाही. मसुदा निवडून प्रत करा.",copy:"मसुदा कॉपी करा",docx:"DOCX डाउनलोड",docxFail:"DOCX तयार करता आला नाही. पुन्हा प्रयत्न करा."},
  hi:{required:"कृपया * से चिह्नित सभी आवश्यक जानकारी भरें। अधूरा प्रारूप जमा न करें।",reset:"भरी हुई जानकारी मिटानी है?",copyDone:"प्रतिलिपि तैयार ✓",copyFail:"प्रतिलिपि नहीं बन सकी। प्रारूप चुनकर कॉपी करें।",copy:"प्रारूप कॉपी करें",docx:"DOCX डाउनलोड",docxFail:"DOCX तैयार नहीं हो सका। फिर से प्रयास करें।"},
  en:{required:"Complete all required fields marked with *. Do not submit an incomplete draft.",reset:"Clear the information you entered?",copyDone:"Copied ✓",copyFail:"Copy failed. Select the draft and copy it manually.",copy:"Copy draft",docx:"Download DOCX",docxFail:"Could not create the DOCX file. Please try again."}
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
    text=text.replaceAll("{{"+input.name+"}}",()=>value);
   }
   text=text.split(String.raw`\n`).join(String.fromCharCode(10));
   text=text.replace(/\{\{[^{}]+\}\}/g, "").replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, "\n\n").trim();
   output.textContent=text;
   if(copyButton)copyButton.textContent=msg.copy;
  };
  const missing=()=>inputs.filter(input=>input.dataset.required==="true"&&!input.value.trim());
  const validate=()=>{
   const empty=missing();
   if(empty.length){empty[0].focus();alert(msg.required);return false;}
   const invalid=inputs.find(input=>!input.checkValidity());
   if(invalid){invalid.focus();invalid.reportValidity();return false;}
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
  const exportButton=root.querySelector("#draft-export");
  exportButton?.addEventListener("click",async()=>{
   if(!validate())return;
   render();
   const oldLabel=exportButton.textContent;
   exportButton.disabled=true;
   exportButton.textContent="DOCX…";
   try{
    const heading=root.querySelector(".draft-print-area h2")?.textContent||"MarathiDesk Document";
    const lines=output.textContent.split(/\r?\n/);
    const signature=root.querySelector(".draft-sign")?.textContent||"";
    const signatureParagraphs=signature?signature.split(/\r?\n/).map(line=>new Paragraph({children:[new TextRun({text:line||" ",font:"Noto Sans Devanagari",size:24})],spacing:{after:140,line:360}})):[];
    const children=[new Paragraph({children:[new TextRun({text:heading,font:"Noto Sans Devanagari",bold:true,size:30})],spacing:{after:320}}),...lines.map(line=>new Paragraph({children:[new TextRun({text:line||" ",font:"Noto Sans Devanagari",size:24})],spacing:{after:140,line:360}})),...signatureParagraphs];
    const doc=new Document({sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1134,left:1134,right:1134}}},children}]});
    const blob=await Packer.toBlob(doc);
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download="marathidesk-document.docx";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
   }catch(error){
    console.error("DOCX export failed",error);
    alert(msg.docxFail);
   }finally{
    exportButton.disabled=false;
    exportButton.textContent=oldLabel;
   }
  });
  copyButton.addEventListener("click",async()=>{
   if(!validate())return;
   render();
   try{
    if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(output.textContent);
    else throw new Error("Clipboard API unavailable");
    copyButton.textContent=msg.copyDone;
   }catch{
    try{
     const range=document.createRange();
     range.selectNodeContents(output);
     const selection=window.getSelection();
     selection?.removeAllRanges();
     selection?.addRange(range);
     const copied=document.execCommand("copy");
     selection?.removeAllRanges();
     if(!copied)throw new Error("Legacy copy failed");
     copyButton.textContent=msg.copyDone;
    }catch{alert(msg.copyFail);}
   }
  });
  render();
 });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initDraftBuilder);else initDraftBuilder();