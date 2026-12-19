import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  IBM_Plex_Mono,
} from "next/font/google";
import { profile, siteConfig } from "@/data/profile";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${profile.name} — ${profile.role}`,
    template: `%s — ${profile.name}`,
  },
  description:
    "Software & AI Systems Engineer in Bengaluru. 2x Software Engineering Intern at Auxia, Vice President at Coding Club RVCE, B.E. at RVCE (9.69 CGPA) and concurrent BS at IIT Madras (9.15 GPA).",
  keywords: [
    "Sumukha Upadhyaya",
    "overclocked-2124",
    "Software Engineer Bengaluru",
    "Auxia Intern",
    "RVCE Information Science",
    "IIT Madras Data Science",
    "Coding Club RVCE",
    "ChipCheck",
    "VeloCell",
    "Overwatch Userspace EDR",
  ],
  authors: [{ name: profile.name, url: siteConfig.siteUrl }],
  creator: profile.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.siteUrl,
    siteName: profile.name,
    title: `${profile.name} — ${profile.role}`,
    description: profile.subheadline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — ${profile.role}`,
    description: profile.subheadline,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript =
  "(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d){r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.style.colorScheme='light';}}catch(e){}})();";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.handle,
  jobTitle: profile.role,
  url: siteConfig.siteUrl,
  email: `mailto:${profile.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bengaluru",
    addressRegion: "Karnataka",
    addressCountry: "IN",
  },
  worksFor: {
    "@type": "Organization",
    name: "Auxia",
  },
  alumniOf: [
    {
      "@type": "CollegeOrUniversity",
      name: "R.V. College of Engineering",
    },
    {
      "@type": "CollegeOrUniversity",
      name: "Indian Institute of Technology Madras",
    },
  ],
  memberOf: {
    "@type": "Organization",
    name: "Coding Club RVCE",
  },
  sameAs: [
    profile.githubUrl,
    profile.linkedinUrl,
    profile.kaggleUrl,
    profile.leetcodeUrl,
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${jakarta.variable} ${ibmMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="min-h-dvh flex flex-col bg-[var(--color-canvas)] text-[var(--color-ink)] font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:rounded-md focus:bg-[var(--color-accent)] focus:text-[var(--color-accent-ink)] focus:font-mono focus:text-xs focus:font-medium"
        >
          Skip to main content
        </a>
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            {/* Convert paper luminance to transparency before compositing over stars. */}
            <filter id="plate-ink" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0
                        0 0 0 0 0
                        0 0 0 0 0
                        -0.24 -0.80 -0.08 1.06 0"
              />
            </filter>
          </defs>
        </svg>
        {children}
      </body>
    </html>
  );
}
