import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const startTimer = mutation({
  args: {
    taskId: v.id("tasks"),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Check if task is assigned to the user
    const task = await ctx.db.get(args.taskId);
    if (!task) {
      throw new Error("Task not found");
    }

    if (task.assignedTo !== userId) {
      throw new Error(
        "Access denied. You can only track time for your own tasks."
      );
    }

    // Stop any active timers for this user
    const activeEntries = await ctx.db
      .query("timeEntries")
      .withIndex("by_user_and_active", (q) =>
        q.eq("userId", userId).eq("isActive", true)
      )
      .collect();

    for (const entry of activeEntries) {
      const duration = Math.floor((Date.now() - entry.startTime) / 1000 / 60); // in minutes
      await ctx.db.patch(entry._id, {
        endTime: Date.now(),
        duration,
        isActive: false,
      });
    }

    // Create new time entry
    return await ctx.db.insert("timeEntries", {
      taskId: args.taskId,
      userId,
      projectId: task.projectId,
      startTime: Date.now(),
      description: args.description,
      isActive: true,
    });
  },
});

export const stopTimer = mutation({
  args: {
    entryId: v.id("timeEntries"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const entry = await ctx.db.get(args.entryId);
    if (!entry || entry.userId !== userId) {
      throw new Error("Time entry not found or unauthorized");
    }

    const duration = Math.floor((Date.now() - entry.startTime) / 1000 / 60); // in minutes

    await ctx.db.patch(args.entryId, {
      endTime: Date.now(),
      duration,
      isActive: false,
    });

    return duration;
  },
});

export const getActiveTimer = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const activeEntry = await ctx.db
      .query("timeEntries")
      .withIndex("by_user_and_active", (q) =>
        q.eq("userId", userId).eq("isActive", true)
      )
      .first();

    if (!activeEntry) {
      return null;
    }

    const task = await ctx.db.get(activeEntry.taskId);
    const project = await ctx.db.get(activeEntry.projectId);

    return {
      ...activeEntry,
      task,
      project,
    };
  },
});

export const addManualEntry = mutation({
  args: {
    taskId: v.id("tasks"),
    duration: v.number(), // in minutes
    description: v.optional(v.string()),
    date: v.number(), // timestamp
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const task = await ctx.db.get(args.taskId);
    if (!task) {
      throw new Error("Task not found");
    }

    if (task.assignedTo !== userId) {
      throw new Error(
        "Access denied. You can only add time entries for your own tasks."
      );
    }

    const startTime = args.date;
    const endTime = startTime + args.duration * 60 * 1000;

    return await ctx.db.insert("timeEntries", {
      taskId: args.taskId,
      userId,
      projectId: task.projectId,
      startTime,
      endTime,
      duration: args.duration,
      description: args.description,
      isActive: false,
    });
  },
});

export const getTimeEntries = query({
  args: {
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    projectId: v.optional(v.id("projects")),
    userId: v.optional(v.id("users")), // Admin can filter by user
  },
  handler: async (ctx, args) => {
    const currentUserId = await getAuthUserId(ctx);
    if (!currentUserId) {
      throw new Error("Not authenticated");
    }

    // Check if user is admin
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", currentUserId))
      .first();

    const isAdmin = userProfile?.role === "admin";

    // Determine which user's entries to fetch
    const targetUserId = isAdmin && args.userId ? args.userId : currentUserId;

    let entries = await ctx.db
      .query("timeEntries")
      .withIndex("by_user", (q) => q.eq("userId", targetUserId))
      .collect();

    // Filter by date range
    if (args.startDate || args.endDate) {
      entries = entries.filter((entry) => {
        const entryDate = entry.startTime;
        if (args.startDate && entryDate < args.startDate) return false;
        if (args.endDate && entryDate > args.endDate) return false;
        return true;
      });
    }

    // Filter by project
    if (args.projectId) {
      entries = entries.filter((entry) => entry.projectId === args.projectId);
    }

    // Get task and project details
    const entriesWithDetails = await Promise.all(
      entries.map(async (entry) => {
        const task = await ctx.db.get(entry.taskId);
        const project = await ctx.db.get(entry.projectId);
        const user = await ctx.db.get(entry.userId);
        const userProfile = await ctx.db
          .query("userProfiles")
          .withIndex("by_user_id", (q) => q.eq("userId", entry.userId))
          .first();
        return {
          ...entry,
          task,
          project,
          user: user
            ? {
                ...user,
                profile: userProfile,
              }
            : null,
        };
      })
    );

    return entriesWithDetails.sort((a, b) => b.startTime - a.startTime);
  },
});

