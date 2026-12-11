const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const { finalExpenseDid } = require('../assets/data/owned_listings_config.json').consumerSupportHelp;
if (!/^1\d{10}$/.test(finalExpenseDid)) throw new Error('Invalid final expense DID');

const placeholder = 'REPLACE_WITH_FINAL_EXPENSE_DID';
const tel = 'tel:+' + finalExpenseDid;
const label = 'Call (' + finalExpenseDid.slice(1, 4) + ') ' + finalExpenseDid.slice(4, 7) + '-' + finalExpenseDid.slice(7);
let updated = 0;

function render(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') render(file);
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes(placeholder)) continue;
    const output = html.replaceAll('tel:' + placeholder, tel).replaceAll(placeholder, label);
    fs.writeFileSync(file, output);
    updated++;
  }
}

render(root);
for (const asset of ['assets/site.js', 'hawaii/assets/site.js']) {
  const file = path.join(root, asset);
  const source = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, source.replaceAll('url: "tel:' + placeholder + '"', 'url: "' + tel + '"'));
}
console.log('Rendered final expense phone links on ' + updated + ' HTML pages.');
