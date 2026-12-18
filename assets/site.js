'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,theme=$('#theme-toggle');
function themeLabel(){const dark=root.dataset.theme==='dark';theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');theme.title=theme.getAttribute('aria-label');theme.setAttribute('aria-pressed',String(dark))}
themeLabel();theme.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('crossttt-theme',root.dataset.theme)}catch{}themeLabel()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',e=>{try{if(localStorage.getItem('crossttt-theme'))return}catch{}root.dataset.theme=e.matches?'dark':'light';themeLabel()});
let noticeTimer;function notify(message){const n=$('#notice');n.textContent=message;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,3500)}
const video=$('#overview-video'),cover=$('#play-video'),chapters=$$('[data-time]');
async function startVideo(time) {
  cover.disabled=true;
  try {
    if (!video.hasAttribute('src')) video.src='assets/overview.mp4';
    if (typeof time==='number') video.currentTime=time;
    await video.play();
    cover.hidden=true;
  } catch (error) {
    if (error.name!=='AbortError') {
      cover.hidden=false;
      notify('Unable to play the video in this browser.');
    }
  } finally {
    cover.disabled=false;
  }
}
cover.addEventListener('click',()=>startVideo());video.addEventListener('play',()=>cover.hidden=true);
chapters.forEach(button=>button.addEventListener('click',()=>startVideo(Number(button.dataset.time))));
video.addEventListener('timeupdate',()=>{let active=video.currentTime>=67?67:video.currentTime>=28?28:0;chapters.forEach(button=>button.setAttribute('aria-current',String(Number(button.dataset.time)===active)))});
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
const tabs=$$('[data-panel]');function selectTab(tab){tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.getElementById('panel-'+t.dataset.panel).hidden=!active})}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();selectTab(tabs[n]);tabs[n].focus()})});
const dialog=$('#figure-dialog'),enlarged=$('#enlarged-figure');let previousFocus;
$$('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{previousFocus=button;const img=button.querySelector('img');enlarged.src=img.src;enlarged.alt=img.alt;$('#figure-dialog-title').textContent=button.dataset.zoom;dialog.showModal()}));
dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>{enlarged.removeAttribute('src');previousFocus?.focus({preventScroll:true})});
$('#copy-citation').addEventListener('click',async()=>{const value=$('#bibtex').textContent;let copied=false;try{await navigator.clipboard.writeText(value);copied=true}catch{const textarea=document.createElement('textarea');textarea.value=value;textarea.setAttribute('readonly','');textarea.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(textarea);textarea.select();copied=document.execCommand('copy');textarea.remove()}if(copied){$('#copy-citation').textContent='Copied';setTimeout(()=>$('#copy-citation').textContent='Copy BibTeX',2200)}else{const range=document.createRange();range.selectNodeContents($('#bibtex'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);notify('Citation selected. Press Ctrl+C or ⌘C to copy.')}});
