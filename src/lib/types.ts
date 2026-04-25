export type RestaurantTheme = {
  background: string;
  backgroundSoft: string;
  card: string;
  cardSoft: string;
  text: string;
  muted: string;
  accent: string;
  accentStrong: string;
  border: string;
  glow: string;
};

export type DiningHour = {
  day: string;
  open: string;
  close: string;
};

export type CartItemPayload = {
  menuItemId: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
};

export type AdminSession = {
  userId: string;
  restaurantId: string;
  restaurantSlug: string;
  email: string;
  name: string;
};
