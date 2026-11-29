// @ts-check
const fs = require('fs');
const path = require('path');

const reviewedExtensionsDir = path.join(
  __dirname,
  '..',
  '..',
  'extensions',
  'reviewed'
);

/**
 * @param {string} extensionName
 */
const loadReviewedExtension = (extensionName) => {
  const filePath = path.join(reviewedExtensionsDir, `${extensionName}.json`);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

describe('Local input extensions disable multiplayer synchronization of scene variables', () => {
  test.each(['SpriteMultitouchJoystick', 'MousePointerLock'])(
    '%s disables multiplayer synchronization for all its scene variables in onSceneLoaded',
    (extensionName) => {
      const extension = loadReviewedExtension(extensionName);
      /** @type {Array<{ name: string }>} */
      const sceneVariables = extension.sceneVariables || [];
      expect(sceneVariables.length).toBeGreaterThan(0);

      const onSceneLoaded = (extension.eventsFunctions || []).find(
        (/** @type {{ name: string }} */ fn) => fn.name === 'onSceneLoaded'
      );
      expect(onSceneLoaded).toBeDefined();

      const jsEvents = (onSceneLoaded.events || []).filter(
        (/** @type {{ type: string }} */ evt) =>
          evt.type === 'BuiltinCommonInstructions::JsCode'
      );
      expect(jsEvents.length).toBeGreaterThan(0);

      /** @type {Set<string>} */
      const disabledVariables = new Set();
      const fakeRuntimeScene = {
        /** @param {string} requestedExtensionName */
        getVariablesForExtension(requestedExtensionName) {
          if (requestedExtensionName !== extensionName) return null;
          return {
            /** @param {string} variableName */
            get(variableName) {
              return {
                disableSynchronization() {
                  disabledVariables.add(variableName);
                },
              };
            },
          };
        },
      };

      for (const jsEvent of jsEvents) {
        const code = Array.isArray(jsEvent.inlineCode)
          ? jsEvent.inlineCode.join('\n')
          : jsEvent.inlineCode;
        const fn = new Function('runtimeScene', code);
        fn(fakeRuntimeScene);
      }

      for (const sceneVariable of sceneVariables) {
        expect(disabledVariables.has(sceneVariable.name)).toBe(true);
      }
    }
  );
});
