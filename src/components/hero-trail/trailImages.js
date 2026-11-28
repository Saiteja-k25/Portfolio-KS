// What pops out of the cursor trail: a photo, then the next letter of
// KURAPATI SAITEJA, then a photo, and so on, looping.
// To add project shots: drop them in public/hero-trail/ and add them to
// trailPhotos, e.g. '/hero-trail/matrix-missions.jpg'. Portrait or square crops look best.
const frame = (n) => `/sequence/frame_${String(n).padStart(3, '0')}_delay-0.067s.webp`;

export const trailPhotos = [
  frame(18), // pink ink
  frame(42), // blue ink
  frame(78), // grey wash
  frame(102), // lens flare
  frame(126), // profile
];

export const trailSequence = 'KURAPATISAITEJA'
  .split('')
  .flatMap((letter, i) => [{ photo: trailPhotos[i % trailPhotos.length] }, { letter }]);
