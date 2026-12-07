import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { StickyMobileCta } from "@/components/StickyMobileCta";
import { CONTACT_HREF, getSiteUrl } from "@/lib/site";
import { getSiteSettings } from "@/sanity/fetch";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const businessJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalBusiness",
    name: `${settings.businessName} LLC`,
    description: settings.tagline,
    telephone: `+1${settings.phone.replace(/\D/g, "")}`,
    ...(settings.fax ? { faxNumber: `+1${settings.fax.replace(/\D/g, "")}` } : {}),
    email: settings.email,
    url: getSiteUrl(),
    areaServed: { "@type": "City", name: "Tulsa", address: { "@type": "PostalAddress", addressRegion: "OK" } },
    medicalSpecialty: "PhysicalTherapy",
    founder: { "@type": "Person", name: "Dr. Kendall Welch", honorificSuffix: "DPT" },
    sameAs: settings.socialLinks.map((s) => s.url).filter(Boolean),
  };
  const instagramUrl = settings.socialLinks.find((s) =>
    s.label.toLowerCase().includes("instagram"),
  )?.url;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }}
      />
      <Nav
        ctaHref={CONTACT_HREF}
        phone={settings.phone}
        instagramUrl={instagramUrl}
        chrome={settings.chrome}
      />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <StickyMobileCta
        href={CONTACT_HREF}
        label={settings.stickyMobileBar}
      />
    </>
  );
}
