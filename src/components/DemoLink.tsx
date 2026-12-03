import type { ReactNode } from "react";
import { DEMO_URL, demoHref } from "../lib/links";

type DemoLinkProps = {
  className?: string;
  children: ReactNode;
};

export default function DemoLink({ className, children }: DemoLinkProps) {
  return (
    <a
      className={className}
      href={demoHref}
      {...(DEMO_URL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
