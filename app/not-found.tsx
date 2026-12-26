import TrackEvent from "@/app/components/TrackEvent";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import { getContent } from "@/lib/content";
import { logoUrl } from "@/lib/media";
import { ButtonLink, PageHeader } from "@/app/components/ui";

export default async function NotFound() {
  const { shortName, logo, navCta, navCtaHref, nav } =
    await getContent("settings");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        brand={{ shortName, logo: logoUrl(logo), navCta, navCtaHref, nav }}
      />

      <main className="flex-1 pb-3 sm:pb-4">
        <PageHeader
          eyebrow="Error 404"
          title="This page has moved, or never existed."
        >
          <div className="mt-12 animate-fade-up [animation-delay:160ms]">
            <ButtonLink href="/" arrow>
              Return home
            </ButtonLink>
          </div>
        </PageHeader>
      </main>

      <TrackEvent name="not_found" />
      <Footer />
    </div>
  );
}
