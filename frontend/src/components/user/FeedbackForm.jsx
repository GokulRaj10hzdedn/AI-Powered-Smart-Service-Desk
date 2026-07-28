import { useState } from "react";
import { submitTicketFeedback } from "../../api/feedbackApi";

const FeedbackForm = ({ ticketId, onSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await submitTicketFeedback(ticketId, {
        rating: Number(rating),
        comment,
      });

      setSubmitted(true);

      if (onSubmitted) {
        onSubmitted();
      }
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to submit feedback");
    } finally {
      setSaving(false);
    }
  };

  if (submitted) {
    return (
      <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-5">
        <div className="flex items-center gap-2 text-green-700">
          <span className="material-symbols-outlined">check_circle</span>
          <p className="font-bold">Feedback submitted successfully</p>
        </div>
      </div>
    );
  }

  return (
    <section className="mt-5 rounded-xl border border-primary-fixed bg-primary-fixed/40 p-5">
      <div className="mb-4 flex items-center gap-2 text-primary">
        <span className="material-symbols-outlined">rate_review</span>
        <h3 className="font-bold">Rate your support experience</h3>
      </div>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-bold text-on-surface-variant">
            Rating
          </label>

          <select
            value={rating}
            onChange={(event) => setRating(event.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-white px-4 py-3 outline-none focus:border-primary"
          >
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Average</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Very Poor</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-on-surface-variant">
            Comment
          </label>

          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={3}
            className="w-full resize-none rounded-xl border border-outline-variant bg-white px-4 py-3 outline-none focus:border-primary"
            placeholder="Tell us about your support experience..."
          />
        </div>

        <button
          disabled={saving}
          className="rounded-xl bg-primary px-5 py-3 font-bold text-white hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
    </section>
  );
};

export default FeedbackForm;