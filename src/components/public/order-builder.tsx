"use client";

import Image from "next/image";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  type Locale,
  publicCopy,
  translateContent,
  translateContentList,
} from "@/lib/i18n";
import { formatCurrency } from "@/lib/utils";

type OrderBuilderProps = {
  currency: string;
  locale: Locale;
  submitPath: string;
  categories: Array<{
    id: string;
    name: string;
    description: string;
    items: Array<{
      id: string;
      name: string;
      description: string;
      price: number;
      image: string;
      prepMinutes: number;
      tags: string[];
      dietaryNotes: string[];
      isAvailable: boolean;
    }>;
  }>;
};

type CartLine = {
  menuItemId: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
};

export function OrderBuilder({
  currency,
  locale,
  categories,
  submitPath,
}: OrderBuilderProps) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [serviceType, setServiceType] = useState("pickup");
  const copy = publicCopy[locale].orderBuilder;
  const moneyLocale = locale === "tr" ? "tr-TR" : "en-US";

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const fee = serviceType === "delivery" ? 8 : 0;
  const total = subtotal + fee;

  function addToCart(item: {
    id: string;
    name: string;
    price: number;
    image: string;
  }) {
    setCart((current) => {
      const existing = current.find((entry) => entry.menuItemId === item.id);

      if (existing) {
        return current.map((entry) =>
          entry.menuItemId === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }

      return [
        ...current,
        {
          menuItemId: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          quantity: 1,
        },
      ];
    });
  }

  function changeQuantity(menuItemId: string, nextQuantity: number) {
    setCart((current) =>
      current
        .map((entry) =>
          entry.menuItemId === menuItemId
            ? { ...entry, quantity: Math.max(0, nextQuantity) }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        {categories.map((category) => (
          <section key={category.id} className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{translateContent(category.name, locale)}</p>
                <p className="mt-2 max-w-2xl text-sm text-white/66">
                  {translateContent(category.description, locale)}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {category.items.map((item) => (
                <article
                  key={item.id}
                  className="public-panel card-hover overflow-hidden rounded-[1.8rem]"
                >
                  <div className="relative h-56 overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute left-4 top-4 flex gap-2">
                      {item.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag}>{translateContent(tag, locale)}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-3xl leading-none text-white">
                          {translateContent(item.name, locale)}
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-white/66">
                          {translateContent(item.description, locale)}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {translateContentList(item.dietaryNotes, locale).map((note) => (
                            <span
                              key={note}
                              className="border border-white/10 px-2 py-1 text-xs text-white/46"
                            >
                              {note}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="font-mono text-sm text-[var(--accent-strong)]">
                        {formatCurrency(item.price, currency, moneyLocale)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs uppercase tracking-[0.22em] text-white/38">
                        {item.prepMinutes} {copy.kitchenTime}
                      </p>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        disabled={!item.isAvailable}
                        className="rounded-full border border-[rgba(235,187,122,0.28)] px-4 py-2 text-sm font-semibold text-[var(--accent-strong)] transition hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {item.isAvailable ? copy.add : copy.unavailable}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="space-y-6 xl:sticky xl:top-28 xl:self-start">
        <div className="public-panel rounded-[2rem] p-6">
          <p className="eyebrow">{copy.guestDetails}</p>
          <form
            action={submitPath}
            className="mt-4 space-y-4"
            id="order-form"
            method="post"
          >
            <input type="hidden" name="cart" value={JSON.stringify(cart)} />

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
              <input className="field" name="customerName" placeholder={copy.guestName} />
              <input className="field" name="customerPhone" placeholder={copy.phone} />
              <input
                className="field md:col-span-2 xl:col-span-1"
                name="customerEmail"
                placeholder={copy.email}
                type="email"
              />
            </div>

            <select
              className="select"
              name="serviceType"
              value={serviceType}
              onChange={(event) => setServiceType(event.target.value)}
            >
              <option value="pickup">{copy.pickup}</option>
              <option value="delivery">{copy.delivery}</option>
              <option value="dine-in">{copy.dineIn}</option>
            </select>

            {serviceType === "dine-in" ? (
              <input className="field" name="tableLabel" placeholder={copy.table} />
            ) : null}

            <textarea
              className="textarea"
              name="notes"
              placeholder={copy.notes}
            />

            <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-4">
              <div className="space-y-3">
                {cart.length === 0 ? (
                  <p className="text-sm text-white/58">
                    {copy.emptyCart}
                  </p>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.menuItemId}
                      className="flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {translateContent(item.name, locale)}
                        </p>
                        <p className="text-xs uppercase tracking-[0.22em] text-white/38">
                          {formatCurrency(item.price, currency, moneyLocale)} {copy.each}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            changeQuantity(item.menuItemId, item.quantity - 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/6"
                        >
                          -
                        </button>
                        <span className="w-6 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            changeQuantity(item.menuItemId, item.quantity + 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/6"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-5 space-y-2 border-t border-white/8 pt-4 text-sm">
                <div className="flex items-center justify-between text-white/68">
                  <span>{copy.subtotal}</span>
                  <span>{formatCurrency(subtotal, currency, moneyLocale)}</span>
                </div>
                <div className="flex items-center justify-between text-white/68">
                  <span>{copy.serviceFee}</span>
                  <span>{formatCurrency(fee, currency, moneyLocale)}</span>
                </div>
                <div className="flex items-center justify-between text-white">
                  <span>{copy.total}</span>
                  <span className="font-semibold">
                    {formatCurrency(total, currency, moneyLocale)}
                  </span>
                </div>
              </div>
            </div>

            <SubmitButton
              className="w-full"
              label={copy.submit}
              pendingLabel={copy.pending}
              disabled={cart.length === 0}
            />
          </form>
        </div>
      </aside>
    </div>
  );
}
