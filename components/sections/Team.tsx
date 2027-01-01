"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, X } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { setupReading } from "@/components/animations/scrollText";
import { siteConfig } from "@/config/site";
import { team, teamNotice, type Member } from "@/config/team";
import EnquiryActions from "@/components/ui/EnquiryActions";
import "./team.css";

function ContactMember({ person }: { person: Member }) {
  return <EnquiryActions topic={"Project enquiry for " + person.name} email={person.email || siteConfig.contact.email}
    message={`Hello ${siteConfig.name}, could I speak with ${person.name} about my project?`} />;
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
