import { Mail, Phone, MapPin, Dot } from "lucide-react";
import { Link } from "react-router-dom";
import { useGetLayoutQuery } from "../../cms/api/cms.api";
import { isLinkVisible } from "../../cms/nav";
import { getMediaUrl } from "../../utils/media";

const isExternal = (url: string) => /^(https?:)?\/\//.test(url) || url.startsWith("mailto:");

/** Internal links use the router; external ones open in a new tab. */
const FooterLink = ({ url, children }: { url: string; children: React.ReactNode }) =>
  isExternal(url) ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
      {children}
    </a>
  ) : (
    <Link to={url || "/"} className="hover:text-white transition-colors">
      {children}
    </Link>
  );

const Footer = () => {
  const { data: layout } = useGetLayoutQuery();
  const footer = layout?.footer;

  // Group links into columns, keeping the order the admin gave them. Links to hidden sections are dropped.
  const columns: { title: string; links: { label: string; url: string }[] }[] = [];
  for (const link of footer?.links ?? []) {
    if (!isLinkVisible(link.url, layout?.nav)) continue;
    let column = columns.find((c) => c.title === link.column);
    if (!column) {
      column = { title: link.column, links: [] };
      columns.push(column);
    }
    column.links.push({ label: link.label, url: link.url });
  }

  return (
    <footer className="bg-[#0B2545] text-white pt-12 pb-6">
      <div className="container mx-auto px-6 grid md:grid-cols-5 gap-10">
        {/* LOGO + CONTACT */}
        <div>
          <figure className="font-bold text-xl">
            <img src={getMediaUrl(footer?.logo) || "/logo.svg"} alt="Logo" />
          </figure>
          <p className="text-sm mt-3 leading-relaxed text-gray-400 font-inter">{footer?.tagline}</p>

          <div className="mt-4 space-y-4 text-sm font-inter">
            {footer?.address && (
              <p className="flex items-start gap-3 text-gray-400">
                <MapPin size={22} className="text-[#D4A34A] shrink-0" />
                <span>{footer.address}</span>
              </p>
            )}
            {footer?.phone && (
              <p className="flex items-center gap-3 text-gray-400">
                <Phone size={18} className="text-[#D4A34A] shrink-0" />
                <span>{footer.phone}</span>
              </p>
            )}
            {footer?.email && (
              <p className="flex items-center gap-3 text-gray-400 break-all">
                <Mail size={18} className="text-[#D4A34A] shrink-0" />
                <span>{footer.email}</span>
              </p>
            )}
          </div>
        </div>

        {/* LINK COLUMNS */}
        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="font-semibold text-xl mb-3">{column.title}</h3>
            <ul className="space-y-2 text-sm text-gray-400 font-inter">
              {column.links.map((link) => (
                <li key={`${link.label}-${link.url}`}>
                  <FooterLink url={link.url}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container mx-auto px-6 mt-10 border-t border-gray-600 pt-6" />

      {/* Bottom */}
      <div className="container mx-auto px-6 mt-10 text-sm text-gray-400 flex flex-wrap justify-between font-inter">
        <p>
          {new Date().getFullYear()} {footer?.copyright}
        </p>
        <div className="flex items-center space-x-2">
          {(footer?.legalLinks ?? []).map((link, i) => (
            <span key={`${link.label}-${i}`} className="flex items-center space-x-2">
              {i > 0 && <Dot />}
              <FooterLink url={link.url}>{link.label}</FooterLink>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
