"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, X, Check, Copy } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { setupReading } from "@/components/animations/scrollText";
import { siteConfig } from "@/config/site";
import { team, teamNotice, type Member } from "@/config/team";
import "./team.css";

function ContactMember({ person }: { person: Member }) {
  const [state, setState] = useState("ready");
  const { email, whatsapp, phone } = siteConfig.contact;
  const digits = (s:string) => s.replace(/\D/g,"");
  const message = `Hello ${siteConfig.name}, could I speak with ${person.name} about my project?`;
  const body = encodeURIComponent(message);
  const mail = (address:string) => "mailto:" + address + "?subject=" +
    encodeURIComponent("Project enquiry for "+person.name) + "&body=" + body;
  const href = person.email ? mail(person.email) :
    siteConfig.features.showWhatsapp && digits(whatsapp) ? "https://wa.me/"+digits(whatsapp)+"?text="+body :
    email ? mail(email) : digits(phone) ? "tel:"+phone : "";

  if (href) return <a className="at-action" href={href}>
    {href.startsWith("tel:") ? "Call the office" : href.startsWith("https:") ? "Open WhatsApp" : "Draft email"}
    <ArrowUpRight size={18}/>
  </a>;

  async function copy() {
    try { await navigator.clipboard.writeText(message); setState("copied"); }
    catch { setState("manual"); }
  }

  if (state==="manual") return <label className="at-manual">Select and copy your enquiry
    <textarea aria-label="Enquiry" readOnly value={message} rows={3} autoFocus onFocus={e=>e.currentTarget.select()}/>
  </label>;

  return <button type="button" className="at-action" onClick={copy} aria-live="polite">
    {state==="copied" ? <>Copied <Check size={16}/></> : <>Copy enquiry <Copy size={16}/></>}
  </button>;
}

export default function Team() {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const person = team[index];
  useGSAP(() => {
    if (root.current) return setupReading(root.current);
  }, {scope: root});

  if (!person) return null;
  function change(i:number) {
    select((i+team.length)%team.length);
    dialog.current?.scrollTo(0,0);
  }

  return (
    <section className="at-team" id="team" ref={root} aria-labelledby="team-title">
      <div className="at-inner">
        <div className="at-heading">
          <h2 data-reveal="group" id="team-title"><span>Meet the</span>{" "}<em>team.</em></h2>
          {teamNotice && <p className="at-note" data-reveal="">{teamNotice}</p>}
        </div>
        <ul className="at-people">
          {team.map((member,i)=>
            <li key={member.portrait}>
              <button type="button" aria-haspopup="dialog" aria-label={"View profile of "+member.name}
                onClick={()=>{change(i);dialog.current?.showModal();}}>
                <span className="at-photo">
                  <Image src={member.portrait} alt="" fill unoptimized draggable={false}/>
                </span>
                <span className="at-line">
                  <span data-reveal="group" className="at-id">
                    <span className="at-name">{member.name}</span>
                    <span className="at-role">{member.role}</span>
                  </span>
                  <span className="at-icon"><ArrowUpRight size={21} strokeWidth={1.45}/></span>
                </span>
              </button>
            </li>
          )}
        </ul>
      </div>
      <dialog ref={dialog} className="at-dialog" data-lenis-prevent="" aria-labelledby="at-current"
        onClick={e=>{if(e.target===dialog.current) dialog.current?.close();}}
        onKeyDown={e=>{
          if(e.target instanceof HTMLTextAreaElement)return;
          if(e.key==="ArrowRight" || e.key==="ArrowLeft"){
            e.preventDefault();change(index+(e.key==="ArrowRight"?1:-1));
          }
        }}>
        <div className="at-layout">
          <button className="at-close at-icon" type="button" aria-label="Close profile" onClick={()=>dialog.current?.close()}><X size={20}/></button>
          <div className="at-picture">
            <Image key={person.portrait} src={person.portrait} alt="" fill unoptimized/>
          </div>
          <div className="at-details">
            <div key={person.name} className="at-about">
              <p className="at-role">{person.role}</p>
              <h3 aria-live="polite" id="at-current">{person.name}</h3>
              <p>{person.bio}</p>
              <h4>Before you meet</h4>
              <p>{person.preparation}</p>
              <ContactMember person={person}/>
            </div>
            {team.length>1 && <div className="at-controls">
              <span>{String(index+1).padStart(2,"0")} &nbsp; / &nbsp; {String(team.length).padStart(2,"0")}</span>
              <button type="button" className="at-icon" aria-label="Previous profile" onClick={()=>change(index-1)}><ArrowLeft size={18}/></button>
              <button type="button" className="at-icon" aria-label="Next profile" onClick={()=>change(index+1)}><ArrowRight size={18}/></button>
            </div>}
          </div>
        </div>
      </dialog>
    </section>
  );
}
