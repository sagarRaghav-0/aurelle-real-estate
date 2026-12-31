"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUp, ArrowUpRight, ChevronDown, Copy, Phone } from "lucide-react";
import { setupReading } from "@/components/animations/scrollText";
import { siteConfig, navLinks } from "@/config/site";
import { projects } from "@/config/projects";
import { bindCorridor, keepEnquiryClear } from "./corridor";
import "./contact.css";

const { contact, features, name, location, social } = siteConfig;
const whatsapp = features.showWhatsapp ? contact.whatsapp.replace(/\D/g, "") : "";
const phone = /\d/.test(contact.phone) ? contact.phone.replace(/[^+\d]/g, "") : "";
const email = contact.email.trim();
const networks = Object.entries(social).filter(([, url]) => /^https?:\/\//i.test(url));

export default function Contact() {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [slug, select] = useState(projects[0]?.slug ?? "");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const project = projects.find(item => item.slug === slug);
  const picture = projects.find(item => item.slug === "neem-arcade") ?? projects[0];
  // Use the calibrated view only for the original arcade asset.
  const arcade = picture?.slug === "neem-arcade" && picture.detail === "/projects/arcade-detail.webp";
  const topic = project?.title ?? "General enquiry";
  const message = drafts[slug] ?? ("Hello " + name + ",\n" +
    (project?.enquiry ?? "I’d like to discuss a new project. When would be a good time to speak?"));
  const text = message.trim();
  const body = encodeURIComponent(project ? topic + "\n\n" + text : text);
  const mail = "mailto:" + email + "?subject=" + encodeURIComponent(topic) + "&body=" + body;
  const chat = "https://wa.me/" + whatsapp + "?text=" + body;

  useGSAP(() => {
    if (!root.current) return;
    const stop = bindCorridor(root.current);
    const restore = keepEnquiryClear(root.current);
    const stopReading = setupReading(root.current);
    return () => { stop?.(); restore?.(); stopReading(); };
  }, { scope: root });

  async function copyDraft() {
    const value = project ? topic + "\n\n" + text : text;
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Enquiry copied. Paste it into your messaging app.");
    } catch {
      input.current?.focus();
      input.current?.select();
      setNotice("Your message is selected. Use Copy on your device.");
    }
  }

  return (
    <div className="ac-end" id="contact" ref={root} data-scene={arcade ? "neem-arcade" : undefined}>
      <div className="ac-path">
        {picture && <>
          <div className="ac-stage">
            <div className="ac-frame">
              <picture>
                {arcade && <source media="(min-aspect-ratio: 6/5)" srcSet="/contact/neem-wide.webp" />}
                <Image src={picture.detail || picture.image} alt={picture.detailAlt || picture.alt}
                  fill unoptimized />
              </picture>
              <canvas aria-hidden="true" />
              <span className="ac-caption">{picture.title}</span>
            </div>
            <div className="ac-rim" aria-hidden="true" />
            <span className="ac-cue" aria-hidden="true">Scroll to enter <ArrowUp size={16}/></span>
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
                  setNotice("");
                }}>
                  {projects.map(item => <option key={item.slug} value={item.slug}>{item.title}</option>)}
                  <option value="">General enquiry</option>
                </select>
                <ChevronDown size={20} aria-hidden="true" />
              </div>
              <label className="ac-label" htmlFor="ac-message">Your message</label>
              <textarea id="ac-message" data-lenis-prevent="" ref={input} rows={4} maxLength={650}
                placeholder="What would you like to discuss?" value={message}
                onChange={e => {
                  setDrafts({ ...drafts, [slug]: e.target.value });
                  setNotice("");
                }} />
              <div className="ac-actions">
                {whatsapp && <a className="ac-main" aria-disabled={!text}
                  href={text ? chat : undefined}>Open WhatsApp <ArrowUpRight size={18} /></a>}
                {email && <a className={whatsapp ? "ac-link" : "ac-main"} aria-disabled={!text}
                  href={text ? mail : undefined}>Draft email <ArrowUpRight size={18} /></a>}
                {!whatsapp && !email && <button className="ac-main" type="button"
                  onClick={copyDraft} disabled={!text}>Copy enquiry <Copy size={16} /></button>}
                {phone && <a href={"tel:" + phone} className="ac-link"><Phone size={16}/> Call the team</a>}
              </div>
              <p role="status" className="ac-status">
                {!text ? "Enter your message to continue." : notice ||
                  (whatsapp || email ? "Review your message in the app before sending." :
                    "Copy your draft to share it yourself. Nothing is sent here.")}
              </p>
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
              <span>© {new Date().getFullYear()} {name}</span>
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
