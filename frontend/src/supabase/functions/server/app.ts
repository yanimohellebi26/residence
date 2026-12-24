import { Hono, type Context, type Next } from "hono";
import { cors } from "hono/cors";

/**
 * Règles d'accès de l'API, séparées de Deno et de Supabase pour être testées telles quelles.
 *
 * - Rien ne se lit sans compte, sauf la liste des noms de résidences (écran d'inscription), sans leur code.
 * - Événements, annonces, messages et photos n'existent que dans une résidence, pour ses membres.
 * - Le rôle de modérateur vient de la fiche de la résidence, jamais de ce que le client envoie.
 */
export interface Store {
  get(key: string): Promise<any>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
  getByPrefix(prefix: string): Promise<any[]>;
}

export interface Auth {
  /** Crée le compte ; Supabase envoie l'email de confirmation. */
  signUp(email: string, password: string): Promise<{ userId?: string; error?: string }>;
  /** Identité portée par le jeton, ou null s'il est absent, faux ou expiré. */
  getUser(token: string): Promise<{ id: string; email?: string } | null>;
}

interface Residence {
  id: string;
  name: string;
  address: string;
  code: string;
  moderators: string[];
  members: string[];
}

type Env = { Variables: { userId: string; residence: Residence } };
type Champs = Record<string, number>;

const PROFIL: Champs = { name: 60, floor: 20, room: 20, bio: 500 };
const EVENEMENT: Champs = { title: 120, description: 2000, date: 40, time: 40, location: 120, category: 40, image: 40 };
const ANNONCE: Champs = { title: 120, content: 2000, category: 40, image: 40 };
const MESSAGE: Champs = { channel: 40, content: 2000, machine: 10, status: 10, until: 40 };
/** Une photo est le nom d'une image de la bibliothèque de l'application : aucun fichier n'est envoyé. */
const PHOTO: Champs = { image: 40, caption: 160 };
const REPONSES = ["going", "maybe"];

/** Ne garde que les champs prévus, en texte, à une longueur bornée. */
function choisir(source: any, champs: Champs): Record<string, string> {
  const garde: Record<string, string> = {};
  for (const [champ, max] of Object.entries(champs)) {
    const valeur = source?.[champ];
    if (typeof valeur === "string" && valeur.trim()) garde[champ] = valeur.trim().slice(0, max);
  }
  return garde;
}

function profil(source: any) {
  const interests = Array.isArray(source?.interests)
    ? source.interests.filter((i: unknown) => typeof i === "string").slice(0, 20).map((i: string) => i.slice(0, 40))
    : undefined;
  return { ...choisir(source, PROFIL), ...(interests && { interests }) };
}

