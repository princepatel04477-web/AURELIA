import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// No page cache: the shop is rendered on request, so admin changes show at once.
export default defineCloudflareConfig();
