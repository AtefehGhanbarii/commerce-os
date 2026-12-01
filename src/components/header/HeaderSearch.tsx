"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface HeaderSearchProps {
  variant: "desktop" | "mobile";
  onSearchComplete?: () => void;
}

export function HeaderSearch({ variant, onSearchComplete }: HeaderSearchProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedSearch = search.trim();

    if (!trimmedSearch) {
      router.push("/products");
    } else {
      const params = new URLSearchParams();
      params.set("search", trimmedSearch);

      router.push(`/products?${params.toString()}`);
    }

    onSearchComplete?.();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={
        variant === "desktop"
          ? "hidden max-w-2xl flex-1 md:block"
          : "min-w-0 flex-1 md:hidden"
      }
    >
      <div className="flex h-11 items-center overflow-hidden rounded-lg border border-border bg-surface transition-colors focus-within:border-zinc-400">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="جست‌وجوی محصولات..."
          className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />

        <button
          type="submit"
          aria-label="جست‌وجو"
          className="flex h-full w-12 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Search size={19} />
        </button>
      </div>
    </form>
  );
}
