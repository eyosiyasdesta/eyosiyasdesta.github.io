import React, { useState, useEffect, useRef } from 'react';
import { Mail, Copy, Check } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './Icons';

export default function Contact({ personal }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(personal.email)}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = personal.email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="contact-section page-width section-reveal">
      <div className="section-label">
        <span>04</span>
        Contact
      </div>

      <div className="contact-inner">
        <h2>Have a problem worth solving?</h2>
        <p>
          Tell me what you are working on. I am open to thoughtful conversations and new opportunities.
        </p>

        <div className="contact-actions">
          <a
            className="button button-primary"
            href={gmailComposeUrl}
            target="_blank"
            rel="noreferrer"
          >
            <Mail size={16} /> Email me
          </a>
          <button
            type="button"
            className="button button-outline"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${personal.email}`}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied' : 'Copy email'}
          </button>
          <a
            className="social-link"
            href={personal.github}
            target="_blank"
            rel="noreferrer"
          >
            <GithubIcon size={18} /> GitHub
          </a>
          <a
            className="social-link"
            href={personal.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            <LinkedinIcon size={18} /> LinkedIn
          </a>
        </div>
      </div>
    </section>
  );
}
