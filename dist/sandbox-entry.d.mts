/**
 * Sandbox entrypoint for emdash-cloudflare-email.
 *
 * Implements the exclusive `email:deliver` hook (the single active transport
 * selected in EmDash → Settings → Email) plus a Block Kit admin settings
 * page for configuring the From address and the binding name, with a
 * test-send action.
 *
 * Delivery goes through the host Worker's Cloudflare Email Sending binding
 * (`env.EMAIL.send(...)` by default) — no API token required.
 */
import { PluginContext } from "emdash/plugin";
/**
 * Admin UI locale. Source code stays English-only — all translated strings
 * live in the JSON catalogs under `./locales`, keyed identically.
 */
type Locale = 'en' | 'ja';
/**
 * Mirror of EmDash's `EmailMessage` shape, restated here so the same build
 * typechecks against every supported EmDash version (0.x does not re-export
 * it). `cc` and `replyTo` were added in EmDash 1.x and are absent on 0.x.
 * Keep in sync with upstream if the message grows new fields.
 */
type EmailMessage = {
  to: string;
  cc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
};
type EmailDeliverEvent = {
  message: EmailMessage;
  source: string;
};
type EmailDeliverHandler = (event: EmailDeliverEvent, ctx: PluginContext) => Promise<void>;
type SendAddress = {
  email: string;
  name: string;
} | string;
/**
 * Shape an address for the binding. Cloudflare requires `name` to be a
 * string whenever an object is passed, so a nameless address must go as a
 * plain string — `{ email }` alone is rejected at send time.
 * (exported for tests)
 */
export declare function toSendAddress(email: string, name: string | undefined): SendAddress;
/**
 * Resolve the configured sender into a Cloudflare `from` value. Combines the
 * From email with the optional display name. Throws if the From address is
 * missing or invalid (so callers surface a clear setup error).
 */
/** Resolve the sender from settings. (exported for tests) */
export declare function resolveFrom(ctx: PluginContext): Promise<SendAddress>;
declare const adminHandler: (routeCtx: {
  input: unknown;
}, ctx: PluginContext) => Promise<{
  blocks: ({
    type: string;
    text: string;
    submit?: undefined;
    fields?: undefined;
  } | {
    text?: undefined;
    type: string;
    submit: {
      label: string;
      action_id: string;
    };
    fields: ({
      type: string;
      action_id: string;
      label: string;
      options: {
        label: string;
        value: string;
      }[];
      initial_value: Locale;
      placeholder?: undefined;
      required?: undefined;
    } | {
      options?: undefined;
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      initial_value: string;
      required: boolean;
    })[];
  } | {
    text?: undefined;
    type: string;
    submit: {
      label: string;
      action_id: string;
    };
    fields: {
      type: string;
      action_id: string;
      label: string;
      placeholder: string;
      initial_value: string;
    }[];
  })[];
}>;
/**
 * Standard/sandbox-format entrypoint: a bare `{ hooks, routes }` object
 * annotated with `satisfies SandboxedPlugin` — EmDash standard plugins
 * do NOT call `definePlugin` (that is the native-format API).
 */
declare const _default: {
  hooks: {
    'email:deliver': {
      exclusive: true;
      handler: EmailDeliverHandler;
    };
  };
  routes: {
    admin: {
      handler: typeof adminHandler;
    };
  };
};
export { _default as default };