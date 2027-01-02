import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      subscription: 'NoSubscription' | 'FreeTier' | 'Professional' | 'Business';
      subscriptionStatus?: string;
      staffMemberships: { restaurantId: string; role: string | null }[];
      restaurantId?: string;
      /** Oberflaechensprache der eingeloggten Bereiche (ISO 639-1), Default "de". */
      language: string;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: string;
    subscription: 'NoSubscription' | 'FreeTier' | 'Professional' | 'Business';
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    staffMemberships?: { restaurantId: string; role: string | null }[];
    restaurantId?: string;
    subscriptionStatus?: string;
    language?: string;
  }
}