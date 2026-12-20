import Link from "next/link";
import { BookOpen } from "lucide-react";

export function Brand() {
  return (
    <Link aria-label="SMIS home" className="brand" href="/">
      <span aria-hidden="true" className="brand-mark">
        <BookOpen size={21} strokeWidth={2.2} />
      </span>
      <span className="brand-wordmark">
        <strong>SMIS</strong>
        <small>School, in sync</small>
      </span>
    </Link>
  );
}
