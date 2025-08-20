import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function TimeEntries() {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedProject, setSelectedProject] = useState("");
    const [selectedUser, setSelectedUser] = useState("");
    const [showManualEntry, setShowManualEntry] = useState(false);

    const profile = useQuery(api.users.getProfile);
    const isAdmin = profile?.role === "admin";
    const projects = useQuery(api.projects.list);
    const users = useQuery(api.users.list, isAdmin ? {} : "skip");

    const timeEntries = useQuery(api.timeEntries.getTimeEntries, {
        startDate: startDate ? new Date(startDate).getTime() : undefined,
        endDate: endDate ? new Date(endDate).getTime() : undefined,
        projectId: selectedProject ? (selectedProject as any) : undefined,
        userId: isAdmin && selectedUser ? (selectedUser as any) : undefined,
    });

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString();
    };

    const formatTime = (timestamp: number) => {
        return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const totalHours = timeEntries?.reduce((sum, entry) => sum + (entry.duration || 0), 0) || 0;

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Filters</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                    {isAdmin && (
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
                                {users?.map((user: any) => (
                                    <option key={user._id} value={user._id}>
                                        {user.profile?.firstName} {user.profile?.lastName}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            </div>

            {/* Summary */}
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-medium text-gray-900">Total Time</h3>
                        <p className="text-3xl font-bold text-blue-600">
                            {formatDuration(totalHours)}
                        </p>
                    </div>
                    {!isAdmin && (
                        <button
                            onClick={() => setShowManualEntry(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                            Add Manual Entry
                        </button>
                    )}
                </div>
            </div>

            {/* Time Entries List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">Time Entries</h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {timeEntries?.map((entry) => (
                        <div key={entry._id} className="px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-3">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: entry.project?.color }}
                                        ></div>
                                        <h4 className="font-medium text-gray-900">{entry.task?.title}</h4>
                                        <span className="text-sm text-gray-500">
                                            in {entry.project?.name}
                                        </span>
                                        {isAdmin && entry.user?.profile && (
                                            <span className="text-sm text-gray-500">
                                                by {entry.user.profile.firstName} {entry.user.profile.lastName}
                                            </span>
                                        )}
                                    </div>
                                    {entry.description && (
                                        <p className="text-sm text-gray-600 mt-1">{entry.description}</p>
                                    )}
                                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                        <span>📅 {formatDate(entry.startTime)}</span>
                                        {entry.endTime && (
                                            <span>
                                                🕐 {formatTime(entry.startTime)} - {formatTime(entry.endTime)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-semibold text-gray-900">
                                        {entry.duration ? formatDuration(entry.duration) : "Active"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}

                    {timeEntries?.length === 0 && (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-500">No time entries found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Manual Entry Modal */}
            {showManualEntry && (
                <ManualEntryModal onClose={() => setShowManualEntry(false)} />
            )}
        </div>
    );
}

function ManualEntryModal({ onClose }: { onClose: () => void }) {
    const [taskId, setTaskId] = useState("");
    const [duration, setDuration] = useState("");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const myTasks = useQuery(api.tasks.myTasks);
    const addManualEntry = useMutation(api.timeEntries.addManualEntry);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!taskId || !duration) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            const durationMinutes = parseFloat(duration) * 60; // convert hours to minutes
            const dateTimestamp = new Date(date).getTime();

            await addManualEntry({
                taskId: taskId as any,
                duration: durationMinutes,
                description: description || undefined,
                date: dateTimestamp,
            });

            toast.success("Manual entry added successfully!");
            onClose();
        } catch (error) {
            toast.error("Failed to add manual entry");
            console.error(error);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add Manual Time Entry</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Task *
                        </label>
                        <select
                            value={taskId}
                            onChange={(e) => setTaskId(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select a task</option>
                            {myTasks?.map((task) => (
                                <option key={task._id} value={task._id}>
                                    {task.title} ({task.project?.name})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Duration (hours) *
                        </label>
                        <input
                            type="number"
                            step="0.25"
                            min="0.25"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Date *
                        </label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex space-x-3 pt-4">
                        <button
                            type="submit"
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                            Add Entry
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
