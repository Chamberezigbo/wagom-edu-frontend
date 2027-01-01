import { useLocation, useNavigate } from "react-router-dom";
import { navLinks } from "../../lib/nav_links";
import { ChevronDown, Menu, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useGetLayoutQuery } from "../../cms/api/cms.api";
import { isLinkVisible, scrollToHash } from "../../cms/nav";
import { getMediaUrl } from "../../utils/media";


const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const toggleMobile = () => setMobileOpen(!mobileOpen);

  // Logo, Apply button and Student Login come from the CMS; links to sections the admin turned off are hidden.
  const { data: layout } = useGetLayoutQuery();
  const header = layout?.header;
  const showApply = header ? header.showApply && !!header.applyLabel : true;
  const applyLabel = header?.applyLabel || "Apply";
  const applyLink = header?.applyLink || "/admission#online-application";
  const links = useMemo(() => {
    type Item = { name: string; path: string };
    type NavItem = { name: string; path: string } | { name: string; dropdown: readonly Item[] };
    const out: NavItem[] = [];
    for (const link of navLinks as readonly NavItem[]) {
      if ("dropdown" in link) {
        const items = link.dropdown.filter((i) => isLinkVisible(i.path, layout?.nav));
        if (items.length) out.push({ name: link.name, dropdown: items });
      } else if (link.name === "Student Login") {
        if (header && !header.showStudentLogin) continue;
        out.push({ name: header?.studentLoginLabel || link.name, path: header?.studentLoginUrl || link.path });
      } else if (layout?.pages[link.path.replace("/", "")] === false) {
        continue;
      } else {
        out.push(link);
      }
    }
    return out;
  }, [layout, header]);

  const isExternal = (path?: string) => {
    if (!path) return false;
    return /^(https?:)?\/\//.test(path) || path.startsWith("mailto:");
  };

  const handleScrollNavigation = (path: string) => {
    const [route, hash] = path.split("#");
    navigate(route);
    scrollToHash(hash);
  };

  return (
    <header className="fixed top-0 left-0 w-full bg-white shadow-sm z-50">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        {/* LOGO */}
        <figure
          onClick={() => navigate("/")}
          className="text-xl font-semibold cursor-pointer"
        >
          <img src={getMediaUrl(header?.logo) || "/logo.svg"} alt={header?.logoAlt || "Logo"} />
        </figure>

        {/* MOBILE TOGGLE */}
        <button className="lg:hidden text-[#0A2240]" onClick={toggleMobile}>
          {mobileOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        {/* DESKTOP NAV */}
        <nav className="hidden lg:flex items-center space-x-8 text-[15px] text-[#0A2240]">
          {links.map((link) => {
            interface NavLink {
              name: string;
              path?: string;
              dropdown?: readonly DropdownItem[];
            }

            interface DropdownItem {
              name: string;
              path: string;
            }
            const getActiveClass = (link: NavLink): string => {
              if (link.path) {
                // Special case for HOME
                if (link.path === "/") {
                  return pathname === "/" ? "active" : "";
                }

                // Normal pages
                if (pathname.startsWith(link.path)) return "active";
              }

              if (link.dropdown) {
                const isActive = link.dropdown.some((item) => {
                  const base = item.path.split("#")[0] || "/";
                  if (base === "/") return pathname === "/";
                  return pathname.startsWith(base);
                });
                return isActive ? "active" : "";
              }

              return "";
            };

            // DROPDOWN LINKS
            if ("dropdown" in link) {
              return (
                <div key={link.name} className="relative group">
                  <span
                    className={`flex items-center gap-1 cursor-pointer ${getActiveClass(link) ? "text-[#D4A95E] font-semibold" : ""
                      }`}
                  >
                    {link.name} <ChevronDown size={18} />
                  </span>

                  <div className="absolute hidden group-hover:block bg-white shadow-lg p-4 rounded-md w-48 z-20">
                    {link.dropdown.map((item) => (
                      <span
                        key={item.name}
                        className="block py-1 cursor-pointer"
                        onClick={() => {
                          if (isExternal(item.path)) {
                            window.open(
                              item.path,
                              "_blank",
                              "noopener,noreferrer",
                            );
                            return;
                          }
                          handleScrollNavigation(item.path);
                        }}
                      >
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            }

            // NON-DROPDOWN LINKS → they must use scroll navigation too
            return (
              <span
                key={link.name}
                className={`cursor-pointer ${getActiveClass(link) ? "text-[#D4A95E] font-semibold" : ""}`}
                onClick={() => {
                  if (isExternal(link.path)) {
                    window.open(link.path, "_blank", "noopener,noreferrer");
                    return;
                  }
                  handleScrollNavigation(link.path);
                }}
              >
                {link.name}
              </span>
            );
          })}
        </nav>

        {/* DESKTOP ACTION BUTTONS */}
        <div className="hidden lg:flex items-center gap-4">
          {showApply && (
            <button
              onClick={() => handleScrollNavigation(applyLink)}
              className="px-4 py-2 bg-[#D4A95E] rounded-lg text-white cursor-pointer"
            >
              {applyLabel}
            </button>
          )}
        </div>
      </div>

      {/* ======================================
                  MOBILE MENU
      ======================================= */}
      <div
        className={`lg:hidden fixed top-0 left-0 h-full w-[75%] md:w-[50%] bg-white shadow-lg z-40 transform transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="p-6 text-[#0A2240] space-y-4">
          {links.map((link) => {
            const isParentActive =
              "dropdown" in link &&
              link.dropdown.some((item) => {
                const base = item.path.split("#")[0] || "/";
                if (base === "/") return pathname === "/";
                return pathname.startsWith(base);
              });

            // MOBILE DROPDOWN LINKS
            if ("dropdown" in link) {
              return (
                <div key={link.name}>
                  <button
                    onClick={() =>
                      setOpenDropdown(
                        openDropdown === link.name ? null : link.name,
                      )
                    }
                    className={`w-full flex justify-between items-center py-2 ${isParentActive ? "text-[#D4A95E] font-semibold" : ""
                      }`}
                  >
                    {link.name}
                    <ChevronDown
                      size={18}
                      className={`transition-transform ${openDropdown === link.name ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {openDropdown === link.name && (
                    <div className="ml-4 mt-2 space-y-2">
                      {link.dropdown.map((item) => (
                        <span
                          key={item.name}
                          className="block py-1 cursor-pointer"
                          onClick={() => {
                            if (isExternal(item.path)) {
                              window.open(
                                item.path,
                                "_blank",
                                "noopener,noreferrer",
                              );
                              setMobileOpen(false);
                              return;
                            }
                            handleScrollNavigation(item.path);
                            setMobileOpen(false);
                          }}
                        >
                          {item.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            // MOBILE NON-DROPDOWN LINKS
            return (
              <span
                key={link.name}
                className="block py-2 cursor-pointer"
                onClick={() => {
                  if (isExternal(link.path)) {
                    window.open(link.path, "_blank", "noopener,noreferrer");
                    setMobileOpen(false);
                    return;
                  }
                  handleScrollNavigation(link.path);
                  setMobileOpen(false);
                }}
              >
                {link.name}
              </span>
            );
          })}

          {/* MOBILE BUTTONS */}
          {showApply && (
            <button
              onClick={() => {
                handleScrollNavigation(applyLink);
                setMobileOpen(false);
              }}
              className="w-full px-4 py-2 bg-[#D4A95E] rounded-lg text-white cursor-pointer"
            >
              {applyLabel}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
