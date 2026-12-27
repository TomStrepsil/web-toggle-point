import ContentEditorContext from "./contentEditorContext";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import "./actions";
import "./styles.css";

interface LayoutProps {
  children: ReactNode;
}

export default async function Layout({ children }: LayoutProps) {
  const isContentEditor = (await cookies()).has("i-am-a-content-editor");
  return (
    <ContentEditorContext {...{ isContentEditor }}>
      {children}
    </ContentEditorContext>
  );
}
