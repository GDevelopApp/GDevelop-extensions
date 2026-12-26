/**
 * GDevelop can read events stored as text (EventScript) since 5.7.291, but
 * older versions install the extension with empty events, without any error.
 * Requiring a recent version with `gdevelopVersion` is not enough: they still
 * replace an extension already installed in a project by its new version.
 *
 * To store EventScript in this repository, first convert the events to JSON
 * when the extensions are published (GDevelop can do it).
 * @type {import("./rule").Rule}
 */
async function validate({ allEventsFunctions, onError }) {
  for (const { name, events } of allEventsFunctions) {
    if (
      typeof events === 'string' ||
      events.some((event) => typeof event === 'string')
    )
      onError(
        `The events of the function '${name}' are stored as text (EventScript). They must be JSON, as older versions of GDevelop can't read them.`
      );
  }
}

/** @type {import("./rule").RuleModule} */
module.exports = {
  name: 'Events stored as JSON',
  validate,
};
