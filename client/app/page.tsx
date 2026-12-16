import Features from "@/components/landing/Features";
import Footer from "@/components/landing/Footer";
import Hero from "@/components/landing/Hero";
import Introduction from "@/components/landing/Introduction";
import Navbar from "@/components/landing/Navbar";
import Workflow from "@/components/landing/Workflow";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="top">
        <Hero />
        <Introduction />
        <Features />
        <Workflow />
      </main>
      <Footer />
    </>
  );
}
