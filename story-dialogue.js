import {voiceClips} from './voice-clips.js?v=2';

const VOICE_BASE=new URL('./media/',import.meta.url);
let voiceIndexP=null;const voiceBundles={},voiceBlobs={},voiceUrls={};
const loadVoiceIndex=()=>voiceIndexP??=fetch(new URL('voice-index.json',VOICE_BASE)).then(r=>r.json());
const loadVoiceBundle=sp=>voiceBundles[sp]??=fetch(new URL(`voice-${sp}.mp3`,VOICE_BASE)).then(r=>r.arrayBuffer()).then(b=>(voiceBlobs[sp]=b));
let voiceIndex=null;
function clipUrlNow(clip){
  if(voiceUrls[clip])return voiceUrls[clip];
  const sp=clip.split('/')[0],buf=voiceBlobs[sp],e=voiceIndex?.[clip];
  if(!buf||!e){loadVoiceBundle(sp).catch(()=>{});return null;}
  return voiceUrls[clip]=URL.createObjectURL(new Blob([buf.slice(e[0],e[0]+e[1])],{type:'audio/mpeg'}));
}
async function clipUrl(clip){
  voiceIndex=await loadVoiceIndex();
  await loadVoiceBundle(clip.split('/')[0]);
  return clipUrlNow(clip);
}


const DIALOGUE_VOICE_ACTIVE = false;
const VOICE_KEY = 'tabernacle-dialogue-voice-v2';
const strings = {
  next:['下一句','Next line'], repeat:['重听','Replay'],
  on:['关闭语音','Mute voice'], off:['开启语音','Enable voice'],
  voice:['对白语音','Dialogue voice'],
  blocked:['点「重听」播放这一句。','Select Replay to hear this line.'],
  unavailable:['此设备暂无法播放这句语音。','This device could not play this line.'],
};

export function splitDialogue(text, language) {
  if (typeof Intl.Segmenter==='function') {
    return Array.from(new Intl.Segmenter(language,{granularity:'sentence'}).segment(text),
      item=>item.segment.trim()).filter(Boolean);
  }
  return text.match(/[^。！？.!?]+[。！？.!?]*[”’"']*/gu)?.map(part=>part.trim()).filter(Boolean) ?? [text];
}

export function createDialogueVoice({storage, Audio=globalThis.Audio}={}) {
  const available=false;
  let enabled=available, stamp=0, player;
  try {enabled=available&&storage?.getItem(VOICE_KEY)!=='off';} catch {}
  const clipFor=(text,language,character)=>voiceClips[character]?.[language]?.[text];
  function stop() {
    stamp++;
    if(player) {
      player.pause();
      player.onerror=null;
    }
  }
  return {
    has:(text,language,character)=>available&&!!clipFor(text,language,character),
    enabled:()=>enabled,
    toggle(){
      enabled=!enabled;
      try{storage?.setItem(VOICE_KEY,enabled?'on':'off');}catch{}
      if(!enabled)stop();
    },
    stop,
    speak(text, language, character, failed=()=>{}){
      stop();
      const clip=clipFor(text,language,character);
      if(!available||!enabled||!clip)return;
      const token=stamp;
      let reported=false;
      const report=error=>{
        if(token!==stamp||reported)return;
        reported=true;
        failed(error?.name==='NotAllowedError'?'blocked':'unavailable');
      };
      try {
        player??=new Audio();
        const go=source=>{
          if(token!==stamp)return;
          if(player.src===source&&!player.error)player.currentTime=0;
          else player.src=source;
          player.onerror=report;
          player.play()?.catch(report);
        };
        const ready=clipUrlNow(clip);
        if(ready)go(ready);else clipUrl(clip).then(go,report);
      } catch(error) {report(error);}
    },
  };
}

export function createStoryDialogue({host, getLanguage, voice}) {
  let page, beat=0, sentence=0, first;
  const tr=value=>value[getLanguage()==='en'?1:0];
  function node(tag,text,className) {
    const element=document.createElement(tag);
    if(text)element.textContent=text;
    if(className)element.className=className;
    return element;
  }
  function button(label,select,className){
    const element=node('button',tr(label),className);
    element.type='button';element.onclick=select;
    return element;
  }
  function render({speak=false,focus=false}={}){
    if(!page)return;
    const now=page.lines[beat], language=getLanguage();
    const phrases=splitDialogue(tr(now.text),language);
    sentence=Math.min(sentence, Math.max(0,phrases.length-1));
    const line=phrases[sentence]??tr(now.text);
    const more=sentence<phrases.length-1||beat<page.lines.length-1;
    host.replaceChildren();
    if(page.echo)host.append(node('p',tr([ '你：'+page.echo[0], 'You: '+page.echo[1] ]),'story-echo'));
    const bubble=node('div',null,'story-line');
    const title=node('p',tr(now.name),'story-speaker');
    const words=node('p',line,'story-words');
    words.setAttribute('aria-live','polite');
    bubble.append(title,words);
    host.append(bubble);
    const feedback=node('p',null,'story-voice-status');
    feedback.setAttribute('role','status');feedback.hidden=true;
    const play=()=>{
      feedback.hidden=true;
      voice.speak(line,language,now.id,error=>{
        feedback.textContent=tr(strings[error]);feedback.hidden=false;
      });
    };
    const actions=node('div',null,'story-actions');
    if(more) {
      actions.append(button(strings.next,()=>{
        if(sentence<phrases.length-1)sentence++;
        else {beat++;sentence=0;}
        render({speak:true,focus:true});
      },'story-primary'));
    } else {
      for(const choice of page.actions??[]) actions.append(button(choice.label,choice.select,choice.primary?'story-primary':''));
    }
    first=actions.querySelector('button');
    host.append(actions);
    const voiced=voice?.has(line,language,now.id);
    if(voiced){
      const bar=node('div',null,'story-voice');
      const toggle=button(voice.enabled()?strings.on:strings.off,()=>{
        voice.toggle();
        toggle.textContent=tr(voice.enabled()?strings.on:strings.off);
        toggle.setAttribute('aria-pressed',String(voice.enabled()));
        replay.disabled=!voice.enabled();
        if(voice.enabled())play();
        else feedback.hidden=true;
      });
      toggle.setAttribute('aria-label',tr(strings.voice));
      toggle.setAttribute('aria-pressed',String(voice.enabled()));
      const replay=button(strings.repeat,play);
      replay.disabled=!voice.enabled();
      bar.append(toggle,replay);
      host.append(bar,feedback);
      first??=toggle;
    }
    if(speak&&voiced&&voice.enabled())play();
    if(focus)first?.focus();
  }
  return {
    show(content, options={}){page=content;beat=0;sentence=0;render(options);},
    rerender(){voice?.stop();render();},
    stop(){voice?.stop();page=null;},
    focus(){first?.focus();},
  };
}
