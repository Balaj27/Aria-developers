const reference = "https://caldren.framer.website";

export default {
  outputFileTracingIncludes: {
    "/caldren/cms/**/*": ["./app/_reference/cms/**/*"],
  },
  async redirects() {
    const originalRoutes = ["/properties/:path*", "/locations/:path*", "/journal/:path*", "/developments/:slug"];
    return [
      { source: "/development", destination: "/developments", permanent: true },
      ...originalRoutes.map(source => ({
        source,
        destination: `${reference}${source}`,
        permanent: false,
      })),
    ];
  },
};
