// lets the node modules' require('crypto') use Cloudflare's node:crypto (nodejs_compat)
import * as c from 'node:crypto';
export const randomInt = c.randomInt, createHash = c.createHash, randomBytes = c.randomBytes;
