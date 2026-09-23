'use client';

import { MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import { AgentChatWindow } from './AgentChatWindow';

export function FloatingAgentWidget() {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			{isOpen && <AgentChatWindow onClose={() => setIsOpen(false)} />}
			<button
				type="button"
				aria-label={isOpen ? 'Close campus assistant' : 'Open campus assistant'}
				onClick={() => setIsOpen((open) => !open)}
				className="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#00C2FF] text-[#061322] shadow-lg shadow-cyan-950/40 transition hover:bg-[#16E0BD]"
			>
				{isOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
			</button>
		</>
	);
}
