"use client";

import ThemeToggle from "@/components/ui/ThemeToggle";
import { navLinks, siteConfig } from "@/config/site";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef } from "react";

export default function Navbar() {
    const menuRef = useRef<HTMLDialogElement>(null);
    const openMenu = () => menuRef.current?.showModal();
    const closeMenu = () => menuRef.current?.close();

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 64rem)");
        function handleResize() {
            if (desktop.matches) menuRef.current?.close();
        }
        desktop.addEventListener("change", handleResize);
        return () => desktop.removeEventListener("change", handleResize);
    }, []);

    return (
        <>
            <header className="fixed top-5 inset-x-0 z-50 px-4 md:px-10">
                <nav
                    aria-label="Main navigation"
                    className="site-nav mx-auto flex max-w-6xl items-center
            rounded-full border border-foreground/10 bg-background/80
            py-2 pl-4 sm:pl-6 pr-2 backdrop-blur-xl
            shadow-[0_4px_30px_rgba(0,0,0,0.04)]"
                >
                    <a
                        href="#home"
                        className="brand-name mr-auto min-w-0 truncate pr-2 font-heading
              text-xl font-semibold uppercase tracking-[0.15em]
              min-[370px]:text-2xl md:text-3xl"
                    >
                        {siteConfig.name}
                    </a>

                    <div className="hidden items-center gap-8 xl:gap-10 lg:flex">
                        {navLinks.filter((item) => item.href !== "#contact").map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="group relative py-2 text-sm tracking-wide"
                            >
                                {item.label}
                                <span className="absolute bottom-1 left-0 h-px w-full origin-left
                  scale-x-0 bg-accent motion-safe:transition-transform
                  duration-500 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                            </a>
                        ))}
                    </div>

                    <ThemeToggle />

                    {navLinks.filter((item) => item.href === "#contact").map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            className="nav-action group hidden items-center gap-3
                rounded-full bg-foreground px-6 py-3 text-sm text-background
                motion-safe:transition-colors duration-300 hover:bg-accent
                hover:text-foreground lg:flex"
                        >
                            {item.label}
                            <ArrowUpRight
                                size={17}
                                aria-hidden="true"
                                className="motion-safe:transition-transform duration-300
                  group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </a>
                    ))}

                    <button
                        type="button"
                        onClick={openMenu}
                        aria-label="Open navigation"
                        aria-haspopup="dialog"
                        aria-controls="mobile-menu"
                        className="nav-action flex h-11 w-11 shrink-0 items-center
              justify-center rounded-full bg-foreground text-background lg:hidden"
                    >
                        <Menu size={21} strokeWidth={1.5} aria-hidden="true" />
                    </button>
                </nav>
            </header>

            <dialog
                ref={menuRef}
                id="mobile-menu"
                aria-label="Mobile navigation"
                className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none
          bg-foreground text-background"
            >
                <div className="flex min-h-full flex-col p-7">
                    <div className="flex items-center justify-between">
                        <a
                            href="#home"
                            onClick={closeMenu}
                            className="truncate pr-2 font-heading text-3xl uppercase tracking-[0.15em]"
                        >
                            {siteConfig.name}
                        </a>
                        <button
                            type="button"
                            onClick={closeMenu}
                            aria-label="Close navigation"
                            className="flex h-12 w-12 shrink-0 items-center justify-center
                rounded-full border border-current/30"
                        >
                            <X size={24} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                    </div>

                    <nav aria-label="Mobile menu" className="flex flex-1 flex-col justify-center gap-6 py-12">
                        {navLinks.map((item, index) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={closeMenu}
                                style={{ animationDelay: `${index * 80}ms` }}
                                className="mobile-link flex items-start gap-4 font-heading
                  text-5xl motion-safe:transition-colors hover:text-accent sm:text-7xl"
                            >
                                <span aria-hidden="true" className="mt-2 font-body text-xs text-accent">
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    {siteConfig.location && (
                        <p className="border-t border-current/20 pt-6 text-xs uppercase tracking-[0.25em]">
                            {siteConfig.location}
                        </p>
                    )}
                </div>
            </dialog>
        </>
    );
}