export function createApp({ store, auth, prefix }: { store: Store; auth: Auth; prefix: string }) {
  const app = new Hono<Env>().basePath(prefix);
  const maintenant = () => new Date().toISOString();

  app.use("*", cors({ origin: "*", allowHeaders: ["Content-Type", "Authorization"], maxAge: 600 }));
  app.onError((error, c) => {
    console.error(c.req.method, c.req.path, error);
    return error instanceof SyntaxError ? c.json({ error: "Requête illisible" }, 400) : c.json({ error: "Erreur du serveur" }, 500);
  });

  const connecte = async (c: Context<Env>, next: Next) => {
    const token = c.req.header("Authorization")?.replace(/^Bearer /, "");
    const user = token ? await auth.getUser(token) : null;
    if (!user) return c.json({ error: "Connexion requise" }, 401);
    c.set("userId", user.id);
    await next();
  };

  /** La résidence dont la personne est réellement membre, lue côté serveur. */
  const membre = async (c: Context<Env>, next: Next) => {
    const { residenceId } = (await store.get(`user:${c.get("userId")}`)) ?? {};
    const residence: Residence | undefined = residenceId && (await store.get(`residence:${residenceId}`));
    if (!residence?.members.includes(c.get("userId"))) return c.json({ error: "Réservé aux membres de la résidence" }, 403);
    c.set("residence", residence);
    await next();
  };

  const moderateur = async (c: Context<Env>, next: Next) => {
    if (!c.get("residence").moderators.includes(c.get("userId"))) return c.json({ error: "Réservé aux modérateurs" }, 403);
    await next();
  };

  app.get("/health", (c) => c.json({ status: "ok" }));

  app.post("/signup", async (c) => {
    const { email, password, userData } = await c.req.json();
    if (typeof email !== "string" || typeof password !== "string" || password.length < 8) {
      return c.json({ error: "Un email et un mot de passe d'au moins 8 caractères sont requis" }, 400);
    }
    const { userId, error } = await auth.signUp(email, password);
    if (!userId) return c.json({ error: error ?? "Inscription impossible" }, 400);
    await store.set(`user:${userId}`, { ...profil(userData), email, userId, createdAt: maintenant() });
    // La résidence choisie à l'inscription est une demande, acceptée ou non par un modérateur.
    if (typeof userData?.residenceId === "string" && (await store.get(`residence:${userData.residenceId}`))) {
      await store.set(`pending:${userData.residenceId}:${userId}`, { userId, requestedAt: maintenant() });
    }
    return c.json({ user: { id: userId, email } });
  });

  app.get("/profile", connecte, async (c) => {
    const p = await store.get(`user:${c.get("userId")}`);
    if (!p) return c.json({ error: "Profil introuvable" }, 404);
    const residence: Residence | undefined = p.residenceId && (await store.get(`residence:${p.residenceId}`));
    return c.json({ profile: { ...p, isModerator: residence?.moderators.includes(c.get("userId")) ?? false } });
  });

  app.put("/profile", connecte, async (c) => {
    const key = `user:${c.get("userId")}`;
    const envoi = await c.req.json();
    const p = { ...((await store.get(key)) ?? {}), ...profil(envoi), updatedAt: maintenant() };
    // Un champ facultatif envoyé vide est effacé ; le nom, lui, ne peut que changer.
    for (const champ of ["floor", "room", "bio"]) if (envoi?.[champ] === "") delete p[champ];
    await store.set(key, p);
    return c.json({ profile: p });
  });

  app.get("/residences", async (c) => {
    const residences: Residence[] = await store.getByPrefix("residence:");
    return c.json({ residences: residences.map((r) => ({ id: r.id, name: r.name, memberCount: r.members.length })) });
  });

  app.post("/residence", connecte, async (c) => {
    const userId = c.get("userId");
    const { name, address, code } = choisir(await c.req.json(), { name: 80, address: 160, code: 40 });
    if (!name || !address || !code) return c.json({ error: "Nom, adresse et code sont requis" }, 400);
    const user = (await store.get(`user:${userId}`)) ?? {};
    if (user.residenceId) return c.json({ error: "Vous êtes déjà membre d'une résidence" }, 400);
    const residences: Residence[] = await store.getByPrefix("residence:");
    if (residences.some((r) => r.code === code)) return c.json({ error: "Ce code est déjà pris" }, 400);

    const residence = { id: crypto.randomUUID(), name, address, code, creatorId: userId, moderators: [userId], members: [userId], createdAt: maintenant() };
    await store.set(`residence:${residence.id}`, residence);
    await store.set(`user:${userId}`, { ...user, residenceId: residence.id });
    return c.json({ residence });
  });

  app.post("/residence/join", connecte, async (c) => {
    const { residenceId } = await c.req.json();
    if (typeof residenceId !== "string" || !(await store.get(`residence:${residenceId}`))) return c.json({ error: "Résidence introuvable" }, 404);
    await store.set(`pending:${residenceId}:${c.get("userId")}`, { userId: c.get("userId"), requestedAt: maintenant() });
    return c.json({ message: "Demande envoyée aux modérateurs" });
  });

  /** Ma résidence et ses membres, sans adresse email ni code d'accès. */
  app.get("/residence", connecte, membre, async (c) => {
    const { id, name, members, moderators } = c.get("residence");
    const fiches = await Promise.all(members.map(async (userId) => ({
      ...profil(await store.get(`user:${userId}`)),
      id: userId,
      isModerator: moderators.includes(userId),
    })));
    return c.json({ residence: { id, name }, members: fiches });
  });

  app.get("/residence/requests", connecte, membre, moderateur, async (c) => {
    const demandes = await store.getByPrefix(`pending:${c.get("residence").id}:`);
    const requests = await Promise.all(demandes.map(async (d) => ({ ...d, name: (await store.get(`user:${d.userId}`))?.name ?? "" })));
    return c.json({ requests });
  });

  app.post("/residence/requests/:userId/accept", connecte, membre, moderateur, async (c) => {
    const residence = c.get("residence"), nouveau = c.req.param("userId");
    const demande = `pending:${residence.id}:${nouveau}`;
    if (!(await store.get(demande))) return c.json({ error: "Demande introuvable" }, 404);
    await store.set(`residence:${residence.id}`, { ...residence, members: [...new Set([...residence.members, nouveau])] });
    await store.set(`user:${nouveau}`, { ...((await store.get(`user:${nouveau}`)) ?? {}), residenceId: residence.id });
    await store.del(demande);
    return c.json({ message: "Membre ajouté" });
  });

  /** Lire et publier dans sa résidence : même règle pour tous les types de contenu. */
  function contenu(chemin: string, type: string, champs: Champs, obligatoires: string[], initial: object = {}) {
    app.post(chemin, connecte, membre, async (c) => {
      const valeurs = choisir(await c.req.json(), champs);
      if (obligatoires.some((champ) => !valeurs[champ])) return c.json({ error: `Champs requis : ${obligatoires.join(", ")}` }, 400);
      const objet = { ...valeurs, ...initial, id: crypto.randomUUID(), authorId: c.get("userId"), createdAt: maintenant() };
      await store.set(`${type}:${c.get("residence").id}:${objet.id}`, objet);
      return c.json({ [type]: objet });
    });
  }
  const lire = (c: Context<Env>, type: string) => store.getByPrefix(`${type}:${c.get("residence").id}:`);

  contenu("/events", "event", EVENEMENT, ["title", "date"]);
  contenu("/announcements", "announcement", ANNONCE, ["title", "content"], { likes: 0 });
  contenu("/messages", "message", MESSAGE, ["channel", "content"]);
  contenu("/photos", "photo", PHOTO, ["image"]);

  /**
   * Réponse d'une personne à un contenu de sa résidence, au nom de son jeton.
   * Une clé par personne : deux réponses simultanées ne s'écrasent pas.
   */
  function reponse(chemin: string, type: string, marque: string, lireValeur: (corps: any) => unknown) {
    app.put(chemin, connecte, membre, async (c) => {
      const residence = c.get("residence").id, id = c.req.param("id"), userId = c.get("userId");
      const valeur = lireValeur(await c.req.json());
      if (valeur === undefined) return c.json({ error: "Réponse inconnue" }, 400);
      if (!(await store.get(`${type}:${residence}:${id}`))) return c.json({ error: "Contenu introuvable" }, 404);
      const key = `${marque}:${residence}:${id}:${userId}`;
      if (valeur) await store.set(key, { id, userId, valeur });
      else await store.del(key);
      return c.json({ ok: true });
    });
  }
  reponse("/events/:id/answer", "event", "answer", ({ answer }) => (answer === null || REPONSES.includes(answer) ? answer : undefined));
  reponse("/announcements/:id/like", "announcement", "like", ({ liked }) => (typeof liked === "boolean" ? liked : undefined));

  app.get("/events", connecte, membre, async (c) => {
    const [events, reponses] = [await lire(c, "event"), await lire(c, "answer")];
    const qui = (id: string, valeur: string) => reponses.filter((r) => r.id === id && r.valeur === valeur).map((r) => r.userId);
    return c.json({ events: events.map((e) => ({ ...e, participants: { going: qui(e.id, "going"), maybe: qui(e.id, "maybe") } })) });
  });
  app.get("/announcements", connecte, membre, async (c) => {
    const [announcements, likes] = [await lire(c, "announcement"), await lire(c, "like")];
    return c.json({ announcements: announcements.map((a) => {
      const pour = likes.filter((l) => l.id === a.id);
      return { ...a, likes: pour.length, liked: pour.some((l) => l.userId === c.get("userId")) };
    }) });
  });
  app.get("/photos", connecte, membre, async (c) => c.json({ photos: await lire(c, "photo") }));
  app.get("/messages/:channel", connecte, membre, async (c) =>
    c.json({ messages: (await lire(c, "message")).filter((m) => m.channel === c.req.param("channel")) }));

  return app;
}
