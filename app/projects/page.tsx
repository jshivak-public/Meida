"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
};

type Project = {
  id: string;
  name: string;
  description: string | null;
  is_demo: boolean;
  created_at: string;
};

export default function ProjectsPage() {
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);

  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    const loadPage = async () => {
      setLoading(true);
      setErrorMessage("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        window.location.href = "/login";
        return;
      }

      const { data: profileData } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("id", user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }

      const { data: projectsData, error: projectsError } = await supabase
        .from("projects")
        .select("id, name, description, is_demo, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (projectsError) {
        setErrorMessage("Failed to load projects.");
      } else {
        setProjects(projectsData || []);
      }

      setLoading(false);
    };

    loadPage();
  }, [supabase]);

  const handleCreateProject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCreating(true);
    setErrorMessage("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      window.location.href = "/login";
      return;
    }

    const trimmedName = projectName.trim();
    const trimmedDescription = projectDescription.trim();

    if (!trimmedName) {
      setErrorMessage("Project name is required.");
      setCreating(false);
      return;
    }

    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        name: trimmedName,
        description: trimmedDescription,
        is_demo: false,
      })
      .select("id, name, description, is_demo, created_at")
      .single();

    if (error) {
      setErrorMessage("Could not create project.");
      setCreating(false);
      return;
    }

    setProjects((prev) => [data, ...prev]);
    setProjectName("");
    setProjectDescription("");
    setCreating(false);
    setShowCreateModal(false);
  };

  const openEditModal = (project: Project) => {
    setProjectToEdit(project);
    setEditName(project.name);
    setEditDescription(project.description || "");
    setEditError("");
  };

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!projectToEdit) return;

    const trimmedName = editName.trim();
    const trimmedDescription = editDescription.trim();

    if (!trimmedName) {
      setEditError("Project name is required.");
      return;
    }

    setSavingEdit(true);
    setEditError("");

    const { data, error } = await supabase
      .from("projects")
      .update({
        name: trimmedName,
        description: trimmedDescription,
      })
      .eq("id", projectToEdit.id)
      .select("id, name, description, is_demo, created_at")
      .single();

    if (error) {
      setEditError("Could not update project.");
      setSavingEdit(false);
      return;
    }

    setProjects((prev) =>
      prev.map((project) => (project.id === data.id ? data : project))
    );

    setSavingEdit(false);
    setProjectToEdit(null);
    setEditName("");
    setEditDescription("");
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;

    setDeletingProject(true);

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", projectToDelete.id);

    if (error) {
      setDeletingProject(false);
      return;
    }

    setProjects((prev) =>
      prev.filter((project) => project.id !== projectToDelete.id)
    );

    setDeletingProject(false);
    setProjectToDelete(null);
  };

  const confirmLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              {profile?.full_name ? `Welcome, ${profile.full_name}` : "Your Projects"}
            </h1>
            <p className="mt-2 text-gray-600">
              Manage your Meida digital twin projects and prototypes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
            >
              Create new project
            </button>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-85"
            >
              Logout
            </button>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Your projects</h2>
            <span className="text-sm text-gray-500">
              {projects.length} total
            </span>
          </div>

          {errorMessage && !showCreateModal && (
            <p className="mb-4 text-sm font-medium text-red-600">{errorMessage}</p>
          )}

          {loading ? (
            <div className="rounded-2xl border border-gray-200 p-8 text-gray-600 shadow-sm">
              Loading projects...
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
              <h3 className="text-xl font-semibold">No projects yet</h3>
              <p className="mt-2 text-gray-600">
                Create your first Meida project to get started.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-5 inline-block rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-white"
              >
                Create project
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-semibold">{project.name}</h3>
                    {project.is_demo && (
                      <span className="rounded-full bg-black px-3 py-1 text-xs text-white">
                        Demo
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm text-gray-600">
                    {project.description || "No description provided yet."}
                  </p>

                  <div className="mt-5 text-xs text-gray-500">
                    Created {new Date(project.created_at).toLocaleDateString()}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                        href={
                            project.is_demo
                            ? "/projects/starter_model"
                            : `/projects/editor`
                        }
                        className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
                        >
                        Open project
                    </Link>
                    <button
                      onClick={() => openEditModal(project)}
                      className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setProjectToDelete(project)}
                      className="rounded-xl border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-2xl font-semibold">Create a project</h2>
            <p className="mt-2 text-sm text-gray-600">
              Start a new digital twin workspace.
            </p>

            <form onSubmit={handleCreateProject} className="mt-6 space-y-4">
              {errorMessage && (
                <p className="text-sm font-medium text-red-600">{errorMessage}</p>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Project name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Factory Twin Alpha"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Monitoring line performance, sensor health, and simulation outputs..."
                  rows={5}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setProjectName("");
                    setProjectDescription("");
                    setErrorMessage("");
                  }}
                  disabled={creating}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-85 disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-2xl font-semibold">Log out?</h2>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to log out of your Meida account?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                disabled={loggingOut}
                className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                disabled={loggingOut}
                className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-85 disabled:opacity-50"
              >
                {loggingOut ? "Logging out..." : "Yes, log out"}
              </button>
            </div>
          </div>
        </div>
      )}

      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-2xl font-semibold">Delete project?</h2>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <span className="font-medium text-black">{projectToDelete.name}</span>?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setProjectToDelete(null)}
                disabled={deletingProject}
                className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProject}
                disabled={deletingProject}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50"
              >
                {deletingProject ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {projectToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-2xl font-semibold">Edit project</h2>
            <p className="mt-2 text-sm text-gray-600">
              Update your project name and description.
            </p>

            <form onSubmit={handleSaveEdit} className="mt-6 space-y-4">
              {editError && (
                <p className="text-sm font-medium text-red-600">{editError}</p>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Project name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={5}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProjectToEdit(null)}
                  disabled={savingEdit}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-xl bg-black px-4 py-2 text-sm text-white hover:opacity-85 disabled:opacity-50"
                >
                  {savingEdit ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}