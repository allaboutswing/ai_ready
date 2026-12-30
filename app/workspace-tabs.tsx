"use client";
import {useEffect,useId,useRef,useState,type ReactNode,type KeyboardEvent} from "react";

export type WorkspaceTab={id:string;label:string;content:ReactNode};
type Props={tabs:WorkspaceTab[];value?:string;onChange?:(id:string)=>void;initial?:string;label?:string};
/** All panels remain mounted across tab changes so editing and validation state survives. */
export function WorkspaceTabs({tabs,value,onChange,initial,label="세부 업무"}:Props){
 const uid=useId(),buttons=useRef<(HTMLButtonElement|null)[]>([]),[local,setLocal]=useState(initial??tabs[0]?.id);
 const active=tabs.some(t=>t.id===(value??local))?(value??local):tabs[0]?.id;
 useEffect(()=>{const index=tabs.findIndex(t=>t.id===active),button=buttons.current[index];const bar=button?.parentElement;if(button&&bar){const left=button.getBoundingClientRect().left-bar.getBoundingClientRect().left+bar.scrollLeft,right=left+button.offsetWidth;if(left<bar.scrollLeft)bar.scrollLeft=left;else if(right>bar.scrollLeft+bar.clientWidth)bar.scrollLeft=right-bar.clientWidth;}},[active]);
 function select(id:string){if(id===active)return;setLocal(id);onChange?.(id);window.scrollTo({top:0,behavior:"auto"});}
 function keyboard(e:KeyboardEvent<HTMLButtonElement>,i:number){
  const next=e.key==="ArrowRight"?(i+1)%tabs.length:e.key==="ArrowLeft"?(i-1+tabs.length)%tabs.length:e.key==="Home"?0:e.key==="End"?tabs.length-1:-1;
  if(next<0)return;e.preventDefault();select(tabs[next].id);buttons.current[next]?.focus();
 }
 return <div className="workspace-tabs">
  <div className="workspace-tabbar" role="tablist" aria-label={label}>
   {tabs.map((t,i)=><button key={t.id} ref={el=>{buttons.current[i]=el;}} type="button" role="tab" id={uid+"-tab-"+t.id} aria-controls={uid+"-panel-"+t.id} aria-selected={active===t.id} tabIndex={active===t.id?0:-1} onKeyDown={e=>keyboard(e,i)} onClick={()=>select(t.id)}>{t.label}</button>)}
  </div>
  {tabs.map(t=><section key={t.id} id={uid+"-panel-"+t.id} role="tabpanel" aria-labelledby={uid+"-tab-"+t.id} hidden={active!==t.id} className="workspace-tabpanel">{t.content}</section>)}
 </div>;
}
