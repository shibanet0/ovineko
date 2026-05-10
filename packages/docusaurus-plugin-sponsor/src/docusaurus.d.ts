declare module "@theme/Layout" {
  import type { ReactNode } from "react";

  interface LayoutProps {
    children: ReactNode;
    description?: string;
    title?: string;
  }

  export default function Layout(props: LayoutProps): ReactNode;
}

declare module "*.module.css" {
  const classes: Record<string, string>;
  export default classes;
}
