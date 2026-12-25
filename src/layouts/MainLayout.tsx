import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { ChevronDown, LogOut, Menu, ShoppingCart, User, X } from "lucide-react";
import { useAuth } from "@/features/auth/UseAuth";
import { useCart } from "@/features/cart/useCart";
import { cn } from "@/utils/cn";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-primary",
    isActive ? "bg-primary-soft text-primary-dark" : "text-ink-soft",
  );

function CartLink({ onNavigate }: { onNavigate?: () => void }) {
  const { cart } = useCart();
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <NavLink to="/cart" className={navLinkClass} onClick={onNavigate} aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}>
      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
      Cart
      {count > 0 && <span className="badge bg-primary text-white">{count}</span>}
    </NavLink>
  );
}

function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const itemClass = "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
      >
        <User className="h-4 w-4" aria-hidden="true" />
        <span className="max-w-32 truncate">{user.name}</span>
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="card absolute end-0 top-full z-20 mt-2 w-52 p-1.5 shadow-pop">
          {user.role === "customer" && (
            <>
              <Link role="menuitem" to="/profile" className={itemClass} onClick={() => { setOpen(false); onNavigate?.(); }}>Profile</Link>
              <Link role="menuitem" to="/addresses" className={itemClass} onClick={() => { setOpen(false); onNavigate?.(); }}>Addresses</Link>
              <Link role="menuitem" to="/orders" className={itemClass} onClick={() => { setOpen(false); onNavigate?.(); }}>My orders</Link>
            </>
          )}
          {user.role === "owner" && (
            <Link role="menuitem" to="/owner" className={itemClass} onClick={() => { setOpen(false); onNavigate?.(); }}>Owner panel</Link>
          )}
          <button
            type="button"
            role="menuitem"
            className={cn(itemClass, "w-full text-start")}
            onClick={() => { logout(); setOpen(false); onNavigate?.(); }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();
  return (
    <>
      <NavLink to="/restaurants" className={navLinkClass} onClick={onNavigate}>Restaurants</NavLink>
      <CartLink onNavigate={onNavigate} />
      {user?.role === "customer" && <NavLink to="/orders" className={navLinkClass} onClick={onNavigate}>My orders</NavLink>}
      {user ? <UserMenu onNavigate={onNavigate} /> : (
        <>
          <Link to="/login" className="btn btn-outline btn-sm" onClick={onNavigate}>Log in</Link>
          <Link to="/register" className="btn btn-primary btn-sm" onClick={onNavigate}>Register</Link>
        </>
      )}
    </>
  );
}

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const year = new Date().getFullYear();

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="skip-link">Skip to content</a>
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link to="/" className="font-display text-xl font-bold text-primary focus-visible:outline-2 focus-visible:outline-primary">
            FoodDelivery
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            <NavItems />
          </nav>
          <button
            type="button"
            className="btn btn-outline btn-sm md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
        {menuOpen && (
          <nav id="mobile-menu" className="border-t border-line md:hidden" aria-label="Main">
            <div className="container-page flex flex-col items-stretch gap-1 py-3">
              <NavItems onNavigate={() => setMenuOpen(false)} />
            </div>
          </nav>
        )}
      </header>

      <main id="content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-lg font-bold text-primary">FoodDelivery</p>
            <p className="mt-2 text-sm text-ink-soft">Good food from local restaurants, delivered to your door.</p>
          </div>
          <nav aria-label="Explore">
            <h2 className="text-sm font-semibold">Explore</h2>
            <ul className="mt-3 grid gap-2 text-sm text-ink-soft">
              <li><Link to="/restaurants" className="hover:text-ink">Restaurants</Link></li>
              <li><Link to="/cart" className="hover:text-ink">Cart</Link></li>
              <li><Link to="/orders" className="hover:text-ink">My orders</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="text-sm font-semibold">For restaurants</h2>
            <p className="mt-3 text-sm text-ink-soft">Reach more customers and manage your menu in one place.</p>
            <Link to="/register" className="btn btn-outline btn-sm mt-3">Register as an owner</Link>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Credits</h2>
            <p className="mt-3 text-sm text-ink-soft">Photos from Unsplash.</p>
            <p className="mt-3 text-xs text-ink-soft">© {year} FoodDelivery</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
