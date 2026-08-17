/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Several agent sessions run against this same folder at once, and a `next
  // build` writing into the `.next` that a running `next dev` owns will wedge
  // that dev server. Defaults to `.next`, so nothing changes unless a session
  // opts out: NEXT_DIST_DIR=.next-mine npm run dev
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
