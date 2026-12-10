import { getBrandShapes } from "@/lib/brandShapes";
import { HomeBody } from "@/components/motion/HomeBody";
import heroPhotos from "@/data/community-archive/hero-photos.json";
import { archivePhotoSchema } from "@/lib/schemas";
import { pageMetadata, siteDescription } from "@/lib/seo";
import { siteConfig } from "@/site.config";

export const revalidate = 300;

export const metadata = pageMetadata({
  title: siteConfig.name,
  description: siteDescription,
  path: "/",
});

export default async function Home() {
  const archivePhotos = archivePhotoSchema.array().parse(heroPhotos);
  return (
    <>
      <HomeBody brandShapes={getBrandShapes()} archivePhotos={archivePhotos} />
    </>
  );
}
