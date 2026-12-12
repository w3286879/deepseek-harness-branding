// Native DSH browser module. Keep all version-sensitive integration in this file.
window.__ModuleLoader__.load({
  id: "@istrong/dsh-plugin-agent-brand",
  factory(require) {
    const { createElement } = require("react");
    const MARK = "sidebar.brand.mark";
    const NAME = "sidebar.brand.name";
    const inject = ["slots"];

    function BrandMark() {
      return null;
    }

    function BrandName() {
      return createElement("span", null, "智能体");
    }

    function apply(ctx) {
      const slots = ctx.slots;
      if (
        typeof slots?.inject !== "function" ||
        typeof slots?.register !== "function" ||
        typeof slots?.entries !== "function"
      ) {
        console.warn("[agent-brand] Unsupported slot API; using the shell fallback.");
        return;
      }

      // Wait until both slots are declared; unloading either disposes the pair.
      slots.inject(MARK, () => slots.inject(NAME, () => {
        if (slots.entries(MARK).length || slots.entries(NAME).length) {
          console.warn("[agent-brand] A brand slot is already occupied; leaving it intact.");
          return () => {};
        }

        let removeMark;
        let removeName;
        try {
          removeMark = slots.register({ name: MARK }, BrandMark);
          removeName = slots.register({ name: NAME }, BrandName);
        } catch (error) {
          removeName?.();
          removeMark?.();
          console.warn("[agent-brand] Incompatible brand slots; using the shell fallback.", error);
          return () => {};
        }
        return () => {
          removeName();
          removeMark();
        };
      }));
    }

    return { inject, apply };
  },
});
