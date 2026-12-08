import axios from 'axios';

const SITE = 'https://viknocenter.ua/';

export const getCurrentRate = async (): Promise<string> => {
  try {
    const response = await axios.get<ArrayBuffer>(SITE, { responseType: 'arraybuffer' });
    const request = new TextDecoder('windows-1251').decode(response.data);
    const headings = request.match(/<h3\b[^>]*>[\s\S]*?<\/h3\s*>/gi) ?? [];

    for (const heading of headings) {
      const text = heading.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;|&#xA0;/gi, ' ');
      const rate = text.match(/(?:€|&euro;|&#8364;|&#x20ac;)\s*(\d+(?:[.,]\d+)?)/i);

      if (rate) return rate[1].replace(',', '.');
    }

    return '';
  } catch (error: any) {
    return error.message;
  }
};
