import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="bg-white dark:bg-gray-900 rounded-xl max-w-screen-md mx-auto my-12 p-8 text-center border border-gray-100 dark:border-gray-800 shadow-xs">
      <h1 className="mb-4 text-7xl tracking-tight font-extrabold lg:text-9xl text-primary-600 dark:text-primary-500">
        404
      </h1>
      <p className="mb-4 text-3xl tracking-tight font-bold text-gray-900 md:text-4xl dark:text-white">
        Halaman Tidak Ditemukan
      </p>
      <p className="mb-8 text-lg font-light text-gray-500 dark:text-gray-400">
        Maaf, rute frontend yang Anda tuju tidak tersedia atau telah
        dipindahkan.
      </p>
      <Link
        to="/"
        className="inline-flex text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-hidden dark:focus:ring-primary-800 my-4"
      >
        Kembali ke Beranda
      </Link>
    </section>
  );
}
