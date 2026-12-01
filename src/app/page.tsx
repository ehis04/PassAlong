import { APP_NAME } from "@/lib/config";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight">{APP_NAME}</h1>
      <p className="mt-4 text-slate-700">
        Connecting donated items with verified organisations across the UK and Ireland.
      </p>
    </main>
  );
}
