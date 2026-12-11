export function haptic(kind: 'tap' | 'selection' | 'success' | 'error' = 'tap') {
  try {
    const web = window.Telegram?.WebApp;
    if (web?.isVersionAtLeast && !web.isVersionAtLeast('6.1')) return;
    const feedback = web?.HapticFeedback;
    if (kind === 'tap') feedback?.impactOccurred('light');
    else if (kind === 'selection') feedback?.selectionChanged();
    else feedback?.notificationOccurred(kind);
  } catch { /* Optional native capability. */ }
}
