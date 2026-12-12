"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQS, getWhatsAppUrl } from "@/data/site-data";
import type { Locale } from "@/i18n/routing";

export function FaqContactSection({ locale }: { locale: Locale }) {
  const [openIndex, setOpenIndex] = useState<number>(0);
  const [submitted, setSubmitted] = useState(false);

  const waMessage =
    locale === "id"
      ? "Halo SobatHemat.id, saya ingin konsultasi proyek digital."
      : "Hi SobatHemat.id, I would like to request a project quote.";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <section id="kontak" className="bg-sh-lavender py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12">
        {/* FAQ Column */}
        <div className="space-y-6 lg:col-span-6">
          <h2 className="text-3xl font-bold leading-[1.15] tracking-tight text-sh-ink">
            {locale === "id"
              ? "Pertanyaan yang Sering Diajukan"
              : "Frequently Asked Questions"}
          </h2>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question.id}
                  className={`rounded-md border bg-sh-white transition-colors ${
                    isOpen ? "border-sh-purple" : "border-sh-border"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-sh-ink sm:text-base">
                      {faq.question[locale]}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-sh-muted transition-transform ${
                        isOpen ? "rotate-180 text-sh-purple" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-4 text-sm leading-relaxed text-sh-muted">
                        {faq.answer[locale]}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Form Card */}
        <div className="rounded-lg border border-sh-border-strong bg-sh-white p-7 lg:col-span-6">
          <h3 className="text-xl font-bold tracking-tight text-sh-ink">
            {locale === "id"
              ? "Kirim Pesan / Request Penawaran"
              : "Send a Message / Request a Quote"}
          </h3>
          <p className="mt-1.5 text-sm text-sh-muted">
            {locale === "id"
              ? "Tim kami membalas dalam 1×24 jam kerja atau langsung via WhatsApp."
              : "Our team replies within 1 business day or directly via WhatsApp."}
          </p>

          {submitted ? (
            <div className="mt-6 rounded-md border border-sh-emerald/40 bg-emerald-50 p-5 text-sm text-sh-ink">
              <p className="font-semibold text-sh-emerald">
                {locale === "id"
                  ? "Pesan berhasil diterima (mode preview Sprint 1)."
                  : "Message received (Sprint 1 preview mode)."}
              </p>
              <p className="mt-1 text-sh-muted">
                {locale === "id"
                  ? "Integrasi penyimpanan ke Supabase & Cloudflare Turnstile akan diaktifkan pada Sprint 2–5."
                  : "Supabase persistence and Cloudflare Turnstile verification will be wired in Sprints 2–5."}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-3 text-xs font-semibold text-sh-purple underline"
              >
                {locale === "id" ? "Kirim pesan lain" : "Send another message"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-xs font-semibold text-sh-ink"
                >
                  {locale === "id" ? "Nama Lengkap *" : "Full Name *"}
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  placeholder={locale === "id" ? "Rivan Saputra" : "Jane Doe"}
                  className="h-11 w-full rounded border border-sh-border-strong bg-sh-pajamas px-3.5 text-sm text-sh-ink placeholder:text-sh-muted focus:border-sh-purple focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-semibold text-sh-ink"
                  >
                    {locale === "id" ? "Email Bisnis *" : "Work Email *"}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    placeholder="nama@perusahaan.co.id"
                    className="h-11 w-full rounded border border-sh-border-strong bg-sh-pajamas px-3.5 text-sm text-sh-ink placeholder:text-sh-muted focus:border-sh-purple focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1.5 block text-xs font-semibold text-sh-ink"
                  >
                    {locale === "id" ? "Nomor WhatsApp *" : "WhatsApp Number *"}
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    required
                    placeholder="+62 812-xxxx-xxxx"
                    className="h-11 w-full rounded border border-sh-border-strong bg-sh-pajamas px-3.5 text-sm text-sh-ink placeholder:text-sh-muted focus:border-sh-purple focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-service"
                  className="mb-1.5 block text-xs font-semibold text-sh-ink"
                >
                  {locale === "id" ? "Layanan yang Diminati" : "Service Needed"}
                </label>
                <select
                  id="contact-service"
                  name="service"
                  className="h-11 w-full rounded border border-sh-border-strong bg-sh-pajamas px-3.5 text-sm text-sh-ink focus:border-sh-purple focus:outline-none"
                >
                  <option value="website">
                    {locale === "id" ? "Pembuatan Website & CMS" : "Website & CMS"}
                  </option>
                  <option value="consulting">
                    {locale === "id" ? "Konsultasi IT & Cloud Hemat" : "IT Consulting & Cloud"}
                  </option>
                  <option value="social">
                    {locale === "id" ? "Manajemen Konten Sosmed" : "Social Media Management"}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold text-sh-ink"
                >
                  {locale === "id"
                    ? "Ceritakan Kebutuhan Proyek Anda *"
                    : "Tell Us About Your Project *"}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  required
                  placeholder={
                    locale === "id"
                      ? "Target waktu, jenis website, atau kendala yang ingin diselesaikan..."
                      : "Timeline, scope, or challenges you want to solve..."
                  }
                  className="w-full rounded border border-sh-border-strong bg-sh-pajamas p-3.5 text-sm text-sh-ink placeholder:text-sh-muted focus:border-sh-purple focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded bg-sh-dark px-5 text-sm font-semibold text-sh-white transition-colors hover:bg-sh-purple"
                >
                  {locale === "id" ? "Kirim Pesan" : "Send Message"}
                </button>
                <a
                  href={getWhatsAppUrl(waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center rounded border-[1.5px] border-sh-emerald bg-sh-white px-5 text-sm font-semibold text-sh-emerald transition-colors hover:bg-sh-emerald hover:text-sh-white"
                >
                  {locale === "id" ? "Chat WhatsApp" : "Chat on WhatsApp"}
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
