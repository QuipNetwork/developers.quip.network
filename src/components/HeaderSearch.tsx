import { FullSearchTrigger, SearchTrigger } from "fumadocs-ui/layouts/shared/slots/search-trigger";

/**
 * The docs search, opened from the home header. The dialog, its /api/search index and the
 * Cmd+K shortcut come from the root provider, so this is only the triggers the docs bar uses:
 * the field where there is room, the icon among the links where there is not.
 */
export function HeaderSearch({ variant }: { variant: "field" | "icon" }) {
  return variant === "field" ? (
    <FullSearchTrigger hideIfDisabled className="my-auto w-full max-w-sm cursor-pointer focus-visible:outline-(--color-fd-foreground)! max-lg:hidden" />
  ) : (
    <SearchTrigger hideIfDisabled className="-mx-1 cursor-pointer rounded-none p-2 text-(--color-text-subtle) focus-visible:ring-0 focus-visible:outline-(--color-fd-foreground)! lg:hidden" />
  );
}
