import { Link, useLocation } from "wouter";

export default function NavBar() {
  const [location] = useLocation();

  return (
    <header className="border-b border-border bg-background sticky top-0 z-50">
      {/* Top accent bar */}
      <div className="h-1 bg-primary w-full" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo / Brand */}
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-6 h-6 bg-primary flex-shrink-0 transition-transform duration-150 group-hover:scale-95" />
              <div>
                <span className="font-black text-sm tracking-tight uppercase">
                  Restaurant
                </span>
                <span className="font-light text-sm tracking-tight uppercase ml-1 text-muted-foreground">
                  Review
                </span>
              </div>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-0">
            <Link href="/">
              <span
                className={`label-caps px-4 py-4 cursor-pointer border-b-2 transition-colors duration-150 ${
                  location === "/"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Restaurants
              </span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
