const { validate } = require('../lib/rules/JsonEvents');

/** @param {any} events */
const getErrors = async (events) => {
  /** @type {string[]} */
  const errors = [];
  await validate(
    /** @type {any} */ ({
      allEventsFunctions: [
        { name: 'Empty', events: [] },
        { name: 'Function', events },
      ],
      onError: (/** @type {string} */ error) => errors.push(error),
    })
  );
  return errors;
};

describe('JsonEvents', () => {
  it('only accepts JSON events', async () => {
    const jsonEvent = { type: 'BuiltinCommonInstructions::Standard' };
    expect(await getErrors([jsonEvent])).toEqual([]);
    expect(await getErrors(['always:', '  Delete(Coin, )'])).toHaveLength(1);
    expect(await getErrors([jsonEvent, 'always:'])).toHaveLength(1);
    expect(await getErrors('always:')).toHaveLength(1);
  });
});
