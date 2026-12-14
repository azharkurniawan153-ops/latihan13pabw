import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "Baru saja";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function isImageFile(fileName) {
  return /\.(jpe?g|png|gif|webp)$/i.test(fileName || "");
}

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPost() {
      try {
        const data = await apiRequest(`/posts/${id}`);
        setPost(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus artikel ini beserta lampirannya? Tindakan ini tidak dapat dibatalkan.",
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);

    try {
      await apiRequest(`/posts/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat artikel...
        </p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400">
          {error || "Post tidak ditemukan"}
        </div>
        <Link
          to="/"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke daftar artikel
        </Link>
      </div>
    );
  }

  const authorName = post.user?.name || `Pengguna #${post.user_id}`;
  const authorEmail = post.user?.email || "";
  // Kepemilikan dicek dari kolom user_id milik tabel posts Laravel
  const isPostAuthor = Boolean(
    user && post.user_id && Number(user.id) === Number(post.user_id),
  );
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    authorName,
  )}&background=2563eb&color=fff&size=128`;

  return (
    <main className="pt-4 pb-16 lg:pt-8 lg:pb-24 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 antialiased">
      <div className="flex justify-between px-4 mx-auto max-w-screen-xl">
        <article className="mx-auto w-full max-w-3xl">
          <div className="mb-6">
            <Link
              to="/"
              className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
            >
              ← Kembali ke Semua Artikel
            </Link>
          </div>

          <header className="mb-6 lg:mb-8">
            <address className="flex items-center mb-6 not-italic">
              <img
                className="mr-4 w-14 h-14 rounded-full ring-2 ring-primary-100 dark:ring-primary-900"
                src={avatarUrl}
                alt={authorName}
              />
              <div>
                <span className="text-xl font-bold text-gray-900 dark:text-white block">
                  {authorName}
                </span>
                {authorEmail && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {authorEmail}
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  <time dateTime={post.created_at}>
                    {formatDate(post.created_at)}
                  </time>
                </p>
              </div>
            </address>

            <h1 className="mb-4 text-3xl font-extrabold leading-tight text-gray-900 lg:mb-6 lg:text-4xl dark:text-white">
              {post.title}
            </h1>

            {error && (
              <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200">
                {error}
              </div>
            )}

            {isPostAuthor && (
              <div className="flex items-center gap-3 pt-3 pb-5 border-b border-gray-100 dark:border-gray-800">
                <Link
                  to={`/posts/${id}/edit`}
                  className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
                >
                  Edit Artikel
                </Link>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Menghapus..." : "Delete Artikel"}
                </button>
              </div>
            )}
          </header>

          <div className="text-gray-800 dark:text-gray-200 text-lg leading-relaxed whitespace-pre-line mb-10">
            {post.content}
          </div>

          {post.file_url && (
            <section className="p-5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <h2 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">
                Lampiran
              </h2>
              {isImageFile(post.file_name) && (
                <img
                  src={post.file_url}
                  alt={post.file_name}
                  className="mb-4 max-h-96 rounded-lg border border-gray-200 dark:border-gray-700"
                />
              )}
              <a
                href={post.file_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center font-medium text-primary-600 dark:text-primary-400 hover:underline text-sm"
              >
                Buka / unduh {post.file_name}
              </a>
            </section>
          )}
        </article>
      </div>
    </main>
  );
}
