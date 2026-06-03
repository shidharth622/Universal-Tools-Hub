import { Bot } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAIAssistant } from '../../hooks/useAIAssistant';
import FloatingSmartAssistant from './FloatingSmartAssistant';

export default function AIAssistantWidget() {
  const { activePage, robotAssistantEnabled, setRobotAssistantEnabled } = useApp();
  const assistant = useAIAssistant();

  if (activePage === 'ai-assistant') return null;

  return (
    <>
      <FloatingSmartAssistant
        assistant={assistant}
        hideWhenAssistantPage={false}
        robotAssistantEnabled={robotAssistantEnabled}
      />
      {!robotAssistantEnabled && (
        <button
          type="button"
          className="robot-assistant-restore-fab"
          onClick={() => setRobotAssistantEnabled(true)}
          aria-label="Turn on robot assistant"
          title="Turn on robot assistant"
        >
          <Bot className="h-3.5 w-3.5" />
          <span>Robot on</span>
        </button>
      )}
    </>
  );
}
