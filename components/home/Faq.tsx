const QUESTIONS = [
  ['Which metals can I choose?', '18k yellow, rose or white gold, or platinum, in a polished or satin finish.'],
  ['How long does a commission take?', 'Six to eight weeks from wax to polish.'],
  ['Can you make a piece from my own sketch or photo?', 'Yes. Send it with your request and we will draw it with you before anything is cast.'],
  ['Where can I see the pieces?', 'At the atelier in Surat, by appointment. Use the form below to choose a day.'],
  ['What is marked on each piece?', 'The maker’s stamp, the year, and the weight of its gold.'],
];

export default function Faq() {
  return (
    <section aria-labelledby="faq-title" className="frame pb-[clamp(4rem,9vw,7rem)]">
      <h2 id="faq-title" className="shop-title rise text-center">Good to know</h2>
      <div className="mx-auto mt-10 max-w-3xl border-t border-line">
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} className="group border-b border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-[1.3rem] [&::-webkit-details-marker]:hidden">
              {question}
              <span aria-hidden className="text-gold transition-transform duration-300 group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 text-[0.95rem] leading-relaxed text-muted">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
