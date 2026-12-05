import blogsData from '../data/blogs.json';
export const allBlogs = blogsData.blogs;
export const getBlogBySlug = (slug) => allBlogs.find(b => b.slug === slug);
export const categories = ['Sheds','Offices','Studios','Camps','Covers / Boxes','Farm / Outdoor Living','Commercial'];
export function titleFromSlug(slug) {
  const parts = slug.split("-").slice(2);
  if (!parts.length) return "PLACED OUTDOOR Guide";
  const raw = parts.join(" ");
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}
export function getArticle(slug) {
  const found = (typeof allBlogs !== "undefined" ? allBlogs.find((b) => b.slug === slug) : null) || null;
  const title = found ? (found.title || titleFromSlug(slug)) : titleFromSlug(slug);
  const category = found ? (found.category || "Guides") : "Guides";
  const blurb = found ? (found.blurb || found.metaDescription || (title + " for Quispamsis, Saint John, and Southern NB.")) : (title + " for Quispamsis, Saint John, and Southern NB. Black shed, cedar trim, built in our shop and placed in one day.");
  const num = parseInt((slug.split("-")[1] || "1").replace(/[^0-9]/g, ""), 10) || 1;
  const videoFiles = [
    '/assets/aistudio/image_20261202_133936__1__4ffa379c.mp4',
    '/assets/aistudio/image_20261202_133938_aad21a67.mp4',
    '/assets/aistudio/image_20261202_133934_da2a0ff5.mp4',
    '/assets/aistudio/image_20261202_133932_dd463fd5.mp4'
  ];
  const video = found?.video || videoFiles[(num - 1) % videoFiles.length];
  const sections = [
    { heading: "What this actually means", body: title + " matters because it decides how the build looks, works, and lasts in Southern New Brunswick weather. This guide covers it in plain language, no lot talk, no upsell. You will know what to ask for, what to skip, and what to check on your own yard before you order." },
    { heading: "How PLACED builds it", body: "Every PLACED build is black shed, cedar trim, 16-inch O.C. framing, and a 42 PSF snow load rating. Built in our shop, not on a dealer lot. That means the finish is consistent, the trim is real cedar, and the structure is built for Fundy snow, rain, and freeze thaw, not for a showroom." },
    { heading: "Placement, pad, and site prep in Southern NB", body: "Check setbacks, neighbours, and access before you order. Most yards in Quispamsis, Saint John, and Southern NB work with a level gravel pad. Keep the route clear for placement day, check overhead wires and low branches, and make sure the pad is level and drained. A good pad is the difference between a shed that sits right and one that shifts." },
    { heading: "Pricing, HST, and deposit", body: "Pricing is $4,499 to $9,999 CAD + HST. Total is subtotal x 1.15 for 15% NB HST. Deposit is subtotal x 0.30 pre-tax, and it locks your build slot. Balance is due on placement. Cash or Interac E-Transfer only. No financing badges, no RTO games. Use the configurator to see your exact number to the cent." },
    { heading: "What to check before you order", body: "Measure your site twice. Confirm your town rules for size and setbacks. Decide doors, ramp, electrical, and insulation now, not on placement day. Take a photo of the pad and the access route. Then use the configurator, pick your options, and place the order. We build it in the shop, you get material and cut lists for the builder, and we place it in one day." }
  ];
  const faq = [
    { q: "How long does placement take?", a: "Built in our shop. Placed in one day, once the pad is ready and access is clear." },
    { q: "What is the deposit?", a: "30% pre-tax deposit. It locks your build slot. Balance is due on placement." },
    { q: "What areas do you serve?", a: "Quispamsis, Saint John, and Southern NB. Delivery pricing depends on distance." }
  ];
  return { slug, number: num, title, category, blurb, sections, faq, priceHint: "$4,499-$9,999 CAD + 15% NB HST", video, hasVideo: true };
}
export function getKnownSlugs() {
  if (typeof allBlogs !== "undefined") return allBlogs.map((b) => b.slug);
  return [];
}
