import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function ProjectList() {
    const projects = useQuery(api.projects.list);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.map((project) => (
                <div key={project._id} className="bg-white p-6 rounded-lg shadow border">
                    <div className="flex items-center space-x-3 mb-4">
                        <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: project.color }}
                        ></div>
                        <h3 className="text-lg font-medium text-gray-900">{project.name}</h3>
                    </div>

                    {project.description && (
                        <p className="text-gray-600 mb-4">{project.description}</p>
                    )}

                    <div className="text-sm text-gray-500">
                        <p>Created {new Date(project._creationTime).toLocaleDateString()}</p>
                    </div>
                </div>
            ))}

            {projects?.length === 0 && (
                <div className="col-span-full text-center py-12">
                    <p className="text-gray-500">No projects found</p>
                </div>
            )}
        </div>
    );
}
