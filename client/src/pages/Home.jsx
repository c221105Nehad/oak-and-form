import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Hammer, Leaf, Truck } from "lucide-react";
import SafeImage from "@/components/common/SafeImage";
import SectionHeading from "@/components/common/SectionHeading";
import Reveal from "@/components/common/Reveal";
import NewsletterForm from "@/components/common/NewsletterForm";
import { buttonClasses } from "@/components/common/Button";
import ProductRail from "@/components/products/ProductRail";
import useFetch from "@/hooks/useFetch";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import { categoryService } from "@/services/catalogService";
import { IMAGES } from "@/utils/images";
import { FREE_SHIPPING_THRESHOLD } from "@/utils/constants";
import { formatPrice } from "@/utils/format";

const ROOMS = [
  { key: "living-room", label: "Living room" },
  { key: "bedroom", label: "Bedroom" },
  { key: "dining-room", label: "Dining room" },
  { key: "office", label: "Home office" },
];

const TESTIMONIALS = [
  {
    quote:
      "The sofa arrived on time and feels even better than it looked online. The oak legs are beautifully finished.",
    name: "Nusrat J.",
    place: "Chattogram",
  },
  {
    quote:
      "Clear pricing, easy checkout and a delivery team that actually assembled everything. Highly recommended.",
    name: "Rafi A.",
    place: "Dhaka",
  },
  {
    quote:
      "We furnished our whole dining room here. Solid, honest furniture that suits a modern home.",
    name: "Tania M.",
    place: "Sylhet",
  },
];

