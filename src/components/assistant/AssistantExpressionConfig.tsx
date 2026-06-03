import { assistantExpressions } from '../../config/assistantExpressions';

export default function AssistantExpressionConfig() {
  return <span className="sr-only">{assistantExpressions.length} assistant facial expressions configured.</span>;
}
