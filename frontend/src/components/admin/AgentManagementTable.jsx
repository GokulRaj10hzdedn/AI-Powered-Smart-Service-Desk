import { useEffect, useState } from "react";
import { searchAdminAgents, updateAgent } from "../../api/adminApi";

const AgentManagementTable = ({ agents, onRefresh }) => {
  const [searchText, setSearchText] = useState("");
  const [displayAgents, setDisplayAgents] = useState(agents || []);
  const [editingAgentId, setEditingAgentId] = useState(null);
  const [editData, setEditData] = useState({});
  const [error, setError] = useState("");

  const startEdit = (agent) => {
    setEditingAgentId(agent.id);
    setEditData({
      full_name: agent.full_name,
      department: agent.department || "IT",
      agent_level: agent.agent_level || "L1",
      is_active: agent.is_active,
    });
  };

  useEffect(() => {
  setDisplayAgents(agents || []);
}, [agents]);

  const handleSearch = async (event) => {
    event.preventDefault();

    try {
      setError("");

      if (!searchText.trim()) {
        setDisplayAgents(agents);
        return;
      }

      const data = await searchAdminAgents(searchText);
      setDisplayAgents(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to search agents");
    }
  };

  const handleSave = async (agentId) => {
    await updateAgent(agentId, editData);
    setEditingAgentId(null);
    await onRefresh();
  };

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white shadow-sm">
      <div className="border-b border-outline-variant/20 p-5">
        <h2 className="text-xl font-bold text-primary">Agent Management</h2>

        <form onSubmit={handleSearch} className="mt-4 flex gap-3">
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="flex-1 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 outline-none focus:border-primary"
            placeholder="Search agents by name, email, department..."
          />

          <button className="rounded-xl bg-primary px-5 py-3 font-bold text-white">
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Agent</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Level</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant/20">
            {displayAgents.map((agent) => {
              const isEditing = editingAgentId === agent.id;

              return (
                <tr key={agent.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-4">
                    {isEditing ? (
                      <input
                        value={editData.full_name}
                        onChange={(event) =>
                          setEditData((prev) => ({
                            ...prev,
                            full_name: event.target.value,
                          }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2"
                      />
                    ) : (
                      <>
                        <p className="font-bold text-on-surface">
                          {agent.full_name}
                        </p>
                        <p className="text-sm text-on-surface-variant">
                          {agent.email}
                        </p>
                      </>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    {isEditing ? (
                      <select
                        value={editData.department}
                        onChange={(event) =>
                          setEditData((prev) => ({
                            ...prev,
                            department: event.target.value,
                          }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2"
                      >
                        <option value="IT">IT</option>
                        <option value="HR">HR</option>
                        <option value="Facilities">Facilities</option>
                      </select>
                    ) : (
                      <span className="rounded-lg bg-primary-fixed px-2 py-1 text-xs font-bold text-primary">
                        {agent.department || "N/A"}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    {isEditing ? (
                      <select
                        value={editData.agent_level}
                        onChange={(event) =>
                          setEditData((prev) => ({
                            ...prev,
                            agent_level: event.target.value,
                          }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2"
                      >
                        <option value="L1">L1</option>
                        <option value="L2">L2</option>
                        <option value="Manager">Manager</option>
                      </select>
                    ) : (
                      agent.agent_level || "N/A"
                    )}
                  </td>

                  <td className="px-4 py-4">
                    {isEditing ? (
                      <select
                        value={editData.is_active ? "true" : "false"}
                        onChange={(event) =>
                          setEditData((prev) => ({
                            ...prev,
                            is_active: event.target.value === "true",
                          }))
                        }
                        className="rounded-lg border border-outline-variant px-3 py-2"
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    ) : (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          agent.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {agent.is_active ? "Active" : "Inactive"}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    {isEditing ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSave(agent.id)}
                          className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white"
                        >
                          Save
                        </button>

                        <button
                          onClick={() => setEditingAgentId(null)}
                          className="rounded-lg bg-surface-container-high px-3 py-2 text-xs font-bold text-on-surface"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEdit(agent)}
                        className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}

            {displayAgents.length === 0 && (
              <tr>
                <td colSpan="5" className="px-4 py-8 text-center text-on-surface-variant">
                  No agents found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AgentManagementTable;