export const getDashboardStats = query({
  args: {
    userId: v.optional(v.id("users")), // Admin can view stats for specific user
  },
  handler: async (ctx, args) => {
    const currentUserId = await getAuthUserId(ctx);
    if (!currentUserId) {
      throw new Error("Not authenticated");
    }

    // Check if user is admin
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", currentUserId))
      .first();

    const isAdmin = userProfile?.role === "admin";

    // Determine which user's stats to fetch
    const targetUserId = isAdmin && args.userId ? args.userId : currentUserId;

    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get all time entries for the target user
    const allEntries = await ctx.db
      .query("timeEntries")
      .withIndex("by_user", (q) => q.eq("userId", targetUserId))
      .filter((q) => q.eq(q.field("isActive"), false))
      .collect();

    // Calculate stats
    const totalHours =
      allEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

    const thisWeekEntries = allEntries.filter(
      (entry) => entry.startTime >= startOfWeek.getTime()
    );
    const thisWeekHours =
      thisWeekEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) /
      60;

    const thisMonthEntries = allEntries.filter(
      (entry) => entry.startTime >= startOfMonth.getTime()
    );
    const thisMonthHours =
      thisMonthEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) /
      60;

    // Get project breakdown
    const projectStats = new Map();
    for (const entry of allEntries) {
      const project = await ctx.db.get(entry.projectId);
      if (project) {
        const current = projectStats.get(project._id) || {
          name: project.name,
          hours: 0,
          color: project.color,
        };
        current.hours += (entry.duration || 0) / 60;
        projectStats.set(project._id, current);
      }
    }

    return {
      totalHours: Math.round(totalHours * 100) / 100,
      thisWeekHours: Math.round(thisWeekHours * 100) / 100,
      thisMonthHours: Math.round(thisMonthHours * 100) / 100,
      projectBreakdown: Array.from(projectStats.values()),
    };
  },
});

// Admin-only function to get all users' time summary
export const getAllUsersTimeStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Check if user is admin
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    if (!userProfile || userProfile.role !== "admin") {
      throw new Error("Access denied. Admin role required.");
    }

    // Get all users with profiles
    const allUsers = await ctx.db.query("users").collect();
    const usersWithProfiles = await Promise.all(
      allUsers.map(async (user) => {
        const profile = await ctx.db
          .query("userProfiles")
          .withIndex("by_user_id", (q) => q.eq("userId", user._id))
          .first();
        return {
          ...user,
          profile,
        };
      })
    );

    // Calculate time stats for each user
    const userStats = await Promise.all(
      usersWithProfiles.map(async (user) => {
        const entries = await ctx.db
          .query("timeEntries")
          .withIndex("by_user", (q) => q.eq("userId", user._id))
          .filter((q) => q.eq(q.field("isActive"), false))
          .collect();

        const totalHours =
          entries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60;

        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        startOfWeek.setHours(0, 0, 0, 0);

        const thisWeekEntries = entries.filter(
          (entry) => entry.startTime >= startOfWeek.getTime()
        );
        const thisWeekHours =
          thisWeekEntries.reduce(
            (sum, entry) => sum + (entry.duration || 0),
            0
          ) / 60;

        return {
          user,
          totalHours: Math.round(totalHours * 100) / 100,
          thisWeekHours: Math.round(thisWeekHours * 100) / 100,
        };
      })
    );

    return userStats.filter((stat) => stat.user.profile); // Only return users with profiles
  },
});
