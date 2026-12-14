import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "Baru saja";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PostsPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPosts() {
      try {
        const data = await apiRequest("/posts");
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPosts();
  }, []);

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-16 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center lg:mb-16 mb-8">
          <h2 className="mb-4 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
            Our Blog
          </h2>
          <p className="font-light text-gray-500 sm:text-xl dark:text-gray-400">
            Jelajahi artikel dan tutorial terbaru yang dikelola secara langsung
            melalui REST API NestJS dan antarmuka modern ReactJS.
          </p>

          {token && (
            <div className="mt-6 flex justify-center">
              <Link
                to="/posts/new"
                className="inline-flex items-center gap-2 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-hidden dark:focus:ring-primary-800 transition-colors shadow-xs"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Tulis Artikel Baru
              </Link>
            </div>
          )}
        </div>

        {error && (
          <div
            className="p-4 mb-8 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200 dark:border-red-900"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-8 lg:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="p-6 bg-white rounded-lg border border-gray-200 shadow-xs dark:bg-gray-800 dark:border-gray-700 animate-pulse"
              >
                <div className="flex justify-between items-center mb-5">
                  <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                  <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                </div>
                <div className="h-7 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-sm mb-4"></div>
                <div className="space-y-2 mb-6">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                  <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                    <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                  </div>
                  <div className="h-5 w-24 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
              />
            </svg>
            <h3 className="mt-3 text-lg font-medium text-gray-900 dark:text-white">
              Belum ada artikel
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Mulai tulis artikel pertama Anda sekarang.
            </p>
            {token && (
              <div className="mt-6">
                <Link
                  to="/posts/new"
                  className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
                >
                  Buat Artikel
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {posts.map((post) => {
              const authorName = post.user?.name || `Pengguna #${post.user_id}`;
              const badgeText = post.file_url ? "Ada Lampiran" : "Artikel";
              const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                authorName,
              )}&background=2563eb&color=fff&size=64`;

              return (
                <article
                  key={post.id}
                  className="p-6 bg-white rounded-lg border border-gray-200 shadow-xs hover:shadow-md transition-shadow dark:bg-gray-800 dark:border-gray-700 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-5 text-gray-500 dark:text-gray-400">
                      <span className="bg-primary-100 text-primary-800 text-xs font-medium inline-flex items-center px-2.5 py-0.5 rounded-sm dark:bg-primary-900/60 dark:text-primary-300">
                        <svg
                          className="mr-1 w-3 h-3"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z"></path>
                        </svg>
                        {badgeText}
                      </span>
                      <span className="text-sm">
                        {formatDate(post.created_at)}
                      </span>
                    </div>

                    <h2 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                      <Link to={`/posts/${post.id}`}>{post.title}</Link>
                    </h2>
                    <p className="mb-5 font-light text-gray-500 dark:text-gray-400 line-clamp-3">
                      {post.content}
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center space-x-3">
                      <img
                        className="w-7 h-7 rounded-full ring-1 ring-gray-300 dark:ring-gray-600"
                        src={avatarUrl}
                        alt={`${authorName} avatar`}
                      />
                      <span className="font-medium text-sm text-gray-900 dark:text-white">
                        {authorName}
                      </span>
                    </div>
                    <Link
                      to={`/posts/${post.id}`}
                      className="inline-flex items-center font-medium text-primary-600 dark:text-primary-500 hover:underline text-sm group"
                    >
                      Read more
                      <svg
                        className="ml-1.5 w-4 h-4 transition-transform group-hover:translate-x-1"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        ></path>
                      </svg>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
