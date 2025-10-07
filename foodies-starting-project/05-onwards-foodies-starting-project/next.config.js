/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
      serverActions: {
        bodySizeLimit: '10mb', // increase to 10 MB (or whatever you need)
      },
    },
  };
  
  module.exports = nextConfig;
  