import { HeroSection } from "@/src/components/home/HeroSection";
import { CategorySection } from "@/src/components/home/CategorySection";
import { ProductSection } from "@/src/components/home/ProductSection";
import { FeaturedProductSection } from "@/src/components/home/FeaturedProductSection";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <HeroSection />

      <CategorySection />

      <ProductSection />

      <FeaturedProductSection />
    </main>
  );
}
