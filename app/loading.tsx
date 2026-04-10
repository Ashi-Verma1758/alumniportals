export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl animate-pulse flex-col gap-6 px-6 py-12">
      <div className="h-12 w-48 rounded-full bg-secondary" />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="h-[360px] rounded-[2rem] bg-secondary" />
        <div className="grid gap-6">
          <div className="h-40 rounded-[2rem] bg-secondary" />
          <div className="h-52 rounded-[2rem] bg-secondary" />
        </div>
      </div>
    </main>
  );
}
