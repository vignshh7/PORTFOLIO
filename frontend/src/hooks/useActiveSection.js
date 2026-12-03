import { useEffect, useState } from "react";

export default function useActiveSection(ids) {
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const sectionIds = Array.isArray(ids) ? ids : [];
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollPosition = window.scrollY;
      const anchor = scrollPosition + Math.min(window.innerHeight * 0.32, 260);
      let current = "hero";

      sectionIds.forEach((id) => {
        const section = document.getElementById(id);
        if (section && section.offsetTop <= anchor) current = id;
      });

      const nearBottom =
        window.innerHeight + scrollPosition >=
        document.documentElement.scrollHeight - 24;

      if (nearBottom && sectionIds.length) {
        current = sectionIds[sectionIds.length - 1];
      }

      setActiveSection((previous) => (previous === current ? previous : current));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return activeSection;
}
