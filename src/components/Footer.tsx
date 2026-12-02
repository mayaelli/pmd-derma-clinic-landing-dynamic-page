"use client";

import { MapPin, Mail, Clock } from "lucide-react";

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer
      className="relative overflow-hidden font-sans border-t border-[#E8D5CC]"
      style={{
        background:
          "linear-gradient(to bottom, #F5E8E1 0%, #FAF2EE 40%, #F9F4F2 70%, #F7F4F4 100%)",
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-8 py-9 sm:py-11 relative z-10">
        <div className="space-y-7 md:space-y-0 md:grid md:grid-cols-12 md:gap-x-8">
          {/* Column 1: Minimal Clinic Identity */}
          <div className="md:col-span-12 lg:col-span-4 space-y-2">
            <span className="font-serif text-lg sm:text-xl font-normal text-[#333D29] tracking-tight block">
              Precious MD Dermatology
            </span>
            <p className="text-xs font-light text-[#6B5B52] leading-relaxed max-w-xs">
              Medical &amp; aesthetic dermatology clinic in Iligan City.
            </p>
            <p
              suppressHydrationWarning
              className="text-[11px] font-light text-[#908A94] pt-1"
            >
              &copy; {new Date().getFullYear()} Precious MD Dermatology Clinic.
            </p>
          </div>

          {/* Column 2: Explore + Clinic Hours */}
          <div className="md:col-span-6 lg:col-span-5 grid grid-cols-2 gap-6">
            {/* Quick Links */}
            <div className="space-y-2.5">
              <h4 className="font-serif text-xs font-bold text-[#333D29] tracking-wider uppercase">
                Explore
              </h4>
              <ul className="space-y-1.5 text-xs font-light text-[#4A4547]">
                <li>
                  <a
                    href="#services"
                    className="hover:text-[#E48EAB] transition-colors block py-0.5"
                  >
                    Clinical Services
                  </a>
                </li>
                <li>
                  <a
                    href="#promos"
                    className="hover:text-[#E48EAB] transition-colors block py-0.5"
                  >
                    Special Promos
                  </a>
                </li>
                <li>
                  <a
                    href="#feedback"
                    className="hover:text-[#E48EAB] transition-colors block py-0.5"
                  >
                    Patient Reviews
                  </a>
                </li>
                <li>
                  <a
                    href="#about-doctor"
                    className="hover:text-[#E48EAB] transition-colors block py-0.5"
                  >
                    Doctor Profile
                  </a>
                </li>
              </ul>
            </div>

            {/* Clinic Hours */}
            <div className="space-y-2.5">
              <h4 className="font-serif text-xs font-bold text-[#333D29] tracking-wider uppercase">
                Clinic Hours
              </h4>
              <div className="space-y-2.5 text-xs font-light text-[#4A4547]">
                <div className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#E48EAB] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#333D29] leading-tight">
                      Mon – Sat
                    </div>
                    <div className="text-[11px] text-[#7D7578] mt-0.5">
                      9:00 AM – 5:00 PM
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#E48EAB]/60 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#333D29] leading-tight">
                      Sun &amp; Holidays
                    </div>
                    <div className="text-[11px] text-[#7D7578] mt-0.5">
                      By Appointment
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Location & Social */}
          <div className="md:col-span-6 lg:col-span-3 space-y-2.5 lg:border-l lg:border-[#E8D5CC]/60 lg:pl-6">
            <h4 className="font-serif text-xs font-bold text-[#333D29] tracking-wider uppercase">
              Location &amp; Connect
            </h4>

            <ul className="space-y-2 text-xs font-light text-[#4A4547]">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E48EAB] shrink-0 mt-0.5" />
                <a
                  href="https://maps.google.com/?q=M.A.R.S+Plaza,+Brgy.+Pala-o,+Iligan+City"
                  target="_blank"
                  rel="noreferrer"
                  className="leading-snug hover:text-[#E48EAB] transition-colors"
                >
                  M.A.R.S Plaza, Brgy. Pala-o, Iligan
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#E48EAB] shrink-0" />
                <a
                  href="mailto:preciousmdclinic@gmail.com"
                  className="hover:text-[#E48EAB] transition-colors truncate"
                >
                  preciousmdclinic@gmail.com
                </a>
              </li>
            </ul>

            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.facebook.com/preciousmdclinic"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/70 border border-[#E8D5CC]/80 hover:bg-[#CD9581] text-[#4A4547] hover:text-white flex items-center justify-center transition-all"
                aria-label="Facebook Page"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.instagram.com/preciousmddermatology"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white/70 border border-[#E8D5CC]/80 hover:bg-[#CD9581] text-[#4A4547] hover:text-white flex items-center justify-center transition-all"
                aria-label="Instagram Profile"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}