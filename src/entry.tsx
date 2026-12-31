import { StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { startCubeDemo } from './Cube.tsx';

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    startCubeDemo(canvas);
  }, []);

  return (
    <div>
      <canvas ref={canvasRef} width={400} height={400} />
    </div>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}