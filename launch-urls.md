# Aria Developers launch URLs

Checked the [live sitemap index](https://ariadevelopers.com/sitemap_index.xml), its five child sitemaps and internal links on December 16, 2026. All 13 public URLs below returned HTTP 200. The crawl excludes WordPress administration, media and fragments. Unlinked URLs missing from sitemaps would require traffic logs or Search Console to identify.

| Live address | New destination |
| --- | --- |
| https://ariadevelopers.com/ | Keep home |
| https://ariadevelopers.com/about/ | /about |
| https://ariadevelopers.com/contact/ | /contact |
| https://ariadevelopers.com/portfolio/ | /portfolio |
| https://ariadevelopers.com/submit-a-property/ | /contact#submit-a-site |
| https://ariadevelopers.com/property-type/multifamily/ | /portfolio |
| https://ariadevelopers.com/property-type/retail/ | /portfolio |
| https://ariadevelopers.com/property-type/office/ | /portfolio |
| https://ariadevelopers.com/privacy-policy/ | /contact |
| https://ariadevelopers.com/sample-page/ | / |
| https://ariadevelopers.com/hello-world/ | / |
| https://ariadevelopers.com/category/uncategorized/ | / |
| https://ariadevelopers.com/author/aryadevelopers/ | / |

## Before cutover

- Review the privacy destination before publishing permanent redirects. The current page has WordPress suggested text. Contact is the proposed destination for questions until an approved policy is available.
- Set SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS and CONTACT_TO on the server. Verify inbox delivery and attachment handling with the intended recipient before launch.
- Refresh the sitemap inventory if content changes. After deployment, verify both forms of /submit-a-property return a single 301 with Location ending in /contact#submit-a-site through the production host and CDN.
