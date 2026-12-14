import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

// Sama dengan aturan mimes dan max:5120 pada StorePostRequest Laravel
const ACCEPTED_FILES =
  ".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const INPUT_CLASS =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white";

export default function PostFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = Boolean(id);
  const [form, setForm] = useState({ title: "", content: "" });
  const [file, setFile] = useState(null);
  const [currentFileName, setCurrentFileName] = useState("");
  const [removeFile, setRemoveFile] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isNotOwner, setIsNotOwner] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    async function loadPost() {
      try {
        const data = await apiRequest(`/posts/${id}`);
        if (user && Number(data.user_id) !== Number(user.id)) {
          setIsNotOwner(true);
          setError(
            "Anda tidak memiliki hak akses untuk mengedit artikel milik pengguna lain.",
          );
          return;
        }

        setForm({ title: data.title, content: data.content });
        setCurrentFileName(data.file_name || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [id, isEdit, user]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;
    if (selected && selected.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 5 MB.");
      event.target.value = "";
      setFile(null);
      return;
    }
    setError("");
    setFile(selected);
    if (selected) setRemoveFile(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // Data dikirim sebagai multipart/form-data agar dapat membawa file
    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("content", form.content);
    if (file) formData.append("file", file);

    if (isEdit) {
      // Method spoofing: PHP hanya membaca file pada request POST
      formData.append("_method", "PATCH");
      if (!file && removeFile) formData.append("remove_file", "1");
    }

    try {
      const data = await apiRequest(isEdit ? `/posts/${id}` : "/posts", {
        method: "POST",
        body: formData,
      });

      navigate(`/posts/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat form...</p>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/posts/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {isEdit ? "Edit Artikel" : "Tulis Artikel Baru"}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {isEdit
            ? "Perbarui judul, konten, dan lampiran artikel Anda."
            : "Publikasikan artikel atau tutorial baru ke Blog NestJS."}
        </p>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      {isNotOwner ? (
        <div className="mt-4 text-center">
          <Link
            to={`/posts/${id}`}
            className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700"
          >
            Lihat Artikel Ini
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="title"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Judul Artikel
            </label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              maxLength={200}
              className={INPUT_CLASS}
              placeholder="Misal: Panduan Integrasi ReactJS dan NestJS"
              required
            />
          </div>

          <div>
            <label
              htmlFor="content"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Konten Artikel
            </label>
            <textarea
              id="content"
              name="content"
              rows="8"
              value={form.content}
              onChange={handleChange}
              className={INPUT_CLASS}
              placeholder="Tuliskan isi konten artikel secara detail di sini..."
              required
            ></textarea>
          </div>

          <div>
            <label
              htmlFor="file"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Lampiran (opsional, maks. 5 MB)
            </label>
            <input
              id="file"
              name="file"
              type="file"
              accept={ACCEPTED_FILES}
              onChange={handleFileChange}
              className={INPUT_CLASS}
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Gambar, PDF, dokumen Office, txt, atau zip.
            </p>

            {isEdit && currentFileName && !file && (
              <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={removeFile}
                  onChange={(e) => setRemoveFile(e.target.checked)}
                />
                Hapus lampiran saat ini ({currentFileName})
              </label>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Terbitkan Artikel"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
