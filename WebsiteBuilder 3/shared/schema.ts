import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull().default("viewer"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const membershipApplications = pgTable("membership_applications", {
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

export const insertMembershipApplicationSchema = createInsertSchema(membershipApplications).omit({
  id: true,
  submittedAt: true,
  status: true,
});

export type InsertMembershipApplication = z.infer<typeof insertMembershipApplicationSchema>;
export type MembershipApplication = typeof membershipApplications.$inferSelect;

export const childSchema = z.object({
  name: z.string().optional(),
  dateOfBirth: z.string().optional(),
});

export const membershipFormSchema = insertMembershipApplicationSchema.extend({
  children: z.array(childSchema).optional(),
});

export type MembershipFormData = z.infer<typeof membershipFormSchema>;
