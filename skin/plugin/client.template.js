window.__ModuleLoader__.load({
  id: '@sishi/dsh-skin',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const CSS = /*__SISHI_CSS__*/"";

    function SishiSkin() {
      return h(
        React.Fragment,
        null,
        h('style', { id: 'sishi-skin-style', dangerouslySetInnerHTML: { __html: CSS } }),
        h('div', { id: 'sishi-paper', 'aria-hidden': 'true' }),
        h('div', { id: 'sishi-grain', 'aria-hidden': 'true' }),
        h('div', { id: 'sishi-seal', 'aria-hidden': 'true' }, '四時'),
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register({ name: 'shell.overlay', id: 'sishi-skin', order: 5 }, SishiSkin),
        );
      },
    };
  },
});
