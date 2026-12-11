export function haptic(kind: 'tap' | 'selection' | 'success' | 'error' = 'tap') {
  try {
    const feedback = window.Telegram?.WebApp?.HapticFeedback;
    if (kind === 'selection') feedback?.selectionChanged();
    else if (kind === 'tap') feedback?.impactOccurred('light');
    else feedback?.notificationOccurred(kind);
  } catch { /* Unsupported Telegram clients must not block actions. */ }
}
