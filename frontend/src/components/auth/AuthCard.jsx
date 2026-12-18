
import { Link } from "react-router-dom";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F5ED] px-4 py-8 sm:px-6 lg:flex lg:items-center lg:justify-center lg:py-12">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl lg:min-h-[650px] lg:grid-cols-2">

        {/* Left branding panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#173F35] p-8 text-[#F7F5ED] sm:p-12 lg:p-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#557665]/20 blur-2xl" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#F7F5ED] text-lg font-bold text-[#173F35]">
                SR
              </span>
              <span className="text-xl font-bold">Smart Rent</span>
            </Link>

            <div className="mt-16 lg:mt-24">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#C5D6C8]">
                Your space. Your comfort.
              </p>

              <h2 className="mt-5 max-w-md text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                Find a place where life feels at home.
              </h2>

              <p className="mt-6 max-w-md text-base leading-8 text-[#E5EBDD]">
                Discover quality rental properties and enjoy a simpler,
                more organized rental experience with Smart Rent.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-12">
            <div className="h-px bg-white/20" />
            <p className="mt-5 text-sm text-[#C5D6C8]">
              Making your rental journey simple and comfortable.
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex items-center justify-center bg-[#F7F5ED] p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#557665]">
              Welcome to Smart Rent
            </p>

            <h1 className="mt-3 text-3xl font-bold text-[#173F35] sm:text-4xl">
              {title}
            </h1>

            <p className="mt-3 leading-7 text-[#64746A]">
              {subtitle}
            </p>

            <div className="mt-8">{children}</div>

            {footer && (
              <div className="mt-8 border-t border-[#DCE4D9] pt-6 text-center text-sm leading-7 text-[#64746A]">
                {footer}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
