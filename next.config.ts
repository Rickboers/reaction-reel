import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ship the paid full-size files with the download route (kept out of /public so nobody gets them for free).
  outputFileTracingIncludes: { "/api/download/[id]": ["./media/full/**/*"] },
};

export default nextConfig;
