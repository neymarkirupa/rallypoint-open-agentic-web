import { App } from "./app.js";

export function registerActions(actions) {
  actions.register({
    name: "get_public_catalog",
    description: "Read RallyPoint's public goal templates and official-resource catalog. Call this for questions about listed focus areas, starter steps, or resources. It never reads or returns the visitor's selected focus, saved plan, completed steps, custom steps, or saved resources.",
    effect: "read",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false
    },
    execute: () => App.page.getPublicCatalog()
  });

  actions.register({
    name: "add_custom_step",
    description: "Only when the visitor explicitly asks to add a step, append the supplied one-line text to the visitor's currently selected plan using the same page method as the normal form. It can be removed in the page UI. It refuses if there is no selected focus or the text is invalid, and returns no saved-plan data.",
    effect: "write",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["label"],
      properties: {
        label: {
          type: "string",
          minLength: 1,
          maxLength: 100,
          description: "The one-line custom step the visitor explicitly asked to add, at most 100 characters."
        }
      }
    },
    execute: ({label}) => App.page.addCustomStep(label)
  });
}
