/*
  api-docs (api-viewer-element 1.0.0-pre.10) hides the tabs an element has nothing for, but on first render
  api-viewer-tabs still selects the first tab, hidden or not. An element with no properties (titanium-toolbar, for one)
  then shows no selected tab and an empty panel. Select the first visible tab instead.
*/
type ApiViewerTabsInternals = HTMLElement & {
  _linkPanels(): void;
  selectFirst(): void;
  readonly tabs: Array<HTMLElement & { selected: boolean }>;
};

void customElements.whenDefined('api-viewer-tabs').then((ctor) => {
  const proto = ctor.prototype as ApiViewerTabsInternals;
  const linkPanels = proto._linkPanels;
  proto._linkPanels = function (this: ApiViewerTabsInternals) {
    linkPanels.call(this);
    const visible = this.tabs.filter((tab) => !tab.hidden);
    if (visible.length && !visible.some((tab) => tab.selected)) {
      this.selectFirst();
    }
  };
});
