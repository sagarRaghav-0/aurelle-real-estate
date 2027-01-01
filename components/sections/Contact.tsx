"use client";

import Image from "next/image";
import { startTransition, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUp, ArrowUpRight, ChevronDown } from "lucide-react";
import { setupReading } from "@/components/animations/scrollText";
import { siteConfig, navLinks } from "@/config/site";
import { projects } from "@/config/projects";
import { bindCorridor, keepEnquiryClear } from "./corridor";
import EnquiryActions from "@/components/ui/EnquiryActions";
import "./contact.css";

const { contact, name, location, social } = siteConfig;
const networks = Object.entries(social).filter(([, url]) => /^https?:\/\//i.test(url));

function Copyright() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    startTransition(() => setYear(new Date().getFullYear()));
  }, []);

  return <span>© {year === null ? "" : year + " "}{name}</span>;
}

export default function Contact() {
  const root = useRef<HTMLDivElement>(null);
  const [slug, select] = useState(projects[0]?.slug ?? "");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const project = projects.find(item => item.slug === slug);
  const picture = projects.find(item => item.slug === "neem-arcade") ?? projects[0];
  const topic = project?.title ?? "General enquiry";
  const message = drafts[slug] ?? ("Hello " + name + ",\n" +
    (project?.enquiry ?? "I’d like to discuss a new project. When would be a good time to speak?"));
  useGSAP(() => {
    if (!root.current) return;
    const stop = bindCorridor(root.current);
    const restore = keepEnquiryClear(root.current);
    const stopReading = setupReading(root.current);
    return () => { stop?.(); restore?.(); stopReading(); };
  }, { scope: root });

  return (
    <div className="ac-end" id="contact" ref={root}>
      <div className="ac-path">
        {picture && <>
          <div className="ac-stage">
            <div className="ac-frame">
              <Image src="/contact/neem-wide.webp" alt="A sunlit colonnade opens onto a tree-lined garden."
                fill unoptimized />
              <canvas aria-hidden="true" />
              <div className="ac-geometry" aria-hidden="true" />
            </div>
            <div className="ac-cue" aria-hidden="true">
              <span>{picture.title}</span>
              <span>Scroll to walk <ArrowUp size={16}/></span>
            </div>
            <div className="ac-travel" aria-hidden="true" />
            <a className="ac-skip" href="#ac-enquiry">Skip to enquiry <ArrowUpRight size={15}/></a>
          </div>
          <div className="ac-distance" aria-hidden="true" />
        </>}
        <div className="ac-finish">
          <section id="ac-enquiry" tabIndex={-1} className="ac-layout" aria-labelledby="ac-title">
            <div className="ac-intro">
              <p className="ac-kicker" data-reveal="">Contact</p>
              <h2 id="ac-title" data-reveal="group"><span>Let’s</span>{" "}<em>talk.</em></h2>
              <p className="ac-invite" data-reveal="">Tell us about your plans or ask the team about a project that caught your eye.</p>
            </div>
            <div className="ac-compose">
              <label className="ac-label" htmlFor="ac-topic">I’m interested in</label>
              <div className="ac-picker">
                <select id="ac-topic" value={slug} onChange={e => {
                  select(e.target.value);
                }}>
                  {projects.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}
                  <option value="">General enquiry</option>
                </select>
                <ChevronDown size={20} aria-hidden="true" />
              </div>
              <label className="ac-label" htmlFor="ac-message">Your message</label>
              <textarea id="ac-message" data-lenis-prevent="" rows={4} maxLength={650}
                placeholder="What would you like to discuss?" value={message}
                onChange={e => {
                  setDrafts({ ...drafts, [slug]: e.target.value });
                }} />
              <EnquiryActions key={slug} topic={topic} message={message} />
            </div>
          </section>
          <footer className="ac-foot">
            <div className="ac-bar">
              <a className="ac-logo" href="#home">{name}</a>
              <nav aria-label="Footer">
                {navLinks.filter(item => item.href !== "#contact").map(item =>
                  <a key={item.href} href={item.href}>{item.label}</a>)}
              </nav>
              <a className="ac-top" href="#home">Back to top <ArrowUp size={17}/></a>
            </div>
            <div className="ac-meta">
              <Copyright />
              {networks.map(([label, url]) => <a key={label} href={url}
                target="_blank" rel="noopener noreferrer">{label === "linkedin" ? "LinkedIn" :
                  label === "youtube" ? "YouTube" : label[0].toUpperCase() + label.slice(1)}</a>)}
              <span>{contact.address || location}</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
