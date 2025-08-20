import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function UserManagement() {
    const users = useQuery(api.users.list);
    const userStats = useQuery(api.timeEntries.getAllUsersTimeStats);

    return (
        <div className="space-y-6">
            {/* Users Overview */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">Team Members</h3>
                </div>
                <div className="divide-y divide-gray-200">
                    {userStats?.map((userStat) => (
                        <div key={userStat.user._id} className="px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 font-medium text-sm">
                                                    {userStat.user.profile?.firstName?.[0]}{userStat.user.profile?.lastName?.[0]}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-900">
                                                {userStat.user.profile?.firstName} {userStat.user.profile?.lastName}
                                            </h4>
                                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                                                <span>{userStat.user.email}</span>
                                                <span>•</span>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${userStat.user.profile?.role === "admin"
                                                        ? "bg-purple-100 text-purple-800"
                                                        : "bg-blue-100 text-blue-800"
                                                    }`}>
                                                    {userStat.user.profile?.role}
                                                </span>
                                                {userStat.user.profile?.department && (
                                                    <>
                                                        <span>•</span>
                                                        <span>{userStat.user.profile.department}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-medium text-gray-900">
                                        {userStat.thisWeekHours.toFixed(1)}h this week
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {userStat.totalHours.toFixed(1)}h total
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {userStats?.length === 0 && (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-500">No team members found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Detailed User List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">All Users</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Role
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Department
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Joined
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users?.map((user) => (
                                <tr key={user._id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-8 w-8">
                                                <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                                                    <span className="text-gray-600 text-xs font-medium">
                                                        {user.profile?.firstName?.[0]}{user.profile?.lastName?.[0]}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="ml-3">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {user.profile?.firstName} {user.profile?.lastName}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.profile?.role === "admin"
                                                ? "bg-purple-100 text-purple-800"
                                                : "bg-blue-100 text-blue-800"
                                            }`}>
                                            {user.profile?.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {user.profile?.department || "-"}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {user.email}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(user._creationTime).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
