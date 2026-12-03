import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Ticker from "./components/Ticker";
import Story from "./components/Story";
import HowItWorks from "./components/HowItWorks";
import Market from "./components/Market";
import FarmMap from "./components/FarmMap";
import Stats from "./components/Stats";
import Cta from "./components/Cta";
import Footer from "./components/Footer";
import DemoModal from "./components/DemoModal";
import Cursor from "./components/Cursor";
import { prefersReducedMotion, useRevealAll } from "./lib/hooks";
import { SettingsProvider } from "./lib/settings";

export default function App() {
  return (
    <SettingsProvider>
      <Landing />
    </SettingsProvider>
  );
}

function Landing() {
  const [demoOpen, setDemoOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useRevealAll();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({ lerp: 0.09 });
    lenisRef.current = lenis;

    let frame = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (demoOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [demoOpen]);

  const openDemo = useCallback(() => setDemoOpen(true), []);
  const closeDemo = useCallback(() => setDemoOpen(false), []);

  return (
    <>
      <Cursor />
      <Nav onDemo={openDemo} />

      <main>
        <Hero onDemo={openDemo} />
        <Ticker />
        <Story />
        <HowItWorks />
        <Market onDemo={openDemo} />
        <FarmMap onDemo={openDemo} />
        <Stats />
        <Cta onDemo={openDemo} />
      </main>

      <Footer />
      <DemoModal open={demoOpen} onClose={closeDemo} />
    </>
  );
}
