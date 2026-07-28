import { useEffect, useState } from "react";
import { searchFAQs } from "../../api/faqApi";

const FAQSearch = () => {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFAQ, setSelectedFAQ] = useState(null);
  const [error, setError] = useState("");

  const loadFAQs = async (searchText = "", selectedDepartment = "") => {
    try {
      setLoading(true);
      setError("");

      const data = await searchFAQs(searchText, selectedDepartment);
      setFaqs(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load FAQs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFAQs();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadFAQs(query, department);
  };

  const handleDepartmentChange = (value) => {
    setDepartment(value);
    loadFAQs(query, value);
  };

  return (
    <div className="rounded-xl border border-outline-variant/20 bg-tertiary-fixed p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <span className="material-symbols-outlined text-tertiary">help</span>
        <div>
          <h2 className="text-xl font-semibold text-on-surface">Search FAQs</h2>
          {/* <p className="text-sm text-on-surface-variant">
            Find quick answers from common support questions.
          </p> */}
        </div>
      </div>

      <form onSubmit={handleSearch} className="mb-4 space-y-3">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
            search
          </span>

          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Search FAQ..."
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["", "IT", "HR", "Facilities", "General"].map((item) => (
            <button
              type="button"
              key={item || "All"}
              onClick={() => handleDepartmentChange(item)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                department === item
                  ? "bg-primary text-white"
                  : "bg-white text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              {item || "All"}
            </button>
          ))}
        </div>
      </form>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-lg bg-white p-4 text-sm text-on-surface-variant">
          Loading FAQs...
        </div>
      ) : (
        <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1 custom-scrollbar">
          {faqs.length === 0 ? (
            <div className="rounded-lg bg-white p-4 text-sm text-on-surface-variant">
              No FAQs found.
            </div>
          ) : (
            faqs.map((faq) => (
              <div
                key={faq.id}
                onClick={() =>
                  setSelectedFAQ(selectedFAQ?.id === faq.id ? null : faq)
                }
                className="cursor-pointer rounded-lg border border-outline-variant/10 bg-white p-4 transition hover:border-primary/40"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <p className="font-semibold text-on-surface hover:text-primary">
                    {faq.question}
                  </p>

                  <span className="shrink-0 rounded-full bg-surface-container-high px-2 py-1 text-[10px] font-bold text-on-surface-variant">
                    {faq.department}
                  </span>
                </div>

                {selectedFAQ?.id === faq.id && (
                  <div className="mt-3 rounded-lg border border-outline-variant/20 bg-surface-container-low p-3 text-sm text-on-surface-variant">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default FAQSearch;