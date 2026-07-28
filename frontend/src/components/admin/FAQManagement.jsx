import { useEffect, useState } from "react";
import { createFAQ, deleteFAQ, getAllFAQsAdmin, updateFAQ } from "../../api/faqApi";

const FAQManagement = () => {
  const [faqs, setFaqs] = useState([]);
  const [formData, setFormData] = useState({
    question: "",
    answer: "",
    department: "IT",
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadFAQs = async () => {
    const data = await getAllFAQsAdmin();
    setFaqs(data);
  };

  useEffect(() => {
    loadFAQs();
  }, []);

  const resetForm = () => {
    setFormData({
      question: "",
      answer: "",
      department: "IT",
    });
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setError("");

      if (editingId) {
        await updateFAQ(editingId, formData);
      } else {
        await createFAQ(formData);
      }

      resetForm();
      await loadFAQs();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to save FAQ");
    }
  };

  const handleEdit = (faq) => {
    setEditingId(faq.id);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      department: faq.department,
    });
  };

  const handleDelete = async (faqId) => {
    if (!confirm("Delete this FAQ?")) {
      return;
    }

    await deleteFAQ(faqId);
    await loadFAQs();
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <section className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm xl:col-span-1">
        <h2 className="mb-4 text-xl font-bold text-primary">
          {editingId ? "Edit FAQ" : "Add FAQ"}
        </h2>

        {error && (
          <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={formData.question}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, question: event.target.value }))
            }
            className="w-full rounded-xl border border-outline-variant px-4 py-3 outline-none focus:border-primary"
            placeholder="Question"
            required
          />

          <textarea
            value={formData.answer}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, answer: event.target.value }))
            }
            rows={5}
            className="w-full resize-none rounded-xl border border-outline-variant px-4 py-3 outline-none focus:border-primary"
            placeholder="Answer"
            required
          />

          <select
            value={formData.department}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, department: event.target.value }))
            }
            className="w-full rounded-xl border border-outline-variant px-4 py-3 outline-none focus:border-primary"
          >
            <option value="IT">IT</option>
            <option value="HR">HR</option>
            <option value="Facilities">Facilities</option>
            <option value="General">General</option>
          </select>

          <button className="w-full rounded-xl bg-primary px-4 py-3 font-bold text-white">
            {editingId ? "Update FAQ" : "Create FAQ"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="w-full rounded-xl bg-surface-container-high px-4 py-3 font-bold text-primary"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </section>

      <section className="rounded-xl border border-outline-variant/30 bg-white shadow-sm xl:col-span-2">
        <div className="border-b border-outline-variant/20 p-5">
          <h2 className="text-xl font-bold text-primary">All FAQs</h2>
        </div>

        <div className="max-h-[680px] overflow-y-auto p-5 custom-scrollbar">
          <div className="space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-4"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-on-surface">{faq.question}</p>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      {faq.answer}
                    </p>
                  </div>

                  <span className="rounded-full bg-primary-fixed px-2 py-1 text-xs font-bold text-primary">
                    {faq.department}
                  </span>
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => handleEdit(faq)}
                    className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(faq.id)}
                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {faqs.length === 0 && (
              <p className="rounded-lg bg-surface-container-low p-4 text-on-surface-variant">
                No FAQs yet.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQManagement;