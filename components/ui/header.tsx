import CajaunAvatar from "@/public/cajaun_minimalist_no_bg.png";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/data/site";

const Header = ({
  back = false,
  backHref = "/",
}: {
  back?: boolean;
  backHref?: string;
  homeHref?: string;
}) => {
  return (
    <div
      className="relative z-20 mb-16 flex animate-slide-down-fade select-none items-center px-2"
      style={{ animationDelay: "90ms" }}
    >
      {back ? (
        <Link
          aria-label="Back to home"
          className="group relative flex size-12 shrink-0 select-none items-center justify-center rounded-full text-preview-text-muted shadow-custom outline-none transition-transform duration-200 ease-out [-webkit-tap-highlight-color:transparent] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-preview-border dark:text-preview-dark-text-muted dark:focus-visible:ring-preview-dark-border-strong"
          href={backHref}
        >
          <span className="absolute inset-0 overflow-hidden rounded-full transition-[opacity,scale] duration-200 ease-out group-focus-visible:opacity-0 group-focus-visible:[scale:0.75] [@media(hover:hover)]:group-hover:opacity-0 [@media(hover:hover)]:group-hover:[scale:0.75]">
            <Image
              alt=""
              src={CajaunAvatar}
              className="pointer-events-none absolute -left-[5%] -top-[5%] h-[110%] w-[110%] max-w-none select-none object-cover"
              quality={100}
              sizes="48px"
              priority
              draggable={false}
            />
          </span>
          <svg
            aria-hidden="true"
            className="mr-0.5 size-5 opacity-0 transition-[opacity,scale] duration-200 ease-out [scale:0.75] group-focus-visible:opacity-100 group-focus-visible:[scale:1] [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:[scale:1]"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9.70711 4.70711C10.0976 4.31658 10.0976 3.68342 9.70711 3.29289C9.31658 2.90237 8.68342 2.90237 8.29289 3.29289L3.29289 8.29289C2.90237 8.68342 2.90237 9.31658 3.29289 9.70711L8.29289 14.7071C8.68342 15.0976 9.3165 15.0976 9.7071 14.7071C10.0976 14.3166 10.0976 13.6834 9.7071 13.2929L6.41421 10H10.4C12.0967 10 13.309 10.0008 14.2594 10.0784C15.198 10.1551 15.7927 10.3018 16.27 10.545C17.2108 11.0243 17.9757 11.7892 18.455 12.73C18.6982 13.2073 18.8449 13.802 18.9216 14.7406C18.9992 15.691 19 16.9033 19 18.6V20C19 20.5523 19.4477 21 20 21C20.5523 21 21 20.5523 21 20V18.5556C21 16.913 21 15.6191 20.9149 14.5778C20.8281 13.5154 20.6478 12.6283 20.237 11.8221C19.5659 10.5049 18.4951 9.43407 17.1779 8.76295C16.3717 8.35217 15.4846 8.17186 14.4222 8.08507C13.3809 7.99999 12.087 7.99999 10.4444 8L6.41421 8L9.70711 4.70711Z"
              fill="currentColor"
            />
          </svg>
        </Link>
      ) : (
        <div className="relative size-12 shrink-0 select-none overflow-hidden rounded-full shadow-custom">
          <Image
            alt={`Photo of ${SITE.name}`}
            src={CajaunAvatar}
            className="pointer-events-none absolute -left-[5%] -top-[5%] h-[110%] w-[110%] max-w-none select-none object-cover"
            quality={100}
            sizes="48px"
            priority
            draggable={false}
          />
        </div>
      )}

      <div className="ml-4 select-none">
        <h1 className="mb-0.5 font-medium">{SITE.name}</h1>
        <p className="paragraph group inline-flex items-center justify-center overflow-hidden font-medium text-gray-200 transition dark:text-gray-100">
          <span>{SITE.title}</span>
        </p>
      </div>
    </div>
  );
};

export default Header;
