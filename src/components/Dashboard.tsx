import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Timer } from "./Timer";
import { TaskList } from "./TaskList";
import { ProjectList } from "./ProjectList";
import { TimeEntries } from "./TimeEntries";
import { Reports } from "./Reports";
import { UserManagement } from "./UserManagement";
import { CreateTaskModal } from "./CreateTaskModal";
import { CreateProjectModal } from "./CreateProjectModal";

type Tab = "dashboard" | "tasks" | "projects" | "time-entries" | "reports" | "users";

export function Dashboard() {
    const [activeTab, setActiveTab] = useState<Tab>("dashboard");
    const [showCreateTask, setShowCreateTask] = useState(false);
    const [showCreateProject, setShowCreateProject] = useState(false);

    const profile = useQuery(api.users.getProfile);
    const isAdmin = profile?.role === "admin";
    const stats = useQuery(api.timeEntries.getDashboardStats, {});
    const activeTimer = useQuery(api.timeEntries.getActiveTimer);

    const adminTabs = [
        { id: "dashboard" as const, name: "Dashboard", icon: "📊" },
        { id: "tasks" as const, name: "All Tasks", icon: "✅" },
        { id: "projects" as const, name: "Projects", icon: "📁" },
        { id: "time-entries" as const, name: "Time Entries", icon: "⏰" },
        { id: "reports" as const, name: "Reports", icon: "📈" },
        { id: "users" as const, name: "Users", icon: "👥" },
    ];

    const userTabs = [
        { id: "dashboard" as const, name: "Dashboard", icon: "📊" },
        { id: "tasks" as const, name: "My Tasks", icon: "✅" },
        { id: "time-entries" as const, name: "My Time", icon: "⏰" },
    ];

    const tabs = isAdmin ? adminTabs : userTabs;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Navigation */}
            <div className="border-b border-gray-200 mb-8">
                <nav className="-mb-px flex space-x-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                                    ? "border-blue-500 text-blue-600"
                                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                }`}
                        >
                            <span className="mr-2">{tab.icon}</span>
                            {tab.name}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Dashboard Overview */}
            {activeTab === "dashboard" && (
                <div className="space-y-8">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">This Week</h3>
                            <p className="text-3xl font-bold text-blue-600">
                                {stats?.thisWeekHours?.toFixed(1) || "0.0"}h
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">This Month</h3>
                            <p className="text-3xl font-bold text-green-600">
                                {stats?.thisMonthHours?.toFixed(1) || "0.0"}h
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Total Hours</h3>
                            <p className="text-3xl font-bold text-purple-600">
                                {stats?.totalHours?.toFixed(1) || "0.0"}h
                            </p>
                        </div>
                    </div>

                    {/* Timer and Quick Actions */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                {isAdmin ? "Timer" : "Active Timer"}
                            </h3>
                            <Timer />
                        </div>
                        {isAdmin && (
                            <div className="bg-white p-6 rounded-lg shadow">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                                <div className="space-y-3">
                                    <button
                                        onClick={() => setShowCreateTask(true)}
                                        className="w-full text-left px-4 py-2 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors"
                                    >
                                        ➕ Create New Task
                                    </button>
                                    <button
                                        onClick={() => setShowCreateProject(true)}
                                        className="w-full text-left px-4 py-2 bg-green-50 text-green-700 rounded-md hover:bg-green-100 transition-colors"
                                    >
                                        📁 Create New Project
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Project Breakdown */}
                    {stats?.projectBreakdown && stats.projectBreakdown.length > 0 && (
                        <div className="bg-white p-6 rounded-lg shadow">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Time by Project</h3>
                            <div className="space-y-3">
                                {stats.projectBreakdown.map((project, index) => (
                                    <div key={index} className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div
                                                className="w-4 h-4 rounded-full mr-3"
                                                style={{ backgroundColor: project.color }}
                                            ></div>
                                            <span className="text-sm font-medium text-gray-900">{project.name}</span>
                                        </div>
                                        <span className="text-sm text-gray-600">{project.hours.toFixed(1)}h</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Tasks Tab */}
            {activeTab === "tasks" && (
                <div>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">
                            {isAdmin ? "All Tasks" : "My Tasks"}
                        </h2>
                        {isAdmin && (
                            <button
                                onClick={() => setShowCreateTask(true)}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                            >
                                Create Task
                            </button>
                        )}
                    </div>
                    <TaskList />
                </div>
            )}

            {/* Projects Tab - Admin Only */}
            {activeTab === "projects" && isAdmin && (
                <div>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
                        <button
                            onClick={() => setShowCreateProject(true)}
                            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                        >
                            Create Project
                        </button>
                    </div>
                    <ProjectList />
                </div>
            )}

            {/* Time Entries Tab */}
            {activeTab === "time-entries" && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        {isAdmin ? "Time Entries" : "My Time Entries"}
                    </h2>
                    <TimeEntries />
                </div>
            )}

            {/* Reports Tab - Admin Only */}
            {activeTab === "reports" && isAdmin && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Reports</h2>
                    <Reports />
                </div>
            )}

            {/* Users Tab - Admin Only */}
            {activeTab === "users" && isAdmin && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">User Management</h2>
                    <UserManagement />
                </div>
            )}

            {/* Modals - Admin Only */}
            {isAdmin && showCreateTask && <CreateTaskModal onClose={() => setShowCreateTask(false)} />}
            {isAdmin && showCreateProject && <CreateProjectModal onClose={() => setShowCreateProject(false)} />}
        </div>
    );
}
