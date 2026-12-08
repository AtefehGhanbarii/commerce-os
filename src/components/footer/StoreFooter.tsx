import Link from "next/link";
import { ShoppingBag } from "lucide-react";

const footerLinks = [
  {
    title: "دسترسی سریع",
    links: [
      { label: "صفحه اصلی", href: "/" },
      { label: "همه محصولات", href: "/products" },
      { label: "سبد خرید", href: "/cart" },
    ],
  },
  {
    title: "حساب کاربری",
    links: [
      { label: "حساب من", href: "/account" },
      { label: "سفارش‌های من", href: "/account/orders" },
      { label: "آدرس‌های من", href: "/account/addresses" },
    ],
  },
];

export function StoreFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-zinc-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-white text-zinc-950">
                <ShoppingBag size={19} />
              </span>

              <span className="text-lg font-bold">Commerce OS</span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-7 text-zinc-400">
              تجربه‌ای ساده و مطمئن برای خرید تجهیزات دیجیتال.
            </p>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="mb-4 text-sm font-bold">{group.title}</h3>

              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-zinc-800 pt-5">
          <p className="text-center text-xs text-zinc-500">
            ©{" "}
            {new Intl.DateTimeFormat("fa-IR", {
              year: "numeric",
            }).format(new Date())}{" "}
            Commerce OS — تمامی حقوق محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  );
}
