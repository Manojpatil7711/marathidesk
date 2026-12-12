const dictionary = {
  namaskar:"नमस्कार", namaskaar:"नमस्कार", maharashtra:"महाराष्ट्र", marathi:"मराठी",
  majha:"माझा", majhya:"माझ्या", maza:"माझा", maze:"माझे", majhe:"माझे", majhi:"माझी",
  naav:"नाव", nav:"नाव", aahe:"आहे", ahe:"आहे", mi:"मी", mala:"मला",
  tumhi:"तुम्ही", tumcha:"तुमचा", tumchi:"तुमची", tumhala:"तुम्हाला", tu:"तू", amhi:"आम्ही", aamhi:"आम्ही",
  aamcha:"आमचा", apla:"आपला", apale:"आपले", kay:"काय", kase:"कसे",
  kasa:"कसा", kashi:"कशी", kuthe:"कुठे", kadhi:"कधी", ka:"का",
  dhanyavad:"धन्यवाद", dhanyawaad:"धन्यवाद", krupaya:"कृपया",
  shubhechha:"शुभेच्छा", abhar:"आभार", arj:"अर्ज", police:"पोलीस",
  sarkar:"सरकार", mahiti:"माहिती", madat:"मदत", pahije:"पाहिजे",
  kara:"करा", karu:"करू", karaycha:"करायचा", malaa:"मला",
  changla:"चांगला", changli:"चांगली", changale:"चांगले",
  ghar:"घर", paani:"पाणी", pani:"पाणी", paisa:"पैसा", paise:"पैसे",
  shala:"शाळा", pustak:"पुस्तक", mulga:"मुलगा", mulgi:"मुलगी",
  aaj:"आज", udya:"उद्या", kal:"काल", ata:"आता", nahi:"नाही",
  ho:"हो", nako:"नको", barobar:"बरोबर", liha:"लिहा"
};
const consonants = [
 ["ksh","क्ष"],["dny","ज्ञ"],["gy","ज्ञ"],["chh","छ"],["sh","श"],["kh","ख"],["gh","घ"],["ch","च"],["jh","झ"],["th","थ"],["dh","ध"],["ph","फ"],["bh","भ"],["zh","झ"],["ng","ङ"],["ny","ञ"],
 ["k","क"],["g","ग"],["c","च"],["j","ज"],["T","ट"],["D","ड"],["N","ण"],["t","त"],["d","द"],["n","न"],["p","प"],["b","ब"],["m","म"],["y","य"],["r","र"],["l","ल"],["v","व"],["w","व"],["s","स"],["h","ह"],["L","ळ"],["ळ","ळ"],["f","फ"],["q","क"],["z","ज़"]
];
const vowels = [["aa","आ"],["ii","ई"],["ee","ई"],["uu","ऊ"],["oo","ऊ"],["ai","ऐ"],["au","औ"],["a","अ"],["i","इ"],["e","ए"],["u","उ"],["o","ओ"],["R","ऋ"]];
const signs = {आ:"ा",ई:"ी",ऊ:"ू",ऐ:"ै",औ:"ौ",इ:"ि",ए:"े",उ:"ु",ओ:"ो",ऋ:"ृ",अ:""};
function transliterateToken(token) {
 const trailing = token.match(/[.,!?;:।]+$/)?.[0] || "";
 const word = trailing ? token.slice(0, -trailing.length) : token;
 if (/^[A-Z0-9]{2,}$/.test(word)) return token;
 const lower=word.toLowerCase();
 if(dictionary[lower]) return dictionary[lower] + trailing;
 const source = /^[A-Z][a-z]/.test(word) ? lower : word;
 let out="", i=0;
 while(i<source.length){
   const rest=source.slice(i);
   const c=consonants.find(([key])=>rest.startsWith(key));
   if(c){
     out+=c[1]; i+=c[0].length;
     const v=vowels.find(([key])=>source.slice(i).startsWith(key));
     if(v){out+=signs[v[1]];i+=v[0].length;}
     else out+="्";
     continue;
   }
   const v=vowels.find(([key])=>rest.startsWith(key));
   if(v){out+=v[1];i+=v[0].length;continue;}
   out+=source[i];i++;
 }
 return out.replace(/्$/,"") + trailing;
}
function convertRoman(value){return value.split(/(\s+)/).map(part=>/^\s+$/.test(part)?part:transliterateToken(part)).join("");}
export default function initTypingStudio(){
 const editor=document.querySelector("#editor");
 if(!editor || editor.dataset.ready==="1") return;
 editor.dataset.ready="1";
 const counter=document.querySelector("#counter"), language=document.querySelector("#writing-language");
 const locale=document.documentElement.lang;
 const labels={mr:{words:"शब्द",chars:"अक्षरे",clear:"संपूर्ण मजकूर साफ करायचा आहे का?",empty:"कॉपी करण्यासाठी मजकूर लिहा.",done:"कॉपी झाले ✓",fail:"मजकूर निवडला आहे. प्रत तयार करा."},hi:{words:"शब्द",chars:"अक्षर",clear:"क्या आप पूरा पाठ हटाना चाहते हैं?",empty:"कॉपी करने के लिए पाठ लिखें।",done:"कॉपी हो गया ✓",fail:"पाठ चुन लिया गया है। प्रतिलिपि बनाएँ।"},en:{words:"words",chars:"characters",clear:"Clear all text?",empty:"Enter text to copy.",done:"Copied ✓",fail:"Text selected. Use Copy."}}[locale]||{words:"words",chars:"characters",clear:"Clear all text?",empty:"Enter text to copy.",done:"Copied ✓",fail:"Text selected. Use Copy."};
 const roman=document.querySelector("#roman-input"), preview=document.querySelector("#roman-preview");
 const undoButton=document.querySelector("#undo"),redoButton=document.querySelector("#redo");
 const history=[editor.value];let historyIndex=0;
 const syncHistoryButtons=()=>{undoButton.disabled=historyIndex<=0;redoButton.disabled=historyIndex>=history.length-1;};
 const remember=()=>{if(history[historyIndex]===editor.value)return;history.splice(historyIndex+1);history.push(editor.value);if(history.length>101)history.shift();historyIndex=history.length-1;syncHistoryButtons();};
 const restore=(index)=>{historyIndex=index;editor.value=history[historyIndex];editor.focus();updateCount();syncHistoryButtons();};
 const updateCount=()=>{const value=editor.value.trim(),activeLocale=language.value||locale;const words=typeof Intl!=="undefined"&&Intl.Segmenter?[...new Intl.Segmenter(activeLocale,{granularity:"word"}).segment(value)].filter(x=>x.isWordLike).length:(value?value.split(/\s+/u).length:0);const chars=typeof Intl!=="undefined"&&Intl.Segmenter?[...new Intl.Segmenter(activeLocale,{granularity:"grapheme"}).segment(editor.value)].length:[...editor.value].length;counter.textContent=words+" "+labels.words+" · "+chars+" "+labels.chars;};
 const updatePreview=()=>{preview.textContent=roman.value?convertRoman(roman.value):"नमस्कार";};
 editor.addEventListener("input",()=>{remember();updateCount();});
 undoButton.addEventListener("click",()=>{if(historyIndex>0)restore(historyIndex-1);});
 redoButton.addEventListener("click",()=>{if(historyIndex<history.length-1)restore(historyIndex+1);});
 document.querySelector("#clean").addEventListener("click",()=>{
   if(!editor.value.trim())return;
   const cleaned=editor.value.replace(/\r\n?/g,"\n").split("\n").map(line=>line.replace(/[ \t]{2,}/g," ").replace(/[ \t]+([,.;:!?।])/g,"$1").trim()).join("\n").replace(/\n{3,}/g,"\n\n");
   if(cleaned!==editor.value){editor.value=cleaned;remember();updateCount();}
 });
 language.addEventListener("change",()=>{editor.lang=language.value;updateCount();editor.focus();});
 roman.addEventListener("input",updatePreview);
 document.querySelector("#roman-insert").addEventListener("click",()=>{
   if(!roman.value.trim()) return;
   const start=editor.selectionStart,end=editor.selectionEnd;
   const converted=convertRoman(roman.value);
   editor.setRangeText(converted,start,end,"end");remember();editor.focus();updateCount();
 });
 document.querySelector("#roman-clear").addEventListener("click",()=>{roman.value="";updatePreview();roman.focus();});
 document.querySelector("#clear").addEventListener("click",()=>{if(editor.value&&confirm(labels.clear)){editor.value="";remember();updateCount();editor.focus();}});
 document.querySelector("#copy").addEventListener("click",async()=>{if(!editor.value){alert(labels.empty);return;}try{await navigator.clipboard.writeText(editor.value);document.querySelector("#copy").textContent=labels.done;}catch{editor.select();alert(labels.fail);}});
 updateCount();updatePreview();
}
