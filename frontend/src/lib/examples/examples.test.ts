import { describe, it, expect } from 'vitest';
import { EXAMPLE_NUGGETS } from './index';
import { interpretWorkspace } from '../../components/BlockCanvas/blockInterpreter';

interface ExampleBlock {
  type: string;
  fields?: Record<string, unknown>;
  next?: { block: ExampleBlock };
  inputs?: Record<string, { block?: ExampleBlock }>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isExampleBlock(value: unknown): value is ExampleBlock {
  if (!isRecord(value) || typeof value.type !== 'string') return false;
  if (value.fields !== undefined && !isRecord(value.fields)) return false;
  if (value.next !== undefined && (!isRecord(value.next) || !isExampleBlock(value.next.block))) return false;
  if (value.inputs !== undefined) {
    if (!isRecord(value.inputs)) return false;
    if (!Object.values(value.inputs).every(input => isRecord(input)
      && (input.block === undefined || isExampleBlock(input.block)))) return false;
  }
  return true;
}

function getExampleBlocks(workspace: Record<string, unknown> | undefined): ExampleBlock[] {
  const blocks = workspace?.blocks;
  if (!isRecord(blocks) || !Array.isArray(blocks.blocks) || !blocks.blocks.every(isExampleBlock)) {
    throw new Error('Expected a serialized example workspace');
  }
  return blocks.blocks;
}

describe('bundled example nuggets', () => {
  it('exports at least one example', () => {
    expect(EXAMPLE_NUGGETS.length).toBeGreaterThanOrEqual(1);
  });

  for (const example of EXAMPLE_NUGGETS) {
    describe(example.name, () => {
      it('has required fields', () => {
        expect(example.id).toBeTruthy();
        expect(example.name).toBeTruthy();
        expect(example.description).toBeTruthy();
        expect(example.category).toBeTruthy();
        expect(example.color).toBeTruthy();
        expect(example.accentColor).toBeTruthy();
        expect(example.workspace).toBeDefined();
        expect(Array.isArray(example.skills)).toBe(true);
        expect(Array.isArray(example.rules)).toBe(true);
        expect(Array.isArray(example.portals)).toBe(true);
      });

      it('contains a nugget_goal block', () => {
        const blocks = getExampleBlocks(example.workspace);
        const hasGoal = blocks.some(b => b.type === 'nugget_goal');
        expect(hasGoal).toBe(true);
      });

      it('produces a valid NuggetSpec with a non-empty goal', () => {
        const spec = interpretWorkspace(
          example.workspace,
          example.skills,
          example.rules,
          example.portals,
        );
        expect(spec.nugget.goal).toBeTruthy();
      });
    });
  }

  // Regression tests for hardwareBlink (uses heltec_blink device block)

  it('hardwareBlink example sets deployment target to esp32', () => {
    const hw = EXAMPLE_NUGGETS.find((e) => e.id === 'hardware-blink')!;
    const spec = interpretWorkspace(hw.workspace, hw.skills, hw.rules, hw.portals);
    expect(spec.deployment.target).toBe('esp32');
  });

  it('hardwareBlink example has no portals (uses device block instead)', () => {
    const hw = EXAMPLE_NUGGETS.find((e) => e.id === 'hardware-blink')!;
    const spec = interpretWorkspace(hw.workspace, hw.skills, hw.rules, hw.portals);
    expect(spec.portals).toBeUndefined();
  });

  it('teamBuild example includes tester and reviewer agents', () => {
    const team = EXAMPLE_NUGGETS.find((e) => e.id === 'team-build')!;
    const spec = interpretWorkspace(team.workspace, team.skills, team.rules, team.portals);
    const roles = spec.agents.map((a) => a.role);
    expect(roles).toContain('tester');
    expect(roles).toContain('reviewer');
  });

  it('teamBuild example enables testing and review workflow', () => {
    const team = EXAMPLE_NUGGETS.find((e) => e.id === 'team-build')!;
    const spec = interpretWorkspace(team.workspace, team.skills, team.rules, team.portals);
    expect(spec.workflow.testing_enabled).toBe(true);
    expect(spec.workflow.review_enabled).toBe(true);
  });

  // skillShowcase-specific tests

  it('skillShowcase example includes a simple skill and a composite skill', () => {
    const showcase = EXAMPLE_NUGGETS.find((e) => e.id === 'skill-showcase')!;
    expect(showcase).toBeDefined();
    const simpleSkill = showcase.skills.find(s => s.category === 'feature');
    const compositeSkill = showcase.skills.find(s => s.category === 'composite');
    expect(simpleSkill, 'Missing simple (feature) skill').toBeDefined();
    expect(compositeSkill, 'Missing composite skill').toBeDefined();
  });

  it('skillShowcase composite skill has valid workspace JSON', () => {
    const showcase = EXAMPLE_NUGGETS.find((e) => e.id === 'skill-showcase')!;
    const compositeSkill = showcase.skills.find(s => s.category === 'composite')!;
    expect(compositeSkill.workspace).toBeDefined();
    const blocks = getExampleBlocks(compositeSkill.workspace);
    expect(blocks[0].type).toBe('skill_flow_start');
  });

  it('skillShowcase example includes an always-trigger rule', () => {
    const showcase = EXAMPLE_NUGGETS.find((e) => e.id === 'skill-showcase')!;
    const alwaysRule = showcase.rules.find(r => r.trigger === 'always');
    expect(alwaysRule, 'Missing always-trigger rule').toBeDefined();
  });

  it('skillShowcase example uses use_skill and use_rule blocks on canvas', () => {
    const showcase = EXAMPLE_NUGGETS.find((e) => e.id === 'skill-showcase')!;
    const blocks = getExampleBlocks(showcase.workspace);
    const allBlocks: ExampleBlock[] = [];
    function collect(block: ExampleBlock | undefined) {
      if (!block) return;
      allBlocks.push(block);
      if (block.next?.block) collect(block.next.block);
      if (block.inputs) {
        for (const input of Object.values(block.inputs)) {
          if (input.block) collect(input.block);
        }
      }
    }
    for (const b of blocks) collect(b);
    const types = allBlocks.map(b => b.type);
    expect(types).toContain('use_skill');
    expect(types).toContain('use_rule');
  });

  // Ensure every skill/rule defined in an example has a corresponding workspace block
  describe('skill/rule block alignment', () => {
    function collectBlockTypes(block: ExampleBlock | undefined, results: Array<{ type: string; fields: Record<string, unknown> }> = []): typeof results {
      if (!block) return results;
      results.push({ type: block.type, fields: block.fields ?? {} });
      if (block.next?.block) collectBlockTypes(block.next.block, results);
      if (block.inputs) {
        for (const input of Object.values(block.inputs)) {
          if (input?.block) collectBlockTypes(input.block, results);
        }
      }
      return results;
    }

    for (const example of EXAMPLE_NUGGETS) {
      if (example.skills.length > 0) {
        it(`${example.name}: every skill has a use_skill block`, () => {
          const blocks = getExampleBlocks(example.workspace).flatMap(b => collectBlockTypes(b));
          const skillBlockIds = blocks
            .filter((b) => b.type === 'use_skill')
            .map((b) => b.fields.SKILL_ID);

          for (const skill of example.skills) {
            expect(skillBlockIds, `Missing use_skill block for "${skill.name}" (${skill.id})`).toContain(skill.id);
          }
        });
      }

      if (example.rules.length > 0) {
        it(`${example.name}: every rule has a use_rule block`, () => {
          const blocks = getExampleBlocks(example.workspace).flatMap(b => collectBlockTypes(b));
          const ruleBlockIds = blocks
            .filter((b) => b.type === 'use_rule')
            .map((b) => b.fields.RULE_ID);

          for (const rule of example.rules) {
            expect(ruleBlockIds, `Missing use_rule block for "${rule.name}" (${rule.id})`).toContain(rule.id);
          }
        });
      }
    }
  });
});
