const assert = require('assert');
const { updateElementDataAttributes: update } = require('../dist/methods');

// Like DOMStringMap, a dataset converts values to strings on assignment.
function element() {
  const attributes = { testid: 'card' };
  const writes = [];
  const dataset = new Proxy(attributes, {
    set(target, key, value) {
      writes.push(key);
      target[key] = String(value);
      return true;
    },
  });
  return { dataset, writes };
}

const first = element();
const second = element();
const sizes = { size: 'small', compact: '' };
update(first, sizes);
assert.deepStrictEqual(first.dataset, { testid: 'card', size: 'small', compact: '' });
update(first, sizes);
assert.deepStrictEqual(first.writes, ['size', 'compact']);

update(second, { size: 'large' });
delete sizes.compact;
sizes.size = 'medium';
update(first, sizes);
assert.deepStrictEqual(first.dataset, { testid: 'card', size: 'medium' });
assert.deepStrictEqual(second.dataset, { testid: 'card', size: 'large' });

update(first, { size: undefined });
assert.deepStrictEqual(first.dataset, { testid: 'card' });
second.dataset.size = 'manual';
update(second, {});
assert.strictEqual(second.dataset.size, 'manual');

first.dataset.size = 'default';
update(first, { size: 'wide' });
update(first, { size: 'narrow' });
update(first, {});
assert.strictEqual(first.dataset.size, 'default');
