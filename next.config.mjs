export default {
  // Handle both legacy URL forms directly, without Next's initial 308.
  skipTrailingSlashRedirect: true,
  outputFileTracingIncludes: {
    "/caldren/cms/**/*": ["./app/_reference/cms/**/*"],
  },
  async redirects() {
    const legacy = {
      "/submit-a-property": "/contact#submit-a-site",
      "/privacy-policy": "/contact",
      "/property-type/:type(multifamily|retail|office)": "/portfolio",
      "/sample-page": "/",
      "/hello-world": "/",
      "/category/uncategorized": "/",
      "/author/aryadevelopers": "/",
      "/development": "/portfolio",
      "/developments/:path*": "/portfolio",
    };
    return [
      ...Object.entries(legacy).map(([source, destination]) => ({
        source, destination, statusCode: 301,
      })),
      ...["/contact", "/portfolio", "/about"].map(destination => ({
        source: destination + "/", destination, statusCode: 301,
      })),
    ];
  },
};
