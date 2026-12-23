"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { site } from "@/lib/site";

interface LeadMagnetProps {
  title: string;
  description: string;
  buttonText: string;
  /** The file to hand over. Leave it out while there is no file: the form then sends a plain inquiry. */
  downloadUrl?: string;
}

export default function LeadMagnet({ title, description, buttonText, downloadUrl }: LeadMagnetProps) {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const successHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "success") {
      successHeadingRef.current?.focus();
    }
  }, [status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");

    const data = new FormData(e.currentTarget);
    const payload = {
      firstName: String(data.get("firstName") ?? ""),
      email: String(data.get("email") ?? ""),
      projectType: "Lead Magnet Download",
      message: `${downloadUrl ? "Downloaded" : "Inquiry from guide form"}: ${title}`,
      honeypot: String(data.get("company") ?? ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to subscribe");

      setStatus("success");
      if (!payload.honeypot) {
        sendGAEvent("event", downloadUrl ? "lead_magnet_download" : "generate_lead", { form_name: "lead_magnet" });
      }
      if (downloadUrl) window.open(downloadUrl, "_blank");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div role="status" aria-live="polite" style={{ padding: "2rem", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "4px", textAlign: "center" }}>
        <h3 ref={successHeadingRef} tabIndex={-1} style={{ fontSize: "1.25rem", marginBottom: "0.5rem", color: "var(--text)" }}>{downloadUrl ? "Success!" : "Thank you."}</h3>
        <p style={{ color: "var(--text-secondary)", margin: 0 }}>
          {downloadUrl ? (
            <>
              Your download should start automatically. If it doesn&apos;t, <a href={downloadUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>click here</a>.
            </>
          ) : (
            "Your inquiry is in. We will follow up about your project."
          )}
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: "2rem", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "4px" }}>
      <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem", color: "var(--text)" }}>{title}</h3>
      <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem", lineHeight: 1.5 }}>{description}</p>
      
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {/* Honeypot */}
        <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
          <label>Company<input type="text" name="company" tabIndex={-1} autoComplete="off" /></label>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
          <div>
            <label htmlFor="lm-firstName" className="visually-hidden">First Name</label>
            <input 
              id="lm-firstName" 
              maxLength={100}
              name="firstName" 
              type="text" 
              placeholder="First Name" 
              required 
              style={{ width: "100%", padding: "0.8rem", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--background)", color: "var(--text)", font: "inherit" }} 
            />
          </div>
          <div>
            <label htmlFor="lm-email" className="visually-hidden">Email</label>
            <input 
              id="lm-email" 
              maxLength={255}
              name="email" 
              type="email" 
              placeholder="Email Address" 
              required 
              style={{ width: "100%", padding: "0.8rem", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--background)", color: "var(--text)", font: "inherit" }} 
            />
          </div>
        </div>

        {status === "error" && (
          <div role="alert" style={{ color: "var(--error)", fontSize: "0.9rem" }}>
            Something went wrong. Please try again, or call <a href={`tel:${site.phone}`} style={{ textDecoration: "underline" }}>{site.phoneDisplay}</a>.
          </div>
        )}

        <button 
          type="submit" 
          className="btn-primary" 
          disabled={status === "submitting"}
          style={{ padding: "1rem", opacity: status === "submitting" ? 0.7 : 1 }}
        >
          {status === "submitting" ? "Sending..." : buttonText}
        </button>
      </form>
    </div>
  );
}
