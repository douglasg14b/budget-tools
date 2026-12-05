/**
 * Side-effect entry, `import '@budget-tools/logging/json-console'`. Make it an entrypoint's first
 * import: ESM evaluates imports before the module body, so this is the only way to switch the
 * console over before any imported module logs or throws while loading.
 */
import { installJsonConsole } from './jsonConsole';

installJsonConsole();
