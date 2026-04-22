// server/index.ts
import express2 from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { Pool as Pool2 } from "pg";
import { drizzle as drizzle2 } from "drizzle-orm/node-postgres";
import { eq as eq2 } from "drizzle-orm";
import bcrypt2 from "bcryptjs";

// shared/schema.ts
import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull().default("viewer"),
  createdAt: timestamp("created_at").defaultNow()
});
var membershipApplications = pgTable("membership_applications", {
  id: serial("id").primaryKey(),
  // Personal Information
  fullName: text("full_name").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  email: text("email").notNull(),
  profilePicture: text("profile_picture"),
  address: text("address").notNull(),
  phone: text("phone"),
  mobile: text("mobile"),
  gender: text("gender").notNull(),
  maritalStatus: text("marital_status").notNull(),
  spouseName: text("spouse_name"),
  anniversary: text("anniversary"),
  nationality: text("nationality"),
  baptismDate: text("baptism_date"),
  baptismPlace: text("baptism_place"),
  attendanceLength: text("attendance_length"),
  // Children information (stored as JSON)
  children: text("children"),
  // Doctrinal Statement
  agreeToStatutes: text("agree_to_statutes").notNull(),
  readStatement: text("read_statement").notNull(),
  agreeWithStatement: text("agree_with_statement").notNull(),
  hasDisagreements: text("has_disagreements").notNull(),
  disagreements: text("disagreements"),
  // Testimony of Salvation
  lifeBeforeSalvation: text("life_before_salvation"),
  howGodWorked: text("how_god_worked"),
  lifeAfterSalvation: text("life_after_salvation"),
  whatIsGospel: text("what_is_gospel"),
  // Membership Covenant
  covenantAgreement: boolean("covenant_agreement").notNull(),
  // Metadata
  submittedAt: timestamp("submitted_at").defaultNow(),
  status: text("status").default("pending"),
  // Post-approval member management fields
  ministry: text("ministry").array(),
  membershipStatus: text("membership_status").default("active"),
  membershipDate: text("membership_date"),
  notes: text("notes"),
  emergencyContact: text("emergency_contact"),
  skills: text("skills"),
  availability: text("availability")
});
var insertMembershipApplicationSchema = createInsertSchema(membershipApplications).omit({
  id: true,
  submittedAt: true,
  status: true
});
var childSchema = z.object({
  name: z.string().optional(),
  dateOfBirth: z.string().optional()
});
var membershipFormSchema = insertMembershipApplicationSchema.extend({
  children: z.array(childSchema).optional()
});

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { Pool } from "pg";
var pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
var db = drizzle(pool);
var DatabaseStorage = class {
  async createMembershipApplication(insertApplication) {
    const [application] = await db.insert(membershipApplications).values(insertApplication).returning();
    return application;
  }
  async getMembershipApplication(id) {
    const [application] = await db.select().from(membershipApplications).where(eq(membershipApplications.id, id));
    return application;
  }
  async getAllMembershipApplications() {
    return await db.select().from(membershipApplications);
  }
  async updateMembershipApplicationStatus(id, status) {
    const [application] = await db.update(membershipApplications).set({ status }).where(eq(membershipApplications.id, id)).returning();
    return application;
  }
  async updateMembershipApplication(id, updates) {
    const [application] = await db.update(membershipApplications).set(updates).where(eq(membershipApplications.id, id)).returning();
    return application;
  }
  async getUserByUsername(username) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async getUserById(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getAllUsers() {
    return await db.select().from(users);
  }
  async createUser(user) {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }
  async updateUser(id, updates) {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }
  async deleteUser(id) {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result.length > 0;
  }
};
var storage = new DatabaseStorage();

// server/routes.ts
import { z as z2 } from "zod";
import bcrypt from "bcryptjs";
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}
async function requireAdmin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await storage.getUserById(req.session.userId);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}
async function registerRoutes(app2) {
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      const user = await storage.getUserByUsername(username.trim().toLowerCase());
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      req.session.userId = user.id;
      res.json({ id: user.id, username: user.username, displayName: user.displayName, role: user.role });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  });
  app2.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await storage.getUserById(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    res.json({ id: user.id, username: user.username, displayName: user.displayName, role: user.role });
  });
  app2.get("/api/users", requireAdmin, async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers.map((u) => ({ id: u.id, username: u.username, displayName: u.displayName, role: u.role, createdAt: u.createdAt })));
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/users", requireAdmin, async (req, res) => {
    try {
      const { username, password, displayName, role } = req.body;
      if (!username || !password || !displayName || !role) {
        return res.status(400).json({ message: "All fields required" });
      }
      if (!["admin", "viewer"].includes(role)) {
        return res.status(400).json({ message: "Role must be admin or viewer" });
      }
      const existing = await storage.getUserByUsername(username.trim().toLowerCase());
      if (existing) {
        return res.status(409).json({ message: "Username already exists" });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        username: username.trim().toLowerCase(),
        passwordHash,
        displayName: displayName.trim(),
        role
      });
      res.status(201).json({ id: user.id, username: user.username, displayName: user.displayName, role: user.role });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.patch("/api/users/:id/password", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { password } = req.body;
      if (!password) {
        return res.status(400).json({ message: "Password required" });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await storage.updateUser(id, { passwordHash });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ message: "Password updated" });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.delete("/api/users/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (id === req.session.userId) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }
      const deleted = await storage.deleteUser(id);
      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ message: "User deleted" });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/membership-applications", async (req, res) => {
    try {
      const requestData = { ...req.body };
      if (requestData.children && Array.isArray(requestData.children)) {
        requestData.children = JSON.stringify(requestData.children);
      }
      const validatedData = insertMembershipApplicationSchema.parse(requestData);
      const application = await storage.createMembershipApplication(validatedData);
      res.status(201).json(application);
    } catch (error) {
      if (error instanceof z2.ZodError) {
        res.status(400).json({ message: "Validation failed", errors: error.errors });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });
  app2.get("/api/membership-applications", requireAuth, async (req, res) => {
    try {
      const applications = await storage.getAllMembershipApplications();
      const transformedApplications = applications.map((app3) => ({
        ...app3,
        children: app3.children ? JSON.parse(app3.children) : []
      }));
      res.json(transformedApplications);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.get("/api/membership-applications/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const application = await storage.getMembershipApplication(id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      const transformedApplication = {
        ...application,
        children: application.children ? JSON.parse(application.children) : []
      };
      res.json(transformedApplication);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.patch("/api/membership-applications/:id/status", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      if (!status || !["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const application = await storage.updateMembershipApplicationStatus(id, status);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.patch("/api/membership-applications/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      delete updates.id;
      delete updates.submittedAt;
      const application = await storage.updateMembershipApplication(id, updates);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
async function ensureAdminExists() {
  const pool2 = new Pool2({ connectionString: process.env.DATABASE_URL });
  const db2 = drizzle2(pool2);
  try {
    const existing = await db2.select().from(users).where(eq2(users.username, "admin"));
    if (existing.length === 0) {
      const passwordHash = await bcrypt2.hash("admin123", 10);
      await db2.insert(users).values({
        username: "admin",
        passwordHash,
        displayName: "Administrador",
        role: "admin"
      });
      log("Admin user created \u2014 username: admin, password: admin123");
      log("Please change the password immediately after first login.");
    }
  } catch (err) {
    log(`Seed warning: ${err.message}`);
  } finally {
    await pool2.end();
  }
}
var app = express2();
app.set("trust proxy", 1);
app.use(express2.json({ limit: "10mb" }));
app.use(express2.urlencoded({ extended: false, limit: "10mb" }));
var PgSession = connectPgSimple(session);
var isProd = process.env.NODE_ENV === "production";
app.use(session({
  store: new PgSession({
    conString: process.env.DATABASE_URL,
    tableName: "session",
    createTableIfMissing: true
  }),
  secret: process.env.SESSION_SECRET || "ibb-church-secret-key-2024",
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1e3,
    // 7 days
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax"
  }
}));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  await ensureAdminExists();
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0"
  }, () => {
    log(`serving on port ${port}`);
  });
})();
