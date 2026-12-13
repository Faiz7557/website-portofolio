import Link from "next/link";

const footerLinks = [
  { label: "GitHub", href: "https://github.com/Faiz7557", external: true },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/faiz-iqbal-itishom",
    external: true,
  },
  {
    label: "Kaggle",
    href: "https://www.kaggle.com/faiz7557",
    external: true,
  },
  { label: "Contact", href: "/contact", external: false },
];

export default function Footer() {
  return (
    <footer className="w-full border-t border-hairline bg-page py-8">
      <div className="max-w-6xl mx-auto px-6 md:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-muted">
        <p>
          © {new Date().getFullYear()} Faiz Iqbal Itishom · Surabaya, Indonesia
        </p>
        <div className="flex flex-wrap items-center gap-5">
          {footerLinks.map((item) =>
            item.external ? (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary hover:text-ink transition-colors duration-150"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="text-secondary hover:text-ink transition-colors duration-150"
              >
                {item.label}
              </Link>
            )
          )}
        </div>
      </div>
    </footer>
  );
}
