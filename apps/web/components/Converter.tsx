import type { FormatId } from '@imgalchemy/formats';

import { DropZone } from './DropZone.tsx';
import { FileQueue } from './FileQueue.tsx';
import { PresetTarget } from './PresetTarget.tsx';
import { RejectedNotice } from './RejectedNotice.tsx';
import { type Tool, ToolControls } from './ToolControls.tsx';

/** The tool itself: drop zone, rejected files and the queue, optionally preset to a format. */
export function Converter({
  target,
  where = 'device',
  tool,
}: {
  target?: FormatId;
  /** Resize / compress pages: their settings, applied to every file. */
  tool?: Tool;
  /** Privacy promise of the page's conversion (pair pages); the home page converts locally first. */
  where?: 'device' | 'cloud' | 'safari';
}) {
  return (
    <div className="flex w-full flex-col items-center gap-5">
      {target && <PresetTarget format={target} />}
      {tool && <ToolControls tool={tool} />}
      <DropZone where={where} />
      <RejectedNotice />
      <FileQueue />
    </div>
  );
}
