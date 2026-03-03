import Head from 'next/head';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white flex flex-col items-center justify-center">
      <Head>
        <title>Aegis Security Suite</title>
        <meta name="description" content="Next-Gen AI Antivirus & Endpoint Security" />
      </Head>
      <main className="flex flex-col items-center">
        <h1 className="text-5xl font-bold mb-4">Aegis Security Suite</h1>
        <p className="text-xl mb-8 max-w-xl text-center">
          Next-Gen Antivirus & Endpoint Security powered by local AI. 100% privacy-first. No cloud. No compromise.
        </p>
        <a href="/downloads/aegis-installer.exe" className="px-6 py-3 bg-blue-600 rounded-lg text-lg font-semibold hover:bg-blue-700 transition mb-4">
          Download for Windows
        </a>
        <a href="/downloads/browser-extension.zip" className="px-6 py-3 bg-gray-700 rounded-lg text-lg font-semibold hover:bg-gray-800 transition">
          Download Browser Extension
        </a>
      </main>
      <footer className="mt-12 text-gray-400">&copy; 2026 Aegis Security Suite</footer>
    </div>
  );
}
