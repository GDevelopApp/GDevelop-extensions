const { gte, minVersion, validRange } = require('semver');

/** The first version of GDevelop able to read events stored as EventScript. */
const EVENT_SCRIPT_GDEVELOP_VERSION = '5.7.291-0';

/**
 * Older versions of GDevelop would install the extension with empty events,
 * without any error.
 * @type {import("./rule").Rule}
 */
async function validate({
  extension: { gdevelopVersion },
  allEventsFunctions,
  onError,
}) {
  const hasEventScript = allEventsFunctions.some(
    ({ events }) =>
      typeof events === 'string' || typeof (events && events[0]) === 'string'
  );
  if (!hasEventScript) return;

  const oldestVersion =
    gdevelopVersion && validRange(gdevelopVersion)
      ? minVersion(gdevelopVersion)
      : null;
  if (!oldestVersion || !gte(oldestVersion, EVENT_SCRIPT_GDEVELOP_VERSION))
    onError(
      `Events are stored as EventScript, so 'gdevelopVersion' must be '>=${EVENT_SCRIPT_GDEVELOP_VERSION}' or more recent (it is '${gdevelopVersion}').`
    );
}

/** @type {import("./rule").RuleModule} */
module.exports = {
  name: 'GDevelop version for EventScript',
  validate,
};
