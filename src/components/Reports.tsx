import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function Reports() {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedProject, setSelectedProject] = useState("");
    const [selectedUser, setSelectedUser] = useState("");

    const projects = useQuery(api.projects.list);
    const users = useQuery(api.users.list);
    const timeEntries = useQuery(api.timeEntries.getTimeEntries, {
        startDate: startDate ? new Date(startDate).getTime() : undefined,
        endDate: endDate ? new Date(endDate).getTime() : undefined,
        projectId: selectedProject ? (selectedProject as any) : undefined,
        userId: selectedUser ? (selectedUser as any) : undefined,
    });

    const stats = useQuery(api.timeEntries.getDashboardStats, {
        userId: selectedUser ? (selectedUser as any) : undefined,
    });

    // Calculate report data
    const reportData = timeEntries ? {
        totalHours: timeEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 60,
        totalEntries: timeEntries.length,
        projectBreakdown: timeEntries.reduce((acc, entry) => {
            const projectName = entry.project?.name || "Unknown";
            const hours = (entry.duration || 0) / 60;
            acc[projectName] = (acc[projectName] || 0) + hours;
            return acc;
        }, {} as Record<string, number>),
        userBreakdown: timeEntries.reduce((acc, entry) => {
            const userName = entry.user?.profile
                ? `${entry.user.profile.firstName} ${entry.user.profile.lastName}`
                : "Unknown";
            const hours = (entry.duration || 0) / 60;
            acc[userName] = (acc[userName] || 0) + hours;
            return acc;
        }, {} as Record<string, number>),
        dailyBreakdown: timeEntries.reduce((acc, entry) => {
            const date = new Date(entry.startTime).toDateString();
            const hours = (entry.duration || 0) / 60;
            acc[date] = (acc[date] || 0) + hours;
            return acc;
        }, {} as Record<string, number>),
    } : null;

    const exportToCSV = () => {
        if (!timeEntries) return;

        const headers = ["Date", "User", "Project", "Task", "Duration (hours)", "Description"];
        const rows = timeEntries.map(entry => [
            new Date(entry.startTime).toLocaleDateString(),
            entry.user?.profile ? `${entry.user.profile.firstName} ${entry.user.profile.lastName}` : "",
            entry.project?.name || "",
            entry.task?.title || "",
            ((entry.duration || 0) / 60).toFixed(2),
            entry.description || "",
        ]);

        const csvContent = [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `time-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Report Filters</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Project
                        </label>
                        <select
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Projects</option>
                            {projects?.map((project) => (
                                <option key={project._id} value={project._id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            User
                        </label>
                        <select
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Users</option>
                            {users?.map((user) => (
                                <option key={user._id} value={user._id}>
                                    {user.profile?.firstName} {user.profile?.lastName}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={exportToCSV}
                            disabled={!timeEntries || timeEntries.length === 0}
                            className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Export CSV
                        </button>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Total Hours</h3>
                    <p className="text-3xl font-bold text-blue-600">
                        {reportData?.totalHours.toFixed(1) || "0.0"}h
                    </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Total Entries</h3>
                    <p className="text-3xl font-bold text-green-600">
                        {reportData?.totalEntries || 0}
                    </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Avg per Day</h3>
                    <p className="text-3xl font-bold text-purple-600">
                        {reportData && Object.keys(reportData.dailyBreakdown).length > 0
                            ? (reportData.totalHours / Object.keys(reportData.dailyBreakdown).length).toFixed(1)
                            : "0.0"}h
                    </p>
                </div>
            </div>

            {/* User Breakdown */}
            {reportData && Object.keys(reportData.userBreakdown).length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Time by User</h3>
                    <div className="space-y-3">
                        {Object.entries(reportData.userBreakdown)
                            .sort(([, a], [, b]) => b - a)
                            .map(([user, hours]) => {
                                const percentage = (hours / reportData.totalHours) * 100;
                                return (
                                    <div key={user} className="flex items-center justify-between">
                                        <div className="flex items-center flex-1">
                                            <span className="text-sm font-medium text-gray-900 w-32">{user}</span>
                                            <div className="flex-1 mx-4">
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-green-600 h-2 rounded-full"
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-sm font-medium text-gray-900">
                                                {hours.toFixed(1)}h
                                            </span>
                                            <span className="text-xs text-gray-500 ml-2">
                                                ({percentage.toFixed(1)}%)
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}

            {/* Project Breakdown */}
            {reportData && Object.keys(reportData.projectBreakdown).length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Time by Project</h3>
                    <div className="space-y-3">
                        {Object.entries(reportData.projectBreakdown)
                            .sort(([, a], [, b]) => b - a)
                            .map(([project, hours]) => {
                                const percentage = (hours / reportData.totalHours) * 100;
                                return (
                                    <div key={project} className="flex items-center justify-between">
                                        <div className="flex items-center flex-1">
                                            <span className="text-sm font-medium text-gray-900 w-32">{project}</span>
                                            <div className="flex-1 mx-4">
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className="bg-blue-600 h-2 rounded-full"
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-sm font-medium text-gray-900">
                                                {hours.toFixed(1)}h
                                            </span>
                                            <span className="text-xs text-gray-500 ml-2">
                                                ({percentage.toFixed(1)}%)
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}

            {/* Daily Breakdown */}
            {reportData && Object.keys(reportData.dailyBreakdown).length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Daily Breakdown</h3>
                    <div className="space-y-2">
                        {Object.entries(reportData.dailyBreakdown)
                            .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
                            .map(([date, hours]) => (
                                <div key={date} className="flex justify-between items-center py-2 border-b border-gray-100">
                                    <span className="text-sm text-gray-900">{date}</span>
                                    <span className="text-sm font-medium text-gray-900">{hours.toFixed(1)}h</span>
                                </div>
                            ))}
                    </div>
                </div>
            )}

            {/* Overall Stats */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Overall Statistics</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <p className="text-sm text-gray-600">This Week</p>
                        <p className="text-2xl font-bold text-blue-600">
                            {stats?.thisWeekHours?.toFixed(1) || "0.0"}h
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">This Month</p>
                        <p className="text-2xl font-bold text-green-600">
                            {stats?.thisMonthHours?.toFixed(1) || "0.0"}h
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">All Time</p>
                        <p className="text-2xl font-bold text-purple-600">
                            {stats?.totalHours?.toFixed(1) || "0.0"}h
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
