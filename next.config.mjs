/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/backend/:path*",
        destination: "http://44.203.55.178:3000/:path*",
      },
    ];
  },
};

export default nextConfig;
