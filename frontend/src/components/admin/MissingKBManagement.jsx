import { useEffect, useState } from "react";
import {
  deleteMissingKBTopic,
  getAllMissingKBTopics,
  updateMissingKBStatus,
} from "../../api/missingKbApi";

const MissingKBManagement = () => {
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState("");

  const loadTopics = async () => {
    try {
      setError("");
      const data = await getAllMissingKBTopics();
      setTopics(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load missing KB topics");
    }
  };

  useEffect(() => {
    loadTopics();
  }, []);

  const handleStatusChange = async (topicId, status) => {
    await updateMissingKBStatus(topicId, status);
    await loadTopics();
  };

  const handleDelete = async (topicId) => {
    if (!confirm("Delete this missing KB topic?")) {
      return;
    }

    await deleteMissingKBTopic(topicId);
    await loadTopics();
  };

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white shadow-sm">
      <div className="border-b border-outline-variant/20 p-5">
        <h2 className="text-xl font-bold text-primary">Missing KB Topics</h2>
        <p className="mt-1 text-sm text-on-surface-variant">
          Questions that RAG could not answer confidently.
        </p>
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
              <th className="px-4 py-3">Question</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Count</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant/20">
            {topics.map((topic) => (
              <tr key={topic.id} className="hover:bg-surface-container-low">
                <td className="px-4 py-4">
                  <p className="max-w-[420px] font-semibold text-on-surface">
                    {topic.question}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <span className="rounded-lg bg-primary-fixed px-2 py-1 text-xs font-bold text-primary">
                    {topic.department || "General"}
                  </span>
                </td>

                <td className="px-4 py-4 font-bold">{topic.count}</td>

                <td className="px-4 py-4">{topic.confidence || "Low"}</td>

                <td className="px-4 py-4">
                  <select
                    value={topic.status}
                    onChange={(event) =>
                      handleStatusChange(topic.id, event.target.value)
                    }
                    className="rounded-lg border border-outline-variant px-3 py-2 text-sm"
                  >
                    <option value="Open">Open</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </td>

                <td className="px-4 py-4">
                  <button
                    onClick={() => handleDelete(topic.id)}
                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {topics.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-on-surface-variant">
                  No missing KB topics found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MissingKBManagement;