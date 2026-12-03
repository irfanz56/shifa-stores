'use client';

import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useShowroom } from '@/components/providers/ShowroomProvider';
import { buildGeneralWhatsAppUrl } from '@/lib/whatsapp';

interface EnquiryFormProps {
  defaultSource?: 'contact_form' | 'custom_sofa_request';
  heading?: string;
  subtitle?: string;
}

export function EnquiryForm({
  defaultSource = 'contact_form',
  heading = 'Send an Enquiry to Our Showroom',
  subtitle = 'Ask about sofa pricing, custom room dimensions, or fabric swatches. We respond promptly during showroom hours (10 AM – 10 PM).',
}: EnquiryFormProps) {
  const { settings } = useShowroom();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [selectedConfig, setSelectedConfig] = useState('L-Shaped / Corner Sofa');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail || null,
          selectedConfig,
          message,
          source: defaultSource,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || 'Could not submit enquiry.');
      } else {
        setSubmitted(true);
      }
    } catch {
      setErrorMsg('Network error. Please message us directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectHref = buildGeneralWhatsAppUrl(
    [
      `Hello ${settings.showroomName},`,
      customerName ? `Name: ${customerName}` : '',
      customerPhone ? `Phone: ${customerPhone}` : '',
      selectedConfig ? `Sofa Interest: ${selectedConfig}` : '',
      message ? `Details: ${message}` : 'I would like to enquire about sofa pricing & options.',
    ]
      .filter(Boolean)
      .join('\n'),
    settings
  );

  if (submitted) {
    return (
      <div className="border border-[#626B54]/40 bg-white p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#626B54]" />
          <div>
            <h3 className="font-serif text-2xl text-[#252525]">Enquiry Sent</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4F4D49]">
              Thank you, {customerName}. Our Medavakkam showroom team will contact you shortly
              on {customerPhone}. For an immediate quotation, you can also open this enquiry
              directly in WhatsApp.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#626B54] px-5 py-3 text-xs font-medium tracking-[0.08em] text-white uppercase hover:bg-[#4E5642]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Same Details on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                }}
                className="border border-[#DED8CE] px-5 py-3 text-xs font-medium tracking-[0.08em] text-[#252525] uppercase hover:border-[#252525]"
              >
                Send Another Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#DED8CE] bg-white p-6 sm:p-8"
      noValidate
    >
      <h3 className="font-serif text-2xl text-[#252525] sm:text-3xl">{heading}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[#4F4D49]">{subtitle}</p>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMsg}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enquiry-name"
            className="block text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
          >
            Your Name *
          </label>
          <input
            id="enquiry-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Karthik Subramanian"
            className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
          />
        </div>
        <div>
          <label
            htmlFor="enquiry-phone"
            className="block text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
          >
            Phone / WhatsApp Number *
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
          />
        </div>
        <div>
          <label
            htmlFor="enquiry-email"
            className="block text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
          >
            Email (Optional)
          </label>
          <input
            id="enquiry-email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
          />
        </div>
        <div>
          <label
            htmlFor="enquiry-type"
            className="block text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
          >
            Sofa Category Interest
          </label>
          <select
            id="enquiry-type"
            value={selectedConfig}
            onChange={(e) => setSelectedConfig(e.target.value)}
            className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
          >
            <option value="L-Shaped / Corner Sofa">L-Shaped / Corner Sofa</option>
            <option value="3-Seater / 3+2 Sofa Set">3-Seater / 3+2 Sofa Set</option>
            <option value="U-Shaped / Sectional Sofa">U-Shaped / Sectional Sofa</option>
            <option value="Recliner Sofa">Recliner Sofa</option>
            <option value="Sofa Bed">Sofa Bed</option>
            <option value="Custom-Made Sofa (Room Measurement)">
              Custom-Made Sofa (Room Measurement)
            </option>
            <option value="General Showroom Visit">General Showroom Visit</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="enquiry-message"
          className="block text-xs font-medium tracking-[0.08em] text-[#252525] uppercase"
        >
          Preferred Colour, Dimensions or Notes *
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us your preferred colour, fabric (linen/velvet/leatherette), seating size, or room wall length..."
          className="mt-1.5 w-full border border-[#DED8CE] bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#252525] outline-none focus:border-[#626B54]"
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 bg-[#252525] px-6 py-3 text-xs font-medium tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#3A3834] disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
        </button>
        <a
          href={whatsappDirectHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border border-[#626B54] bg-[#626B54]/8 px-5 py-3 text-xs font-medium tracking-[0.1em] text-[#47503B] uppercase transition-colors hover:bg-[#626B54] hover:text-white"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          <span>Or Send via WhatsApp</span>
        </a>
      </div>
    </form>
  );
}
