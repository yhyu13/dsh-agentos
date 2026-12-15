window.__ModuleLoader__.load({
  id: '@vibe-x/agentos-dsh',
  factory: () => {
    const names = new Set(['agentos-delegate', 'agentos-approve', 'agentos-status', 'agentos-stop']);
    return {
      inject: ['commandUi', 'sessions'],
      apply(ctx) {
        ctx.on('command/executed', (sessionId, command, result) => {
          if (!names.has(command) || typeof result?.text !== 'string') return;
          // Command-only records are hidden by DSH's blank-session hero.
          const scope = ctx.get('sessions')?.scope(sessionId);
          scope?.get('conversation')?.input.for(scope).notify(result.kind === 'error' ? 'error' : 'info', result.text);
        });
      },
    };
  },
});
