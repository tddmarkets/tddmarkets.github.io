import {MotionConfig} from 'framer-motion';
import {HashRouter} from 'react-router-dom';
import {AppShell} from '@/src/components/AppShell';
import {ToastProvider} from '@/src/components/Toast';
import {DemoStateProvider} from '@/src/context/DemoStateContext';
import {TickerProvider} from '@/src/hooks/useTicker';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <ToastProvider>
          <DemoStateProvider>
            <TickerProvider>
              <AppShell />
            </TickerProvider>
          </DemoStateProvider>
        </ToastProvider>
      </HashRouter>
    </MotionConfig>
  );
}
