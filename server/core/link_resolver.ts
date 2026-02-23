import axios from 'axios';

const PLATFORM_PATTERNS: Record<string, RegExp[]> = {
  workday: [/myworkdayjobs\.com/, /wd\d+\.myworkday\.com/],
  greenhouse: [/greenhouse\.io/, /boards\.greenhouse\.io/],
  lever: [/lever\.co/, /jobs\.lever\.co/],
  icims: [/icims\.com/],
  taleo: [/taleo\.net/],
  smartrecruiters: [/smartrecruiters\.com/],
  jobvite: [/jobvite\.com/],
  ashby: [/ashbyhq\.com/],
};

export class LinkResolver {
  async resolve(url: string): Promise<{ url: string; platform: string }> {
    let platform = this.identifyPlatform(url);
    if (platform) return { url, platform };

    try {
      const response = await axios.get(url, { maxRedirects: 5, validateStatus: () => true });
      const finalUrl = response.request?.res?.responseUrl || url;
      
      platform = this.identifyPlatform(finalUrl);
      if (platform) return { url: finalUrl, platform };

      return { url: finalUrl, platform: 'direct' };
    } catch (err) {
      return { url, platform: 'unknown' };
    }
  }

  identifyPlatform(url: string): string | null {
    for (const [platform, patterns] of Object.entries(PLATFORM_PATTERNS)) {
      for (const pattern of patterns) {
        if (pattern.test(url)) return platform;
      }
    }
    return null;
  }
}