export default function Home() {
  useDocumentTitle();
  const { data: categories } = useFetch(() => categoryService.list(), []);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-charcoal">
        <SafeImage
          src={IMAGES.hero}
          alt="A bright living room with a linen sofa and oak side table"
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 -z-10 bg-charcoal/45 lg:bg-gradient-to-r lg:from-charcoal/80 lg:via-charcoal/30 lg:to-transparent" />
        <div className="container-page flex min-h-[78vh] items-center py-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-xl text-cream"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-beige">
              The new collection
            </p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Furniture made to be lived in.
            </h1>
            <p className="mt-6 max-w-md text-lg text-cream/90">
              Honest materials, thoughtful proportions and craftsmanship that
              gets better with age. Designed for modern homes.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className={buttonClasses({ variant: "light", size: "lg" })}
              >
                Shop now
              </Link>
              <Link
                to="/shop?featured=true"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className:
                    "border-cream text-cream hover:bg-cream hover:text-charcoal",
                })}
              >
                Explore collection
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Value props */}
      <section className="border-b border-beige bg-sand/50">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-3">
          {[
            {
              icon: Hammer,
              title: "Crafted to last",
              text: "Solid woods and quality upholstery.",
            },
            {
              icon: Truck,
              title: "Delivered to your door",
              text: `Free delivery over ${formatPrice(FREE_SHIPPING_THRESHOLD)}.`,
            },
            {
              icon: Leaf,
              title: "Natural materials",
              text: "Responsibly sourced, beautifully finished.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4">
              <Icon
                className="mt-1 h-6 w-6 shrink-0 text-oak-dark"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-sans text-sm font-semibold">{title}</h2>
                <p className="text-sm text-stone">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories?.length > 0 && (
        <section className="section">
          <div className="container-page">
            <SectionHeading
              eyebrow="Shop by category"
              title="Popular categories"
              action={{ to: "/shop", label: "All furniture" }}
            />
            <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
              {categories.slice(0, 6).map((c, i) => (
                <li key={c._id}>
                  <Reveal delay={i * 0.05}>
                    <Link
                      to={`/shop?category=${c.slug}`}
                      className="group relative block aspect-[4/3] overflow-hidden bg-sand"
                    >
                      <SafeImage
                        src={
                          c.image?.url ||
                          IMAGES.categoryFallbacks[
                            i % IMAGES.categoryFallbacks.length
                          ]
                        }
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-charcoal/30 transition-colors group-hover:bg-charcoal/45" />
                      <span className="absolute inset-x-0 bottom-0 p-4 text-cream sm:p-5">
                        <span className="block font-display text-2xl font-semibold sm:text-3xl">
                          {c.name}
                        </span>
                        <span className="text-sm text-cream/90">
                          {c.productCount}{" "}
                          {c.productCount === 1 ? "piece" : "pieces"}
                        </span>
                      </span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ProductRail
        eyebrow="Handpicked"
        title="Featured furniture"
        params={{ featured: "true", sort: "featured" }}
        to="/shop?featured=true"
      />

      {/* Promo banner */}
      <section aria-label="Promotion" className="bg-charcoal text-cream">
        <div className="container-page grid items-center gap-8 py-14 md:grid-cols-2">
          <div>
            <p className="eyebrow !text-beige">Delivered with care</p>
            <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">
              Free delivery on orders over{" "}
              {formatPrice(FREE_SHIPPING_THRESHOLD)}
            </h2>
            <p className="mt-4 text-cream/80">
              Pay on delivery or securely online. Our team brings your furniture
              inside and helps with set-up.
            </p>
            <Link
              to="/shop"
              className={buttonClasses({
                variant: "light",
                size: "lg",
                className: "mt-7",
              })}
            >
              Start shopping{" "}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <SafeImage
            src={IMAGES.promo}
            alt="A modern living room with warm natural light"
            className="aspect-[16/10] w-full object-cover"
          />
        </div>
      </section>

      <ProductRail
        eyebrow="Customer favourites"
        title="Best sellers"
        params={{ sort: "best-selling" }}
        to="/shop?sort=best-selling"
      />

      {/* Inspiration */}
      <section className="section bg-sand/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Interior inspiration"
            title="Shop by room"
            text="Find pieces that work together, room by room."
            center
          />
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {ROOMS.map((room, i) => (
              <li key={room.key}>
                <Reveal delay={i * 0.06}>
                  <Link
                    to={`/shop?room=${room.key}`}
                    className="group relative block aspect-[3/4] overflow-hidden bg-sand"
                  >
                    <SafeImage
                      src={IMAGES.rooms[room.key]}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-charcoal/70 to-transparent" />
                    <span className="absolute bottom-4 left-4 font-display text-2xl font-semibold text-cream">
                      {room.label}
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ProductRail
        eyebrow="Just in"
        title="New arrivals"
        params={{ sort: "newest" }}
        to="/shop?sort=newest"
      />

      {/* Brand story */}
      <section className="section">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SafeImage
              src={IMAGES.story}
              alt="Warm interior with oak furniture and soft textiles"
              className="aspect-[4/5] w-full object-cover"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">Our story</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Modern craftsmanship, without the noise.
            </h2>
            <p className="mt-5 text-stone">
              Oak &amp; Form began with a simple idea: well-made furniture
              should be calm, comfortable and honest. We work with natural
              materials and skilled makers to design pieces that feel considered
              the day they arrive, and years later.
            </p>
            <p className="mt-4 text-stone">
              Every sofa, table and shelf is built to be used, not just admired.
            </p>
            <Link
              to="/about"
              className={buttonClasses({
                variant: "outline",
                size: "lg",
                className: "mt-8",
              })}
            >
              Read our story
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Testimonials (sample copy: replace with real customer reviews) */}
      <section className="section bg-sand/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Kind words"
            title="Loved in homes everywhere"
            center
          />
          <ul className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <li key={t.name}>
                <Reveal delay={i * 0.08} className="h-full">
                  <figure className="flex h-full flex-col border border-beige bg-white p-7">
                    <blockquote className="flex-1 text-charcoal">
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 text-sm">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-oak-dark font-semibold text-white"
                        aria-hidden="true"
                      >
                        {t.name[0]}
                      </span>
                      <span>
                        <span className="block font-semibold">{t.name}</span>
                        <span className="text-stone">{t.place}</span>
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section">
        <div className="container-page text-center">
          <h2 className="text-4xl font-semibold sm:text-5xl">
            Join the Oak &amp; Form list
          </h2>
          <p className="mx-auto mt-3 mb-8 max-w-lg text-stone">
            New arrivals, styling ideas and occasional offers. No spam,
            unsubscribe any time.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
