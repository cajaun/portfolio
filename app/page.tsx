import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import SiteHeader from "@/components/ui/site-header";
import HomeSections from "@/components/home/home-sections";
import { getBlogPostSummaries } from "@/data/blog";

export default async function Home() {
  const posts = await getBlogPostSummaries();

  return (
    <>
      <SiteHeader actions="home" />
      <main className="mx-auto mb-14 flex w-full max-w-screen-sm flex-1 flex-col pb-8 pt-24">
        <div className="px-4">
          <Header />
        </div>
        <HomeSections posts={posts} />
      </main>
      <Footer />
    </>
  );
}
