import { Link } from "react-router";
import { useCart } from "./useCart";
import SmartImage from "@/components/SmartImage";
import Button from "@/components/ui/Button";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  const items = cart.lines;

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <main className="container-page py-8">
      <h1 className="page-title">Shopping cart</h1>

      {items.length === 0 ? (
        <div className="card mx-auto mt-6 max-w-md p-8 text-center">
          <SmartImage src={undefined} alt="" fallback="/images/food.svg" className="mx-auto h-28 w-28 object-contain" />
          <h2 className="section-title mt-4">Your cart is empty</h2>
          <p className="mt-2 text-sm text-ink-soft">Add some delicious food to get started!</p>
          <Link to="/restaurants" className="btn btn-primary mt-5">Browse restaurants</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <section className="grid gap-4">
            {cart.restaurantName && (
              <p className="text-sm font-medium text-ink-soft">From {cart.restaurantName}</p>
            )}
            {items.map((item) => (
              <article key={item.productId} className="card flex gap-4 p-4">
                <SmartImage
                  src={item.image}
                  alt={item.name}
                  fallback="/images/food.svg"
                  className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-24 sm:w-24"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold">{item.name}</h3>
                    <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                  <p className="text-sm text-ink-soft">${item.price.toFixed(2)} each</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Decrease ${item.name}`}
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      >
                        −
                      </Button>
                      <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      >
                        +
                      </Button>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeFromCart(item.productId)}>
                      Remove
                    </Button>
                  </div>
                </div>
              </article>
            ))}
            <Button variant="ghost" size="sm" onClick={clearCart}>Clear cart</Button>
          </section>

          <aside className="card h-fit p-5">
            <h2 className="section-title">Order summary</h2>
            <div className="mt-4 flex justify-between border-t border-line pt-3 font-bold">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <p className="mt-2 text-xs text-ink-soft">Final total is confirmed by the restaurant's current prices.</p>
            <Link to="/checkout" className="btn btn-primary mt-4 w-full">Proceed to checkout</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
