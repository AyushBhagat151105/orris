import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function Timer() {
    const [elapsedTime, setElapsedTime] = useState(0);
    const activeTimer = useQuery(api.timeEntries.getActiveTimer);
    const myTasks = useQuery(api.tasks.myTasks);
    const profile = useQuery(api.users.getProfile);
    const startTimer = useMutation(api.timeEntries.startTimer);
    const stopTimer = useMutation(api.timeEntries.stopTimer);

    const [selectedTaskId, setSelectedTaskId] = useState<string>("");
    const [description, setDescription] = useState("");

    const isAdmin = profile?.role === "admin";

    useEffect(() => {
        let interval: NodeJS.Timeout;

        if (activeTimer) {
            interval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - activeTimer.startTime) / 1000);
                setElapsedTime(elapsed);
            }, 1000);
        } else {
            setElapsedTime(0);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [activeTimer]);

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hours.toString().padStart(2, "0")}:${minutes
            .toString()
            .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    const handleStart = async () => {
        if (!selectedTaskId) {
            toast.error("Please select a task");
            return;
        }

        try {
            await startTimer({
                taskId: selectedTaskId as any,
                description: description || undefined,
            });
            toast.success("Timer started!");
            setDescription("");
        } catch (error) {
            toast.error("Failed to start timer");
            console.error(error);
        }
    };

    const handleStop = async () => {
        if (!activeTimer) return;

        try {
            const duration = await stopTimer({ entryId: activeTimer._id });
            toast.success(`Timer stopped! Logged ${Math.round(duration)} minutes`);
        } catch (error) {
            toast.error("Failed to stop timer");
            console.error(error);
        }
    };

    // If user has no tasks assigned, show message
    if (!isAdmin && (!myTasks || myTasks.length === 0)) {
        return (
            <div className="text-center py-8">
                <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Tasks Assigned</h3>
                <p className="text-gray-500">
                    You don't have any tasks assigned yet. Contact your admin to get started.
                </p>
            </div>
        );
    }

    if (activeTimer) {
        return (
            <div className="text-center">
                <div className="text-4xl font-mono font-bold text-blue-600 mb-4">
                    {formatTime(elapsedTime)}
                </div>
                <div className="mb-4">
                    <p className="text-sm text-gray-600">Working on:</p>
                    <p className="font-medium">{activeTimer.task?.title}</p>
                    <p className="text-sm text-gray-500">{activeTimer.project?.name}</p>
                    {activeTimer.description && (
                        <p className="text-sm text-gray-500 italic">{activeTimer.description}</p>
                    )}
                </div>
                <button
                    onClick={handleStop}
                    className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                >
                    Stop Timer
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="text-4xl font-mono font-bold text-gray-400 text-center">
                00:00:00
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Task
                </label>
                <select
                    value={selectedTaskId}
                    onChange={(e) => setSelectedTaskId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">Choose a task...</option>
                    {myTasks?.map((task) => (
                        <option key={task._id} value={task._id}>
                            {task.title} ({task.project?.name})
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (optional)
                </label>
                <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What are you working on?"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            <button
                onClick={handleStart}
                disabled={!selectedTaskId}
                className="w-full px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Start Timer
            </button>
        </div>
    );
}
