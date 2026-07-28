import { useEffect, useState } from "react";
import { searchAdminUsers, updateUserStatus } from "../../api/adminApi";

const UserManagementTable = ({ users, onRefresh }) => {
  const [searchText, setSearchText] = useState("");
  const [displayUsers, setDisplayUsers] = useState(users || []);
  const [error, setError] = useState("");


  useEffect(() => {
  setDisplayUsers(users || []);
}, [users]);

  const handleSearch = async (event) => {
    event.preventDefault();

    try {
      setError("");

      if (!searchText.trim()) {
        setDisplayUsers(users);
        return;
      }

      const data = await searchAdminUsers(searchText);
      setDisplayUsers(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to search users");
    }
  };

  const handleStatusToggle = async (user) => {
    await updateUserStatus(user.id, !user.is_active);
    await onRefresh();
  };

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white shadow-sm">
      <div className="border-b border-outline-variant/20 p-5">
        <h2 className="text-xl font-bold text-primary">User Management</h2>

        <form onSubmit={handleSearch} className="mt-4 flex gap-3">
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="flex-1 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 outline-none focus:border-primary"
            placeholder="Search users by name or email..."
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
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant/20">
            {displayUsers.map((user) => (
              <tr key={user.id} className="hover:bg-surface-container-low">
                <td className="px-4 py-4">
                  <p className="font-bold text-on-surface">{user.full_name}</p>
                  <p className="text-sm text-on-surface-variant">{user.email}</p>
                </td>

                <td className="px-4 py-4 capitalize">{user.role}</td>

                <td className="px-4 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      user.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-4 py-4 text-sm text-on-surface-variant">
                  {new Date(user.created_at).toLocaleDateString()}
                </td>

                <td className="px-4 py-4">
                  <button
                    onClick={() => handleStatusToggle(user)}
                    className={`rounded-lg px-3 py-2 text-xs font-bold text-white ${
                      user.is_active ? "bg-red-600" : "bg-green-600"
                    }`}
                  >
                    {user.is_active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}

            {displayUsers.length === 0 && (
              <tr>
                <td colSpan="5" className="px-4 py-8 text-center text-on-surface-variant">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagementTable;