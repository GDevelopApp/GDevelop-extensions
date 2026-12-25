const { validate } = require('../lib/rules/EventScriptVersion');

/**
 * @param {any} events
 * @param {string} gdevelopVersion
 */
const getErrors = async (events, gdevelopVersion) => {
  /** @type {string[]} */
  const errors = [];
  await validate(
    /** @type {any} */ ({
      extension: { gdevelopVersion },
      allEventsFunctions: [{ events: [] }, { events }],
      onError: (/** @type {string} */ error) => errors.push(error),
    })
  );
  return errors;
};

describe('EventScriptVersion', () => {
  it('accepts JSON events for any version', async () => {
    const events = [{ type: 'BuiltinCommonInstructions::Standard' }];
    expect(await getErrors(events, '')).toEqual([]);
    expect(await getErrors(events, '>=5.5.222')).toEqual([]);
  });

  it('only accepts EventScript for the versions able to read it', async () => {
    for (const events of [['always:', '  Delete(Coin, )'], 'always:']) {
      expect(await getErrors(events, '')).toHaveLength(1);
      expect(await getErrors(events, '>=5.5.222')).toHaveLength(1);
      expect(await getErrors(events, '>=5.7.291-0')).toEqual([]);
      expect(await getErrors(events, '>=5.8.0')).toEqual([]);
    }
  });
});
