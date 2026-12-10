const reference = "https://caldren.framer.website";

export default {
  outputFileTracingIncludes: {
    "/caldren/cms/**/*": ["./app/_reference/cms/**/*"],
  },
  async redirects() {
    const originalRoutes = ["/properties/:path*", "/locations/:path*", "/journal/:path*", "/developments/:slug"];
    return [
      { source: "/development", destination: "/portfolio", permanent: true },
      { source: "/developments", destination: "/portfolio", permanent: true },
      ...originalRoutes.map(source => ({
        source,
        destination: `${reference}${source}`,
        permanent: false,
      })),
    ];
  },
};
