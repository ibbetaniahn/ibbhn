import { membershipApplications, users, type MembershipApplication, type InsertMembershipApplication, type User, type InsertUser } from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import { Pool } from "pg";

export interface IStorage {
  createMembershipApplication(application: InsertMembershipApplication): Promise<MembershipApplication>;
  getMembershipApplication(id: number): Promise<MembershipApplication | undefined>;
  getAllMembershipApplications(): Promise<MembershipApplication[]>;
  updateMembershipApplicationStatus(id: number, status: string): Promise<MembershipApplication | undefined>;
  updateMembershipApplication(id: number, updates: Partial<MembershipApplication>): Promise<MembershipApplication | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserById(id: number): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

export class DatabaseStorage implements IStorage {
  async createMembershipApplication(insertApplication: InsertMembershipApplication): Promise<MembershipApplication> {
    const [application] = await db
      .insert(membershipApplications)
      .values(insertApplication)
      .returning();
    return application;
  }

  async getMembershipApplication(id: number): Promise<MembershipApplication | undefined> {
    const [application] = await db
      .select()
      .from(membershipApplications)
      .where(eq(membershipApplications.id, id));
    return application;
  }

  async getAllMembershipApplications(): Promise<MembershipApplication[]> {
    return await db.select().from(membershipApplications);
  }

  async updateMembershipApplicationStatus(id: number, status: string): Promise<MembershipApplication | undefined> {
    const [application] = await db
      .update(membershipApplications)
      .set({ status })
      .where(eq(membershipApplications.id, id))
      .returning();
    return application;
  }

  async updateMembershipApplication(id: number, updates: Partial<MembershipApplication>): Promise<MembershipApplication | undefined> {
    const [application] = await db
      .update(membershipApplications)
      .set(updates)
      .where(eq(membershipApplications.id, id))
      .returning();
    return application;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserById(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
