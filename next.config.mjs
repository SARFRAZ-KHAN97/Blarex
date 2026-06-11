/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/backend/:path*",
        destination: "http://52.44.10.87:3000/:path*",
      },
    ];
  },
};

export default nextConfig;
