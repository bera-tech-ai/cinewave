import { useState, useEffect, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Search, Film, Bookmark, Clock, User, Menu, X } from "lucide-react";

export function Navbar() {
  const [location, navigate] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal("");
      setMobileOpen(false);
    }
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/browse", label: "Browse" },
    { href: "/watchlist", label: "Watchlist" },
    { href: "/history", label: "History" },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#0a0d1a]/95 backdrop-blur-md shadow-lg shadow-black/30" : "bg-gradient-to-b from-[#0a0d1a] to-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Film size={18} className="text-black" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">
              Cine<span className="text-amber-400">Wave</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${location === link.href ? "text-amber-400" : "text-gray-300 hover:text-white"}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop search + profile */}
          <div className="hidden md:flex items-center gap-3">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                placeholder="Search movies..."
                className="bg-white/10 border border-white/20 rounded-full px-4 py-1.5 pl-9 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-amber-400/50 focus:bg-white/15 w-48 transition-all focus:w-64"
              />
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </form>
            <Link href="/profile" className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center hover:scale-105 transition-transform">
              <User size={15} className="text-white" />
            </Link>
          </div>

          {/* Mobile menu btn */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-gray-300 hover:text-white">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0a0d1a]/98 border-t border-white/10 px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              placeholder="Search movies..."
              className="w-full bg-white/10 border border-white/20 rounded-full px-4 py-2 pl-9 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-amber-400/50"
            />
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          </form>
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-2 py-2 rounded-lg text-sm font-medium transition-colors ${location === link.href ? "text-amber-400 bg-amber-400/10" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              {link.href === "/" && <Film size={16} />}
              {link.href === "/browse" && <Search size={16} />}
              {link.href === "/watchlist" && <Bookmark size={16} />}
              {link.href === "/history" && <Clock size={16} />}
              {link.label}
            </Link>
          ))}
          <Link href="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-2 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5">
            <User size={16} /> Profile
          </Link>
        </div>
      )}
    </nav>
  );
}
