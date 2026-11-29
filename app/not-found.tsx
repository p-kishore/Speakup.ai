import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center px-6 text-center">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.14em] text-coral">Missing page</div>
        <h1 className="display text-4xl font-semibold mt-3">That room isn’t on the map.</h1>
        <Link href="/today" className="inline-flex mt-6 h-11 items-center rounded-full bg-coral px-5 font-semibold text-white">Back to today</Link>
      </div>
    </div>
  )
}
