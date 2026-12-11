export default function FeatureCard({ icon, title, description }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-xl text-brand-800">{icon}</div>
      <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-2 leading-7 text-slate-600">{description}</p>
    </article>
  );
}
