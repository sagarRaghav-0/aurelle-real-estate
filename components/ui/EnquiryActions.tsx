"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import "./enquiry.css";

const { contact, features } = siteConfig;
const phone = /\d/.test(contact.phone) ? contact.phone.replace(/[^+\d]/g, "") : "";
const whatsapp = features.showWhatsapp ? contact.whatsapp.replace(/\D/g, "") : "";

type Props = { topic: string; message: string; email?: string };

export default function EnquiryActions({ topic, message, email = contact.email }: Props) {
  const text = message.trim();
  const subject = siteConfig.name + " · " + topic;
  const draft = subject + "\n\n" + text;
  const recipient = email.trim();
  const [copy, setCopy] = useState<{draft: string; manual: boolean} | null>(null);
  const feedback = copy?.draft === draft ? copy : null;
  const mail = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject)
    + "&body=" + encodeURIComponent(text.replace(/\r?\n/g, "\r\n"));
  const chat = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(draft);

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopy({draft, manual: false});
    } catch {
      setCopy({draft, manual: true});
    }
  }

  return (
    <div className="aeq">
      <div className="aeq-row">
        {whatsapp && <a aria-disabled={!text} href={text ? chat : undefined}>
          Open WhatsApp <ArrowUpRight size={18} aria-hidden="true" />
        </a>}
        {recipient && <a aria-disabled={!text} href={text ? mail : undefined}>
          Draft email <ArrowUpRight size={18} aria-hidden="true" />
        </a>}
        <button type="button" disabled={!text} onClick={copyDraft}>
          {feedback && !feedback.manual ? <>Copied <Check size={16} /></> : <>Copy enquiry <Copy size={16} /></>}
        </button>
        {phone && <a href={"tel:" + phone}>Call the team <Phone size={16} /></a>}
      </div>
      <div className="aeq-info">
        <span role="status">{!text ? "Enter your message to continue." :
          feedback ? (feedback.manual ? "Select the text below and copy it." : "Copied. Paste your enquiry into a message.") :
          recipient || whatsapp ? "Review and send in your app." : "Copy and share your enquiry."}</span>
        {recipient && <a href={"mailto:" + recipient}>{recipient}</a>}
      </div>
      {feedback?.manual && <textarea readOnly aria-label="Enquiry to copy" rows={4}
        value={draft} data-lenis-prevent="" onFocus={e => e.currentTarget.select()} />}
    </div>
  );
}
