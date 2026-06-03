import { assistantReactionCombos } from '../../config/assistantReactionCombos';

export default function AssistantReactionCombos() {
  return <span className="sr-only">{assistantReactionCombos.length} assistant reaction combos configured.</span>;
}
