import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  projects: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    color: v.string(),
    createdBy: v.id("users"),
    isActive: v.boolean(),
  }).index("by_created_by", ["createdBy"]),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    projectId: v.id("projects"),
    assignedTo: v.id("users"),
    status: v.union(
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("completed")
    ),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    estimatedHours: v.optional(v.number()),
    createdBy: v.id("users"),
  })
    .index("by_project", ["projectId"])
    .index("by_assigned_to", ["assignedTo"])
    .index("by_status", ["status"]),

  timeEntries: defineTable({
    taskId: v.id("tasks"),
    userId: v.id("users"),
    projectId: v.id("projects"),
    startTime: v.number(),
    endTime: v.optional(v.number()),
    duration: v.optional(v.number()), // in minutes
    description: v.optional(v.string()),
    isActive: v.boolean(), // true if timer is currently running
  })
    .index("by_user", ["userId"])
    .index("by_task", ["taskId"])
    .index("by_project", ["projectId"])
    .index("by_active", ["isActive"])
    .index("by_user_and_active", ["userId", "isActive"]),

  userProfiles: defineTable({
    userId: v.id("users"),
    firstName: v.string(),
    lastName: v.string(),
    role: v.string(), // Temporarily allow any string for migration
    department: v.optional(v.string()),
  }).index("by_user_id", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
