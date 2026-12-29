import { configure, input, isCancel } from 'vvtui';

import cookieV2 from './util/cookieV2.js';
import join from './join.js';

import { bold, orange, purple, red, yellow } from './util/color.js';

console.log(bold(yellow('BlooketFlooder')));

if (typeof Bun === 'undefined') {
    console.error(red('❌ this script requires bun (https://bun.sh) to bypass cloudflare antibot'));
    process.exit(1);
}

console.log(purple('✨ feat. cloudflare bypass\n'));

if (!process.env.PROXY) console.log(orange('👀 use a proxy for faster botting! see the README for more info\n'));

configure({ symbols: { prefix: '?' } });

const pin = await input({ message: 'Game Pin:', allow: /\d/ });
if (isCancel(pin)) process.exit(0);

const name = await input({ message: 'Bot Name:' });
if (isCancel(name)) process.exit(0);

const rawAmount = await input({ message: 'Bot Amount:', allow: /\d/, validate: (input) => (Number(input) > 0 && Number(input) <= 500) || 'must be between 1 and 500' });
if (isCancel(rawAmount)) process.exit(0);
const amount = Number(rawAmount);

console.log('');

let success = 0;
let fail = 0;

const cfV2Res = await cookieV2('https://play.blooket.com/play?id=' + pin);
if (process.env.DEBUG) console.log('obtained cfV2Res.', cfV2Res);

for (let i = 1; i <= amount; i++) {
    join(pin, name, cfV2Res, i).then((result) => {
        if (result == 2) success++;
        else fail++;

        if (success + fail == amount) {
            console.log(`\n${success} bots joined!`);
            console.log(`${fail} bots failed to join.\n`);

            console.log('this program will stay alive forever to keep the bots online.');
            console.log('process control + c to remove the bots.');
            if (process.platform === 'darwin') console.log('hi fellow macos user! you need to use the literal control key, NOT the command key.');
        }
    });

    if (!process.env.PROXY) await new Promise((r) => setTimeout(r, 100));
}