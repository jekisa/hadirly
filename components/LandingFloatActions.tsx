"use client";

import { ArrowDown, ArrowUp, MessageCircle } from "lucide-react";

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890";
const whatsappText = encodeURIComponent(
  "Halo Hadirly, saya ingin konsultasi tentang paket berlangganan absensi online."
);

function scrollToTarget(target: "top" | "bottom") {
  if (target === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const footer = document.getElementById("landing-footer");
  if (footer) {
    footer.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
}

export function LandingFloatActions() {
  return (
    <>
      <a
        className="float-button whatsapp floating-whatsapp"
        href={`https://wa.me/${whatsappNumber}?text=${whatsappText}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Hubungi Hadirly via WhatsApp"
        title="WhatsApp Hadirly"
      >
        <MessageCircle size={22} />
      </a>
      <div className="landing-float-actions" aria-label="Navigasi cepat landing page">
        <button
          className="float-button"
          type="button"
          onClick={() => scrollToTarget("top")}
          aria-label="Kembali ke atas"
          title="Ke atas"
        >
          <ArrowUp size={20} />
        </button>
        <button
          className="float-button"
          type="button"
          onClick={() => scrollToTarget("bottom")}
          aria-label="Turun ke footer"
          title="Ke bawah"
        >
          <ArrowDown size={20} />
        </button>
      </div>
    </>
  );
}
