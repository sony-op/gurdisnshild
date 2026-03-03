export default function SubscriptionPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">My subscription</h1>
      <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-6">
        <p className="text-gray-400">You are currently on the Free plan.</p>
        <button className="mt-4 px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-900 font-medium">
          Upgrade
        </button>
      </div>
    </div>
  );
}
