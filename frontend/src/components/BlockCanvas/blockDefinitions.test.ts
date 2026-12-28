import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Blockly from 'blockly';
import { registerBlocks } from './blockDefinitions';
import { updatePortalOptions } from '../Portals/portalRegistry';

describe('portal capability parameter fields', () => {
  let workspace: Blockly.Workspace;

  beforeEach(() => {
    vi.useFakeTimers();
    registerBlocks();
    updatePortalOptions([{
      id: 'test-portal', name: 'Test Portal', description: '', mechanism: 'auto', status: 'ready',
      capabilities: [{
        id: 'set-level', name: 'Set level', kind: 'action', description: '',
        params: [{ name: 'level', type: 'number', description: '', default: 3 }],
      }],
    }]);
    workspace = new Blockly.Workspace();
  });

  afterEach(() => {
    workspace.dispose();
    updatePortalOptions([]);
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('adds parameters for a selected portal and capability', () => {
    const block = workspace.newBlock('portal_tell');
    block.setFieldValue('test-portal', 'PORTAL_ID');
    block.setFieldValue('set-level', 'CAPABILITY_ID');
    vi.runOnlyPendingTimers();
    expect(block.getFieldValue('PARAM_level')).toBe(3);
  });

  it('clears parameters without scheduling a rebuild for a null portal', () => {
    const block = workspace.newBlock('portal_tell');
    const portal = block.getField('PORTAL_ID');
    const capability = block.getField('CAPABILITY_ID');
    if (!portal || !capability) throw new Error('Missing portal fields');
    block.appendDummyInput('PARAM_level');
    vi.spyOn(portal, 'getValue').mockReturnValue(null);
    const schedule = vi.spyOn(globalThis, 'setTimeout');
    capability.getValidator()?.call(capability, 'set-level');
    expect(block.getInput('PARAM_level')).toBeNull();
    expect(schedule).not.toHaveBeenCalled();
  });
});
