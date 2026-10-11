import { Pause, Play, Square } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const KEY = "c01_mission_timer";
type TimerState = { startedAt: number | null; accumulated: number; running: boolean };
const empty: TimerState = { startedAt: null, accumulated: 0, running: false };
function read(): TimerState { if (typeof window === "undefined") return empty; try { return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? empty; } catch { return empty; } }
function seconds(state: TimerState) { return Math.floor((state.accumulated + (state.running && state.startedAt ? Date.now() - state.startedAt : 0)) / 1000); }
function format(value: number) { const h=Math.floor(value/3600); const m=Math.floor(value%3600/60); const s=value%60; return [h,m,s].map(v=>String(v).padStart(2,"0")).join(":"); }

export function MissionTimer({ onFinish }: { onFinish: (seconds: number) => void }) {
  const [state,setState]=useState<TimerState>(empty); const [tick,setTick]=useState(0);
  useEffect(()=>setState(read()),[]);
  useEffect(()=>{ if(!state.running)return; const id=setInterval(()=>setTick(v=>v+1),1000); return()=>clearInterval(id); },[state.running]);
  const save=(next:TimerState)=>{setState(next);localStorage.setItem(KEY,JSON.stringify(next));};
  const start=()=>save({startedAt:Date.now(),accumulated:0,running:true});
  const toggle=()=>{if(state.running){save({startedAt:null,accumulated:seconds(state)*1000,running:false});}else{save({...state,startedAt:Date.now(),running:true});}};
  const finish=()=>{const value=seconds(state);localStorage.removeItem(KEY);setState(empty);onFinish(value);};
  void tick;
  return <section className="border border-border bg-card p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><span className="font-mono text-[10px] text-primary">CRONÔMETRO // OPERAÇÃO ATUAL</span><strong className="mt-1 block font-display text-4xl tabular-nums">{format(seconds(state))}</strong></div><div className="flex gap-2">{state.accumulated===0&&!state.running?<Button onClick={start}><Play/>Iniciar estudos</Button>:<><Button variant="outline" onClick={toggle}>{state.running?<Pause/>:<Play/>}{state.running?"Pausar":"Continuar"}</Button><Button variant="destructive" onClick={finish}><Square/>Encerrar</Button></>}</div></div></section>;
}