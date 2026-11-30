import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { AvatarEditor } from "@/components/avatar-editor";

export const Route = createFileRoute("/_authenticated/avatar")({
  head: () => ({
    meta: [
      { title: "Editor de Avatar — COMANDO 01" },
      { name: "description", content: "Monte seu operador pixel art." },
      { property: "og:title", content: "Avatar — COMANDO 01" },
      { property: "og:description", content: "Monte seu operador pixel art." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <AppShell title="Editor de avatar" code="IDENTIDADE // AVATAR">
      <AvatarEditor />
    </AppShell>
  );
}
