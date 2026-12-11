import {
  ShieldCheck,
  FileText,
  LockKeyhole,
} from "lucide-react";

const AuthLayout = ({ children }) => {
  return (
    <div className="flex min-h-dvh bg-surface">

      {/* Left section - Branding and application information */}
      <aside
        className="
          relative hidden w-[43%] flex-col justify-between
          overflow-hidden bg-linear-to-br
          from-primary-dark to-primary
          p-10 text-white lg:flex xl:p-14
        "
      >
        {/* Decorative background circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32
                     -top-32 h-96 w-96 rounded-full
                     border border-white/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40
                     -left-40 h-[500px] w-[500px]
                     rounded-full border border-white/10"
        />

        {/* Application logo and name */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-3">
            <ShieldCheck size={28} aria-hidden="true" />
          </div>

          <span className="text-2xl font-bold tracking-tight">
            Dara Nexus
          </span>
        </div>

        {/* Main branding content */}
        <div className="relative z-10 max-w-lg">

          {/* Secure document illustration */}
          <div
            aria-hidden="true"
            className="relative mb-10 flex h-48 w-48
                       items-center justify-center
                       rounded-full border border-white/10
                       bg-white/5"
          >
            <div className="absolute inset-4 rounded-full
                            border border-dashed border-white/20"
            />

            <FileText
              size={100}
              strokeWidth={1}
              className="text-blue-200"
            />

            <div className="absolute bottom-4 right-2
                            rounded-2xl border border-white/20
                            bg-primary-light p-4 shadow-xl">
              <LockKeyhole size={32} />
            </div>
          </div>

          <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
            Secure exams.
            <br />
            Trusted delivery.
          </h1>

          <p className="mt-6 text-base leading-relaxed text-blue-100/70">
            University Question Paper Distribution System.
            A centralized platform for secure examination
            paper management and controlled distribution.
          </p>
        </div>

        {/* Left section footer */}
        <div className="relative z-10 flex items-center gap-2
                        border-t border-white/10 pt-6
                        text-sm text-blue-100/60">
          <LockKeyhole size={15} aria-hidden="true" />
          Secure access · Authorized personnel only
        </div>
      </aside>

      {/* Right section - Authentication content */}
      <main className="flex min-w-0 flex-1 flex-col
                       items-center justify-center
                       px-6 py-10 sm:px-12">

        <div className="w-full max-w-md">

          {/* Mobile and tablet branding */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-primary p-3 text-white">
              <ShieldCheck size={26} aria-hidden="true" />
            </div>

            <span className="text-2xl font-bold text-primary">
              Dara Nexus
            </span>
          </div>

          {/* Common authentication heading */}
          <p className="mb-4 text-xs font-semibold
                        tracking-widest text-primary-light">
            UNIVERSITY ADMIN PORTAL
          </p>

          {/* EmailForm or OtpForm will be rendered here */}
          {children}

          {/* Common authentication footer */}
          <footer className="mt-12 text-center text-xs
                             text-text-secondary">
            © {new Date().getFullYear()} Dara Nexus.
            All rights reserved.
          </footer>

        </div>
      </main>
    </div>
  );
};

export default AuthLayout;