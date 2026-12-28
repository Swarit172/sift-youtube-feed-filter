// Only release metadata crosses the network. Download links stay on this repository.
const SiftReleases = (() => {
  const repo = 'Swarit172/sift-youtube-feed-filter';
  const endpoint = 'https://api.github.com/repos/' + repo + '/releases/latest';
  const hour = 3600000;
  const versionTag = /^v?(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})$/;

  function newer(tag, installed) {
    const parts = versionTag.exec(tag);
    if (!parts || parts.slice(1).some(n => +n > 65535)) return false;
    const current = installed.split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      const diff = Number(parts[i + 1]) - current[i];
      if (diff) return diff > 0;
    }
    return false;
  }

  function notice(release, installed, reminder, now = Date.now()) {
    if (!release || release.draft || release.prerelease) return null;
    const tag = release.tag_name;
    if (typeof tag !== 'string' || !newer(tag, installed)) return null;
    if (reminder?.tag === tag && reminder.until > now) return null;
    const version = tag.replace(/^v/, '');
    const base = 'https://github.com/' + repo;
    const file = 'Sift-B-' + version + '.zip';
    const bundled = release.assets?.some(a => a.name === file && a.state === 'uploaded');
    return {
      tag, version,
      notes: String(release.body || '').split(/\r?\n/).map(line => line.trim())
        .filter(line => /^[-*] /.test(line)).slice(0, 3).map(line => line.slice(2, 142)),
      page: base + '/releases/tag/' + tag,
      download: base + (bundled ? '/releases/download/' + tag + '/' + file : '/archive/refs/tags/' + tag + '.zip')
    };
  }

  async function check(storage, request = fetch, now = Date.now()) {
    const {nextCheck = 0} = await storage.get('nextCheck');
    if (nextCheck > now && nextCheck <= now + 12 * hour) return;
    try {
      const response = await request(endpoint, {
        credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
        redirect: 'error', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok && response.status !== 404) throw new Error('GitHub unavailable');
      let release = null;
      if (response.ok) {
        const {tag_name, body, draft, prerelease, assets} = await response.json();
        release = {tag_name, body: String(body || '').slice(0, 3000), draft, prerelease,
          assets: (assets || []).map(({name, state}) => ({name, state}))};
      }
      await storage.set({release, nextCheck: now + 12 * hour});
    } catch {
      // Offline or rate limited. Keep the last good release and retry later.
      await storage.set({nextCheck: now + hour});
    }
  }
  return {check, notice, hour};
})();
if (typeof module !== 'undefined') module.exports = SiftReleases;
