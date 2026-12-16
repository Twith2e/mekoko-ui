import { Navbar } from "../_components/Navbar";
import { Contact } from "./components/Contact";
import { Hero } from "./components/Hero";
import { AboutUs } from "./components/AboutUs";
import { FAQ } from "./components/Faq";

export default function LandingPage() {
  return (
    <div>
      <Navbar />
      <main className="pt-32">
        <Hero />
        {/* Anchors for the header's About / FAQ / Contact links */}
        <section id="about" className="scroll-mt-20">
          <AboutUs />
        </section>
        <section id="faq" className="scroll-mt-20">
          <FAQ />
        </section>
        <section id="contact" className="scroll-mt-20">
          <Contact />
        </section>
      </main>
    </div>
  );
}
