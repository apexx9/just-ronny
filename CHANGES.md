# UI, motion, SEO and hardening pass

## Optional environment variables
| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_TWITTER_HANDLE` | Adds `twitter:creator` and `twitter:site` (for example `@yourhandle`). |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Adds the Search Console verification meta tag. |
| `BREVO_DOI_TEMPLATE_ID` | Turns on Brevo double opt-in. The template must contain the `{{ doubleoptin }}` link. Optional: `BREVO_DOI_REDIRECT_URL`. |
| `CONTACT_AUTOREPLY=1` | Sends the visitor a receipt. Off by default because the address is unverified. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` | Turns on Cloudflare Turnstile on both forms. |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` | Makes rate limiting persistent across serverless instances. |

## Apply
`git apply just-ronny-ui-seo.patch`, or copy the zip contents over the repo, then delete the files listed under "Removed".
