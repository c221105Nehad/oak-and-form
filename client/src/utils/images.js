// Central place for stock imagery. Replace any URL with your own photography or Cloudinary links.
const unsplash = (id, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMAGES = {
  hero: unsplash('photo-1618221195710-dd6b41faaea6', 2000),
  promo: unsplash('photo-1586023492125-27b2c045efd7', 1800),
  story: unsplash('photo-1493663284031-b7e3aefcae8e', 1200),
  aboutHero: unsplash('photo-1616486338812-3dadae4b4ace', 1800),
  rooms: {
    'living-room': unsplash('photo-1555041469-a586c61ea9bc', 900),
    bedroom: unsplash('photo-1505693416388-ac5ce068fe85', 900),
    'dining-room': unsplash('photo-1524758631624-e2822e304c36', 900),
    office: unsplash('photo-1493663284031-b7e3aefcae8e', 900),
  },
  categoryFallbacks: [
    unsplash('photo-1555041469-a586c61ea9bc', 800),
    unsplash('photo-1505693416388-ac5ce068fe85', 800),
    unsplash('photo-1524758631624-e2822e304c36', 800),
    unsplash('photo-1586023492125-27b2c045efd7', 800),
    unsplash('photo-1493663284031-b7e3aefcae8e', 800),
    unsplash('photo-1616486338812-3dadae4b4ace', 800),
  ],
};