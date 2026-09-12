import createClient from './createClient.js';

export interface CookieV2Response {
    cookies: string;
    actionKey: string;
    nextAction: string;
    nameField: string;
}

const cookieV2 = (inputUrl: string): Promise<CookieV2Response> => new Promise<CookieV2Response>(async (resolve) => {
    const url = new URL(inputUrl);
    const client = await createClient(url.origin);

    const headers = {
        ':method': 'GET',
        ':authority': url.host,
        ':scheme': url.protocol.replace(':', ''),
        ':path': url.pathname + url.search,
        'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'upgrade-insecure-requests': '1',
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'sec-fetch-site': 'none',
        'sec-fetch-mode': 'navigate',
        'sec-fetch-user': '?1',
        'sec-fetch-dest': 'document',
        'accept-encoding': 'deflate',
        'accept-language': 'en-US,en;q=0.9',
        'priority': 'u=0, i'
    };

    const req = client.request(headers);

    let cookies = '';
    let actionKey = '';
    let nextAction = '';
    let nameField = '';

    req.on('response', (headers) => {
        if (headers['set-cookie']) {
            if (process.env.DEBUG) console.log('cookieV2 response headers received', headers['set-cookie']);
            cookies = headers['set-cookie'].map((cookie) => cookie.split(';')[0]).join('; ');
            if (cookies && process.env.DEBUG) console.log('[debug] cookiev2', cookies);
            if (cookies && actionKey && nextAction && nameField) resolve({ cookies, actionKey, nextAction, nameField });
        } else throw new Error('so it probably broke open a github issue =D');
    });

    req.setEncoding('utf8');
    req.on('data', (d) => {
        actionKey = d.match(/<input type="hidden" name="\$ACTION_KEY" value="(.*?)"/)?.[1];
        nextAction = d.match(/<input type="hidden" name="\$ACTION_1:0" value="\{&quot;id&quot;:&quot;(.*?)&quot;,&quot;bound&quot;:&quot;\$@1&quot;\}"/)?.[1];
        nameField = d.match(/maxLength="15" [A-z\s"=]+ name="(.*?)"/)?.[1];

        if ((actionKey || nextAction || nameField) && process.env.DEBUG) console.log('[debug] cookiev2', { actionKey, nextAction, nameField });

        if (cookies && actionKey && nextAction && nameField) resolve({ cookies, actionKey, nextAction, nameField });
    });

    req.on('end', () => client.close());
    req.end();
});

export default cookieV2;