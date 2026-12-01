"use client";

import { useState } from "react";

interface ProductSearchProps {
  onSearch: (search: string) => void;
}

export function ProductSearch({ onSearch }: ProductSearchProps) {
  const [search, setSearch] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(search.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="جست‌وجوی محصولات..."
        className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-black"
      />

      <button
        type="submit"
        className="rounded-lg bg-black px-5 py-2 text-white"
      >
        جست‌وجو
      </button>
    </form>
  );
}
