import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';

export function getServerBanner(): string {
  return `Top EV Catalog Server (${MANDATORY_DISCLAIMERS.header})`;
}

if (process.argv[1] && process.argv[1].endsWith('index.js')) {
  console.log(getServerBanner());
}
