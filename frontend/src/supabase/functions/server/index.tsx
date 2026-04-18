import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') || '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Auth middleware for protected routes
const requireAuth = async (c: any, next: any) => {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return c.json({ error: 'Authorization token required' }, 401);
  }

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user?.id) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }

  c.set('userId', user.id);
  c.set('userEmail', user.email);
  await next();
};

// Health check endpoint
app.get("/make-server-5f21c036/health", (c) => {
  return c.json({ status: "ok" });
});

// Authentication endpoints
app.post("/make-server-5f21c036/signup", async (c) => {
  try {
    const { email, password, userData } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    // Create user in Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: userData,
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Store additional user data in KV store
    if (data.user) {
      await kv.set(`user:${data.user.id}`, {
        ...userData,
        email,
        userId: data.user.id,
        createdAt: new Date().toISOString()
      });
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.log('Signup error:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// User profile endpoints
app.get("/make-server-5f21c036/profile", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const profile = await kv.get(`user:${userId}`);
    
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    return c.json({ profile });
  } catch (error) {
    console.log('Get profile error:', error);
    return c.json({ error: 'Error fetching profile' }, 500);
  }
});

app.put("/make-server-5f21c036/profile", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const updates = await c.req.json();
    
    const existingProfile = await kv.get(`user:${userId}`) || {};
    const updatedProfile = {
      ...existingProfile,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`user:${userId}`, updatedProfile);
    return c.json({ profile: updatedProfile });
  } catch (error) {
    console.log('Update profile error:', error);
    return c.json({ error: 'Error updating profile' }, 500);
  }
});

// Residence endpoints
app.post("/make-server-5f21c036/residence", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const { name, address, code } = await c.req.json();
    
    if (!name || !address || !code) {
      return c.json({ error: 'Name, address, and code are required' }, 400);
    }

    // Check if code already exists
    const existingResidences = await kv.getByPrefix('residence:');
    const codeExists = existingResidences.some(res => res.code === code);
    
    if (codeExists) {
      return c.json({ error: 'Residence code already exists' }, 400);
    }

    const residenceId = crypto.randomUUID();
    const residence = {
      id: residenceId,
      name,
      address,
      code,
      creatorId: userId,
      moderators: [userId],
      members: [userId],
      createdAt: new Date().toISOString()
    };

    await kv.set(`residence:${residenceId}`, residence);
    
    // Update user profile to include residence
    const userProfile = await kv.get(`user:${userId}`) || {};
    userProfile.residenceId = residenceId;
    userProfile.isModerator = true;
    await kv.set(`user:${userId}`, userProfile);

    return c.json({ residence });
  } catch (error) {
    console.log('Create residence error:', error);
    return c.json({ error: 'Error creating residence' }, 500);
  }
});

app.get("/make-server-5f21c036/residences", async (c) => {
  try {
    const residences = await kv.getByPrefix('residence:');
    return c.json({ residences: residences.map(r => ({
      id: r.id,
      name: r.name,
      address: r.address,
      code: r.code,
      memberCount: r.members?.length || 0
    }))});
  } catch (error) {
    console.log('Get residences error:', error);
    return c.json({ error: 'Error fetching residences' }, 500);
  }
});

app.post("/make-server-5f21c036/residence/join", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const { residenceId } = await c.req.json();
    
    const residence = await kv.get(`residence:${residenceId}`);
    if (!residence) {
      return c.json({ error: 'Residence not found' }, 404);
    }

    // Add to pending requests
    const pendingKey = `pending:${residenceId}:${userId}`;
    await kv.set(pendingKey, {
      userId,
      residenceId,
      requestedAt: new Date().toISOString()
    });

    return c.json({ message: 'Join request submitted for moderator approval' });
  } catch (error) {
    console.log('Join residence error:', error);
    return c.json({ error: 'Error joining residence' }, 500);
  }
});

// Events endpoints
app.post("/make-server-5f21c036/events", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const eventData = await c.req.json();
    
    const eventId = crypto.randomUUID();
    const event = {
      ...eventData,
      id: eventId,
      organizerId: userId,
      participants: { interested: [], maybe: [], going: [] },
      createdAt: new Date().toISOString()
    };

    await kv.set(`event:${eventId}`, event);
    return c.json({ event });
  } catch (error) {
    console.log('Create event error:', error);
    return c.json({ error: 'Error creating event' }, 500);
  }
});

app.get("/make-server-5f21c036/events", async (c) => {
  try {
    const events = await kv.getByPrefix('event:');
    return c.json({ events });
  } catch (error) {
    console.log('Get events error:', error);
    return c.json({ error: 'Error fetching events' }, 500);
  }
});

// Announcements endpoints
app.post("/make-server-5f21c036/announcements", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const announcementData = await c.req.json();
    
    const announcementId = crypto.randomUUID();
    const announcement = {
      ...announcementData,
      id: announcementId,
      authorId: userId,
      likes: 0,
      comments: 0,
      createdAt: new Date().toISOString()
    };

    await kv.set(`announcement:${announcementId}`, announcement);
    return c.json({ announcement });
  } catch (error) {
    console.log('Create announcement error:', error);
    return c.json({ error: 'Error creating announcement' }, 500);
  }
});

app.get("/make-server-5f21c036/announcements", async (c) => {
  try {
    const announcements = await kv.getByPrefix('announcement:');
    return c.json({ announcements });
  } catch (error) {
    console.log('Get announcements error:', error);
    return c.json({ error: 'Error fetching announcements' }, 500);
  }
});

// Forum messages endpoints
app.post("/make-server-5f21c036/messages", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const messageData = await c.req.json();
    
    const messageId = crypto.randomUUID();
    const message = {
      ...messageData,
      id: messageId,
      authorId: userId,
      createdAt: new Date().toISOString()
    };

    await kv.set(`message:${messageId}`, message);
    return c.json({ message });
  } catch (error) {
    console.log('Create message error:', error);
    return c.json({ error: 'Error creating message' }, 500);
  }
});

app.get("/make-server-5f21c036/messages/:channel", async (c) => {
  try {
    const channel = c.req.param('channel');
    const messages = await kv.getByPrefix('message:');
    const channelMessages = messages.filter(msg => msg.channel === channel);
    return c.json({ messages: channelMessages });
  } catch (error) {
    console.log('Get messages error:', error);
    return c.json({ error: 'Error fetching messages' }, 500);
  }
});

Deno.serve(app.fetch);