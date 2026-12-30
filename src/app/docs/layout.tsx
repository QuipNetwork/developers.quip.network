import "katex/dist/katex.min.css";
import "@/styles/index.css";
import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import type { ReactNode } from "react";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { FooterInset } from "@/components/FooterInset";
import { SiteFooter } from "@/components/SiteFooter";

export default function Layout({ children }: { children: ReactNode }) {
  const base = baseOptions();
  return (
    // The notebook layout puts the bar across the top, as on the portal home page.
    <>
      <DocsLayout
        tree={source.getPageTree()}
        {...base}
        nav={{ ...base.nav, mode: "top" }}
        // Documentation, XQuad and Reference are tabs in the bar, not a dropdown in the sidebar.
        tabMode="navbar"
        sidebar={{ collapsible: false, defaultOpenLevel: 0 }}
      >
        {children}
      </DocsLayout>
      <SiteFooter currentSite="docs" />
      <FooterInset />
    </>
  );
}
