import { NextRequest } from 'next/server';
import { emitter } from '@/lib/emitter';

export async function GET(req: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      const onEvent = (data: any) => {
        controller.enqueue(`data: ${JSON.stringify(data)}\n\n`);
      };

      emitter.on('notification', onEvent);

      req.signal.addEventListener('abort', () => {
        emitter.off('notification', onEvent);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
