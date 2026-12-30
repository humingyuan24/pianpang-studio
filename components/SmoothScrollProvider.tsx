"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";
import { rememberScrollTarget, routeForSection } from "@/lib/routes";

gsap.registerPlugin(ScrollTrigger);
type ScrollContext = { go: (id: string) => void; setPaused: (value: boolean) => void };
const Context = createContext<ScrollContext>({ go: () => {}, setPaused: () => {} });
export const useStudioScroll = () => useContext(Context);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const instance = useRef<Lenis | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const setup = () => {
      if (instance.current) return;
      if (media.matches) return;
      instance.current = new Lenis({
        lerp: 0.085, wheelMultiplier: 1, touchMultiplier: 1.2,
        smoothWheel: true, syncTouch: false,
      });
      instance.current.on("scroll", ScrollTrigger.update);
    };
    const destroy = () => { instance.current?.destroy(); instance.current = null; };
    const tick = (t: number) => instance.current?.raf(t * 1000);
    const change = () => { destroy(); setup(); ScrollTrigger.refresh(); };
    setup();
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    media.addEventListener("change", change);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      media.removeEventListener("change", change);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      destroy();
    };
  }, []);
  useEffect(() => {
    if (paused) instance.current?.stop(); else instance.current?.start();
    document.documentElement.classList.toggle("overlay-open", paused);
    return () => document.documentElement.classList.remove("overlay-open");
  }, [paused]);
  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (instance.current) instance.current.scrollTo(el, { force: true, duration: 1.4, offset: -64, easing: (t: number) => Math.min(1, 1 - Math.pow(2, -10 * t)) });
    else el.scrollIntoView();
    window.history.replaceState(null, "", "#" + id);
  }, []);

  const go = useCallback((id: string) => {
    const pricingTabs: Record<string, string> = {
      packages: "packages",
      matrix: "matrix",
      estimator: "estimator",
      pricing: "pricing",
    };
    const tab = pricingTabs[id];
    const targetRoute = routeForSection(id);
    const normalizedPath = pathname.replace(/\/+$/, "") || "/";

    if (targetRoute && targetRoute !== normalizedPath) {
      rememberScrollTarget(id);
      router.push(targetRoute + "#" + id);
      return;
    }

    if (tab) {
      window.dispatchEvent(new CustomEvent("pianpang:pricing-tab-request", { detail: tab }));
      window.setTimeout(() => scrollToId(id), 190);
      return;
    }
    scrollToId(id);
  }, [pathname, router, scrollToId]);
  return <Context.Provider value={{ go, setPaused }}>{children}</Context.Provider>;
}
