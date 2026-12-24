/** EarlyInk is built on someone else's model: say so wherever its drawings appear. */
export default function Credit({ lead = 'Doodles' }: { lead?: string }) {
  return <p className="small credit">{lead} drawn by <a href="https://huggingface.co/sirish27/earlyink" target="_blank" rel="noopener noreferrer">EarlyInk</a>, my fine-tuned version of <a href="https://github.com/greydanus/pengpt" target="_blank" rel="noopener noreferrer">PenGPT</a> by Sam Greydanus.</p>
}
