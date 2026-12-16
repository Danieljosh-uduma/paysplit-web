import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AuthLogo } from "@/components/auth/auth-ui";

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-[24px] shrink-0 fill-white" aria-hidden="true">
      <path d="M16.37 12.65c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.34-1.81-1.42-.14-2.77.83-3.49.83-.72 0-1.83-.81-3.01-.79-1.55.02-2.98.9-3.78 2.28-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.87 2.31 1.15-.05 1.59-.74 2.98-.74 1.39 0 1.78.74 3 .72 1.24-.02 2.02-1.12 2.78-2.24.88-1.28 1.24-2.52 1.26-2.58-.03-.01-2.42-.93-2.44-3.71ZM14.06 5.9c.63-.77 1.06-1.83.94-2.9-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.76-.96 2.8 1.02.08 2.05-.52 2.68-1.27Z" />
    </svg>
  );
}

function PlayLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-[22px] shrink-0" aria-hidden="true">
      <path
        d="M5 3.4v17.2c0 .5.5.8 1 .6l11-8.6c.4-.3.4-.9 0-1.2L6 2.8c-.5-.2-1 .1-1 .6Z"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M5.3 3.7 15.9 12M5.3 20.3 15.9 12"
        stroke="#ffffff"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#04080a] text-white">
      <div
        className="animate-ps-glow pointer-events-none absolute -bottom-1/3 -left-1/4 size-[900px] rounded-full bg-[radial-gradient(circle,rgba(11,74,86,0.75)_0%,rgba(6,33,40,0.35)_45%,transparent_70%)] blur-3xl"
        aria-hidden="true"
      />

      <header className="relative z-20 flex h-[104px] items-center justify-between px-6 lg:h-[118px] lg:px-[60px]">
        <Link href="/" className="flex items-center gap-2.5">
          <AuthLogo className="size-[26px] text-[#3aa9f5]" />
          <span className="text-[17px] font-medium tracking-[-0.01em]">Paysplit</span>
        </Link>
        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-11 text-[16px] text-white/85 md:flex"
          aria-label="Main"
        >
          <a href="#about" className="hover:text-white">
            About PaySplit
          </a>
          <a href="#blog" className="hover:text-white">
            Blog
          </a>
          <a href="#contact" className="hover:text-white">
            Contact
          </a>
        </nav>
        <div className="flex items-center gap-5 lg:gap-7">
          <Link
            href="/login"
            className="group flex items-center gap-1.5 text-[15px] text-white/90 transition-colors hover:text-white lg:text-[16px]"
          >
            Login <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/register"
            className="group flex h-[50px] items-center gap-2 rounded-[14px] bg-[#3aa9f5] px-5 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#2b9ce9] active:scale-[0.985] lg:h-[68px] lg:px-7 lg:text-[15px]"
          >
            Get Started <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </header>

      <section className="relative z-10 flex min-h-[calc(100dvh-104px)] flex-col justify-center px-6 pb-16 lg:block lg:min-h-[calc(100dvh-118px)] lg:px-[60px] lg:pt-[170px]">
        <div className="relative z-10 max-w-[620px]">
          <h1
            style={{ "--stagger": 1 } as React.CSSProperties}
            className="animate-ps-fade-up text-[clamp(36px,4.6vw,74px)] font-medium leading-[0.94] tracking-[-0.035em] text-[#f3f5f7]"
          >
            We automate
            <br />
            salary partitions
            <br />
            that ignite
            <br />
            financial clarity.
          </h1>

          <div
            style={{ "--stagger": 3 } as React.CSSProperties}
            className="animate-ps-fade-up mt-9 flex flex-wrap gap-3"
          >
            <a
              href="#app-store"
              className="flex h-[53px] items-center gap-2.5 rounded-[14px] bg-[#0a0e12] px-5 ring-1 ring-white/5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:ring-white/20 active:translate-y-0"
            >
              <AppleLogo />
              <span className="flex flex-col leading-tight">
                <span className="text-[11px] text-white/90">Download on the</span>
                <span className="text-[17px] font-semibold tracking-[-0.01em]">App Store</span>
              </span>
            </a>
            <a
              href="#google-play"
              className="flex h-[53px] items-center gap-2.5 rounded-[14px] bg-[#0a0e12] px-5 ring-1 ring-white/5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:ring-white/20 active:translate-y-0"
            >
              <PlayLogo />
              <span className="flex flex-col leading-tight">
                <span className="text-[11px] text-white/90">Download on the</span>
                <span className="text-[17px] font-semibold tracking-[-0.01em]">Google play</span>
              </span>
            </a>
          </div>
        </div>

        <Image
          src="/laptop.webp"
          alt=""
          width={1190}
          height={641}
          priority
          style={{ "--stagger": 4 } as React.CSSProperties}
          className="animate-ps-fade-up pointer-events-none absolute bottom-0 right-[5%] hidden h-auto w-[74%] max-w-[1300px] select-none lg:block xl:w-[78%]"
        />
      </section>
    </main>
  );
}
