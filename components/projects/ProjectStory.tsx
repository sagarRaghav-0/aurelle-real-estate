"use client";

import Image from "next/image";
import Entrance from "./Entrance";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react";
import { setupReading } from "@/components/animations/scrollText";
import { siteConfig } from "@/config/site";
import type { Project } from "@/config/projects";
import EnquiryActions from "@/components/ui/EnquiryActions";
import styles from "./Story.module.css";

type Props = { item: Project; next: Pick<Project,"slug" | "title" | "image"> | null };

function Contact({ item }: {item: Project}) {
  const [message, edit] = useState(`Hello ${siteConfig.name}, ${item.enquiry}`);
  return (
    <section id="contact" className={styles.contact}>
      <div className={styles.wrap}>
        <div>
          <p className={styles.eyebrow} data-reveal="">{item.title}</p>
          <h2 data-reveal="">Discuss a <em>similar project.</em></h2>
        </div>
        <div>
          <label htmlFor="message">Your enquiry</label>
          <textarea id="message" data-lenis-prevent="" maxLength={650} value={message} rows={3}
            onChange={e=>edit(e.target.value)}/>
          <EnquiryActions topic={item.title} message={message} />
        </div>
      </div>
    </section>
  );
}

export default function ProjectStory({item, next}: Props) {
  const page = useRef<HTMLElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const [detail, showDetail] = useState(false);
  useGSAP(() => {
    if (page.current) return setupReading(page.current);
  }, { scope: page });
  const facts = [
    ["Location",item.location], ["Scope",item.scope], ["Layout",item.layout], ["Stage",item.status],
  ].filter(([,value])=>value);
  function expand(second: boolean) {
    showDetail(second);
    viewer.current?.showModal();
  }
  return (
    <main ref={page} className={styles.story}>
      <Entrance slug={item.slug} title={item.title} image={item.image}>
      <header className={styles.hero}>
        <Image src={item.image} alt={item.alt} fill unoptimized loading="eager"/>
        <div className={styles.lead}>
          <a href="/#projects"><ArrowLeft size={17}/> All projects</a>
          <div>
            <p>{item.category} <span/> {item.location}</p>
            <h1>{item.title}</h1>
            <div className={styles.links}>
              <a href="#overview">Explore project <ArrowDown size={18}/></a>
              <a href="#contact">Enquire <ArrowUpRight size={18}/></a>
            </div>
          </div>
        </div>
        <button onClick={()=>expand(false)} aria-label="Enlarge main image"><Expand size={19}/></button>
        <small>{item.credit}</small>
      </header>
      </Entrance>
      <section id="overview" className={styles.overview}>
        <dl className={styles.facts}>
          {facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <div className={styles.wrap}>
          <div>
            <p className={styles.eyebrow} data-reveal="">The brief</p>
            <h2 data-reveal="">{item.headline}</h2>
          </div>
          <p className={styles.text} data-reveal="lines">{item.brief}</p>
        </div>
      </section>
      <section id="design" className={styles.design}>
        <figure>
          <button onClick={()=>expand(true)} aria-label="Enlarge detail image">
            <Image src={item.detail} alt={item.detailAlt} fill sizes="(max-width: 620px) 88vw, 544px"/>
            <span><Expand size={18}/></span>
          </button>
          <figcaption>{item.caption} <span>{item.credit}</span></figcaption>
        </figure>
        <div>
          <h2 data-reveal="">Design <em>details.</em></h2>
          {item.design.map((part,i)=><article key={part.title}>
            <span>0{i+1}</span>
            <div>
              <h3 data-reveal="">{part.title}</h3>
              <p data-reveal="lines">{part.text}</p>
            </div>
          </article>)}
        </div>
      </section>
      <section className={styles.materials}>
        <h2 data-reveal="">Material <em>palette.</em></h2>
        <div>
          {item.finishes.map(finish=><article key={finish.name}>
            <span style={{backgroundColor:finish.colour}}/>
            <div><h3 data-reveal="">{finish.name}</h3><p data-reveal="">{finish.use}</p></div>
          </article>)}
        </div>
      </section>
      <Contact item={item}/>
      <footer className={styles.footer}>
        <a href="/#projects"><ArrowLeft size={17}/> All projects</a>
        {next && <a href={"/projects/"+next.slug}>
          <Image width={104} height={77} src={next.image} alt=""/>
          <div><small>Next project</small><h3>{next.title}</h3></div><ArrowRight strokeWidth={1.25}/>
        </a>}
      </footer>
      <dialog className={styles.viewer} ref={viewer} aria-label={item.title+" image viewer"} data-lenis-prevent=""
        onClick={e=>{if (e.target===viewer.current) viewer.current.close();}}
        onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight")showDetail(v=>!v);}}>
        <button aria-label="Close image" onClick={()=>viewer.current?.close()}><X/></button>
        <div><Image src={detail ? item.detail : item.image} alt={detail ? item.detailAlt : item.alt} fill unoptimized/></div>
        <nav aria-label="Project images">
          <button aria-label="Previous image" onClick={()=>showDetail(v=>!v)}><ArrowLeft/></button>
          <span aria-live="polite">{detail ? "02" : "01"} / 02 · {item.credit}</span>
          <button aria-label="Next image" onClick={()=>showDetail(v=>!v)}><ArrowRight/></button>
        </nav>
      </dialog>
    </main>
  );
}

