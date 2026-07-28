import { useEffect, useState } from "react";
import {
  deleteKBDocument,
  getKBDocuments,
  rebuildKBVectorStore,
  uploadKBDocument,
} from "../../api/kbApi";

const KBManagement = () => {
  const [documents, setDocuments] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    department: "IT",
    file: null,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDocuments = async () => {
    const data = await getKBDocuments();
    setDocuments(data);
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.file) {
      setError("Please choose a file");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await uploadKBDocument(formData);

      setFormData({
        title: "",
        department: "IT",
        file: null,
      });

      setMessage("KB document uploaded and indexed successfully.");
      await loadDocuments();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to upload document");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (documentId) => {
    if (!confirm("Delete this KB document?")) {
      return;
    }

    await deleteKBDocument(documentId);
    await loadDocuments();
  };

  const handleRebuild = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      await rebuildKBVectorStore();
      setMessage("Vector store rebuilt successfully.");
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to rebuild vector store");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <section className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-primary">Upload KB Document</h2>

        {error && (
          <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={formData.title}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, title: event.target.value }))
            }
            className="w-full rounded-xl border border-outline-variant px-4 py-3 outline-none focus:border-primary"
            placeholder="Document title"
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

          <input
            type="file"
            accept=".txt,.pdf,.docx"
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, file: event.target.files[0] }))
            }
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3"
            required
          />

          <button
            disabled={loading}
            className="w-full rounded-xl bg-primary px-4 py-3 font-bold text-white disabled:opacity-60"
          >
            {loading ? "Uploading..." : "Upload and Index"}
          </button>
        </form>

        <button
          onClick={handleRebuild}
          disabled={loading}
          className="mt-4 w-full rounded-xl bg-surface-container-high px-4 py-3 font-bold text-primary disabled:opacity-60"
        >
          Rebuild Vector Store
        </button>
      </section>

      <section className="rounded-xl border border-outline-variant/30 bg-white shadow-sm xl:col-span-2">
        <div className="border-b border-outline-variant/20 p-5">
          <h2 className="text-xl font-bold text-primary">Knowledge Documents</h2>
        </div>

        <div className="max-h-[680px] overflow-y-auto p-5 custom-scrollbar">
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-4"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-on-surface">{doc.title}</p>
                    <p className="text-sm text-on-surface-variant">
                      {doc.file_name} · {doc.file_type}
                    </p>
                  </div>

                  <span className="rounded-full bg-primary-fixed px-2 py-1 text-xs font-bold text-primary">
                    {doc.department}
                  </span>
                </div>

                <button
                  onClick={() => handleDelete(doc.id)}
                  className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"
                >
                  Delete
                </button>
              </div>
            ))}

            {documents.length === 0 && (
              <p className="rounded-lg bg-surface-container-low p-4 text-on-surface-variant">
                No KB documents uploaded.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default KBManagement;