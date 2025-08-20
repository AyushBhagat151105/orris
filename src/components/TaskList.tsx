import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function TaskList() {
    const [filter, setFilter] = useState<"all" | "todo" | "in_progress" | "completed">("all");
    const profile = useQuery(api.users.getProfile);
    const isAdmin = profile?.role === "admin";

    // Admin sees all tasks, users see only their tasks
    const allTasks = useQuery(isAdmin ? api.tasks.list : api.tasks.myTasks);
    const updateTaskStatus = useMutation(api.tasks.updateStatus);

    const filteredTasks = allTasks?.filter((task) => {
        if (filter === "all") return true;
        return task.status === filter;
    });

    const handleStatusChange = async (taskId: string, status: "todo" | "in_progress" | "completed") => {
        try {
            await updateTaskStatus({ id: taskId as any, status });
            toast.success("Task status updated!");
        } catch (error) {
            toast.error("Failed to update task status");
            console.error(error);
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "high": return "text-red-600 bg-red-50";
            case "medium": return "text-yellow-600 bg-yellow-50";
            case "low": return "text-green-600 bg-green-50";
            default: return "text-gray-600 bg-gray-50";
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "completed": return "text-green-600 bg-green-50";
            case "in_progress": return "text-blue-600 bg-blue-50";
            case "todo": return "text-gray-600 bg-gray-50";
            default: return "text-gray-600 bg-gray-50";
        }
    };

    return (
        <div className="space-y-6">
            {/* Filter Tabs */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                {[
                    { key: "all", label: "All Tasks" },
                    { key: "todo", label: "To Do" },
                    { key: "in_progress", label: "In Progress" },
                    { key: "completed", label: "Completed" },
                ].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setFilter(tab.key as any)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${filter === tab.key
                            ? "bg-white text-gray-900 shadow-sm"
                            : "text-gray-600 hover:text-gray-900"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Task List */}
            <div className="space-y-4">
                {filteredTasks?.map((task) => (
                    <div key={task._id} className="bg-white p-6 rounded-lg shadow border">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-2">
                                    <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                    </span>
                                </div>

                                {task.description && (
                                    <p className="text-gray-600 mb-3">{task.description}</p>
                                )}

                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                    <span>📁 {task.project?.name}</span>
                                    {isAdmin && (task as any).assignedUser?.profile && (
                                        <span>👤 {(task as any).assignedUser.profile.firstName} {(task as any).assignedUser.profile.lastName}</span>
                                    )}
                                    {task.estimatedHours && (
                                        <span>⏱️ {task.estimatedHours}h estimated</span>
                                    )}
                                </div>
                            </div>

                            <div className="ml-4">
                                <select
                                    value={task.status}
                                    onChange={(e) => handleStatusChange(task._id, e.target.value as any)}
                                    className={`px-3 py-1 rounded-md text-sm font-medium border-0 ${getStatusColor(task.status)}`}
                                >
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredTasks?.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500">
                            {isAdmin ? "No tasks found" : "No tasks assigned to you"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
