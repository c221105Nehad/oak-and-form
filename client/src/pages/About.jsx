import { Link } from 'react-router-dom';
import { Hammer, Leaf, Sofa } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';
import SectionHeading from '@/components/common/SectionHeading';
import Reveal from '@/components/common/Reveal';
import { buttonClasses } from '@/components/common/Button';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { IMAGES } from '@/utils/images';

const VALUES = [
  { icon: Hammer, title: 'Made properly', text: 'Solid woods, honest joinery and finishes that age gracefully. We favour quality over novelty.' },
  { icon: Leaf, title: 'Natural materials', text: 'Oak, walnut, linen and wool, chosen for how they look, feel and last.' },
  { icon: Sofa, title: 'Designed for living', text: 'Comfortable proportions and calm lines that work in real homes, every day.' },
];

export default function About() {
  useDocumentTitle('About us');
  return (
    <>
      <section className="relative isolate overflow-hidden bg-charcoal">
        <SafeImage src={IMAGES.aboutHero} alt="A calm interior with natural wood furniture" loading="eager" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" />
        <div className="container-page py-28 text-cream sm:py-36">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-beige">About Oak &amp; Form</p>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-tight sm:text-6xl">Furniture with a quiet confidence.</h1>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <Reveal><h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Our story</h2></Reveal>
          <Reveal delay={0.1} className="space-y-4 text-stone">
            <p>Oak &amp; Form started with a frustration: furniture was either beautifully made and out of reach, or affordable and forgettable. We set out to design pieces that sit comfortably between the two.</p>
            <p>Every item in our collection starts with the material. We choose solid woods and durable fabrics, then shape them into forms that stay simple, so your home, not the furniture, tells the story.</p>
            <p>We deliver across Bangladesh and stand behind every piece.</p>
          </Reveal>
        </div>
      </section>

      <section className="section bg-sand/50">
        <div className="container-page">
          <SectionHeading eyebrow="What we believe" title="Craft, comfort and care" center />
          <ul className="grid gap-6 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.08} className="h-full">
                  <div className="h-full border border-beige bg-white p-8">
                    <Icon className="h-7 w-7 text-oak-dark" aria-hidden="true" />
                    <h3 className="mt-4 text-2xl font-semibold">{title}</h3>
                    <p className="mt-2 text-stone">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section text-center">
        <div className="container-page">
          <h2 className="text-4xl font-semibold sm:text-5xl">Ready to furnish your home?</h2>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/shop" className={buttonClasses({ size: 'lg' })}>Shop the collection</Link>
            <Link to="/contact" className={buttonClasses({ variant: 'outline', size: 'lg' })}>Talk to us</Link>
          </div>
        </div>
      </section>
    </>
  );
}