import Link from "next/link";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Brand />
        <p>Thoughtfully designed for Ghanaian learning communities.</p>
        <Link href="#top">Back to top ↑</Link>
      </div>
    </footer>
  );
}
