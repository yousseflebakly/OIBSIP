import { Navbar } from "../components/layout/Navbar";
import { HeroSection } from "../components/home/HeroSection";
import { MenuSection } from "../components/pizza/MenuSection";
import { Footer } from "../components/layout/Footer";
import "./home.css";

export function HomePage() {
  return (
    <div className="home-page">
      <Navbar />

      <main className="home-container">
        <HeroSection />
        <MenuSection />
      </main>

      <Footer />
    </div>
  );
}