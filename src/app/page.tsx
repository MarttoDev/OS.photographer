import { getPhotoByKey } from "@/lib/content";
import { mediaUrl } from "@/lib/media";
import { HomeContent } from "@/components/home/HomeContent";

// Featured photos (storage keys). Chosen to match the original landing.
const HERO_COMMISSIONS = "sessions/saramalacara/70.webp";
const HERO_PLAYGROUND = "sessions/20s/21.webp";
const EDITORIAL_FEATURE = "sessions/editorial/145.webp";

export default async function Home() {
  const [commissions, playground, editorial] = await Promise.all([
    getPhotoByKey(HERO_COMMISSIONS),
    getPhotoByKey(HERO_PLAYGROUND),
    getPhotoByKey(EDITORIAL_FEATURE),
  ]);

  return (
    <HomeContent
      heroCommissions={commissions ? { src: mediaUrl(commissions.storage_key), alt: commissions.alt } : null}
      heroPlayground={playground ? { src: mediaUrl(playground.storage_key), alt: playground.alt } : null}
      editorialImage={editorial ? { src: mediaUrl(editorial.storage_key), alt: editorial.alt } : null}
    />
  );
}
