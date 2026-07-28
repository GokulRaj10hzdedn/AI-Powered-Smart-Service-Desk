const AgentPerformanceTable = ({ agents = [] }) => {
  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant/30 bg-white shadow-sm">
      <div className="border-b border-outline-variant/20 p-5">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">
            leaderboard
          </span>
          <h2 className="text-xl font-bold text-on-surface">
            Agent Performance
          </h2>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Agent</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Assigned</th>
              <th className="px-4 py-3">Closed</th>
              <th className="px-4 py-3">Escalated</th>
              <th className="px-4 py-3">Feedbacks</th>
              <th className="px-4 py-3">Rating</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant/20">
            {agents.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-on-surface-variant">
                  No agent performance data.
                </td>
              </tr>
            ) : (
              agents.map((agent) => (
                <tr key={agent.agent_id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-4">
                    <p className="font-bold text-on-surface">{agent.agent_name}</p>
                    <p className="text-xs text-on-surface-variant">
                      ID: {agent.agent_id}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-primary-fixed px-2 py-1 text-xs font-bold text-primary">
                      {agent.department || "N/A"}
                    </span>
                  </td>

                  <td className="px-4 py-4 font-semibold">{agent.assigned_tickets}</td>
                  <td className="px-4 py-4 font-semibold">{agent.closed_tickets}</td>
                  <td className="px-4 py-4 font-semibold">{agent.escalated_tickets}</td>
                  <td className="px-4 py-4 font-semibold">{agent.total_feedbacks}</td>

                  <td className="px-4 py-4">
                    <span className="font-bold text-primary">
                      ⭐ {agent.average_rating}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AgentPerformanceTable;