import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";
import { createApp } from "./app.ts";

const client = (key: string) =>
  createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get(key) ?? "", {
    auth: { persistSession: false, autoRefreshToken: false },
  });

const app = createApp({
  prefix: "/make-server-5f21c036",
  store: kv,
  auth: {
    // Inscription ordinaire, avec la clé publique : l'adresse doit être confirmée avant la première connexion.
    async signUp(email, password) {
      const { data, error } = await client("SUPABASE_ANON_KEY").auth.signUp({ email, password });
      // Adresse déjà inscrite : Supabase répond par un compte factice sans identité, pour ne rien révéler.
      if (!error && data.user?.identities?.length === 0) return { error: "Inscription impossible avec cette adresse" };
      return { userId: data.user?.id, error: error?.message };
    },
    async getUser(token) {
      const { data } = await client("SUPABASE_SERVICE_ROLE_KEY").auth.getUser(token);
      return data.user;
    },
  },
});

Deno.serve(app.fetch);
