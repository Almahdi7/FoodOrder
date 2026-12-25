import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCart } from "./useCart";
import { useAddresses } from "@/features/profile/useAddresses";
import { useCreateOrder } from "@/features/orders/useOrders";
import { applyServerFieldErrors } from "@/features/owner/serverErrors";
import { getErrorMessage } from "@/utils/getErrorMessage";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { useToast } from "@/components/ui/useToast";
import type { Address } from "@/types";

const schema = z.object({
  addressId: z.string().min(1, "Select a delivery address"),
  notes: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const items = cart.lines;
  const addressesQuery = useAddresses();
  const createOrder = useCreateOrder();
  const navigate = useNavigate();
  const toast = useToast();
  const [banner, setBanner] = useState("");
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { addressId: "", notes: "" },
  });

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <main className="container-page py-8">
        <h1 className="page-title">Checkout</h1>
        <div className="card mx-auto mt-6 max-w-md p-8 text-center">
          <h2 className="section-title">Your cart is empty</h2>
          <p className="mt-2 text-sm text-ink-soft">Add some food before proceeding to checkout.</p>
          <Link to="/restaurants" className="btn btn-primary mt-5">Browse restaurants</Link>
        </div>
      </main>
    );
  }

  const addresses: Address[] = Array.isArray(addressesQuery.data) ? addressesQuery.data : [];

  const onSubmit = handleSubmit(async (values) => {
    setBanner("");
    try {
      const order = await createOrder.mutateAsync({
        restaurantId: cart.restaurantId,
        addressId: values.addressId,
        paymentMethod: "cash",
        ...(values.notes?.trim() ? { notes: values.notes.trim() } : {}),
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      });
      clearCart();
      toast.success("Order placed");
      navigate(`/orders/${order.id}`, { state: { justPlaced: true } });
    } catch (error) {
      if (!applyServerFieldErrors(error, setError)) setBanner(getErrorMessage(error));
    }
  });

  return (
    <main className="container-page py-8">
      <h1 className="page-title">Checkout</h1>
      <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <section className="card p-5">
            <h2 className="section-title">Delivery address</h2>
            {addressesQuery.isLoading && <Loader label="Loading addresses..." />}
            {addressesQuery.isError && <p className="mt-3 text-sm text-danger">{getErrorMessage(addressesQuery.error)}</p>}
            {!addressesQuery.isLoading && !addressesQuery.isError && addresses.length === 0 && (
              <div className="mt-3">
                <p className="text-sm text-ink-soft">No saved addresses yet.</p>
                <Link to="/addresses" className="btn btn-outline mt-3">Add an address</Link>
                <p className="mt-2 text-xs text-ink-soft">After saving, come back to checkout to place your order.</p>
              </div>
            )}
            <div className="mt-4 grid gap-3">
              {addresses.map((address) => (
                <label key={address.id} className="card flex cursor-pointer gap-3 p-4">
                  <input type="radio" className="mt-1 h-4 w-4 accent-primary" value={address.id} {...register("addressId")} />
                  <span>
                    <strong className="block">{address.label ?? "Address"}</strong>
                    <span className="block text-sm text-ink-soft">{address.street}, {address.city}</span>
                    {address.details && <span className="block text-xs text-ink-soft">{address.details}</span>}
                  </span>
                </label>
              ))}
            </div>
            {errors.addressId && <p className="field-error mt-2">{errors.addressId.message}</p>}
          </section>

          <section className="card p-5">
            <h2 className="section-title">Payment</h2>
            <p className="mt-2 text-sm text-ink-soft">Cash on delivery</p>
            <label className="label mt-4" htmlFor="notes">Order notes (optional)</label>
            <textarea id="notes" className="input" rows={3} placeholder="Any special instructions?" {...register("notes")} />
            {errors.notes && <p className="field-error">{errors.notes.message}</p>}
          </section>

          {banner && <p role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">{banner} <Link to="/cart" className="underline">Back to cart</Link></p>}
        </div>

        <aside className="card h-fit p-5">
          <h2 className="section-title">Order summary</h2>
          <p className="mt-1 text-sm font-medium">{cart.restaurantName}</p>
          <ul className="mt-4 grid gap-2 text-sm">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3">
                <span>{item.name} × {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-line pt-3 font-bold">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
          <p className="mt-2 text-xs text-ink-soft">Final total is confirmed by the restaurant's current prices.</p>
          <Button type="submit" className="mt-4 w-full" loading={isSubmitting || createOrder.isPending} disabled={addresses.length === 0}>
            Place order
          </Button>
        </aside>
      </form>
    </main>
  );
};

export default Checkout;
