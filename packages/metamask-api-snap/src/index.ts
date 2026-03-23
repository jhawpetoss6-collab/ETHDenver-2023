import { OnRpcRequestHandler } from '@metamask/snaps-types';
import { panel, text, heading } from '@metamask/snaps-ui';

/**
 * GHOST_KEYS: MetaMask API Key Management Snap.
 * Securely stores and manages API keys for third-party services (e.g., Kraken, YouTube).
 */

export const onRpcRequest: OnRpcRequestHandler = async ({ origin, request }) => {
  const state = await snap.request({
    method: 'snap_manageState',
    params: { operation: 'get' },
  }) || { keys: {} };

  switch (request.method) {
    case 'set_api_key':
      const { service, key } = request.params as any;
      
      const confirmed = await snap.request({
        method: 'snap_dialog',
        params: {
          type: 'confirmation',
          content: panel([
            heading('Secure API Key Storage'),
            text(`Store API key for service: **${service}**?`),
            text(`Origin: **${origin}**`),
          ]),
        },
      });

      if (confirmed) {
        state.keys[service] = { key, origin };
        await snap.request({
          method: 'snap_manageState',
          params: { operation: 'update', newState: state },
        });
        return { success: true };
      }
      return { success: false };

    case 'get_api_key':
      const { targetService } = request.params as any;
      const stored = state.keys[targetService];
      
      if (stored && stored.origin === origin) {
        return stored.key;
      }
      throw new Error('Unauthorized access to API key or key not found.');

    default:
      throw new Error('Method not found.');
  }
};
