/**
 * @file The user's question bubble.
 */

/** Right-aligned bubble. */
export const UserMessage = ({ text }: { text: string }) => (
  <div className="flex justify-end">
    <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 px-4 py-2 text-sm whitespace-pre-wrap text-white">
      {text}
    </p>
  </div>
);
