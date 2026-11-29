export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10" role="status" aria-label="Loading">
      <div className="h-4 w-32 rounded-full bg-sand animate-pulse" />
      <div className="mt-4 h-12 w-2/3 max-w-md rounded-2xl bg-sand animate-pulse" />
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-64 rounded-[32px] bg-white border border-line animate-pulse" />
        <div className="h-64 rounded-[32px] bg-white border border-line animate-pulse" />
      </div>
    </div>
  )
}
