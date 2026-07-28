import { useEffect, useState } from "react";
import {
  getAllFeedbacksAdmin,
  getAgentRatingsAdmin,
  getFeedbackSummaryAdmin,
  getLowRatingFeedbacksAdmin,
} from "../../api/feedbackApi";
import AdminMetricCard from "./AdminMetricCard";

const FeedbackAnalytics = () => {
  const [summary, setSummary] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [agentRatings, setAgentRatings] = useState([]);
  const [lowRatings, setLowRatings] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setError("");

      const [summaryData, feedbackData, ratingData, lowRatingData] =
        await Promise.all([
          getFeedbackSummaryAdmin(),
          getAllFeedbacksAdmin(),
          getAgentRatingsAdmin(),
          getLowRatingFeedbacksAdmin(),
        ]);

      setSummary(summaryData);
      setFeedbacks(feedbackData);
      setAgentRatings(ratingData);
      setLowRatings(lowRatingData);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load feedback analytics");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const visibleFeedbacks = activeTab === "low" ? lowRatings : feedbacks;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl bg-red-50 p-4 font-medium text-red-700">
          {error}
        </div>
      )}

      {summary && (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-4">
          <AdminMetricCard
            title="Total Feedbacks"
            value={summary.total_feedbacks}
            icon="rate_review"
          />

          <AdminMetricCard
            title="Average Rating"
            value={summary.average_rating}
            icon="star"
            tone="green"
          />

          <AdminMetricCard
            title="5 Star"
            value={summary.five_star_count}
            icon="sentiment_very_satisfied"
            tone="green"
          />

          <AdminMetricCard
            title="Low Ratings"
            value={summary.one_star_count + summary.two_star_count}
            icon="sentiment_dissatisfied"
            tone="red"
          />
        </section>
      )}

      <section className="rounded-xl border border-outline-variant/30 bg-white shadow-sm">
        <div className="border-b border-outline-variant/20 p-5">
          <h2 className="text-xl font-bold text-primary">Agent Ratings</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Agent</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Feedbacks</th>
                <th className="px-4 py-3">Average Rating</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-outline-variant/20">
              {agentRatings.map((item) => (
                <tr key={item.agent_id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-4 font-bold">{item.agent_name}</td>
                  <td className="px-4 py-4">{item.department || "N/A"}</td>
                  <td className="px-4 py-4">{item.total_feedbacks}</td>
                  <td className="px-4 py-4 font-bold text-primary">
                    ⭐ {item.average_rating}
                  </td>
                </tr>
              ))}

              {agentRatings.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-4 py-8 text-center text-on-surface-variant">
                    No agent ratings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-outline-variant/30 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-outline-variant/20 p-5 md:flex-row md:items-center">
          <h2 className="text-xl font-bold text-primary">Feedback Details</h2>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("all")}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                activeTab === "all"
                  ? "bg-primary text-white"
                  : "bg-surface-container-high text-primary"
              }`}
            >
              All
            </button>

            <button
              onClick={() => setActiveTab("low")}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                activeTab === "low"
                  ? "bg-primary text-white"
                  : "bg-surface-container-high text-primary"
              }`}
            >
              Low Ratings
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Agent</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-outline-variant/20">
              {visibleFeedbacks.map((item) => (
                <tr key={item.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-4 font-bold">#{item.ticket_id}</td>
                  <td className="px-4 py-4">User {item.user_id}</td>
                  <td className="px-4 py-4">
                    {item.agent_id ? `Agent ${item.agent_id}` : "N/A"}
                  </td>
                  <td className="px-4 py-4 font-bold text-primary">
                    ⭐ {item.rating}
                  </td>
                  <td className="px-4 py-4 text-sm text-on-surface-variant">
                    {item.comment || "No comment"}
                  </td>
                  <td className="px-4 py-4 text-sm text-on-surface-variant">
                    {new Date(item.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}

              {visibleFeedbacks.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-on-surface-variant">
                    No feedback found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default FeedbackAnalytics;